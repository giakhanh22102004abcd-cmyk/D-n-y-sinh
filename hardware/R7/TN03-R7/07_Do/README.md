# TN03 R7 • Phân tích một cú vỗ trên nộm

Đây là phần xử lý sau thu, chạy trên máy tính với Python 3.9 trở lên. Chương trình đọc CSV. Việc đọc ADC, kiểm tra hai bo đồng bộ, lưu bộ đệm trên M1 và điều khiển TFT thuộc khâu tích hợp phần cứng.

## Thử ngay

Trong thư mục này, mở Terminal hoặc PowerShell và chạy hai lệnh dưới đây. Trên máy dùng lệnh `python3` hoặc `py`, thay chữ `python` tương ứng.

```sh
python r7.py du_lieu_gia.csv
python test_r7.py
```

Tệp mô phỏng có tín hiệu rõ ở FM. Với cấu hình khóa, cả `vung`, `trung_moc` và `dinh_N` đều trả `null` (chưa đủ căn cứ). `bien_do_ma_adc` là hiệu mã lớn nhất và nhỏ nhất của từng kênh để dò lỗi. Tránh dùng các hiệu này để so sánh lực. Các phép thử phần mềm tạo số giả trong bộ nhớ, không có giá trị hiệu chuẩn máy.

## Giao tiếp với đầu thu

Mỗi CSV UTF-8 có đúng 1 dòng tiêu đề và 1.200 dòng dữ liệu. Dùng dấu phẩy và số nguyên thập phân có dấu.

```text
us,TL,TR,ML,MR,BL,BR,FT,FM,FB,status
```

- `us` là thời điểm thu theo µs, bước 250 µs tại 4.000 mẫu/s/kênh, lấy từ đồng hồ chung và số thứ tự khung đã kiểm tra. Cấm dùng giờ nhận USB hoặc tự chèn mẫu vào chỗ mất khung.
- Sáu kênh lực TL, TR, ML, MR, BL, BR lần lượt thuộc hàng trên, giữa, dưới. L và R là trái và phải khi nhìn từ sau nộm. FT, FM, FB là ba màng FSR cũ tại các vùng trên, giữa, dưới. Cả chín số là mã ADC thô 24 bit có dấu trong cùng khung. Đọc đồng bộ, kiểm tra lệch pha thực tế cả mạch lọc.
- `status` bằng 0 khi bình thường. Mọi giá trị khác 0 khóa kết quả. Đầu thu phải gắn cờ nếu lỗi kiểm tra khung, đồng bộ, cấu hình, tràn bộ đệm, cắt đỉnh hay phát hiện lỗi phần cứng.
- Với cửa sổ 300 ms, 200 mẫu đầu và 200 mẫu cuối phải ở trạng thái nghỉ. Một cửa sổ chỉ chứa một cú. Tách chuỗi thành từng lượt thật, giữ đầy đủ mẫu nghỉ. Hủy lượt nếu tay tì sẵn, dây đai kéo lệch, đệm trượt hoặc người tập ôm ép lên lưng.

## Lập hồ sơ tại bàn thử

Sao chép `khoa.json` thành `ho_so.json`. Giữ nguyên bản mẫu khóa. Dùng dấu chấm thập phân trong JSON. Từng phần `vi_tri` và `luc` cần một hồ sơ riêng.

1. **Nhận dạng.** Ghi `ma_lap` của đúng nộm, vị trí dán, lớp lót, nắp, từng màng, điện tử, cấu hình và phiên bản phần mềm. `ho_so` là mã biên bản thử có thể tra cứu. Điền `ngay`, `han_den` theo YYYY-MM-DD. Giữ `hz` bằng 4000. Đo lại sau mọi thay đổi đường truyền lực, vị trí, độ căng áo, gain hay bộ lọc.
2. **Từng kênh.** Đo `zero` là mã nền khi lắp đúng và không có tay tì. `nghi` là dung sai hai phía theo mã ADC. `cuc` là +1 cho tín hiệu tăng khi chịu lực, −1 khi giảm. `bien_adc` là hai giới hạn loại bỏ đã đo trước bão hòa của cảm biến, tầng analog và ADC. Thu hẹp theo giới hạn đến trước. Trần phần mềm là |mã| < 7.549.747 cho lực, < 6.490.000 cho FSR. Thử ngắt dây, chập dây và tác động riêng từng màng trước buổi đo. Một kênh phẳng suốt lượt bị từ chối. Dây hở vẫn có thể sinh nhiễu và cần được kiểm tra vật lý.
3. **Vị trí.** Đánh dấu mốc trên nộm theo bài tập do người hướng dẫn xác nhận. Nhập `moc` là `tren`, `giua` hoặc `duoi`. Để trống bằng `null` nếu chưa chọn. Gõ thử có đánh dấu vào từng vùng, ranh giới, ngoài mép, hai vùng cùng lúc và các mức tải. Đặt `nguong` riêng theo độ tăng mã đã đổi cực so với nền và `so_mau` là số mẫu liền nhau cần vượt hoặc bằng ngưỡng (tối thiểu 2). Đối chiếu với dữ liệu độc lập, báo số lượt nhận sai và số lượt chưa rõ. Nhiều vùng cùng báo, chạm quá ngắn hoặc nhiều đợt vượt ngưỡng đều trả chưa xác định. Nếu tấm chung truyền chéo không phân biệt được ba vùng, giữ khóa và sửa cơ khí. `trung_moc` chỉ so hàng phát hiện với hàng đặt trước. Ba màng không suy ra tọa độ bàn tay hay khẳng định đúng kỹ thuật cấp cứu.
4. **Lực.** Dùng đầu đo chuẩn lực động thích hợp, ghi đồng thời với hệ R7. Đo riêng từng A301 cùng bề mặt tỳ tương ứng. Lập bảng `delta_N` dạng `[[0,0],[mã_1,N_1],[mã_2,N_2],…]` cho từng kênh. Trục mã là chênh lệch so với nền sau đổi cực. Hai trục phải tăng nghiêm ngặt. Cần ít nhất hai mức khác 0 và đủ điểm phủ dải cần dùng. Một kênh lực chuẩn tổng không thể tự phân bổ thành sáu bảng riêng. Tránh chia đều lực, suy từ khối lượng rơi hay dùng số danh định trên cảm biến.
5. **Thử cả cụm.** Dùng các lượt độc lập với những lượt dựng bảng. So đỉnh từ R7 với đầu chuẩn động tại nhiều điểm, độ rộng xung, độ mạnh và điều kiện gá. Ghi số lượt thử, độ lệch, độ phân tán, tỷ lệ từ chối, độ không đảm bảo chuẩn và sai số theo vùng. Kiểm tra ảnh hưởng độ trễ, trôi, bão hòa và lực đi vòng qua viền hoặc chặn. Chỉ dùng khi sai số phù hợp tiêu chí đề ra trước. Nếu quan hệ động không cho phép nội suy đơn trị hoặc còn tùy mạnh vào lịch sử tải, giữ khóa.
6. **Dải hiệu lực.** `dinh_N` và `rong_nua_dinh_ms` là cặp cận dưới và trên đã đối chứng của đỉnh tổng và bề rộng xung tại nửa đỉnh. `phat_hien_N` là ngưỡng tách xung lớn hơn nhiễu nền và nhỏ hơn nửa cận dưới của đỉnh. `sai_so_lon_nhat_da_thu_N` là sai số tuyệt đối lớn nhất quan sát trên tập kiểm tra, không bảo đảm sai số của lượt tiếp theo.
7. **Mở từng phần.** Chỉ đặt `da_kiem_dinh` thành `true` trong phần có biên bản đạt và còn hạn. Đây là cờ xác nhận của người phụ trách thử nghiệm, không phải chứng nhận đo lường. Chỉ đặt thêm `luc.xac_nhan_toan_cum` thành `true` sau khi mục 5 đạt. Chương trình kiểm tra cấu trúc hồ sơ và mã lắp do người dùng khai báo, không thể xác thực việc thử hoặc tự kiểm tra cảm biến gắn đúng số sê-ri.

Ví dụ cú pháp sau khi có hồ sơ tương ứng, thay mã và tên tệp cho đúng lượt đo.

```sh
python r7.py luot_001.csv --config ho_so.json --ma-lap MA_LAP_DA_DOI_CHIEU
```

## Ý nghĩa kết quả

Mốc nền là trung vị 200 mẫu đầu sau kiểm tra tì và dao động. Với mỗi thời điểm, nội suy tuyến tính từng kênh, đưa phần nhiễu âm nhỏ về 0 và cộng cả sáu giá trị đồng thời. Lấy cực đại của chuỗi tổng. Tránh cộng sáu đỉnh xảy ra ở sáu thời điểm khác nhau. Tấm chung có thể phân phối tải sang nhiều hàng, nên vị trí được lấy độc lập từ ba FSR.

`dinh_N` là ước tính đỉnh thành phần vuông góc truyền qua cụm đo, chỉ trong cấu hình và dải đã xác nhận. Chương trình giữ trống khi thiếu chuẩn, tín hiệu lỗi, vượt bảng, nhiều xung tách rời, bề rộng tại nửa đỉnh dưới 4 mẫu hoặc ngoài khoảng thử, nhiều vùng chạm, hoặc đỉnh rơi ngoài khoảng chạm. Vùng chạm đã kiểm chứng vẫn có thể được hiển thị khi riêng phần đo lực bị khóa. Số lẻ lưu trong JSON phục vụ xử lý dữ liệu, cần làm tròn theo độ không đảm bảo khi báo cáo. Không dùng để đặt ngưỡng lực sơ cứu trên người.
