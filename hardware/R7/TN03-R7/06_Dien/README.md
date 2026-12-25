# R7 • Bo đo rời dùng với ESP32-S3 của M1

**Phạm vi**. Đây là thiết kế nguyên lý và mã giải khung. Chưa có PCB, bảng chân GPIO theo bo thật, trình điều khiển SPI cho M1 hay thử nghiệm lực. Các linh kiện, ngưỡng điện và tần số là phương án dựng thử cho nộm. Giữ bộ ép bụng, màn hình và mạch M1. Đặt bo phụ cạnh M1, ngoài vùng ôm. Chỉ đưa màng và cáp mềm đến lưng. Khi chưa đủ điều kiện hiệu chuẩn, để trống số N.

## 1. Kiểm tra trước khi đặt bo

* Xác minh ba màng lưng độc lập và ba nút analog liên tục, cùng mass, 0 đến 3,3 V. So sánh bằng máy hiện sóng trước và sau khi lấy tín hiệu. Nếu quét bằng bộ dồn kênh, kích theo xung, quá áp hoặc chỉ có ngõ ra logic, dừng và sửa mạch giao tiếp theo sơ đồ thực.
* Dành 8 đường tín hiệu dùng được trên M1 gồm SPI 3 dây, hai CS, hai DRDY và một SYNC. So với sơ đồ chân thực, flash, PSRAM, USB, TFT, HX711 và chân khởi động trước khi nối. Nếu thiếu chân, phải thiết kế lại giao tiếp hoặc dùng bộ thu độc lập có đồng hồ chung. Bảng nối chỉ mô tả chức năng.
* Chạy thử trên bàn, ngắt nguồn trước khi đấu. Dùng nguồn thấp áp giới hạn dòng, 3,3 V số và 3,3 V analog ổn định, chung mass. Không nối tắt các đầu ra ổn áp hoặc cấp ngược khi một bo đang tắt. Kiểm tra mức logic 3,3 V và trình tự nguồn, dòng khởi động và sụt áp khi TFT sáng. Bố trí đường hồi dòng số xa nút cộng của op-amp. Không luồn dây hoặc giắc qua mặt chịu lực.

## 2. Mạch analog từng kênh

Dùng `Bang_noi.csv` và `Linh_kien.csv`. Ký hiệu trái/phải theo người nhìn thẳng vào lưng nộm. Tất cả op-amp dự kiến là TLV9064 chạy 3,3 V. Mỗi IC đặt tụ gốm 100 nF gần chân nguồn. Mắc ba op-amp dư ở chế độ đệm với đầu vào dương nối Vb. Không nối các đầu ra với nhau.

**Vb chung.** REF3425 2,5 V cấp từ nguồn analog, EN mức cao. Nối cặp OUT_F và OUT_S tại tải chia áp, GND_F và GND_S về mass analog theo tài liệu hãng. Tụ vào 100 nF, ra 1 µF. Chia 2,5 V qua 40 kΩ phía trên và 10 kΩ phía dưới, dùng một op-amp đệm thành Vb ≈ 0,5 V. Đây là mức phân cực cho sáu nhánh, không đấu vào REFIN của ADC.

**A • lặp sáu lần.** Mạch đo dòng dịch mức theo nguyên lý khuếch đại đảo của Tekscan. Từng màng có cặp dây riêng, không dùng chung dây tín hiệu với FSR.

```
AGND ── A301 ── 220 Ω ──●──── (−) U
                        │       (+) U ← Vb
                        └─[Rf ∥ Cf]───── OUT U ── 330 Ω ── AINxP
Vb ────────────────────────────────────────────── 330 Ω ── AINxN
                                      220 nF giữa AINxP và AINxN
```

* Khi op-amp còn tuyến tính, Vout ≈ Vb + Vb × Rf / (Rs + 220 Ω). Đo hiệu Vout − Vb. Điện áp trên màng thay đổi theo Rs do điện trở nối tiếp. Với Vb = 0,5 V, dòng lý tưởng khi Rs tiến về 0 vẫn khoảng 2,27 mA. Kiểm tra cả lúc cấp nguồn, chập và quá tải, giữ dưới khuyến nghị 2,5 mA. Không dùng tính toán lý tưởng làm bảo vệ sự cố.
* Bắt đầu Rf = 1 kΩ, Cf = 1 nF, dùng điện trở thay màng và tải chuẩn kiểm tra từng nhánh. Chẳng hạn Rs = 1 kΩ cho hiệu lý tưởng gần 0,410 V. Chọn Rf cố định theo Rs nhỏ nhất ở tải thử để hiệu đỉnh có dự phòng, ví dụ ≤ 0,90 V. Dừng nếu không có giá trị phù hợp trong dải thiết kế. Đo lại độ ổn định, rung, băng thông và độ trễ với dây thực trước khi chọn Cf. Mọi thay đổi đều cần hiệu chuẩn lại.
* Với màng A301-100, 445 N là dải tham khảo linh kiện theo mạch hãng. Không cộng sáu con số này thành tải cho phép của cụm. Lệch tâm có thể dồn tải vào một màng.

**B • lặp ba lần.** Mỗi nút analog M1 đi vào bộ đệm trở kháng cao, qua cầu chia 24,9 kΩ trên và 10 kΩ dưới, rồi bộ đệm thứ hai. Đầu ra đệm qua 330 Ω vào AINxP, AGND qua 330 Ω vào AINxN. Thêm tụ 220 nF giữa hai chân ADC. Mức 3,3 V lý tưởng cho khoảng 0,946 V hay 6,61 triệu mã. Kiểm tra mất tuyến tính gần hai đường nguồn, nhất là vùng nghỉ, và đo cực tính. Đặt lại ngưỡng từng kênh sau lắp. Không sao chép ngưỡng ADC cũ. Không dùng FSR cũ để cộng lực.

**Kiểm tra lọc.** Mỗi cặp đầu vào có cực RC vi sai lý tưởng gần 1,10 kHz. Cần đo trọn chuỗi gồm lọc số sinc³ và mạch FSR cũ. Một cực RC không đảm bảo triệt mọi phổ gập. So sánh các xung có thời gian lên khác nhau với đầu đo chuẩn độc lập đủ nhanh. Nếu đỉnh bị bẹt, trễ không ổn định hoặc mất xung, chặn báo N và thay đổi tốc độ/lọc, đồng thời sửa phần mềm và hiệu chuẩn lại. Bão hòa cơ khí, clipping ở tầng trước ADC và dây đứt có thể không làm ADC chạm biên.

## 3. Hai ADS131M08 dùng chung thời gian

1. AVDD và DVDD mỗi chân có tụ 1 µF sát IC, CAP 220 nF về DGND. Dùng chuẩn nội 1,2 V với 100 nF ở REFIN, tắt chế độ phát hiện dòng. Gain 1, dải vi sai ±1,2 V. Mass AGND và DGND nối sát IC. Đọc cả tám kênh mỗi chip kể cả kênh đã nối mass.
2. Cấp cùng CLKIN LVCMOS 8,192 MHz cho cả hai. Đồng bộ yêu cầu SYNC qua hai tầng D nối tiếp của 74LVC74, chân SET/CLR không hoạt động. Dùng cổng đảo CLKIN để Q cuối đổi ở cạnh xuống CLKIN. Xác nhận setup ≥ 10 ns ở hai ADC trước cạnh lên. Kéo lên CS và SYNC khi khởi động. Giữ RESET thấp 1 ms rồi nhả, đợi cả hai DRDY báo sẵn sàng. Kiểm tra ID là 0x28xx.
3. SPI mode 1, MSB trước, thử SCLK 8 MHz, CS riêng, DOUT chung. Đo nhiễu do SCLK khác nguồn CLKIN. TI ưu tiên SCLK đồng bộ CLKIN khi cần hiệu năng tối đa. Mỗi khung 10 từ 24 bit. Ghi MODE 0x0110 ở địa chỉ 0x02 để xóa RESET. Ghi CLOCK 0xFF8E ở 0x03, GAIN1 và GAIN2 bằng 0, CFG mặc định 0x0600, pha tất cả bằng 0. Lệnh ghi một thanh ghi là 0x6000 | (addr << 7), tiếp theo là giá trị. Lệnh đọc một thanh ghi là 0xA000 | (addr << 7). Các từ 16 bit nằm ở 16 bit cao, chèn 8 bit 0 thấp. Điền 0 phần còn lại, kiểm phản hồi ở khung sau. Đọc lại từng thanh ghi và kiểm CRC. Không đưa khung lệnh vào bộ giải mã số đo.
4. Khi cả hai đã cấu hình, phát xung SYNC thấp khoảng 2 µs chung một lần. Đọc và bỏ ít nhất tám cặp đầu, theo dõi cờ, chờ ổn định điện và cơ. Xác nhận hai DRDY trùng nhau, mỗi kênh có 8.192.000 / 2 / 1.024 = 4.000 mẫu/s độc lập. Sau gián đoạn, hủy lượt và đồng bộ lại để xóa FIFO.
5. Chốt thời gian phần cứng cho hai cạnh DRDY cùng bộ đếm, không lấy thời điểm hai lượt SPI kết thúc. Sau hai cạnh đọc trọn 30 byte của A rồi 30 byte của B, gửi toàn số 0 trên DIN. Mỗi lúc chỉ kéo thấp một CS. Khoảng 60 µs truyền dữ liệu thuần trong chu kỳ 250 µs. Phải đo cả thời gian phục vụ ngắt và tác vụ khác. Không dùng chung bus TFT nếu có thể gây mất khung. Tắt Wi-Fi khi thử như quy trình M1.
6. Dùng vùng đệm vòng, giữ đủ nền trước và sau xung. Một cửa sổ 1.200 cặp dài 300 ms cần 72 kB cho khung SPI thô, chưa kể thời gian và trạng thái. Không in CSV trong ngắt. Dữ liệu 9 kênh × 3 byte × 4.000 đã cần 108 kB/s chưa có mào đầu, vượt UART 921600 baud 8N1. Ghi vào RAM, xuất sau lượt hoặc dùng đường truyền đã đo đủ thông lượng. Thử đồng thời với kênh bụng và màn hình.

## 4. Bộ giải khung và kiểm thử

`r7_ads.hpp` nhận hai mảng 30 byte từ hai ADC. Không tự thiết lập chân, thanh ghi, DMA hay giao tiếp USB. Mỗi cửa sổ tạo mới một `r7::Capture`. Đưa cặp khung theo thứ tự vào `ingest(a,b,t_a,t_b,flags)`, lưu các `Row` và giữ cả hai mốc gốc trong bản ghi chẩn đoán riêng. Các mốc phải là microgiây nguyên tăng liên tục, đã xử lý tràn bộ đếm. Trình điều khiển phải hủy lượt nếu thiếu một DRDY, hết thời gian, có lỗi truyền, tràn bộ đệm, đổi cấu hình hoặc bộ giám sát phát hiện lỗi. Không tự bù mẫu. Chỉ chuyển dữ liệu sang phần phân tích khi cả cửa sổ sạch, `complete()` đúng, ghi và đóng tệp thành công.

* `writeHeader`, `writeRow` xuất CSV theo thứ tự `us,TL,TR,ML,MR,BL,BR,FT,FM,FB,status`. Cột us là thời gian tương đối danh nghĩa bước 250 µs sau khi kiểm khoảng cạnh 248–252 µs và sai lệch cặp ≤ 2 µs. Đây là giới hạn thử cho bộ chốt thời gian, không thay cho đo đồng bộ bằng oscilloscope. Dữ liệu ADC là số nguyên có dấu 24 bit. Phần đầu và cuối mỗi lượt đều cần 200 mẫu nghỉ.
* Cờ `status` cộng theo bit. 1 và 2 báo CRC A và B. 4 và 8 báo bất thường từ trạng thái A và B. 16 báo lỗi thời gian. 32 báo tràn. 64 báo cấu hình sai. 128 báo lỗi ngoài. 256 và 512 báo chạm ngưỡng bảo vệ tuyệt đối 7.549.747 mã lực hoặc 6.490.000 mã FSR. Truyền các lỗi giám sát từ bo vào `flags`, đặc biệt các cờ 16, 32, 64 và 128. Cờ đã bật giữ nguyên đến hết cửa sổ. Cần hạ giới hạn trong cấu hình nếu tầng analog bão hòa sớm hơn.
* Thử trên máy tính bằng `g++ -std=c++17 -Wall -Wextra -Werror -pedantic test.cpp -o test` rồi chạy `./test`. Kiểm tra bằng khung tổng hợp bao gồm số âm, CRC, mất mẫu, trạng thái lỗi và bão hòa. Cần đối chiếu khung thật với máy phân tích logic trước khi dùng trên bo. Chưa kiểm tra hiệu năng thời gian thực.

## 5. Tùy chọn xuất khung thô để giải trên máy tính

Nếu M1 lưu đúng định dạng dưới đây, dùng `decode.cpp` để kiểm CRC rồi chuyển sang CSV. Định dạng đề xuất cho phần mềm mới, không đọc bản tin R56 cũ.

Mỗi lượt gồm đúng 1.200 bản ghi liên tiếp, tổng 93.600 byte. Không chèn phần tiêu đề, không ghi cấu trúc C có byte đệm. Trong mỗi bản ghi 78 byte, các offset 0 và 8 chứa hai mốc DRDY A và B dạng uint64 little-endian tính bằng µs. Offset 16 là cờ giám sát uint16 little-endian. Offset 18 và 48 chứa trực tiếp hai khung SPI A và B, mỗi khung 30 byte theo thứ tự trên dây, byte cao trước. Bất kỳ lỗi đầu vào nào đều ngăn xuất kết quả. Không bỏ qua mã thoát khác 0. Tên tệp đầu ra phải khác tệp đầu vào. Trên Windows tránh chuyển hướng qua PowerShell cũ có thể đổi mã hóa, dùng cmd.exe hoặc môi trường giữ nguyên UTF-8.

```sh
g++ -std=c++17 -Wall -Wextra -Werror -pedantic decode.cpp -o decode
./decode capture.bin > capture.csv
```

Đã thử chuyển dữ liệu giả sang 1.200 cặp khung tổng hợp rồi giải ngược. Các hàng CSV trùng với dữ liệu ban đầu. Một bit sai ở khung 710 làm dừng xuất. Đây chỉ là thử nghiệm chuyển đổi định dạng.

## Tài liệu đối chiếu

- [Tekscan A301, Rev J, tr. 1–2](https://www.tekscan.com/sites/default/files/resources/FLX-Datasheet-A301-RevJ.pdf)
- [TI ADS131M08, mục 6.3, 6.6, 8.3, 8.5, 8.6, 9.1 và 10](https://www.ti.com/lit/ds/symlink/ads131m08.pdf)
- [TI TLV9064](https://www.ti.com/lit/ds/symlink/tlv9061.pdf) và [TI REF3425](https://www.ti.com/lit/ds/symlink/ref34.pdf)
- Phụ lục IIIa của TN03, Bảng 4. Các kênh FSR lưng cũ chỉ có dữ liệu tiếp xúc theo mã ADC.

- [Tekscan về xung ngắn và đối chứng với cảm biến chuẩn lực động](https://www.tekscan.com/support/faqs/can-i-use-flexiforce-sensors-measure-dynamic-loads)
- [Tekscan về đĩa tỳ](https://www.tekscan.com/support/faqs/what-puckshim-and-do-i-need-use-it)
