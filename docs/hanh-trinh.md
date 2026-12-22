# Hành trình phát triển TN03

M1 bắt đầu từ một câu hỏi trong buổi tập sơ cứu trên nộm người lớn. Nếu cả hai lần ép đều làm nút mô phỏng dị vật bật ra, làm sao biết lần nào lực dồn sang trái, lần nào lực dồn sang phải?

Ngày 21/12/2026, nguyên mẫu đã ghi được một ví dụ cụ thể. Hai nhịp R03 và R10 chỉ chênh **4,94 N** về tổng lực, nhưng gối chịu tải lớn hơn đã đổi bên. Có thể [xem phép tính từ bảng đo](phuong-phap.md) để kiểm tra kết quả này.

## Từ ý tưởng đến nguyên mẫu

Các mốc dưới đây theo **Nhật ký nghiên cứu, Phụ lục V, mục II**, gồm 15 bản ghi từ tháng 3 đến tháng 12/2026. Số trang dẫn chiếu là số in ở chân trang báo cáo IIIa.

### Tháng 3 đến tháng 5 năm 2026 · Chọn cách đo

| Ngày | Thử nghiệm và quyết định |
|---|---|
| 10/03 | Xác định yêu cầu gắn thiết bị bên ngoài nộm bằng dây đai để có thể tháo lắp mà không khoan cắt. |
| 25/03 | Đặt một cảm biến màng dưới tay. Khi ép mạnh, số đọc nhanh chạm giới hạn. Một số đo duy nhất cũng không cho biết lực dồn về bên nào. |
| 14/04 | Thử một cảm biến lực kèm thanh trượt. Lực xiên làm thanh trượt dễ kẹt. Chuyển sang hai gối đo song song, cách nhau 26 mm. |
| 12/05 | Vẽ khung gồm hai tấm mica, bốn ngàm định hướng và bốn bu lông giới hạn hành trình để bảo vệ cảm biến. |

Cảm biến màng vẫn có ích để phát hiện tiếp xúc. M1 giao việc đo lực cho hai gối chịu tải và dùng năm cảm biến màng để theo dõi vùng chạm. Xem IIIa, mục 2.1 và 2.2, trang 2–3.

### Tháng 6 đến tháng 10 năm 2026 · Kiểm tra mạch và phần mềm

| Ngày | Thay đổi trên thiết kế |
|---|---|
| 15/06 | Lập sơ đồ dây, mô phỏng mạch và kiểm tra phép tính ở hai giới hạn số đọc cảm biến. |
| 18/07 | Tách tác vụ đọc cảm biến khỏi tác vụ vẽ màn hình để giảm nguy cơ gián đoạn khi hiển thị. |
| 16/08 | Bổ sung điều kiện nhận biết khi chỉ vỗ nhẹ hoặc mất tín hiệu, tránh báo đạt khi thiếu dữ liệu. |
| 24/09 | Chuẩn bị lưu hệ số cân chỉnh trong bộ nhớ và tập hợp linh kiện. Việc lưu hệ số chưa xác nhận độ chính xác của cảm biến. |
| 18/10 | Rà soát các mặt kín trong bản vẽ in 3D và đối chiếu thiết kế với giải pháp đã công bố. |

Xem IIIa, Hình 4 và Bảng 2, trang 4–5.

### Tháng 11 năm 2026 · Gá thử M1

| Ngày | Minh chứng chế tạo |
|---|---|
| 16/11 | Cắt hai tấm mica dày 5 mm, in ngàm và hàn mạch nối với hộp điều khiển. |
| 24–25/11 | Dùng đồng hồ đo để tìm chỗ chạm mạch và sửa dây màn hình, dây cảm biến đấu nhầm. |
| 26/11 | Gá thử trên nộm và áo tập. Màn hình phản ánh thay đổi trạng thái khi ép thử. |

Ảnh ở Hình 2, Hình 3 và các nhóm 3a–3e cho thấy cả cấu hình lắp trên nộm lẫn cấu tạo bên trong. Hình 7a trích ba khung từ video phần cứng ngày 02/12/2026. Hình 7b phân biệt giao diện phát lại và màn hình mô phỏng.

## Tháng 12 năm 2026 · Từ bản ghi thử đến loạt đo chính

### 15/12 · R55 giúp kiểm tra phép tính

Trong 461 bản tin R55, hai thời điểm 21,953 và 22,266 giây có tổng lực 124,11 và 125,31 N. Hiệu lực hai bên đổi dấu. Do mức nền chưa xác định và người thử báo chưa ép, dự án chỉ dùng đoạn này để minh họa công thức. Hai thời điểm ấy không được tính vào 17 nhịp đo chính.

### 19/12 · Chẩn đoán tín hiệu

Đợt rà lỗi gồm 386 mẫu nền, 735 bản tin kiểm tra tiếp xúc và 268 nhịp cũ. Có 266 nhịp mà giá trị quán tính đứng yên, 47 nhịp thiếu tín hiệu bụng tại đỉnh và 215 nhịp có độ lệch âm. Một nhịp có thể thuộc nhiều nhóm. Nhật ký ghi nhận đầu cắm lỏng và mặt đệm cong nhẹ. Dự án bổ sung cảnh báo mất cập nhật và kiểm tra lại cơ cấu gá.

**Hai con số 17 có ý nghĩa khác nhau.** Hình 12 của IIIa đánh dấu 17 nhịp vượt vùng theo dõi trong bộ 268 nhịp cũ. Bảng 6 ghi 17 nhịp mới của ngày 21/12. Hai tập dữ liệu được phân tích riêng.

### 21/12 · Chọn cấu hình và đo trên nộm

Trong phép đối chứng không tải, kênh phải sụt dưới −0,9 N 48 lần trong 5 giây bật Wi-Fi. Khi tắt lại, số lần sụt trong 5 giây tiếp theo là 0. Dự án chọn truyền qua USB, đo nền 30 giây rồi ghi 17 nhịp ép trên nộm. Cả 17 nhịp có tín hiệu bụng tại đỉnh. R09 vẫn được giữ cùng cảnh báo ở pha nhả.

Cùng ngày, phép thử cây quyết định mẫu trên vi điều khiển đã cho số đo thời gian chạy. Độ chính xác phân loại của AI và tác động của phản hồi đối với người học vẫn là câu hỏi nghiên cứu. Xem IIIa, mục 3.1–3.3 và 4.1–4.4, trang 7–11.

## Lịch chuẩn bị dự thi cấp tỉnh

Bảng này tóm lược 17 đầu việc trong trang **Tiến độ** của sổ TN03.xlsx, dòng 9–25, theo lịch dự thi năm học 2026–2027 do dự án cung cấp. Đây là mốc công việc dự kiến. Việc nộp hồ sơ, hoàn thành từng đầu việc và kết quả dự thi cần có xác nhận riêng.

| Mốc theo lịch | Việc cần hoàn thành |
|---|---|
| Trước 17 giờ ngày 24/12/2026 | Hoàn thiện báo cáo, đối chiếu số liệu, kiểm tra phụ lục và minh chứng, hoàn tất biểu mẫu và chữ ký, gửi hồ sơ cho Sở, lưu xác nhận gửi hoặc nhận. |
| 25/12/2026 đến hết 05/01/2027 | Hoàn thiện sản phẩm và mô hình, kiểm tra thiết bị, chạy thử, chuẩn bị phương án dự phòng. |
| Trước 05/01/2027 | Chốt số liệu, hoàn thiện poster và nội dung trưng bày. |
| Trước 07/01/2027 | Hoàn thiện bài thuyết trình và bộ câu hỏi phản biện. |
| 08/01/2027 | Tổng duyệt theo tình huống thi thật. |
| 09/01/2027 | Kiểm tra hồ sơ, thiết bị, vật tư và hậu cần. |
| 10/01/2027 | Dự thi cấp tỉnh theo lịch. |

**Mốc 05/01 có hai công việc riêng.** Poster và số liệu cần chốt trước ngày này. Đợt chạy thử thiết bị kéo dài đến hết ngày 05/01.

## Việc còn cần kiểm chứng

- Hiệu chuẩn hai kênh bằng tải đã biết và đo lại sau khi tháo, gá thiết bị.
- Kiểm tra đầu nối cảm biến quán tính và đối chiếu vị trí hợp lực với mốc đặt tải thực.
- Thu nhãn độc lập để kiểm tra AI và đánh giá việc học theo một đề cương có phê duyệt, đồng thuận phù hợp.

Các mục trên chưa có ngày hoàn thành được xác nhận. [Phương pháp đo và giới hạn](phuong-phap.md) trình bày tiêu chí kiểm tra từng phần.
