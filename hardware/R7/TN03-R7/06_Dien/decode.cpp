// C++17, offline adapter: 1200 records x 78 bytes, see README.md.
#include "r7_ads.hpp"
#include <vector>
#include <cstring>
#include <fstream>
#include <iostream>
#include <algorithm>

static uint64_t le64(const uint8_t* p) {
  uint64_t n=0;
  for(int i=7;i>=0;--i)n=(n<<8)|p[i];
  return n;
}
int main(int argc,char** argv) {
  if(argc!=2) {std::cerr<<"decode capture.bin > capture.csv\n";return 1;}
  std::ifstream file(argv[1],std::ios::binary);
  if(!file){std::cerr<<"Khong mo duoc tep.\n";return 1;}
  r7::Capture clip;
  std::vector<r7::Row> rows;
  for(int i=0;i<1200;++i){
    uint8_t data[78];
    if(!file.read(reinterpret_cast<char*>(data),sizeof data)){
      std::cerr<<"Thieu khung "<<i<<"\n"; return 2;
    }
    r7::Frame a{}, b{};
    std::copy_n(data+18,30,a.begin());
    std::copy_n(data+48,30,b.begin());
    const auto row=clip.ingest(a,b,le64(data),le64(data+8),data[16]|(data[17]<<8));
    if(row.status){std::cerr<<"Huy luot, khung "<<i<<", status="<<row.status<<"\n";return 3;}
    rows.push_back(row);
  }
  if(!clip.complete() || file.peek()!=EOF || file.bad()){
    std::cerr<<"Sai kich thuoc hoac loi tep.\n";return 4;
  }
  if(!r7::writeHeader(stdout))return 5;
  for(const auto& r:rows)if(!r7::writeRow(stdout,r))return 5;
  return std::fflush(stdout)==0 ? 0 : 5;
}
