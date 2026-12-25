# TN03 R7 · Cụm lưng cho nộm M1

**Nguyên mẫu chưa hiệu chuẩn trên nộm.** R7 giữ cụm ép bụng, ba cảm biến tiếp xúc và bộ điều khiển ESP32-S3 của M1. Sáu màng A301-100 bổ sung dưới tấm trắng giúp nghiên cứu lực truyền vuông góc qua đệm lưng. Bo đọc phụ đặt ngoài vùng ôm.

[**Tải hồ sơ đo và mã thử nghiệm**](TN03-R7-Ho-so-do.zip?raw=true) · [Hướng dẫn 5 trang](TN03-R7/01_Huong_dan_do.pdf) · [Ảnh minh họa](TN03-R7/05_Anh)

![Phối cảnh trước, nghiêng và sau của nộm M1 lắp R7](TN03-R7/05_Anh/Ba_goc.jpg)

## Phạm vi thử nghiệm

Hồ sơ công khai tập trung vào cách nhận vùng vỗ, đo lực và kiểm chứng trên nộm. Tệp chế tạo nhựa được giữ riêng.

- Đọc [hướng dẫn ban đầu](TN03-R7/00_Mo_truoc.txt) trước khi thử trên đồ gá. Chỉ dùng trên nộm.
- Đối chiếu [vật tư cơ khí](TN03-R7/02_Vat_tu.csv) và [linh kiện điện tử](TN03-R7/06_Dien/Linh_kien.csv). Sáu màng A301 xuất hiện trong cả hai bảng và chỉ cần tính một lần.
- Xem [mẫu dấu mực cho vải và đệm](TN03-R7/04_Mem) và ảnh tách lớp để phân biệt ba hàng tiếp xúc.

![Đường truyền lực từ đệm EVA qua tấm phân lực tới sáu màng trên đế](TN03-R7/05_Anh/layers.jpg)

## Đọc tín hiệu và kiểm chứng

- **Vùng vỗ** dựa trên hàng FSR trên, giữa hoặc dưới so với mốc do người hướng dẫn xác định trên nộm. Nhiều hàng cùng báo thì kết quả chưa xác định. Ba hàng không cho biết chính xác tọa độ bàn tay.
- **Lực đỉnh** dự kiến lấy từ tổng sáu phản lực tại cùng thời điểm sau hiệu chuẩn động từng kênh và đối chứng toàn cụm. Chưa có số đo lực vỗ thực nghiệm. Không dùng mẫu để xác định ngưỡng sơ cứu trên người.
- **Trạng thái tích hợp** gồm [sơ đồ nguyên lý và giải mã](TN03-R7/06_Dien), [mã thu một lượt 300 ms](TN03-R7/08_Tich_hop) và [phân tích ngoại tuyến](TN03-R7/07_Do). Cần xác minh chân M1, chế tạo bo phụ, tích hợp trình điều khiển và thử tải trên đồ gá trước khi dùng trên nộm.

Chạy kiểm thử sau khi giải nén từ thư mục `TN03-R7` với Python 3.9 trở lên.

```sh
cd 07_Do
python3 test_r7.py
python3 r7.py du_lieu_gia.csv
```

Dữ liệu mẫu là **giả lập**. Cấu hình đi kèm khóa số N và đánh giá vùng đến khi có hồ sơ kiểm chứng cho từng phần. Xem [kết quả kiểm tra phần mềm](TN03-R7/09_Kiem_tra.txt) và [phiếu ghi thử nghiệm](TN03-R7/03_Phieu_thu.csv).

Kiểm tra tệp tải về bằng [SHA256SUMS](SHA256SUMS).
