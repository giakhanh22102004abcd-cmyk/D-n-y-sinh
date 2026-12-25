// TN03 R7 • C++17 • Decoder only, no physical SPI or pin assignment.
// Use 24-bit NULL-command frames while all channels ready and all enabled.
#pragma once
#include <cstdint>
#include <cstdio>
#include <array>
namespace r7 {
using Frame = std::array<uint8_t,30>;
enum Fault : uint16_t {
  CrcA=1, CrcB=2, StatusA=4, StatusB=8, Timing=16, Overrun=32,
  Setup=64, External=128, RailA=256, RailB=512
};
struct Row {
  uint32_t us;
  std::array<int32_t,9> value;
  uint16_t status;
};
inline uint16_t crc(const uint8_t *p, int n) {
  uint16_t c = 0xffffu;
  for(int i=0;i<n;++i){
    c ^= uint16_t(p[i]) << 8;
    for(int j=0;j<8;++j) c = uint16_t((c << 1) ^ ((c&0x8000u)?0x1021u:0u));
  }
  return c;
}
inline int32_t signed24(const uint8_t *d) {
  const int32_t u=(int32_t(d[0])<<16)|(int32_t(d[1])<<8)|d[2];
  return (u&0x800000) ? u-0x1000000 : u;
}
inline bool ok_crc(const Frame& d){
  return crc(d.data(),27)==uint16_t((uint16_t(d[27])<<8)|d[28]) && d[29]==0;
}
inline bool ok_status(const Frame& d) {
  // LOCK either, no errors, CRC-CCITT, RESET cleared, WLENGTH=24, DRDY[7:0] all set
  return (d[0]&0x7f)==1 && d[1]==0xff && d[2]==0;
}
class Capture {
  uint32_t count=0;
  uint64_t prev_a=0, prev_b=0;
  uint16_t sticky=0;
  static bool late(uint64_t t,uint64_t prev) {
    return t<prev || t-prev<248 || t-prev>252;
  }
public:
  // t_a and t_b = captured DRDY falling edges in integer microseconds.
  // Pass latched hardware/queue/config faults in flags, NEVER a silent replacement sample.
  Row ingest(const Frame& a,const Frame& b,uint64_t t_a,uint64_t t_b,uint16_t flags){
    sticky |= flags;
    if(!ok_crc(a)) sticky |= CrcA;
    if(!ok_crc(b)) sticky |= CrcB;
    if(!ok_status(a)) sticky |= StatusA;
    if(!ok_status(b)) sticky |= StatusB;
    if((t_a>t_b?t_a-t_b:t_b-t_a)>2 ||
       (count && (late(t_a,prev_a)||late(t_b,prev_b)))) sticky |= Timing;
    if(count>=1200) sticky |= Overrun;
    prev_a=t_a; prev_b=t_b;
    Row r{}; r.us=count++*250;
    for(int i=0;i<9;++i) {
      const int32_t x = signed24(i<6 ? a.data()+3*(i+1) : b.data()+3*(i-5));
      r.value[i]=x;
      if(i<6 ? (x>=7549747||x<=-7549747) : (x>=6490000||x<=-6490000))
        sticky |= i<6 ? RailA : RailB;
    }
    r.status=sticky;
    return r;
  }
  bool complete() const { return count==1200 && !sticky; }
};
inline bool writeHeader(std::FILE* f) {
  return std::fputs("us,TL,TR,ML,MR,BL,BR,FT,FM,FB,status\n",f)>=0;
}
inline bool writeRow(std::FILE* f,const Row& r){
  if(std::fprintf(f,"%lu",(unsigned long)r.us)<0) return false;
  for(const auto x:r.value) if(std::fprintf(f,",%ld",(long)x)<0) return false;
  return std::fprintf(f,",%u\n",unsigned(r.status))>=0;
}
} // namespace r7
