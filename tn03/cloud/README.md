# Phòng kỹ thuật M1

[Trang chủ TN03](https://tn03-kiem-tra-m1.ai-fafe.chatgpt.site/tn03/) · [Phân tích phiếu](https://tn03-kiem-tra-m1.ai-fafe.chatgpt.site/phong-ky-thuat) · [Trạm đo 3D](https://tn03-kiem-tra-m1.ai-fafe.chatgpt.site/tram?kiemtra=1#theo-doi) · [Mô phỏng M1 ngừng truyền](https://tn03-kiem-tra-m1.ai-fafe.chatgpt.site/tram?kiemtra=dung) · [Dữ liệu kiểm tra](../docs/du-lieu-kiem-tra.html)

Bấm logo TN03, chọn **Trang chủ** hoặc nhấn **Alt + H** để về trang chính. Trạm mở trang chính ở thẻ mới khi đang đo hoặc còn dữ liệu USB. Phím tắt tạm ngừng trong các ô nhập liệu và hộp thoại.

Phòng kỹ thuật dùng quyền truy cập của chủ dự án. Trạm chỉ đọc cổng trên máy tính nối với M1. Dữ liệu được chuyển giữa hai thẻ cùng nguồn trong trình duyệt khi chọn phân tích. Máy chủ chỉ nhận phiếu và các ca cùng dấu hiệu sau khi người dùng xác nhận gửi. Không ghi nội dung phiếu vào cơ sở dữ liệu. Các ca đã sửa được lưu trên trình duyệt đang dùng.

Mã nguồn dùng chung bộ phân tích, hướng dẫn và mô hình của TN03. Từ thư mục này, `python3 shared.py` tạo Worker ESM tại `worker/index.js`. Kiểm tra độc lập bằng `node check.mjs`. Sau khi cài jsdom, chạy `npm test` để kiểm tra trạm, luồng chuyển phiếu và tình huống gián đoạn USB. Trang chính mở ở `/tn03/`. Trạm đo dùng `/tram` và phòng kỹ thuật dùng `/phong-ky-thuat`. Đường dẫn cũ `/?nhan=1` vẫn nhận phiếu từ trạm.

Khi chạy `npm run dev`, máy chủ đọc ảnh, phim, tài liệu và mô hình từ thư mục dự án. Trên đám mây, các tệp lớn nằm trong kho R2 riêng với binding `BUCKET`. Khóa mỗi tệp là `tn03/` ghép với SHA-256 dạng hex của nội dung. Khi thay các tệp này, cần đồng bộ kho trước khi triển khai Worker. Máy chủ hỗ trợ yêu cầu theo khoảng byte để tua phim.

Đầu vào phân tích gồm mã phiếu, thời điểm gián đoạn hoặc thời điểm tạo phiếu, loại nguồn, số đếm, điện áp nếu có và dấu hiệu có cấu trúc. Mẫu minh họa, báo nguy hiểm, số đo nguồn đã cũ, ca thiếu dữ liệu hoặc nhiều dấu hiệu không tham gia học. Dữ liệu do người phụ trách xác nhận, không có chữ ký chứng thực từ máy. Kết quả chạy lại phản ánh nhãn mới nhất theo thứ tự ghi, không phải tỷ lệ chính xác ngoài thực địa.

Bản xem nhanh của Thông tư 84 có đủ 27 trang, dùng để đọc. Bản có chữ ký số được lưu nguyên byte trong hai phần ở `originals`. Khi đóng gói, hệ thống ghép theo thứ tự 0, 1 và kiểm tra SHA-256 trước khi phục vụ bản gốc riêng. Giá trị băm kiểm tra tính toàn vẹn của tệp được cung cấp, không chứng nhận thẩm quyền người ký.
