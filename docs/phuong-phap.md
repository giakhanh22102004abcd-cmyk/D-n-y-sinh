# Phương pháp đo và kiểm chứng của TN03

**M1 đo phần tải truyền về hai gối dưới một tấm ép trên nộm người lớn.** Trong loạt 17 nhịp ngày 21/12/2026, tỷ lệ tải ở gối phải là 69,9% ở R03 và 25,8% ở R10. Nếu chỉ nhìn tổng lực, người hướng dẫn sẽ thấy chênh lệch 4,94 N nhưng bỏ qua việc bên chịu tải nhiều hơn đã đổi.

Đây là kết quả thử nguyên mẫu. Hai kênh lực còn dùng hệ số quy đổi ban đầu. Các số đo chưa xác lập ngưỡng an toàn, hiệu quả sơ cứu trên người hay mức tiến bộ của người học.

## 1. Từ tấm ép đến bản ghi

| Thành phần | Chức năng | Điều cần lưu ý |
|---|---|---|
| Đế 140 × 140 mm, mặt ép 120 × 120 mm | Hai tấm mica dày 5 mm, bốn ngàm và bốn bu lông giới hạn hành trình. Dây đai giữ cụm đo bên ngoài nộm. | Độ cong, độ cứng và mức siết đai có thể làm thay đổi tải trên hai gối. |
| Hai cảm biến tải danh định 50 kg mỗi chiếc | Đo phản lực riêng ở gối trái và phải, cách nhau 26 mm. | Tải danh định của linh kiện chưa cho biết dải đo chính xác của cả cụm. |
| Năm cảm biến màng FSR | Hai vùng bụng và ba vùng lưng ghi tiếp xúc. | Số đọc là mã chuyển đổi tương tự sang số (ADC). Không so trực tiếp các mã này với đơn vị newton. |
| Bộ đo quán tính MPU-6050 | Theo dõi chuyển động của cụm ép. | Đầu nối chập chờn. Chưa đủ căn cứ chấm góc đẩy. |
| Vi điều khiển ESP32-S3 và đường truyền USB | Ghi giá trị theo thời gian, gắn cờ chất lượng và chuyển dữ liệu sang máy tính để phát lại. | Tần suất ghi bản tin có thể khác tần suất cập nhật thực của từng kênh. |

Sau khi gá cụm đo và phủ áo, người vận hành trừ bì ở trạng thái không tải. Khi phân tích một nhịp, phần mềm chọn **thời điểm tổng lực đạt đỉnh** và lấy số đọc hai kênh ngay tại thời điểm đó. Cộng hai cực đại riêng có thể cho một tổng chưa từng xuất hiện nếu mỗi kênh đạt đỉnh ở một thời điểm khác nhau.

## 2. Cách suy ra vị trí hợp lực

Xét tấm ép gần cân bằng, nhận tải qua hai gối song song. Lấy gốc tại trung điểm, chiều dương về gối phải. Gọi F₁ và F₂ là phản lực trái và phải. Mỗi gối cách tâm 13 mm, tương đương 0,013 m.

| Đại lượng | Công thức | Đơn vị |
|---|---|---|
| Tổng lực | F = F₁ + F₂ | N |
| Mômen quanh tâm | M = 0,013 × (F₂ − F₁) | N·m |
| Độ lệch ngang của hợp lực | eₓ = 13 × (F₂ − F₁) / F | mm |
| Tỷ lệ tải ở gối phải | 100 × F₂ / F | % |

Khi hai gối đều chịu nén, eₓ nằm trong đoạn từ −13 đến +13 mm. Giá trị âm tương ứng với gối trái chịu lực lớn hơn. Giá trị dương tương ứng với gối phải chịu lực lớn hơn. Nếu F gần 0, phép chia khuếch đại ảnh hưởng của nhiễu. Vì vậy, phân tích dưới đây dùng các giá trị tại đỉnh lực.

**Giới hạn của mô hình.** Hai điểm ép đối xứng và một điểm ép ở tâm có thể cho cùng eₓ bằng 0. Chỉ số này chưa xác định hình dạng vùng chạm, góc đẩy hoặc vị trí bàn tay. Khi tấm ép chuyển động nhanh, ảnh hưởng của quán tính cũng cần được kiểm tra.

## 3. Đối chứng và kiểm tra chất lượng

### Bốn pha không tải ngày 21/12/2026

Mỗi pha dài 5 giây. Dự án đếm số lần kênh phải F₂ xuống dưới −0,9 N và ghi độ lệch chuẩn của chính kênh này. Các giá trị dưới đây theo Hình 8 của báo cáo IIIa.

| Pha | Trạng thái Wi-Fi | Số lần dưới ngưỡng | Độ lệch chuẩn F₂ (N) | Biên độ lớn nhất trừ nhỏ nhất (N) |
|---|---|---:|---:|---:|
| 1 | Tắt ban đầu | 0 | 0,235 | 1,37 |
| 2 | Tắt, sau trừ bì | 0 | 0,242 | 1,46 |
| 3 | Bật | 48 | 0,527 | 3,33 |
| 4 | Tắt lại | 0 | 0,236 | 1,56 |

Khi tắt Wi-Fi, cả ba lượt trừ bì đều thành công. Dự án chọn truyền qua USB cho loạt đo chính. Bốn pha liên tiếp cho thấy sự thay đổi tín hiệu trên cấu hình này. Muốn xác định cơ chế gây nhiễu cần lặp phép đối chứng và kiểm tra thêm nguồn điện, đường dây và thứ tự các pha.

### Đo nền riêng trong 30 giây

Khi tắt Wi-Fi, 5.998 bản ghi cho **tổng lực** trung bình −0,039 N, độ lệch chuẩn 0,287 N và độ trôi không quá 0,096 N. Tốc độ ghi trung bình xấp xỉ 199,93 dòng/giây. Độ lệch chuẩn này mô tả nền của tổng lực trong 30 giây. Các giá trị ở bảng bốn pha mô tả riêng F₂ trong từng khoảng 5 giây.

### Tiếp xúc và cảnh báo

- Ngày 19/12, trong 735 bản tin R56, cả năm vùng đều có đáp ứng. Ở giây 13,12, Bụng 1 đạt 2.333 và Bụng 2 đồng thời đạt 2.123 mã ADC. Một tiếp xúc có thể ảnh hưởng vùng lân cận.
- Ngày 21/12, cả 17 nhịp đều có tín hiệu bụng tại đỉnh. Ở R09, F₂ tại đỉnh tổng lực là 23,09 N. Đến pha nhả, F₂ xuống −1,02 N. Bảng giữ R09 và ghi cờ để đối chiếu hai thời điểm. Cần xem lại tín hiệu quanh lúc nhả trước khi nhận xét thao tác.

Xem [lịch sử các lần thử](hanh-trinh.md) để phân biệt bản ghi minh họa R55, đợt rà lỗi 268 nhịp và 17 nhịp đo chính.

## 4. Loạt đo chính và cách đọc kết quả

| Nhịp | F₁ trái (N) | F₂ phải (N) | Tổng F (N) | Tỷ lệ F₂ | eₓ (mm) |
|---|---:|---:|---:|---:|---:|
| R03 | 19,48 | 45,14 | 64,62 | 69,9% | +5,16 |
| R10 | 51,62 | 17,95 | 69,56 | 25,8% | −6,29 |

- R03 có eₓ xấp xỉ 13 × (45,14 − 19,48) / 64,62 = +5,16 mm sau làm tròn.
- R10 có eₓ xấp xỉ 13 × (17,95 − 51,62) / 69,56 = −6,29 mm sau làm tròn.
- Chênh tổng lực là 69,56 − 64,62 = **4,94 N**. Hai vị trí hợp lực quy đổi cách nhau 5,16 − (−6,29) = **11,45 mm**.

Ở R10, cộng hai giá trị đã hiển thị cho 69,57 N. Tổng trong bảng là 69,56 N. Chênh lệch 0,01 N phù hợp với cách làm tròn riêng mỗi cột. Phép tính dưới đây giữ tổng đã công bố để có thể đối chiếu trực tiếp với báo cáo.

### Thống kê của cả loạt

| Đại lượng | Trung bình | Trung vị | Độ lệch chuẩn | Nhỏ nhất | Lớn nhất |
|---|---:|---:|---:|---:|---:|
| F₁ (N) | 49,69 | 51,62 | 11,56 | 19,48 | 72,03 |
| F₂ (N) | 30,43 | 28,68 | 11,26 | 11,53 | 50,92 |
| F (N) | 80,12 | 79,95 | 12,25 | 55,29 | 103,16 |
| eₓ (mm) | −3,19 | −4,45 | 3,44 | −7,58 | +5,16 |

Độ lệch chuẩn mô tả dùng mẫu số 17, bao gồm R09. Vì lực tác động thay đổi theo từng nhịp, độ phân tán 12,25 N chưa cho biết độ lặp lại của máy khi đặt cùng tải.

Trong 17 nhịp, **14 nhịp lệch trái và 3 nhịp lệch phải**. Toàn bộ chuỗi R05–R17 lệch trái. Trước khi quy xu hướng này cho cách ép, cần kiểm tra chênh lệch độ nhạy hai kênh, độ cân của khung và ảnh hưởng của lần gá. Vùng ±7,8 mm là quy ước theo dõi của dự án, chưa phải tiêu chuẩn chấm thao tác.

### Kiểm tra mọi cặp thay vì chỉ xem hai nhịp

Có 17 × 16 / 2 = 136 cặp không lặp. Trong 26 cặp có tổng lực chênh không quá 5 N, 8 cặp có eₓ trái dấu. Ví dụ, R01 và R10 chỉ chênh 2,02 N nhưng khoảng cách giữa hai vị trí hợp lực là 8,29 mm. Mốc 5 N được chọn sau đo để mô tả loạt này. Các cặp có thể dùng chung một nhịp nên không thể coi là 136 lần thử độc lập.

## 5. Tự kiểm tra phép tính

Đoạn mã sau dùng thư viện chuẩn Python 3.8 trở lên. Mỗi dòng dữ liệu lấy từ Bảng 6 của IIIa, theo thứ tự R01–R17. Đơn vị đầu vào là phần trăm của một newton hoặc một milimét, tức 7.158 đơn vị lực tương ứng 71,58 N. Lưu số nguyên giúp kiểm tra ngưỡng 5 N mà không phụ thuộc sai số số thực.

```python
from itertools import combinations
from statistics import mean, median, pstdev

# Trái, phải, tổng, độ lệch. Mỗi giá trị bằng 100 lần số trong Bảng 6.
rows = [
    (3029, 4129, 7158, 200),
    (7203, 3113, 10316, -515),
    (1948, 4514, 6462, 516),
    (4734, 5092, 9825, 47),
    (4979, 4138, 9117, -120),
    (4127, 3943, 8070, -30),
    (5454, 4281, 9735, -157),
    (4688, 3689, 8377, -155),
    (4695, 2309, 7003, -443),
    (5162, 1795, 6956, -629),
    (5804, 1803, 7607, -684),
    (5851, 2868, 8719, -445),
    (5696, 1953, 7649, -636),
    (5908, 2320, 8227, -567),
    (5509, 2487, 7995, -491),
    (5316, 2145, 7461, -553),
    (4377, 1153, 5529, -758),
]

for left, right, total, offset in rows:
    assert total > 0 and abs(left + right - total) <= 1
    assert round(1300 * (right - left) / total) == offset

for name, values in zip(("F1", "F2", "F", "ex"), zip(*rows)):
    print(name, [round(fn(values) / 100, 2)
                 for fn in (mean, median, pstdev, min, max)])

a, b = rows[2], rows[9]
print("R03 và R10", abs(a[2] - b[2]) / 100, abs(a[3] - b[3]) / 100)
print("Tỷ lệ bên phải (%)", [round(100 * r[1] / r[2], 1) for r in (a, b)])
pairs = list(combinations(rows, 2))
near = [(a, b) for a, b in pairs if abs(a[2] - b[2]) <= 500]
opposite = [(a, b) for a, b in near if a[3] * b[3] < 0]
print("Số cặp", len(pairs), len(near), len(opposite))
print("Trái và phải", sum(r[3] < 0 for r in rows), sum(r[3] > 0 for r in rows))
```

Đoạn mã kiểm tra bảng giá trị tại đỉnh. Việc xác định lại đỉnh, kiểm tra mất mẫu và xác minh thời điểm cảnh báo cần chuỗi tín hiệu gốc theo thời gian.

## 6. Vai trò của AI và công việc còn lại

**Cảnh báo hiện tại do quy tắc phần mềm tạo ra.** Trong 1.000 lượt chạy cây quyết định mẫu trên ESP32-S3, thời gian trung vị là 1 µs, phân vị 95% và 99% cùng bằng 2 µs, lớn nhất 10 µs. Bộ nhớ trống trước và sau khi chạy cùng là 211.344 byte. Kết quả cho biết thời gian xử lý của phép tính thử. Độ trễ từ cảm biến đến màn hình và độ chính xác nhận diện lỗi cần các phép thử riêng.

### Kế hoạch kiểm chứng

1. **Hiệu chuẩn lực.** Dùng sáu mức 0, 5, 10, 20, 30 và 40 kg, hai chiều tăng và giảm, ba vòng để có 36 điểm xác định hệ số. Kiểm tra lại độc lập ở 12 điểm. Mục tiêu sai số tối đa 5% áp dụng cho tám điểm từ 10 đến 40 kg. Kiểm tra điểm 0 riêng, dùng mức 5 kg để tham khảo. Quy trình D1 đặt mục tiêu hệ số biến thiên tối đa 2% khi lặp cùng tải.
2. **Kiểm tra vị trí.** Đặt cùng tải tại −10, 0 và +10 mm, đối chiếu với mục tiêu sai số ±2 mm. Lặp lại sau khi tháo và gá thiết bị. Kiểm tra đầu nối quán tính, độ trôi và ảnh hưởng của tải động.
3. **So sánh đầu vào cho AI.** C1 chỉ dùng tổng lực. C2 thêm eₓ. C3 bổ sung diễn biến theo thời gian và năm vùng chạm. Cần nhãn độc lập và tách theo người để một người không xuất hiện trong cả tập huấn luyện lẫn tập kiểm tra.
4. **Đánh giá việc học.** Sau khi có phê duyệt chuyên môn và đồng thuận phù hợp, kế hoạch dự kiến bốc thăm chia 52–60 sinh viên từ 18 tuổi thành hai nhóm. Mỗi người thực hiện 10 nhịp trước tập, ba lượt luyện mỗi lượt 10 nhịp, rồi 10 nhịp sau tập. Chỉ một nhóm nhận phản hồi khi luyện. Hai lần kiểm tra đều tắt phản hồi. Chỉ số chính là thay đổi số nhịp đạt trên 10 của từng người, sau đó so sánh giữa hai nhóm. Lần kiểm tra sau bảy ngày đánh giá mức duy trì.

Các bước này chưa có kết quả xác nhận tại mốc báo cáo. Buồng thử Gen-2 ở Hình 14 cũng mới ở giai đoạn thiết kế.

## Đối chiếu hồ sơ

- **Phụ lục IIIa, Báo cáo kết quả thực hiện dự án TN03**, tháng 12/2026. Mục 2.1–2.4 trình bày cấu tạo và phương pháp. Hình 8–12 cùng Bảng 3–5 ghi các phép kiểm tra. Hình 13, 13a, Bảng 6–7 và mục 4.1–4.4 ghi dữ liệu, phân tích và giới hạn.
- **Phụ lục V, Nhật ký nghiên cứu**, mục II, bản ghi 13–15. Xem thêm [hành trình phát triển](hanh-trinh.md).
- **Quy trình hoàn chỉnh TN03 v2.0**, các mục D1, D2, D6 và E1. **Sổ thu thập dữ liệu minh chứng v1.0**, các trang Đ1, N2 và N4. Các tài liệu này mô tả cách đo và kế hoạch đánh giá.
