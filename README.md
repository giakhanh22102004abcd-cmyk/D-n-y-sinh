# TN03 · Đo lực ép bụng trên mô hình nộm

**Khi hai nhịp ép có tổng lực gần bằng nhau, lực có thể dồn về hai phía khác nhau không?**

Trong loạt đo ngày 21/12/2026, nhịp R03 dồn lực sang phải, còn R10 dồn lực sang trái. Tổng lực chỉ chênh **4,94 N** nhưng hai vị trí hợp lực quy đổi cách nhau **11,45 mm**. Đây là lý do nhóm chọn hai gối đo lực dưới một tấm ép thay cho phép đo tổng lực đơn kênh.

[Hành trình nghiên cứu](docs/hanh-trinh.md) · [Số đo và phép tính](docs/phuong-phap.md) · [Mô hình 3D](assets/M1.glb) · [Tài liệu tham khảo](docs/tai-lieu-tham-khao.md) · [Hướng dẫn kỹ thuật](docs/van-hanh.md)

![Trang tổng quan của TN03 với mô hình tách được thành sáu nhóm chi tiết và dữ liệu 17 nhịp trên nộm](docs/tong-quan.jpg)

## Dùng trong buổi học

Tải kho bằng **Code → Download ZIP**, giải nén rồi mở [index.html](index.html) trong trình duyệt. Các ảnh, phông chữ, thư viện và dữ liệu mẫu đã nằm trong thư mục. Nếu máy trường chặn tệp cục bộ, xem [cách mở qua máy chủ nội bộ](docs/van-hanh.md).

1. Vào **Cấu tạo** và chọn **Tách lớp**. Chọn một gối đo, mở ảnh tương ứng rồi bấm **Xem riêng 3D**. Dùng hai mũi tên để chuyển qua các bộ phận.
2. Vào **Thực nghiệm**, so sánh R03 với R10. Thử đoán bên chịu tải lớn hơn trước khi chuyển biểu đồ từ tổng lực sang hai gối đo.
3. Xem dòng R09 trong bảng. Phân biệt giá trị lực tại đỉnh với cảnh báo khi nhả tay. Mở phần cách tính để kiểm tra dấu của độ lệch.
4. Ghi lại nhận xét ở **Nhật ký**, kiểm tra **Tiến độ** và thực hành với [36 câu hỏi phản biện](luyen-tap.html). Câu hỏi dùng mốc dữ liệu gốc.
5. Muốn phân tích một loạt khác, sửa bản sao của [TN03.xlsx](data/TN03.xlsx), lưu rồi chọn **Nhập Excel**. Có thể xuất CSV ngay trên trang. Tệp Excel đã chọn được xử lý trong trình duyệt.

## Từ thiết kế đến hiện vật

| Cụm ép trên nộm | Khung và hai gối đo | Hộp điều khiển |
| --- | --- | --- |
| ![Gá bằng dây đai](assets/photos/setup.webp) | ![Nhìn ngang qua khe giữa hai tấm](assets/photos/z03.webp) | ![Bo điều khiển và mặt sau màn hình](assets/photos/z18.webp) |

Tấm đế và tấm ép bằng mica, cùng dày 5 mm, lần lượt rộng 140 × 140 mm và 120 × 120 mm. Hai gối đo tải đặt cách nhau 26 mm. Hai cảm biến màng ở bụng và ba cảm biến ở lưng ghi nhận vùng tiếp xúc. Cảm biến MPU-6050 theo dõi chuyển động, vi điều khiển ESP32-S3 chuyển bản ghi sang máy tính qua USB.

**Mô hình 3D thể hiện cụm ép.** Kích thước hai tấm và khoảng cách hai gối theo mục 2.2 của báo cáo. Dạng ngàm, linh kiện, đường dây và khoảng hở được dựng ước lệ từ ảnh. Hộp bên ngoài và vị trí trên nộm có ảnh đối chiếu. Nếu cần chế tạo, phải đo lại chi tiết và kiểm tra dung sai.

## Kết quả trên nộm

| Quan sát | Dữ liệu | Diễn giải |
| --- | --- | --- |
| Tổng lực tại đỉnh | 80,12 N trung bình trên 17 nhịp | Mô tả loạt ép ngày 21/12/2026 |
| Vị trí hợp lực | 14 lệch trái, 3 lệch phải | Cần tách ảnh hưởng của cách gá, độ nhạy hai kênh và thao tác |
| So sánh cặp | 8 trong 26 cặp lệch trái dấu khi chênh tổng lực không quá 5 N | Ngưỡng chọn sau đo. Các cặp có thể dùng chung nhịp |
| Tiếp xúc bụng | 17/17 nhịp ghi nhận tiếp xúc tại đỉnh | R09 có cảnh báo khi nhả, kênh phải xuống −1,02 N |
| Đối chứng không tải | 48 lần dưới −0,9 N khi bật Wi-Fi, 0 lần khi tắt lại, mỗi pha 5 giây | Nhóm chuyển sang USB. Cần thử lặp để giải thích nguyên nhân |
| Cây quyết định mẫu | Trung vị 1 µs sau 1.000 lượt trên ESP32-S3 | Đo thời gian xử lý một cây. Cảnh báo hiện do quy tắc phần mềm tạo ra |

**Giới hạn sử dụng.** Hai kênh lực đang chờ hiệu chuẩn. Chưa có kết quả về độ chính xác chấm kỹ thuật bằng AI, hiệu quả trên người học hoặc ngưỡng lực an toàn cho người thật. Dữ liệu chỉ phục vụ nghiên cứu trên nộm.

## Nhật ký và các mốc tiếp theo

| Thời gian | Công việc | Tình trạng trong hồ sơ |
| --- | --- | --- |
| Tháng 3–5/2026 | Thử cảm biến màng, thanh trượt và phương án hai gối | Đã ghi nhật ký |
| Tháng 6–10/2026 | Mô phỏng mạch, tách đọc tín hiệu khỏi vẽ màn hình | Đã ghi nhật ký |
| Tháng 11/2026 | Lắp cụm ép, sửa dây và gá lên nộm | Có ảnh thử lắp |
| 15–21/12/2026 | Kiểm tra R55, rà 268 nhịp cũ rồi ghi riêng 17 nhịp chính | Có dữ liệu trong báo cáo |
| Trước 17 giờ ngày 24/12/2026 | Chốt hồ sơ, lấy chữ ký, gửi Sở và lưu xác nhận | Kế hoạch |
| 25/12/2026–05/01/2027 | Chạy thử và chuẩn bị dự phòng. Chốt poster trước 05/01 | Kế hoạch |
| Trước 07/01 và các ngày 08–10/01/2027 | Hoàn tất bài nói, tổng duyệt, kiểm tra và dự thi tỉnh | Kế hoạch |

[Nhật ký chi tiết](docs/hanh-trinh.md) tách 15 bản ghi nghiên cứu khỏi 17 đầu việc chuẩn bị. Mục **Tiến độ** có thêm danh mục 7 biểu mẫu. Chỉ đánh dấu sau khi đã đối chiếu hồ sơ. Nhật ký mới và trạng thái được lưu trên thiết bị. Chọn **Sao lưu** để chuyển sang máy khác.

## Hướng nghiên cứu tiếp theo

- Dùng tải chuẩn kiểm tra riêng từng kênh và đo lại sau mỗi lần tháo, gá.
- So sánh vị trí hợp lực ước tính với vị trí đặt tải đã biết.
- Đánh giá bộ phân loại bằng nhãn độc lập và tách dữ liệu theo người tham gia. Chỉ triển khai nghiên cứu trên người học sau khi đủ điều kiện chuyên môn và đồng thuận.

**Nguồn.** Phụ lục IIIa, nhất là mục 2.2, Hình 3a–3e, Bảng 5–7 và mục 4.1–4.4. Phụ lục V và ảnh phần cứng HINHANH của dự án. Xem [10 tài liệu trong báo cáo và 3 kho mã gợi ý](docs/tai-lieu-tham-khao.md).

> Khi dùng trong CV hoặc portfolio, ghi đúng phần việc của từng người. Phân biệt công việc hướng dẫn, thiết kế thí nghiệm, chế tạo nguyên mẫu, xử lý dữ liệu và xây dựng ứng dụng. Không đính kèm phiếu ký, tên người tham gia hoặc nội dung trò chuyện.
