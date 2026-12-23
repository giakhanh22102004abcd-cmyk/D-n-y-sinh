# TN03 · Đối chiếu minh chứng của M1

M1 đo lực khi tập ép bụng trên nộm. Loạt đo ngày 21/12/2026 cho thấy **hai nhịp có tổng lực gần nhau vẫn có thể dồn lực về hai phía khác nhau**.

## Kiểm tra hai nhịp trong một phút

1. Mở [Phụ lục IIIa, Bảng 6](docs/bao-cao.pdf#page=11) và tìm R03, R10 trong [bảng 17 đỉnh lực](data/bang-6.csv). Trong [Excel](data/TN03.xlsx), xem `Goc` dòng 8 và 15.
2. So cột `total_N`. R10 cao hơn R03 đúng **69,56 − 64,62 = 4,94 N**. Do làm tròn từng cột, tổng hai lực hiển thị có thể lệch 0,01 N.
3. So cột `ex_mm`. R03 lệch phải +5,16 mm, R10 lệch trái −6,29 mm. Hai vị trí cách nhau **5,16 − (−6,29) = 11,45 mm**. Đây là khoảng cách giữa hai vị trí hợp lực. Chưa đo độ dịch chuyển bàn tay.

Mỗi gối đo cách tâm 13 mm. Khi tấm gần cân bằng, độ lệch tính theo mm bằng `13 × (lực phải − lực trái) / tổng lực`. Xem [Hình 5 và mục 2.3.2](docs/bao-cao.pdf#page=6) cùng [phép tính ở mục 4.1](docs/bao-cao.pdf#page=12).

## Nguồn và phạm vi từng kết quả

Số trang PDF tính cả bìa và mục lục.

| Phép thử | Kết quả | Nguồn và giới hạn |
|---|---|---|
| Đợt thử 15 và 19/12/2026 | R55 gồm 461 bản tin kiểm tra phép tính. Đợt 19/12 có 735 bản tin về tiếp xúc và 268 nhịp rà lỗi. | [Bảng 3](docs/bao-cao.pdf#page=8) và [mục 3.2](docs/bao-cao.pdf#page=10). Không gộp vào 17 nhịp ngày 21/12. |
| 17 nhịp ngày 21/12/2026 | Tổng lực trung bình 80,12 N. Có 14 nhịp lệch trái và 3 nhịp lệch phải. | [Bảng 7, mục 4.2](docs/bao-cao.pdf#page=12). Còn dùng hệ số mặc định, chưa thể quy độ lệch cho người tập. |
| Nhịp R09 | Khi tổng lực đạt đỉnh, kênh phải ghi 23,09 N. Lúc nhả tay, kênh này xuống −1,02 N và máy báo lỗi. | [Hình 13 và đoạn dưới Bảng 6](docs/bao-cao.pdf#page=11). CSV chỉ chứa số đo tại đỉnh. Cảnh báo nằm ở `Poster!D38:F38` trong Excel. |
| Wi-Fi trên bo ngày 21/12/2026 | Trong bốn pha không tải, mỗi pha 5 giây, kênh phải sụt dưới −0,9 N 48 lần lúc bật Wi-Fi và 0 lần ở cả ba pha tắt. | [Hình 8–9, mục 3.1](docs/bao-cao.pdf#page=9). Chưa xác định cơ chế nhiễu. |
| Tốc độ xử lý ngày 21/12/2026 | ESP32-S3 chạy cây quyết định mẫu 1.000 lần, trung vị 1 µs mỗi lần. | [Bảng 5](docs/bao-cao.pdf#page=10). Chưa đo độ trễ toàn hệ thống hay độ chính xác phân loại của AI. |
| Cảm biến góc | Cả 17 nhịp ngày 21/12 đều có cảnh báo `MPU_FAULT`. | [Báo cáo tiến độ 22/12, trang 3](docs/tien-do-22-12.pdf#page=3). Báo cáo chưa dùng góc nghiêng hay độ lún để đánh giá thao tác. |

## Phân biệt hai cấu hình

- **Tháng 11/2026** · [BC-TN03, mục 3.1.1](docs/bc-tn03.pdf#page=5) mô tả đế 145 × 145 × 5 mm, bu lông M5 × 35 mm và ống chặn PETG dài 14,5 mm. [Hình 4a](docs/bc-tn03.pdf#page=6) là nguồn cho [phim 19 giây minh họa tháo và ráp chốt M5](media/chot.mp4?v=oc6). [Mục 3.2.1](docs/bc-tn03.pdf#page=8) ghi hai dầm chung một kênh HX711 nên chỉ biết tổng lực.
- **Tháng 12/2026** · [Phụ lục IIIa, mục 2.2](docs/bao-cao.pdf#page=4) mô tả đế 140 × 140 × 5 mm, hai gối cách nhau 26 mm và năm vùng tiếp xúc. [Bảng 6](docs/bao-cao.pdf#page=11) ghi riêng hai lực. Hồ sơ chưa ghi thời điểm tách kênh.
- **Đối chiếu kích thước** · Theo [phiếu cắt ngày 19/11](docs/lap-rap.pdf#page=2), đế rộng 140 mm. Cần đo lại trên máy để xác nhận. Bảng kích thước [26 mẫu 3D](docs/thiet-bi.html#stl) gồm nhiều phương án thiết kế.

## Đối chiếu chi phí

- **Dự toán tháng 11** · Trong [chín khoản linh kiện](data/du-toan.csv), cộng dòng 1–6 được 330.000 đồng, dòng 7–9 được 450.000 đồng. [Bảng 4 của BC-TN03](docs/bc-tn03.pdf#page=8) ước tính **780.000 đồng**, chưa gồm thân nộm.
- **Mua hàng** · Cộng số tiền cuối mỗi đơn trong [23 đơn hàng](docs/chi-phi.html#don-hang) được **1.569.362 đồng**, gồm cả dụng cụ và vật tư mua theo gói. [15 ảnh lịch sử mua hàng](docs/don-hang.pdf) không thay thế hóa đơn thuế.
- **Giá một bộ M1** · Cần kiểm kê linh kiện thực lắp và bổ sung chứng từ cho các khoản như cắt mica, in 3D. [10 khoản cần đối chiếu](docs/chi-phi.html#can-bo-sung) · [Bảng kê Excel](data/chi-phi.xlsx).

## Đối chiếu đường tín hiệu

Trong [phim nguyên mẫu dài 24 giây](https://giakhanh22102004abcd-cmyk.github.io/tn03/#phim-that), dừng ở 00:10 để tìm cáp dẹt. Cảnh quay thực tế kéo dài 17 giây, bắt đầu ở 00:03. Lời thuyết minh tiếng Việt thay cho âm thanh hiện trường. Dùng [Hình 3d và 3e](docs/bao-cao.pdf#page=5) để lần theo cáp qua bo trung gian. Từ 00:45, [bản tin y sinh](https://giakhanh22102004abcd-cmyk.github.io/tn03/#ban-tin) minh họa lần lượt dây hai gối đo, dây cảm biến chạm, cáp dẹt và dây màn hình.

Xem [đường dây và hộp hiển thị](docs/thiet-bi.html#hop) trong [bộ 15 ảnh có chú thích](docs/anh-thiet-bi.pdf). Đối chiếu với [ảnh 05 và 06 trước khi bọc đệm](docs/lap-rap.pdf#page=1) để tìm đầu nối cáp dẹt và bo trong hộp.

Mở [mô hình đã tách dây](https://giakhanh22102004abcd-cmyk.github.io/tn03/?day=1#cau-tao) để so vị trí các cụm với ảnh. Nút **Tách dây** và thao tác tách hết các lớp đều tách dây khỏi cụm. Dùng **Nối dây** để xem các kết nối hoặc **Ráp lại** để xem cả máy. Màu và đường đi dây trên mô hình chỉ minh họa chức năng. Ảnh không đủ để xác định sơ đồ chân điện.

## Dữ liệu trên trang web

**Phát 17 nhịp** dùng các đỉnh đã lưu. [Mã phát lại](assets/live.js) đặt khoảng cách 1,4 giây để trình diễn. CSV thiếu mốc thời gian nên không cho biết nhịp độ thực tế. [Giao diện USB](docs/ket-noi-m1.pdf#page=2) đã được thử bằng cổng mô phỏng, chưa xác minh với M1 vật lý.

**Chỉ dùng trên nộm.** Ghi chú “Đủ lực & chạm” trong CSV không xác lập ngưỡng an toàn trên người. [Mục 4.4](docs/bao-cao.pdf#page=13) nêu các phép hiệu chuẩn còn thiếu. [Thử nghiệm trên người học](docs/bao-cao.pdf#page=7) mới là kế hoạch.

## Đối chiếu hồ sơ dự thi

- [IIIa · 15 trang](docs/bao-cao.pdf) ghi 17 nhịp đo trên nộm. Bản tóm tắt IIIb ghi 17 người tham gia, trong khi [IIIa, trang 7](docs/bao-cao.pdf#page=7) ghi chưa triển khai đánh giá trên người học. Tạm ngừng dùng bản IIIb này để nhà trường đối chiếu với dữ liệu gốc.
- [Poster điện tử · 4 trang](docs/poster.pdf) đã ghi lĩnh vực Vật lý kỹ thuật. [Ba tấm in](docs/poster-in.pdf) dùng cho trưng bày. [Bản nháp đối chiếu](docs/poster-doi-chieu.pdf) còn chờ nhà trường xem xét.
- [Danh mục hồ sơ](docs/the-le.html#ho-so) · [Ẩn danh](docs/the-le.html#an-danh) · [Công cụ và hỗ trợ](docs/the-le.html#khai-bao) · [Văn bản cuộc thi](docs/the-le.html#van-ban)
