// Synthetic unit tests, no board or force validation.
#include "r7_ads.hpp"
#include <cassert>
using namespace r7;
static void seal(Frame& f) {
  uint16_t c=crc(f.data(),27);f[27]=uint8_t(c>>8);f[28]=uint8_t(c);
}
static void word(Frame& f,int n,int32_t x){
  for(int i=0;i<3;++i) f[3*n+3+i]=uint8_t(uint32_t(x)>>(16-8*i));
}
int main(){
  assert(crc((const uint8_t*)"123456789",9)==0x29b1);
  Frame a{1,255},b{1,255},bad{};
  for(int i=0;i<8;++i) {word(a,i,i-5); word(b,i,100+i);}
  seal(a);seal(b);
  Capture capture;
  assert(!capture.complete());
  for(int i=0;i<1200;++i){
    Row r=capture.ingest(a,b,i*250,i*250+1,0);
    assert(r.us==unsigned(i*250) && r.status==0);
    for(int j=0;j<9;++j)assert(r.value[j]==(j<6?j-5:94+j));
    if(!i){ assert(writeHeader(stdout)); assert(writeRow(stdout,r)); }
  }
  assert(capture.complete());assert(capture.ingest(a,b,300000,300000,0).status&Overrun);
  bad=a;bad[6]^=1;assert(Capture{}.ingest(bad,b,0,0,0).status==CrcA);
  bad=b;bad[0]|=4;seal(bad);assert(Capture{}.ingest(a,bad,0,0,0).status==StatusB);
  bad=a;word(bad,2,-8388608);seal(bad);assert(Capture{}.ingest(bad,b,1,1,0).status==RailA);
  bad=b;word(bad,1,6490000);seal(bad);assert(Capture{}.ingest(a,bad,0,0,0).status==RailB);
  assert(Capture{}.ingest(a,b,1,4,0).status==Timing);
  Capture gap;gap.ingest(a,b,0,0,0);assert(gap.ingest(a,b,500,500,0).status==Timing);
  assert(gap.ingest(a,b,750,750,External).status==(Timing|External));
}
