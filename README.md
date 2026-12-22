# TN03 · Đo lực ép bụng trên nộm với M1

[**Mở dự án**](https://giakhanh22102004abcd-cmyk.github.io/tn03/) · [**Hỏi về M1**](https://giakhanh22102004abcd-cmyk.github.io/tn03/#hoi-dap) · [**M1 trên nộm**](https://giakhanh22102004abcd-cmyk.github.io/tn03/?nom=3d#cau-tao) · [**Xoay mô hình 3D**](https://giakhanh22102004abcd-cmyk.github.io/tn03/#cau-tao) · [**Trình chiếu**](https://giakhanh22102004abcd-cmyk.github.io/tn03/#thuyet-trinh) · [**Bản đọc Times New Roman**](https://giakhanh22102004abcd-cmyk.github.io/tn03/docs/huong-dan.html)

**Hai lần ép mạnh gần bằng nhau, liệu lực có dồn về hai phía khác nhau?** Trong lần thử trên nộm ngày 21/12/2026, câu trả lời là có. Hai nhịp R03 và R10 chênh **4,94 N** về tổng lực. Vị trí hợp lực quy đổi cách nhau **11,45 mm** và nằm ở hai phía của tâm tấm ép.

M1 là mô-đun gắn ngoài nộm để hỗ trợ luyện tập sơ cứu hóc dị vật. Hai gối đo cho biết từng bên chịu bao nhiêu lực. Nhóm cần hiệu chuẩn riêng từng kênh trước khi đánh giá độ chính xác. **Chỉ sử dụng nguyên mẫu trên nộm.**

[**Mô phỏng cách dùng**](https://giakhanh22102004abcd-cmyk.github.io/tn03/?use=1#cau-tao) · [**Xem tách chậm, ráp nhanh**](https://giakhanh22102004abcd-cmyk.github.io/tn03/?tach=1#cau-tao) · [**Tách dây 3D**](https://giakhanh22102004abcd-cmyk.github.io/tn03/?day=1#cau-tao) · [Bản tin y sinh · 01:28](https://giakhanh22102004abcd-cmyk.github.io/tn03/#ban-tin) · [Cảnh quay nguyên mẫu · 00:17](https://giakhanh22102004abcd-cmyk.github.io/tn03/#phim-that) · [Tháo và ráp chốt M5 · 00:12](https://giakhanh22102004abcd-cmyk.github.io/tn03/#chot-m5)

![Hai gối đo trong mô hình 3D đối chiếu với ảnh thật và câu hỏi về nhịp R03](tn03/docs/doi-chieu.png)

*Màn hình tự học của M1. Người xem có thể xoay chi tiết, đổi ảnh, mở cảnh quay và kiểm tra cách đọc số liệu.*

[Tải hướng dẫn bốn trang bằng Word](tn03/docs/huong-dan.docx) · [Xem tiến độ chuẩn bị](https://giakhanh22102004abcd-cmyk.github.io/tn03/#tien-do)

**Bản trình chiếu hiện tại** nằm trong [thư mục tn03](tn03/). Kho này giữ bản phát triển ban đầu ở thư mục gốc để đối chiếu. Hãy mở [trang công khai](https://giakhanh22102004abcd-cmyk.github.io/tn03/) hoặc chạy `tn03/index.html` qua máy chủ cục bộ theo mục 5.

## Mục lục

1. [Bắt đầu với M1](#1-bắt-đầu-với-m1)
2. [Đọc và kiểm tra kết quả](#2-đọc-và-kiểm-tra-kết-quả)
3. [Theo dõi quá trình phát triển](#3-theo-dõi-quá-trình-phát-triển)
4. [Kết nối và trình chiếu](#4-kết-nối-và-trình-chiếu)
5. [Chạy bản dự phòng](#5-chạy-bản-dự-phòng)
6. [Nguồn và lịch sử cập nhật](#6-nguồn-và-lịch-sử-cập-nhật)

## 1. Bắt đầu với M1

### Nếu đây là lần đầu bạn xem dự án

[Phân tích 7 cụm và 40 mục của bản tháng 12](https://giakhanh22102004abcd-cmyk.github.io/tn03/?ct=all#cau-tao). Thử chọn [bu lông chặn](https://giakhanh22102004abcd-cmyk.github.io/tn03/?ct=2.3#cau-tao), [gối bên phải](https://giakhanh22102004abcd-cmyk.github.io/tn03/?ct=3.2#cau-tao) hoặc [bó dây màn hình](https://giakhanh22102004abcd-cmyk.github.io/tn03/?ct=7.5#cau-tao). Bấm **Chỉ xem phần này** để ẩn phần xung quanh, rồi **Đặt lại trong cụm** để thấy vị trí lắp. Trong từng mục có thông số theo phiên bản, ảnh đối chiếu và nguồn. Bản tháng 11 có thêm mục kênh áp suất tham chiếu.

Mở [góc nhìn M1 trên nộm](https://giakhanh22102004abcd-cmyk.github.io/tn03/?nom=3d#cau-tao) để xem cụm ép, đường dây và hộp hiển thị. Kéo để xoay. Bấm ảnh chụp bên cạnh để xem rõ chi tiết. Bản dựng bám theo [Hình 2 của Phụ lục IIIa](tn03/docs/bao-cao.pdf#page=4). Hình dáng nộm, kích thước đai và đường đi dây là ước lượng từ ảnh. Ảnh trên màn hình hộp trong góc nhìn này là ảnh tĩnh.

1. Xem [bản tin y sinh](https://giakhanh22102004abcd-cmyk.github.io/tn03/#ban-tin) và thử đoán vì sao hai nhịp có tổng lực gần nhau lại dồn tải về hai phía. Từ 00:20, tìm hai gối đo. Đến 01:16, đối chiếu R03 và R10 với [Bảng 6](tn03/docs/bao-cao.pdf#page=11).
2. Trên [trang dự án](https://giakhanh22102004abcd-cmyk.github.io/tn03/), chọn **Đối chiếu với máy thật → Gối đo**. Kéo để xoay, chọn ảnh rồi bấm **Phim thật**. Xem câu hỏi bên dưới trước khi đọc lời giải.
3. Mở [Hỏi về M1](https://giakhanh22102004abcd-cmyk.github.io/tn03/#hoi-dap), nhập “M1 đo gì?”, “R03 so với R10” rồi hỏi “Số này từ đâu ra?”. Dùng **Đối chiếu** để mở đúng trang báo cáo.

### Cách xem thứ tự lắp M1

Trong [Cấu tạo](https://giakhanh22102004abcd-cmyk.github.io/tn03/#cau-tao), bấm **Tách lớp**. Tạm dừng hoặc kéo thanh trượt để xem vị trí bu lông, vòng đệm và tấm ép. Bấm **Xoay 360°** hoặc kéo mô hình để xem mặt dưới. Chọn tên cụm để đối chiếu với ảnh.

[**Mô phỏng cách dùng M1 trên nộm**](https://giakhanh22102004abcd-cmyk.github.io/tn03/?use=1#cau-tao) · Quan sát cách gá đế, đi cáp, trừ bì rồi ép và nhả trên nộm. Chọn “Nghe hướng dẫn” để bật lời đọc. Bấm tên một bước để phát lại từ đầu bước đó. Chuyển động bàn tay là minh họa. Các giá trị đỉnh R03 và R10 lấy từ Bảng 6, trang 11 của báo cáo tháng 12. Mô phỏng không ghi vào phiên USB.

Chọn “Soi từng dây” rồi “Tất cả dây” để thấy sáu nhóm. Bấm tên một nhóm để phóng to, hoặc chọn “Về máy” để xem lại cả bảy cụm. Đầu nối và màu dây được vẽ để giải thích chức năng, không dùng để suy ra thứ tự chân cắm.

Bấm **Tách dây** để xem riêng đường tín hiệu từ cụm ép tới hộp điều khiển, hoặc mở thẳng [mô hình đã tách dây](https://giakhanh22102004abcd-cmyk.github.io/tn03/?day=1#cau-tao). Khi tách hết các lớp, dây cũng tự tách ra. Bấm **Nối dây** để nối lại cáp hoặc **Ráp lại** để đưa cả máy về vị trí lắp. Màu, chiều dài và đường đi dây chỉ để minh họa. Không dùng mô hình làm sơ đồ đấu điện.

- Ngàm màu xanh lam, hai dầm màu bạc có ô vàng, màng FSR viền đỏ và mạch đọc xanh lá. Màu trên mô hình giúp phân biệt chi tiết khi trình chiếu. Ảnh nguyên mẫu giữ nguyên màu thực tế.
- Trong mô phỏng, bu lông đi từ dưới đế lên. Ngàm và hai gối vào vị trí trước khi hạ tấm ép. Vòng đệm trên và đai ốc được lắp sau đó. Màn hình được để mở để nhìn thấy bo mạch trong hộp.
- Thứ tự và đường đi của từng cụm là cách minh họa theo ảnh và hồ sơ. Không dùng khoảng cách giữa các lớp làm kích thước chế tạo.

### Hỏi tiếp về một chi tiết

Có 94 câu gợi ý trong sáu chủ đề. Bạn cũng có thể gõ câu hỏi bằng tiếng Việt có dấu hoặc không dấu. Thử một trong các chuỗi sau trong [Hỏi về M1](https://giakhanh22102004abcd-cmyk.github.io/tn03/#hoi-dap).

| Muốn tìm hiểu | Hỏi trước | Hỏi tiếp |
| --- | --- | --- |
| Mục đích và cách đo | M1 giúp người tập điều gì? | Máy đo thế nào? → Nói dễ hiểu hơn |
| Tìm một linh kiện | Cho xem ảnh gối đo | Làm bằng gì? → Giá bao nhiêu? → Dựa vào đâu? |
| Đọc một phép thử | R03 đo được gì? | So với nhịp thứ 10 thì sao? → Số này tính thế nào? |
| Xem những cặp khác | Tại sao còn 8 cặp? | Mở cách tính, chọn một cặp rồi xem hai thanh lực. |
| Phân biệt bằng chứng và mục tiêu | Ai đã kiểm chứng? | Máy đã đo đúng đến 2 mm chưa? |

**Đọc minh chứng.** Bấm ảnh để xem toàn khung và đọc chú thích. Ảnh cho biết hình dạng và cách lắp. Để kiểm tra con số, bấm nguồn trong ô **Đối chiếu**. Với báo cáo PDF, bạn có thể phóng to đúng trang, chuyển trang hoặc mở bản gốc. Số trang trong trình xem tính cả trang bìa.

### Dùng M1 qua USB và hỏi GPT

[Hướng dẫn kết nối, cấu hình GPT và kiểm tra trước buổi thi](tn03/docs/gpt-usb.html) · [Mở trạm đo](https://giakhanh22102004abcd-cmyk.github.io/tn03/#theo-doi)

- **Không cần khóa để đọc USB.** Dùng Chrome hoặc Edge trên máy tính, chọn **Kết nối USB**, chọn đúng cổng, định dạng và baud theo bo mạch. Để tấm ép không tải, kiểm tra trừ bì rồi thử ép và nhả trên nộm. Hỏi “Phân tích nhịp vừa rồi” hoặc “So sánh U01 và U02”.
- **Phân biệt nguồn.** U01, U02… là các nhịp trong phiên USB trên máy này. R01–R17 thuộc [Bảng 6](tn03/data/bang-6.csv). Phát lại, tệp Excel, CSV và màn hình nhận qua điện thoại không tạo nhịp USB. Số đo và cảnh báo là kết quả kỹ thuật trên nộm. Chưa xác minh bằng phần cứng thực tế trong lần cập nhật này.
- **GPT tùy chọn.** Chạy Node.js 22 trở lên từ thư mục chứa trang web với lệnh `node bridge/server.mjs` và nhập khóa OpenAI vào cửa sổ lệnh riêng. Chọn **Bật GPT** trên website, nhập mã kết nối tạm do máy chủ vừa tạo. Tuyệt đối không điền khóa OpenAI vào trang web. Máy chủ có thể phát sinh phí OpenAI API.
- **Quyền riêng tư.** Chế độ mặc định tra cứu nội dung đã biên soạn trên thiết bị. Khi bật GPT, câu hỏi về hồ sơ và tối đa bốn lượt GPT trước đi qua máy chủ tới OpenAI. Chỉ bấm **Gửi U… cho GPT** khi đồng ý chia sẻ câu hỏi và tóm tắt nhịp hiện trên nút. Không đưa thông tin cá nhân vào câu hỏi. Chọn **Hỏi lại từ đầu** để xóa hội thoại trên trang. Lưu CSV trước khi đổi nguồn.

Máy chủ dùng OpenAI Responses API với **18 trích đoạn** và **17 dòng số liệu gốc**. Mô hình mặc định là `gpt-4.1-mini`. Cần có khóa, hạn mức và quyền dùng mô hình trên tài khoản API. Kiểm tra lại câu trả lời với dẫn chứng, đặc biệt khi so sánh hai phiên bản M1 hoặc đọc dự toán.

### Nếu bạn cần kiểm tra căn cứ

| Bạn muốn kiểm tra | Mở tại đây |
| --- | --- |
| Nguyên lý hai gối và cách tính độ lệch | [Hình 5 và mục 2.3.2](https://giakhanh22102004abcd-cmyk.github.io/tn03/docs/bao-cao.pdf#page=6) |
| Số gốc tại từng đỉnh lực | [Bảng 6](https://giakhanh22102004abcd-cmyk.github.io/tn03/docs/bao-cao.pdf#page=11) · [CSV](tn03/data/bang-6.csv) · [Excel](tn03/data/TN03.xlsx) |
| Từng bước tính và điểm cần lưu ý | [Hướng dẫn kiểm tra minh chứng](tn03/MINH-CHUNG.md) |
| Hình ảnh, bài trình bày, báo cáo, poster | [Kho tài liệu](https://giakhanh22102004abcd-cmyk.github.io/tn03/#tai-lieu) |

## 2. Đọc và kiểm tra kết quả

### Từ tín hiệu tới một nhịp ép

Hãy hình dung một tấm ván đặt lên hai chiếc cân. Khi bạn ấn lệch sang phải, cân bên phải nhận thêm tải. M1 dùng hai gối đo đặt đối xứng dưới tấm ép, cách tâm 13 mm về mỗi phía.

Nhóm gá cụm đo lên nộm, bỏ tải rồi đưa số đọc về không. Trong từng nhịp, nhóm tìm lúc tổng lực đạt đỉnh và đọc hai kênh **cùng lúc**. Đơn vị lực là niutơn (N). Độ lệch ngang được tính theo milimét (mm).

| Nhịp | Gối trái | Gối phải | Tổng lực | Phần tải bên phải | Độ lệch |
| --- | ---: | ---: | ---: | ---: | ---: |
| R03 | 19,48 N | 45,14 N | 64,62 N | 69,9% | +5,16 mm |
| R10 | 51,62 N | 17,95 N | 69,56 N | 25,8% | −6,29 mm |

Khi tấm gần cân bằng, **độ lệch = 13 mm × (lực phải − lực trái) / tổng lực**. Dấu cộng chỉ bên phải. Dấu trừ chỉ bên trái.

- Với R03, lấy 13 × (45,14 − 19,48) / 64,62 được khoảng **+5,16 mm**.
- Với R10, lấy 13 × (17,95 − 51,62) / 69,56 được khoảng **−6,29 mm**. Bảng gốc làm tròn từng cột nên cộng hai lực hiển thị có thể lệch 0,01 N so với cột tổng.

[Hình 13a và Bảng 7](https://giakhanh22102004abcd-cmyk.github.io/tn03/docs/bao-cao.pdf#page=12) cho phép kiểm tra cả loạt. Trong 136 cặp có thể tạo từ 17 nhịp, 26 cặp chênh tối đa 5 N. Trong đó 8 cặp có độ lệch trái dấu. Các cặp dùng chung nhịp. Mốc 5 N là quy ước mô tả sau đo.

### Giới hạn của phép thử

Độ lệch tính trên tấm ép chưa xác định chính xác vị trí bàn tay. 17 nhịp là số lần ép, không cho biết số người được đánh giá. Nhóm chưa xác lập ngưỡng lực an toàn cho người hoặc mức tiến bộ của người học. Xem [mục 4.3 và 4.4](https://giakhanh22102004abcd-cmyk.github.io/tn03/docs/bao-cao.pdf#page=13).

## 3. Theo dõi quá trình phát triển

### Những thay đổi trên nguyên mẫu

| Giai đoạn | Vấn đề và cách xử lý | Tư liệu |
| --- | --- | --- |
| Tháng 3–5/2026 | Cảm biến màng bão hòa. Cơ cấu trượt dễ kẹt khi đẩy xiên. Nhóm chuyển sang hai gối. | [Nhật ký](https://giakhanh22102004abcd-cmyk.github.io/tn03/#nhat-ky) |
| Tháng 11/2026 | Hộp điều khiển tách khỏi cụm bụng. Đế gia công 145 × 145 × 5 mm. Hai dầm dùng chung một kênh đọc. | [Báo cáo BC-TN03](tn03/docs/bc-tn03.pdf) |
| Tháng 12/2026 | Đế 140 × 140 × 5 mm. Báo cáo ghi riêng hai lực và mô tả hai vùng chạm bụng, ba vùng chạm lưng. | [Phụ lục IIIa](tn03/docs/bao-cao.pdf) |
| 21/12/2026 | Ở hai pha không tải liên tiếp, mỗi pha 5 giây, số lần kênh phải xuống dưới −0,9 N giảm từ 48 xuống 0 sau khi tắt Wi-Fi. Cần lặp phép thử để kiểm tra nguyên nhân. | [Hình 8](https://giakhanh22102004abcd-cmyk.github.io/tn03/docs/bao-cao.pdf#page=9) |

### Cấu tạo và chi phí

Mở [Cấu tạo](https://giakhanh22102004abcd-cmyk.github.io/tn03/#cau-tao) và chọn phiên bản trước khi xem từng bộ phận. Sáu nhóm thuộc cụm ép, nhóm thứ bảy là hộp bên ngoài. Hình học ren, đường dây và vị trí một số linh kiện được dựng gần đúng theo ảnh. Cần đo lại trước khi gia công.

[Bảng 4 của BC-TN03](https://giakhanh22102004abcd-cmyk.github.io/tn03/docs/bc-tn03.pdf#page=8) dự toán 330.000 đồng cho cơ khí và cảm biến, 450.000 đồng cho điều khiển và hiển thị. Tổng **780.000 đồng** áp dụng cho cấu hình tháng 11, chưa gồm thân nộm. [Chín khoản dự toán](tn03/data/du-toan.csv) chưa có hóa đơn đối chiếu. Bản tháng 12 chưa có dự toán riêng.

## 4. Kết nối và trình chiếu

### Khi có M1

1. Dùng Chrome hoặc Edge trên máy tính. Đóng Serial Monitor. Cắm cáp truyền dữ liệu vào cổng USB-C UART/COM của bo.
2. Mở [Theo dõi](https://giakhanh22102004abcd-cmyk.github.io/tn03/#theo-doi), chọn **Kết nối USB**, đúng cổng và tốc độ của chương trình trên máy. BC-TN03 ghi 921600 baud cho tháng 11. Kiểm tra lại tốc độ thực với máy tháng 12.
3. Gá lên nộm, bỏ tải và kiểm tra điểm không. Chỉ trình diễn sau khi nhãn USB trực tiếp xuất hiện và bộ đếm mẫu tăng.
4. Bấm **P** để chiếu. Màn hình có một mũi tên khi máy chỉ gửi tổng lực và hai mũi tên khi gửi hai kênh riêng. Cuối phiên chọn **Dừng phiên → Lưu CSV**.

[Hướng dẫn USB có ảnh](tn03/docs/ket-noi-m1.pdf) · [Định dạng dữ liệu, lỗi và phím tắt](tn03/VAN-HANH.md)

Đã thử đường truyền trên trình duyệt bằng cổng mô phỏng. Chưa kiểm tra trực tiếp với bo M1 vật lý. Bản tin 11 cột cũ cần xác nhận thứ tự và đơn vị trước khi dùng.

### Khi cần trình diễn mà chưa có máy

Chọn **Phát 17 nhịp** để minh họa từ các đỉnh đã lưu. Khoảng cách thời gian khi phát được đặt cho buổi trình diễn. Trong [14 slide](https://giakhanh22102004abcd-cmyk.github.io/tn03/#thuyet-trinh), dùng **Trạm đo USB** để xem máy thật và **Lực 3D** để xem lại Bảng 6.

## 5. Chạy bản dự phòng

Dùng Python 3 trong thư mục **chứa** thư mục `tn03`. Trên Windows, mở cửa sổ lệnh và chạy lệnh sau.

```sh
py -m http.server 8080 --bind 127.0.0.1
```

Trên macOS hoặc Linux, thay `py` bằng `python3`. Mở [trang trên máy](http://127.0.0.1:8080/tn03/) trong Chrome hoặc Edge. Dừng máy chủ bằng Ctrl+C sau khi lưu dữ liệu. WebGL cho phép xoay mô hình. Máy thiếu WebGL có thể xem phim và ảnh.

### Các tệp cần tìm

| Thư mục | Nội dung |
| --- | --- |
| `assets/` | Giao diện, mã 3D, nhận USB và tra cứu câu hỏi |
| `data/` | Hai bảng CSV, Excel, dữ liệu và nội dung hỏi đáp |
| `bridge/` | Máy chủ GPT, tài liệu đầu vào và cấu hình chạy riêng |
| `tests/` | Kiểm thử bằng dữ liệu giả lập, chạy bằng Node.js |
| `docs/` | Báo cáo, poster, hướng dẫn và tài liệu phương pháp |
| `media/` | Phim, phụ đề và lời thuyết minh |
| `slides/` | 14 trang chiếu và nội dung thuyết trình |

## 6. Nguồn và lịch sử cập nhật

### Nguồn nghiên cứu

[BC-TN03](tn03/docs/bc-tn03.pdf) · [Phụ lục IIIa](tn03/docs/bao-cao.pdf) · [Tài liệu tham khảo của nhóm](https://giakhanh22102004abcd-cmyk.github.io/tn03/docs/tai-lieu-tham-khao.html) · [Phim máy thật](tn03/media/nguyen-mau.mp4)

### Cách tổ chức tài liệu trên GitHub

Các kho dưới đây là nguồn tham khảo cách viết tài liệu và cách ghi phiên bản. Số liệu thí nghiệm trên M1 đến từ hồ sơ TN03.

| Dự án và phiên bản tham khảo | Cách áp dụng cho TN03 |
| --- | --- |
| [Three.js r160](https://github.com/mrdoob/three.js/blob/r160/README.md) | Mở đầu bằng bản chạy thử, minh họa và liên kết tài liệu. |
| [Arduino-ESP32 3.0.0](https://github.com/espressif/arduino-esp32/blob/3.0.0/README.md) | Ghi rõ cấu hình, phần cứng tương thích và mốc thay đổi. |
| [HX711 0.7.5](https://github.com/bogde/HX711/blob/0.7.5/README.md) | Đặt hướng dẫn đọc số, giới hạn và hiệu chuẩn cạnh cách dùng. |
| [Serial Terminal tại 5adda5a](https://github.com/GoogleChromeLabs/serial-terminal/blob/5adda5a9b239988e172166d529be80d56a0a3a46/README.md) | Nêu trình duyệt hỗ trợ, quyền kết nối và cách chạy trên máy. |

### Phiên bản và ghi công

[Lịch sử thay đổi](tn03/CHANGELOG.md) · [Lịch sử mã nguồn công khai](https://github.com/giakhanh22102004abcd-cmyk/giakhanh22102004abcd-cmyk.github.io/commits/main/tn03) · [Giấy phép và ghi công](tn03/VAN-HANH.md#nguồn-và-ghi-công)

Cả ba video có lời thuyết minh tiếng Việt đồng bộ với hình ảnh. Trong cảnh quay nguyên mẫu, lời đọc thay cho âm thanh hiện trường. Phần mô phỏng và ba phim dùng [giọng nữ Mai Anh, tổng hợp bằng VieNeu-TTS v3 Turbo](tn03/media/voice-credit.txt).

[Bản tin y sinh · 01:28](https://giakhanh22102004abcd-cmyk.github.io/tn03/#ban-tin) · [MP4](tn03/media/m1-bantin.mp4) · [Phụ đề](tn03/media/m1-bantin.vtt) · [Lời đọc](tn03/media/m1-bantin.txt)

[Cảnh quay nguyên mẫu · 00:17](https://giakhanh22102004abcd-cmyk.github.io/tn03/#phim-that) · [MP4](tn03/media/nguyen-mau.mp4) · [Phụ đề](tn03/media/nguyen-mau.vtt) · [Lời đọc](tn03/media/nguyen-mau.txt)

[Tháo và ráp chốt M5 · 00:12](https://giakhanh22102004abcd-cmyk.github.io/tn03/#chot-m5) · [MP4](tn03/media/chot.mp4) · [Phụ đề](tn03/media/chot.vtt) · [Lời đọc](tn03/media/chot.txt)

## Hỗ trợ kỹ thuật

**[Đặng Gia Khánh](https://giakhanh22102004abcd-cmyk.github.io/)** hỗ trợ kỹ thuật cho nhóm học sinh TN03 trong việc xây dựng giao diện kết nối M1 qua USB, mô hình 3D và biểu đồ tương tác. Các tài liệu nghiên cứu, số đo và hình ảnh nguyên mẫu có nguồn riêng trong [bảng minh chứng](tn03/MINH-CHUNG.md).

[Liên hệ hợp tác](https://giakhanh22102004abcd-cmyk.github.io/#lien-he) · [Đánh giá website ở chân trang](https://giakhanh22102004abcd-cmyk.github.io/tn03/?gk=1) · [Lời hướng dẫn mô phỏng](tn03/media/cach-dung.txt)

### Bản phát triển ban đầu

[Tài liệu ban đầu](https://github.com/giakhanh22102004abcd-cmyk/D-n-y-sinh/blob/c3a5eb843dc18812c52031bcf26a104fcd4f5133/README.md) · [Công cụ dựng bản ban đầu](tools/) · [Kiểm thử của bản ban đầu](tests/). Các tệp gốc phục vụ đối chiếu lịch sử.
