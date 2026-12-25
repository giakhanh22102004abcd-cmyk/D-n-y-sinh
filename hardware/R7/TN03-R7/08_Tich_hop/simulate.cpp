// Host-only mock. Deliberately use different paths for payload creation and parsing.
#include "r7_pair.hpp"
#include <cassert>
#include <iostream>
using namespace r7;
enum class Inject { None, Device, Ack, Readback, CRC, NoDRDY, Gap, Skew, Slow,
                    LateCRC, Reset, ReSync, Overflow, Clip, BrokenSPI, MissingChannel };
struct Sim final : Hardware {
  struct Part { uint16_t regs[64]{};uint16_t pending=0xff28; };
  Part adc[2];
  const Inject defect;
  bool armed=false,off=false;
  uint64_t now=0;
  unsigned seq=0,which=0;
  explicit Sim(Inject x):defect(x){}
  bool reset_both(uint32_t us,uint32_t wait) override {
    assert(us>=250 && wait>=5);
    for(auto& p:adc) {
      p.regs[0]=0x28fe;p.regs[2]=0x0510;p.regs[3]=0xff0e;p.regs[6]=0x600;
    }
    if(defect==Inject::Device)adc[1].regs[0]=0x24ff;
    return true;
  }
  bool sync_and_arm(uint32_t us) override {
    assert(us>0 && us<250);
    for(const auto& p:adc){
      assert(p.regs[2]==0x110 && p.regs[3]==0xff8e);
      assert(p.regs[4]==0 && p.regs[5]==0 && p.regs[6]==0x600);
    }
    armed=true;return true;
  }
  static uint16_t get(const Frame& f,int i){return uint16_t(f[i]*256+f[i+1]);}
  bool xfer(ADC chip,const Frame& tx,Frame& rx) override {
    const unsigned k=chip==ADC::A?0:1;
    Part& p=adc[k];const auto op=get(tx,0);
    assert(tx[2]==0 && tx[5]==0);
    for(unsigned j=6;j<30;++j)assert(!tx[j]);
    uint16_t reply=p.pending; p.pending=0x01ff;
    rx.fill(0);
    if(!armed) {
      const unsigned addr=(op>>7)&63;
      assert((op&127)==0);
      if((op>>13)==5){
        p.pending=p.regs[addr];
        if(defect==Inject::Readback&&k==1&&addr==44)p.pending=8;
      }else if((op>>13)==3){
        p.regs[addr]=get(tx,3);
        p.pending=uint16_t(0x4000+addr*128);
        if(k==0 && defect==Inject::Ack)p.pending=0;
      }else assert(tx==Frame{});
    } else {
      assert(tx==Frame{} && which++==k);
      reply=seq==1?0x41ff:0x01ff;
      if(seq==55 && k==1){
        if(defect==Inject::BrokenSPI)return false;
        if(defect==Inject::Reset)reply|=0x400;
        if(defect==Inject::ReSync)reply|=0x4000;
        if(defect==Inject::MissingChannel)reply&=0xfffe;
      }
      for(unsigned i=0;i<8;++i){
        uint32_t val=1000+k*100+i;
        if(defect==Inject::Clip && k==0 && i==4 && seq==1208)val=0x7fffff;
        for(unsigned n=0;n<3;++n)rx[3+3*i+n]=uint8_t(val>>(16-8*n));
      }
      now+=30;
    }
    rx[0]=uint8_t(reply>>8);rx[1]=uint8_t(reply);
    auto sum=crc(rx.data(),27);rx[27]=uint8_t(sum>>8);rx[28]=uint8_t(sum);
    if((!armed&&defect==Inject::CRC)||(seq==1208&&defect==Inject::LateCRC))rx[20]^=1;
    return true;
  }
  bool next_edges(Edges& e,uint32_t timeout) override {
    assert(armed && timeout>=250 && (!seq||which==2));
    which=0; ++seq;
    uint64_t t=10000000ull+seq*250;
    if(seq==100&&defect==Inject::NoDRDY)return false;
    if(seq==45&&defect==Inject::Gap)t+=250;
    e={t,t+1,0}; if(seq==12&&defect==Inject::Skew)e.b_us+=10;
    now=e.b_us;if(seq==50&&defect==Inject::Slow)now+=200;
    return true;
  }
  uint64_t now_us()override{return now;}
  uint16_t faults()override{return seq==300&&defect==Inject::Overflow?Overrun:0;}
  void disarm()override {armed=false;off=true;}
};
int main(int argc,char** argv) {
  static pair::Shot s;
  Sim normal(Inject::None);
  assert(pair::acquire(normal,s)&&normal.off&&s.valid()&&s.filled==1200);
  assert(s.data[0][18]==1 && s.data[0][19]==255 && s.data[1199][18]==1);
  if(argc==2){
    auto f=std::fopen(argv[1],"wb");
    assert(f&&s.save(f));assert(!std::fclose(f));
  }
  for(int i=1;i<=int(Inject::MissingChannel);++i){
    Sim bad{Inject(i)};
    assert(!pair::acquire(bad,s)&&!s.valid()&&bad.off&&s.status);
  }
  std::cout<<"SIM OK, 1200 paired samples and "<<int(Inject::MissingChannel)<<" fault paths\n";
}
