# Tài liệu tham khảo của TN03

TN03 nghiên cứu mô-đun M1 dùng khi luyện tập sơ cứu hóc dị vật trên nộm người lớn. **Bảng 6 của Phụ lục IIIa** là nguồn của 17 nhịp ép R01–R17. Các tài liệu bên dưới giúp giải thích bối cảnh, lựa chọn phép đo và dự kiến cách kiểm tra thiết bị. Dữ liệu trên nộm chưa xác lập ngưỡng lực an toàn hoặc hiệu quả sơ cứu trên người.

## Nguồn đã trích dẫn trong Phụ lục IIIa

Các số trong ngoặc vuông giữ nguyên thứ tự ở mục V của báo cáo. Tên liên kết tiếng Việt tóm tắt nội dung để tiện tra cứu.

### Hóc dị vật và huấn luyện trên nộm

- **[1]** [Hỗ trợ sự sống cơ bản ở người lớn](https://doi.org/10.1161/CIR.0000000000001369) · American Heart Association, *Circulation*, 2025. Phần 7 đặt việc xử trí tắc nghẽn đường thở do dị vật trong bối cảnh sơ cứu người lớn.
- **[2]** [Sơ cứu khi người lớn bị hóc dị vật](https://www.resus.org.uk/library/2025-resuscitation-guidelines/first-aid-guidelines) · Resuscitation Council UK, 2025. Mục *Choking in an adult* là căn cứ để phân biệt động tác vỗ lưng và ép bụng trong kịch bản luyện tập.
- **[7]** [Tổng quan hệ thống về các biện pháp giải phóng dị vật đường thở](https://doi.org/10.1016/j.resuscitation.2020.09.007) · *Resuscitation*, 2020. Giúp phân biệt kết quả cần đánh giá trong sơ cứu, như việc loại bỏ dị vật, với các chỉ số cơ học mà M1 ghi được.
- **[9]** [Áp lực trong lồng ngực khi ép bụng](https://doi.org/10.1136/thoraxjnl-2016-209540) · *Thorax*, 2017. Nghiên cứu đo thay đổi áp lực trong cơ thể. M1 đo lực lên gối đỡ bằng niutơn, nên cần phép đo độc lập để liên hệ hai đại lượng.
- **[11]** [Ảnh hưởng của tư thế trong thí nghiệm trên nộm](https://doi.org/10.1002/ams2.297) · *Acute Medicine & Surgery*, 2017. Gợi ý ghi rõ tư thế và cách cố định nộm khi so sánh các buổi đo.

### Vị trí lực, cảm biến và phản hồi

- **[17]** [Đo điểm tác dụng lực khi ép ngực bằng cảm biến điện dung](https://doi.org/10.1007/s00540-016-2265-3) · *Journal of Anesthesia*, 2017. Đây là đối chiếu về phương pháp đo vị trí. Với hai gối đỡ, M1 chỉ ước lượng vị trí hợp lực theo trục ngang của tấm ép.
- **[22]** [Ảnh hưởng của độ cong và độ cứng bề mặt đến cảm biến mềm](https://doi.org/10.3390/s17102399) · *Sensors*, 2017. Gợi ý kiểm tra từng cảm biến chạm khi thay mặt đệm, thay nộm hoặc thay đổi độ căng dây đai.
- **[29]** [BreathEZ và phản hồi bằng đồng hồ thông minh](https://doi.org/10.1016/j.smhl.2018.07.026) · *Smart Health*, 2019. Cho phép đối chiếu cách theo dõi chuyển động ở cổ tay với cách đo hai phản lực ngay tại tấm ép của M1.

### Tài liệu kỹ thuật của nhà sản xuất

- **[30]** [MPU-6000 and MPU-6050 Product Specification, bản 3.4](https://product.tdk.com/system/files/dam/doc/product/sensor/mortion-inertial/imu/data_sheet/mpu-6000-datasheet1.pdf) · InvenSense, 2013, PDF. Tra cứu dải đo của gia tốc kế, con quay hồi chuyển và giao tiếp I²C khi kiểm tra kênh chuyển động.
- **[31]** [ESP32-S3 Series Datasheet](https://www.espressif.com/sites/default/files/documentation/esp32-s3_datasheet_en.pdf) · Espressif Systems, PDF. Tra cứu tài nguyên xử lý, bộ nhớ và các giao tiếp USB, Wi-Fi. Báo cáo trích bản 1.6. Hãng cập nhật tệp tại cùng địa chỉ, nên cần ghi lại phiên bản khi đối chiếu thông số.

## Kho mã nguồn gợi ý cho các lần thử tiếp theo

Các kho dưới đây là đề xuất để thử từng linh kiện. Hồ sơ dự án chưa xác nhận M1 sử dụng các thư viện này. Trước khi tích hợp, cần kiểm tra mã linh kiện trên bo, phiên bản phần mềm và giấy phép của kho.

1. [adafruit/Adafruit_MPU6050](https://github.com/adafruit/Adafruit_MPU6050) hỗ trợ đọc dữ liệu gia tốc và vận tốc góc qua I²C. Có thể thử riêng cảm biến để kiểm tra dữ liệu khi thay đổi tư thế.
2. [espressif/arduino-esp32](https://github.com/espressif/arduino-esp32) cung cấp môi trường Arduino cho dòng ESP32, gồm ESP32-S3. Phù hợp để thử việc ghi dữ liệu qua cổng nối tiếp trước khi ghép thêm phần hiển thị.
3. [bogde/HX711](https://github.com/bogde/HX711) cung cấp ví dụ đọc cảm biến tải, trừ bì và xác định hệ số quy đổi. Chỉ áp dụng nếu bo chuyển đổi thực tế dùng HX711. Việc kiểm tra lực bằng tải chuẩn độc lập vẫn cần thực hiện trên từng kênh.
