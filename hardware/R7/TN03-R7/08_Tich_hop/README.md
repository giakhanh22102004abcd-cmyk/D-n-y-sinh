# Tích hợp thu một lượt R7 với hai ADS131M08

**Trạng thái**. Mã C++17 chạy thử bằng mô phỏng trên máy tính. Chưa nạp vào M1. Chưa có trình điều khiển SPI, chốt thời gian hoặc xác nhận tần số thật. Cần thiết kế bo đo và kiểm tra theo `06_Dien/README.md`. Lõi này chỉ thu mã thô cho một lần thử có thời điểm định trước trên đồ gá. Việc hiển thị N cần qua hiệu chuẩn động riêng.

## Kiểm thử trên máy tính

Từ thư mục `08_Tich_hop`, dùng trình biên dịch g++ hỗ trợ C++17. Giữ bật các lệnh assert. Tên tệp ví dụ bên dưới chỉ dành cho dữ liệu giả.

```sh
g++ -std=c++17 -Wall -Wextra -Werror -pedantic -I../06_Dien simulate.cpp -o simulate
./simulate gia.bin
g++ -std=c++17 -Wall -Wextra -Werror -pedantic ../06_Dien/decode.cpp -o decode
./decode gia.bin > gia.csv
```

Kết quả mong đợi là `SIM OK, 1200 paired samples and 15 fault paths`. Tệp nhị phân có 93.600 byte. CSV có 1.201 dòng tính cả tiêu đề. Mã giả cố định theo kênh để kiểm thứ tự. Bộ phân tích phải từ chối coi các kênh đứng yên này là một cú vỗ. Thử nghiệm kiểm cấu hình, lỗi SPI/CRC, thiếu và lệch DRDY, quá hạn, mất khung, tràn bộ đệm, sai trạng thái và bão hòa. Chưa kiểm được tín hiệu điện thật hoặc độ chính xác lực.

## Thay phần mô phỏng bằng trình điều khiển M1

Viết lớp dẫn xuất từ `r7::Hardware` trong `r7_pair.hpp` theo đúng sơ đồ M1 thực. Không suy ra GPIO từ thứ tự bảng nối. Ví dụ hàm ứng dụng dưới đây nhận đối tượng phần cứng đã khởi tạo.

```cpp
#include "r7_pair.hpp"
bool thu_mot_luot(r7::Hardware& bo, std::FILE* tep_moi_nhi_phan) {
    static r7::pair::Shot lan;  // khoảng 94 kB, không đặt trên stack tác vụ
    if (!tep_moi_nhi_phan || !r7::pair::acquire(bo, lan)) return false;
    return lan.save(tep_moi_nhi_phan) && std::fflush(tep_moi_nhi_phan)==0;
}
```

Cấp bộ nhớ trước khi thử. Chỉ một tác vụ được truy cập bộ đệm. Phía gọi phải đóng tệp và kiểm mã trả về. Khi có lỗi, hủy tệp dở, lưu cờ chẩn đoán `lan.status` và số cặp hợp lệ `lan.filled`. Nếu máy không có bộ nhớ tệp, sau khi `lan.valid()` đúng, gửi từng dòng 78 byte của `lan.data` qua USB nhị phân và xác nhận đủ byte ở máy nhận. Không ghi thẻ hoặc gửi CSV trong vòng đọc ADC.

| Phương thức | Yêu cầu đối với trình điều khiển |
|---|---|
| reset_both | Nhả hai CS, kiểm nguồn và CLKIN. Giữ /RESET chung thấp 1 ms, chờ hai IC sẵn sàng SPI. Hết hạn thì báo lỗi. |
| xfer | Chọn đúng một CS. SPI mode 1, MSB trước, 30 byte song công liên tục, SCLK thử 8 MHz. Chỉ trả về khi đủ 240 xung và đã nhả CS. Cả khi lỗi cũng nhả CS. Đặt giới hạn chờ cho SPI. |
| sync_and_arm | Bỏ sự kiện cũ, kích hoạt chốt cạnh DRDY hai kênh, đồng bộ hai ADC bằng một xung thấp 2 µs cùng CLKIN. Không phát SYNC mỗi chu kỳ. |
| next_edges | Chờ đúng một cặp cạnh xuống. Chốt hai thời điểm phần cứng cùng đồng hồ 64 bit theo µs, đã xử lý tràn bộ đếm. Quá thời gian hoặc sai thứ tự thì hủy lượt. Không thay bằng thời điểm xử lý ngắt hay kết thúc SPI. |
| now_us, faults | Dùng cùng đồng hồ với DRDY. Giữ cờ lỗi nguồn, tràn, mất đồng bộ, cấu hình hoặc cạnh đến sớm trong lúc đọc. Nếu không giám sát được các điều kiện này, không dùng kết quả để báo lực. |
| disarm | Tắt thu sự kiện và nhả hai CS kể cả khi cấu hình thất bại. |

## Các mốc phải đo lại

- Mỗi lượt bắt đầu bằng đặt lại và kiểm tra cả hai IC. Bỏ tám cặp đầu, sau đó ghi ngay 1.200 cặp liên tiếp. Lấy mốc 0 tại cặp ghi thứ nhất. Đồng bộ kích thích thử ở khoảng giữa cửa sổ 300 ms sao cho 50 ms đầu và cuối không tải. Đây chưa phải chế độ bắt sự kiện tự động cho chuỗi vỗ bất kỳ. Muốn thu liên tục phải thiết kế đệm vòng và kiểm lại nền, không đặt lại ADC ở từng lần vỗ.
- Kiểm bằng máy phân tích logic. Dữ liệu định kỳ 250 µs, lệch cặp cho phép thử ≤ 2 µs, mỗi cặp đọc xong trước 220 µs tính từ cạnh sớm. Lỗi thì dừng và không xuất tệp. Hai lượt SPI ở 8 MHz riêng phần xung cần 60 µs. Cần đo cả chi phí phần mềm, lọc, kiểm CRC, DMA, USB và TFT.
- Theo [TI ADS131M08, SBAS950B](https://www.ti.com/lit/ds/symlink/ads131m08.pdf), bảng 8-7, 8-11, 8-15 đến 8-17, MODE = 0x0110 dùng 24 bit, CRC đầu vào tắt, timeout bật, xóa RESET. CLOCK = 0xFF8E bật tám kênh, tắt bộ dao động tinh thể nội, dùng CLKIN ngoài, chuẩn nội, OSR 1024, HR. Với 8,192 MHz chung, mục tiêu 4.000 mẫu/s/kênh. Hai GAIN bằng 0, CFG = 0x0600. Đọc lại ID, MODE, CLOCK, GAIN, CFG và tám CHx_CFG sau reset. Mỗi lệnh RREG/WREG nhận phản hồi ở khung kế tiếp. 
- Mỗi khung thu bắt đầu bằng STATUS, sau đó tám từ dữ liệu, cuối cùng CRC. CRC-16 CCITT đa thức 0x1021, khởi tạo 0xFFFF, MSB trước trên 27 byte, kết quả ở hai byte cao của từ cuối. Kiểm STATUS với cả tám DRDY, không yêu cầu trạng thái LOCK cụ thể. Chỉ bỏ qua cờ F_RESYNC trên cặp bỏ đầu tiên sau xung SYNC chủ động và sau khi đã kiểm CRC. Nếu cờ vẫn còn, phải kiểm mạch và cách đồng bộ. Không bỏ qua lỗi để ép ghi được dữ liệu.
