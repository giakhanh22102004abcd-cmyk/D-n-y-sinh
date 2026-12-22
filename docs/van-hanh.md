# Hướng dẫn vận hành và cập nhật TN03

[Quay lại trang dự án](../README.md)

## Mở ứng dụng

Giải nén cả thư mục, mở `index.html` bằng Chrome, Edge, Firefox hoặc Safari hiện đại. Các đường dẫn tài nguyên đều tương đối. Nếu trình duyệt hạn chế tệp cục bộ, chạy lệnh sau tại thư mục gốc với Python 3 rồi mở [trang trên máy này](http://127.0.0.1:8765/).

```sh
python -m http.server 8765 --bind 127.0.0.1
```

Có thể tạo một bản duy nhất bằng `python tools/offline.py TN03-3D.html`. Tệp này chứa cả dữ liệu mẫu, bộ ảnh, bảng Excel và mô hình. Các đường dẫn ra tài liệu tham khảo và GitHub vẫn cần Internet.

## Xem 3D và ảnh

Mô hình WebGL dùng đơn vị mm. GLB dùng mét, gồm sáu nhóm có tên, có thể mở trong Blender bằng **File → Import → glTF 2.0**. Trong ứng dụng, kéo mô hình để xoay. Dùng nút kính lúp để điều chỉnh kích thước. Chọn một bộ phận để đối chiếu với ảnh thực tế. Chế độ **Xem riêng 3D** ẩn các nhóm còn lại. Nếu WebGL bị chặn, trang hiển thị hai ảnh kết xuất cố định và giữ nguyên phần tra cứu.

Hai tấm mica và khoảng cách tâm gối theo báo cáo. Các chi tiết ước lệ gồm đường kính lỗ, bước ren, kích thước dầm, gá đỡ, bo mạch và dây. Mặt cắt khi tách lớp chỉ minh họa thứ tự. Đầu dây biểu diễn hướng đi. Không dùng để đấu mạch hay gia công trực tiếp. Thay đổi cánh tay đòn trong Excel chỉ cập nhật phân tích. Hình học vẫn theo nguyên mẫu M1.

| Phím | Chức năng |
| --- | --- |
| 1 đến 6 | Chuyển trang theo thứ tự menu |
| E, G | Nhập Excel hoặc mở thư viện ảnh |
| T, F | Tách lớp hoặc phóng đầy màn hình |
| Các mũi tên, +, −, 0 | Khi chọn vùng 3D, xoay, thu phóng và đặt lại góc nhìn |
| ←, →, Esc | Chuyển ảnh, đóng hộp thoại hoặc thu gọn mô hình |
| ? | Xem phím tắt |

## Đọc dữ liệu và cập nhật kết quả

- Sao chép `data/TN03.xlsx` ra ngoài kho. Chỉ sửa ô vàng. Giữ mã nhịp, thứ tự dòng và tên trang. Chọn **Nhập Excel** mỗi lần cần xem phiên bản đã lưu. Ứng dụng không kết nối trực tiếp phần cứng và không ghi vào bảng Excel hay tệp PowerPoint.
- Trang **Poster** dùng C10:D26 cho hai lực, E10:E26 cho tiếp xúc 0/1. Nhập từ 2 đến 17 nhịp. Muốn bỏ một nhịp, để trống cả hai lực. B30:C30 chọn hai mã khác nhau còn đủ lực. H30 là khoảng cách từ tâm tới một gối. Hàng 34 dành cho Wi-Fi, hàng 38 cho phép thử tốc độ và cảnh báo. F38 bằng 0 khi không có cảnh báo. G38 là ngày đo.
- Trang **Goc** giữ số liệu Bảng 6. Trang **Thuyet_trinh** có độ lệch chuẩn, ngưỡng ghép cặp D5 và các tham số kế hoạch. Tiêu đề và hạn công việc đọc từ C9:D25 của **Tiến độ**. Các ghi chú cá nhân và danh tính trong Excel không được dùng để hiển thị.
- Trang web tính từ ô đầu vào theo phương pháp của báo cáo. Các công thức Excel tùy chỉnh không được chạy trên trang web. Ảnh, nhật ký nghiên cứu gốc và bài luyện phản biện phản ánh hồ sơ ban đầu. Dữ liệu nhập chỉ có tác dụng ở phiên mở hiện tại. Chọn **Về bản gốc** để khôi phục.
- Mục **Tiến độ** và **Nhật ký** ghi dữ liệu cá nhân trong localStorage theo trình duyệt. Trước khi đổi máy, đổi đường dẫn tệp hoặc xóa dữ liệu trình duyệt, chọn **Sao lưu** rồi **Khôi phục** trên máy mới. Bản sao JSON lưu phần ghi chép và các lần đánh dấu, không lưu Excel. Chỉ lưu bản sao ở nơi riêng tư. Nếu dùng chung máy, mở hồ sơ trình duyệt riêng cho từng người.
- Khi chốt một đợt mới, ghi ngày đo, thiết bị, cách gá, bước trừ bì, thay đổi, kết quả, nguyên nhân loại nhịp và giới hạn. Kiểm tra sai số, quy ước dấu và nguồn minh chứng trước khi thay dữ liệu mẫu. Cập nhật có kiểm soát cả bảng mẫu, `data/sample.js`, mô tả và kiểm thử của phiên bản mới. Không đưa tệp làm việc cá nhân hoặc hồ sơ có chữ ký lên kho.

## Phát triển và kiểm thử

Mã giao diện nằm trong `assets/app.js`, phép đọc bảng ở `assets/workbook.js`, hình học ở `assets/model.js`, góc nhìn và tách nhóm ở `assets/scene.js`. Dữ liệu văn bản nằm trong `data/`. Không cần cài Node để dùng website.

Nếu cần dựng lại thư viện và GLB, chạy với Node.js 20 trở lên ở thư mục gốc.

```sh
npm install --no-save --package-lock=false three@0.160.1 esbuild@0.25.12
npx esbuild tools/three-entry.js --bundle --format=iife --global-name=THREE --minify --outfile=assets/vendor/three.min.js
node tools/build-m1.mjs
```

Công cụ xuất đọc lại GLB và kiểm tra số lưới, tam giác và kích thước. Khi thay hình học, cần kết xuất lại `assets/m1-0.webp` và `assets/m1-1.webp` cho chế độ không có WebGL. Bản hiện tại có 321 lưới và 44.220 tam giác.

Kiểm tra với Python và Chromium. Kịch bản dùng cổng cục bộ tạm thời, kiểm tra nhập dữ liệu, tải CSV, lấy lại nhật ký và bố cục từ điện thoại đến máy tính.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/smoke.py
```

## Nguồn mã và quyền chia sẻ

- Three.js r160 và các tiện ích đi kèm · [MIT](../assets/vendor/Three-LICENSE.txt).
- JSZip 3.10.1 · bản quyền MIT trong [workbook.js](../assets/workbook.js).
- Biểu tượng Lucide · [giấy phép](../assets/vendor/Lucide-LICENSE.txt). Phông Be Vietnam Pro · [SIL OFL 1.1](../assets/fonts/OFL.txt).
- Ảnh và số đo do dự án cung cấp. Trong kho chỉ có bản hình giữ trọn khung và bỏ siêu dữ liệu, không có ảnh chụp đoạn chat hay văn bản có chữ ký. Kho riêng tư yêu cầu quyền truy cập. Trước khi chia sẻ công khai, kiểm tra lại quyền sử dụng ảnh, dữ liệu và đóng góp của từng thành viên.
