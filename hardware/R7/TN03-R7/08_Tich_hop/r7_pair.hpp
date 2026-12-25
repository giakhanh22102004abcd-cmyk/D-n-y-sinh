// Portable C++17 transaction layer. The caller supplies physical SPI and edge capture.
#pragma once
#include "r7_ads.hpp"
#include <algorithm>
#include <cstddef>
namespace r7 {
enum class ADC : uint8_t { A, B };
struct Edges { uint64_t a_us, b_us; uint16_t faults; };
struct Hardware {
  // Return true only after both converters are SPI ready. Both CS high outside xfer.
  virtual bool reset_both(uint32_t low_us, uint32_t timeout_us)=0;
  // Keep /CS low across exactly 240 clocks. MSB first, mode 1. Always release CS.
  virtual bool xfer(ADC chip, const Frame& tx, Frame& rx)=0;
  // Clear stale capture events, pulse both ADCs and arm hardware timestamping.
  virtual bool sync_and_arm(uint32_t low_us)=0;
  virtual bool next_edges(Edges& out,uint32_t timeout_us)=0;
  // Same 64-bit clock as DRDY capture. Return faults if new edge/overrun observed.
  virtual uint64_t now_us()=0;
  virtual uint16_t faults()=0;
  virtual void disarm()=0;
  virtual ~Hardware()=default;
};
namespace pair {
constexpr uint16_t mode=0x0110, clock_reg=0xff8e;
constexpr unsigned warm=8, count=1200;
struct Shot {
  // raw 78-byte records compatible with 06_Dien/decode.cpp
  std::array<std::array<uint8_t,78>,count> data;
  uint16_t status=Setup;
  unsigned filled=0;
  bool valid() const {return !status && filled==count;}
  bool save(std::FILE* f) const {
    if(!valid()||!f)return false;
    for(const auto& v:data)
      if(std::fwrite(v.data(),1,v.size(),f)!=v.size())return false;
    return !std::ferror(f);
  }
};
inline void put16(Frame& dst,unsigned offset,uint16_t word){
  dst[offset]=uint8_t(word>>8);dst[offset+1]=uint8_t(word);
}
inline bool command(Hardware& hw,ADC chip,uint16_t op,uint16_t value,uint16_t& result) {
  Frame out{},rx{};
  put16(out,0,op);put16(out,3,value);
  // A single-register read or write always takes effect in the NEXT reply.
  if(!hw.xfer(chip,out,rx)||!ok_crc(rx) || !hw.xfer(chip,Frame{},rx) ||
       !ok_crc(rx) || rx[2]!=0) return false;
  result=uint16_t(rx[0]<<8|rx[1]);
  return true;
}
inline bool verify(Hardware& h,ADC chip,unsigned reg,uint16_t want,uint16_t mask=0xffff){
  uint16_t reply=0;
  return command(h,chip,uint16_t(0xa000|(reg<<7)),0,reply) && (reply&mask)==want;
}
inline bool configure(Hardware& h,ADC chip) {
  if(!verify(h,chip,0,0x2800,0xff00))return false;
  auto write_read=[&](unsigned reg,uint16_t data){
    uint16_t ack=0;
    return command(h,chip,uint16_t(0x6000|(reg<<7)),data,ack) &&
        ack==(0x4000|(reg<<7)) && verify(h,chip,reg,data);
  };
  if(!write_read(2,mode)||!write_read(3,clock_reg)||!write_read(4,0)||
     !write_read(5,0)||!write_read(6,0x0600))return false;
  // Pin reset restores factory gain and offset. Check channel phase and mux.
  for(unsigned ch=0;ch<8;++ch)if(!verify(h,chip,9+5*ch,0))return false;
  return true;
}
inline bool interval(uint64_t t,uint64_t prev) {
  return t>=prev && t-prev>=248 && t-prev<=252;
}
inline bool acquire(Hardware& h,Shot& s) {
  s.status=Setup; s.filled=0;
  struct Release { Hardware& hw; ~Release(){hw.disarm();} } release{h};
  if(!h.reset_both(1000,5000)||!configure(h,ADC::A)||!configure(h,ADC::B)||
      !h.sync_and_arm(2))return false;
  Capture decoder;
  Edges last{};
  for(unsigned i=0;i<warm+count;++i) {
    Edges e{};
    s.status=Timing;
    if(!h.next_edges(e,i?400:1500)) return false;
    if(e.faults){s.status=e.faults;return false;}
    const auto first=std::min(e.a_us,e.b_us), second=std::max(e.a_us,e.b_us);
    if(second-first>2 || (i && (!interval(e.a_us,last.a_us)||!interval(e.b_us,last.b_us))))return false;
    last=e;
    Frame a{},b{};
    s.status=External;
    if(!h.xfer(ADC::A,Frame{},a)||!h.xfer(ADC::B,Frame{},b))return false;
    const uint64_t end=h.now_us();
    if(end<second || end-first>220){s.status=Timing;return false;}
    s.status=h.faults();
    if(s.status)return false;
    if(i<warm) {
      // The initial response can indicate the requested resynchronization.
      if(!ok_crc(a))s.status|=CrcA;
      if(!ok_crc(b))s.status|=CrcB;
      if(!i){a[0]&=0xbf;b[0]&=0xbf;}
      if(!ok_status(a))s.status|=StatusA;
      if(!ok_status(b))s.status|=StatusB;
      if(s.status)return false;
      continue;
    }
    const Row row=decoder.ingest(a,b,e.a_us,e.b_us,0);
    s.status=row.status;
    if(s.status)return false;
    auto& dest=s.data[s.filled++];
    for(unsigned j=0;j<8;++j){
      dest[j]=uint8_t(e.a_us>>(8*j));dest[j+8]=uint8_t(e.b_us>>(8*j));
    }
    dest[16]=0;dest[17]=0;
    std::copy(a.begin(),a.end(),dest.begin()+18);
    std::copy(b.begin(),b.end(),dest.begin()+48);
  }
  if(!decoder.complete())s.status=Timing;
  return s.valid();
}
} // pair
} // r7
