# M1 · Bản tin chẩn đoán qua USB, phiên bản 1

**Đề xuất cho người phát triển phần cứng.** Web đã có bộ đọc `#M1DIAG`. Chưa có bằng chứng mọi bo M1 đang dùng đều có mạch đo và chương trình phát các bản tin này. Dữ liệu D5 thông thường không đo điện áp, dòng điện, nhiệt độ hay độ thông mạch của từng giắc.

Nếu có khói, nóng bất thường hoặc mùi khét, **dừng dùng ngay, tránh chạm vào máy và chỉ ngắt nguồn khi an toàn**. Nếu có khói hoặc lửa, rời nơi nguy hiểm và gọi 114 tại Việt Nam từ nơi an toàn. [Xem hướng dẫn an toàn và căn cứ kỹ thuật](kiem-tra-loi.html#an-toan).

## Cách truyền

Bo gửi `#M1DIAG,1,MÃ,GIÁ_TRỊ` qua cùng cổng USB đang truyền số đo. Mỗi bản tin chiếm một dòng ASCII, tối đa 192 ký tự, kết thúc bằng LF hoặc CRLF. Dùng chữ hoa, dấu phẩy và không chèn khoảng trắng. Giữ nguyên các dòng số đo hiện có. Web chỉ đọc, không gửi lệnh thử tải, bật nguồn hay điều khiển bo.

Các ví dụ dưới đây là **dữ liệu giả lập**. Mỗi dòng minh họa một tình huống độc lập.

```text
#M1DIAG,1,OPEN,IDC_IN
#M1DIAG,1,NO_ACK,MPU6050
#M1DIAG,1,VDD_MV,2870
#M1DIAG,1,CLEAR,IDC_IN
```

Dòng đầu khoanh vùng giắc IDC phía mạch đọc. Mạch hở có thể do giắc chưa gài, dây đứt hoặc tiếp điểm hỏng. Nếu phép đo chỉ xác định được cả tuyến, chọn `IDC`. Chỉ dùng `IDC_IN` hay `IDC_OUT` khi bo có thể phân biệt hai đầu.

## Mã và bằng chứng cần có

| Mã | Giá trị | Khi nào bo có thể gửi? |
| --- | --- | --- |
| `OPEN` | Mã vị trí | Phép kiểm tra điện phát hiện hở mạch ở vị trí đó. Một số đo bằng 0 chưa đủ căn cứ. |
| `NO_ACK` | Mã vị trí | Mô-đun được truy vấn có cơ chế xác nhận nhưng không phản hồi. Cần kiểm tra cả nguồn, địa chỉ và đường truyền. |
| `VDD_MV` | Số nguyên 0–9999, đơn vị mV | Có phép đo hợp lệ tại VDD33 của mô-đun ESP32-S3-WROOM-1/1U. Không gửi số 0 thay cho dữ liệu thiếu. |
| `HOT` | Mã vị trí | Cảm biến hoặc mạch bảo vệ báo quá nhiệt tại vùng được theo dõi. |
| `OVER_CURRENT` | Mã vị trí | Mạch giám sát báo quá dòng trên nhánh tương ứng. |
| `CLEAR` | Mã vị trí | Bo đã kiểm tra lại và **mọi** tình trạng `OPEN` và `NO_ACK` tại đúng mã vị trí đó đều đã hết. |

Với `VDD_MV`, viết số thập phân nguyên không dấu, không thêm số 0 ở đầu, không kèm đơn vị. Các mã khác dùng một trong các vị trí sau.

| Cụm | Mã vị trí |
| --- | --- |
| Nguồn và điều khiển | `USB` đầu USB-C, `ESP` bo ESP32-S3, `VDD33` đường nguồn mô-đun |
| Gối đo lực | `F1` trái, `F2` phải, `HX711` mạch đọc |
| Cảm biến | `FSR_IN` màng trong, `FSR_UP` màng lên, `MPU6050` bo quán tính, `PRESSURE` bo áp suất nếu có |
| Cáp dẹt | `IDC` cả tuyến, `IDC_IN` phía mạch đọc, `IDC_OUT` phía hộp |
| Hiển thị và âm thanh | `TFT` bó dây màn hình, `BUZZER` còi |

Chỉ chọn mã phù hợp với phép đo trên phiên bản phần cứng đang thử. Web bỏ qua bản tin `#M1DIAG,` có phiên bản, mã hoặc giá trị không hợp lệ. Các bản tin này không thay thế mẫu lực. Nếu chỉ có bản tin chẩn đoán, web vẫn cảnh báo thiếu số đo sau 2 giây.

## Cách đọc điện áp

`2870` tương ứng 2,87 V. Web đối chiếu với [Bảng 6-2 của Espressif](https://www.espressif.com/sites/default/files/documentation/esp32-s3-wroom-1_wroom-1u_datasheet_en.pdf#page=27) dành cho VDD33. Dải này không áp dụng cho điện áp cổng USB, không xác định ngưỡng khởi động lại và chưa được kiểm chứng riêng trên toàn máy M1.

- Dưới 3000 mV, web báo thấp. Từ 3000 đến 3600 mV, số đo nằm trong dải khuyến nghị tại thời điểm đo. Trên 3600 mV, web giữ cảnh báo nguy hiểm và dừng đọc.
- Khi đã dừng phiên hoặc sau 2 giây không có bản tin điện áp mới, web đánh dấu số đo cũ. Một bản tin hợp lệ mới thay thế số đo trước. `CLEAR,VDD33` không xóa số đo này.
- Web cũng nhận dòng `Brownout detector was triggered` trực tiếp từ ESP32-S3, độc lập với `#M1DIAG`. [Espressif](https://docs.espressif.com/projects/esp-idf/en/stable/esp32s3/api-guides/fatal-errors.html#brownout) lưu ý điện áp giảm nhanh có thể khiến dòng này bị cắt. Web chỉ nhận thông báo đầy đủ. Mất USB hoặc thấy máy khởi động lại chưa đủ kết luận sụt áp.

## Khi nào cảnh báo biến mất?

- `OPEN` và `NO_ACK` giữ đến khi nhận `CLEAR` cho đúng vị trí hoặc bắt đầu phiên mới. `CLEAR,IDC_IN` không xóa cảnh báo `IDC_OUT`. Sự kiện sụt áp do ESP32-S3 báo vẫn được giữ trong phiên, kể cả khi điện áp đã hồi phục. Quét lại không xóa các sự kiện trên.
- `HOT`, `OVER_CURRENT`, điện áp quá cao hoặc người dùng báo dấu hiệu nguy hiểm khiến web dừng đọc và chặn kết nối lại trong trang đang mở. `CLEAR` không gỡ cảnh báo này. Chỉ xác nhận trên web sau khi đã dừng phiên và người có chuyên môn kiểm tra, xác nhận máy an toàn.
- **Dừng đọc không ngắt nguồn điện.** Đây là cảnh báo phần mềm trong thẻ trình duyệt. Web không thể bảo vệ phần cứng hoặc xác nhận có cháy. Không lấy việc hết cảnh báo, đóng thẻ hoặc tải lại trang làm căn cứ cấp điện trở lại.

Có thể đối chiếu [bộ đọc chẩn đoán](../assets/faults.js), [bộ đọc số đo D5](../assets/protocol.js) và [kiểm thử bằng dữ liệu mô phỏng](../tests/faults.test.cjs).
