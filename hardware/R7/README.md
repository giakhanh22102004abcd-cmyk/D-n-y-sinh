# TN03 R7 · Cụm lưng cho nộm M1

**Nguyên mẫu chưa hiệu chuẩn trên nộm.** R7 giữ cụm ép bụng, ba cảm biến tiếp xúc và bộ điều khiển ESP32-S3 của M1. Sáu màng A301-100 bổ sung dưới tấm trắng giúp nghiên cứu lực truyền vuông góc qua đệm lưng. Bo đọc phụ đặt ngoài vùng ôm.

[**Tải trọn bộ R7**](TN03-R7-Day-du.zip?raw=true) · [**Tải gói gửi tiệm in**](TN03-R7-Gui-tiem-in.zip?raw=true) · [Hướng dẫn 8 trang](TN03-R7/01_Huong_dan.pdf) · [Dưỡng A4](TN03-R7/01_Duong_A4.pdf)

![Phối cảnh trước, nghiêng và sau của nộm M1 lắp R7](TN03-R7/05_Anh/Ba_goc.jpg)

## Xem và thử lắp

1. Giải nén gói đầy đủ rồi mở [R7-3D.html](TN03-R7/R7-3D.html) trên máy. Chọn **Cụm lưng** rồi **Tách lớp 3D** để xem ba FSR cũ và sáu màng mới. Chọn **Trên nộm** rồi **Mặt sau** để xem vị trí lắp.
2. In dưỡng A4 ở 100% và đo vạch 100 mm. Đặt mẫu bìa lên mút khoảng 15 mm để thử khoảng ôm. Độ dày CAD là 14,8 mm, chưa gồm túi và đường dây.
3. Kiểm tra khoảng cách ba màng, giắc và chỗ đi dây trước khi đặt in. Chọn [3MF](TN03-R7/02_3MF) hoặc [STL](TN03-R7/01_STL). In bàn 00 trước. Bàn 03 chỉ cần nếu chưa có khung bụng phù hợp.
4. Xem [vật tư cơ khí](TN03-R7/02_Vat_tu.csv), [vật liệu mềm](TN03-R7/04_Mem), [bản vẽ STEP và mã CAD](TN03-R7/03_STEP) cùng [danh sách linh kiện điện tử](TN03-R7/06_Dien/Linh_kien.csv). Sáu màng A301 xuất hiện trong cả hai bảng và chỉ cần tính một lần.

![Đường truyền lực từ đệm EVA qua tấm phân lực tới sáu màng trên đế](TN03-R7/05_Anh/layers.jpg)

## Đọc tín hiệu và kiểm chứng

- **Vùng vỗ** dựa trên hàng FSR trên, giữa hoặc dưới so với mốc do người hướng dẫn xác định trên nộm. Nhiều hàng cùng báo thì kết quả chưa xác định. Ba hàng không cho biết chính xác tọa độ bàn tay.
- **Lực đỉnh** dự kiến lấy từ tổng sáu phản lực tại cùng thời điểm sau hiệu chuẩn động từng kênh và đối chứng toàn cụm. Chưa có số đo lực vỗ thực nghiệm. Không dùng mẫu để xác định ngưỡng sơ cứu trên người.
- **Trạng thái tích hợp** gồm [sơ đồ nguyên lý và giải mã](TN03-R7/06_Dien), [mã thu một lượt 300 ms](TN03-R7/08_Tich_hop) và [phân tích ngoại tuyến](TN03-R7/07_Do). Cần xác minh chân M1, chế tạo bo phụ, tích hợp trình điều khiển và thử tải trên đồ gá trước khi dùng trên nộm.

Chạy kiểm thử sau khi giải nén từ thư mục chứa tệp `R7-3D.html` với Python 3.9 trở lên.

```sh
cd 07_Do
python3 test_r7.py
python3 r7.py du_lieu_gia.csv
```

Dữ liệu mẫu là **giả lập**. Cấu hình đi kèm khóa số N và đánh giá vùng đến khi có hồ sơ kiểm chứng cho từng phần. Xem [kết quả kiểm tra phần mềm và CAD](TN03-R7/09_Kiem_tra.txt) và [phiếu ghi thử nghiệm](TN03-R7/03_Phieu_thu.csv).

Kiểm tra tệp tải về bằng [SHA256SUMS](SHA256SUMS).
