// Số trang PDF tính từ bìa. Đường dẫn tính từ thư mục gốc của trang TN03.
export const sources = [
  {
    id:'S1', title:'IIIa · Mục 1.1 và 1.2 · Phạm vi nghiên cứu', link:'docs/bao-cao.pdf#page=3',
    text:'TN03 nghiên cứu mô-đun M1 gắn ngoài nộm người lớn để quan sát lực khi luyện sơ cứu hóc dị vật. TN03 muốn biết hai lần ép mạnh gần bằng nhau có thể dồn lực về hai phía khác nhau không. Lực trên nộm khác với áp suất đường thở. Chỉ thực hành trên nộm. Dữ liệu chưa xác lập ngưỡng an toàn hoặc hiệu quả sơ cứu trên người.'
  },
  {
    id:'S2', title:'IIIa · Hình 2 và 3 · Cấu tạo tháng 12/2026', link:'docs/bao-cao.pdf#page=4',
    text:'Theo thiết kế, đế mica 140 × 140 × 5 mm, tấm ép 120 × 120 × 5 mm. Chưa có phiếu đo hoàn chỉnh trên máy. Bốn ngàm giữ hai tấm song song, bốn bu lông giới hạn hành trình. Hai gối đo cách nhau 26 mm, tải danh định 50 kg mỗi gối. Hai màng FSR ở bụng và ba ở lưng theo dõi tiếp xúc. MPU-6050 theo dõi chuyển động, ESP32-S3 chuyển dữ liệu qua USB. Màng đo lực đơn dễ bão hòa, thanh trượt dễ kẹt khi đẩy xiên.'
  },
  {
    id:'S3', title:'IIIa · Mục 2.3 và Hình 5 · Phép tính hai gối', link:'docs/bao-cao.pdf#page=6',
    text:'Gá cụm đo và áo phủ rồi trừ bì khi không tải. Mỗi gối cách tâm 13 mm. Khi tấm gần cân bằng, tổng lực F = F₁ trái + F₂ phải (N), độ lệch eₓ = 13 × (F₂ − F₁) / F (mm). Dương sang phải, âm sang trái. F gần 0 làm phép chia nhạy với nhiễu. Vị trí hợp lực không xác định chính xác vị trí bàn tay. Cờ lỗi hiện do quy tắc phần mềm tạo ra.'
  },
  {
    id:'S4', title:'IIIa · Bảng 1 và Hình 6 · Kế hoạch đánh giá', link:'docs/bao-cao.pdf#page=7',
    text:'Chưa thử nghiệm trên người học. Sau khi có ý kiến chuyên môn và đồng thuận, TN03 dự kiến bốc thăm chia 52–60 sinh viên từ 18 tuổi vào hai nhóm. Mỗi người ép trên nộm 10 nhịp trước, 3 lượt × 10 nhịp luyện và 10 nhịp sau. Chỉ nhóm A nhận phản hồi lúc luyện. Dự kiến hai người chấm độc lập 200 đoạn phim và kiểm tra duy trì kỹ năng sau 7 ngày.'
  },
  {
    id:'S5', title:'IIIa · Nhật ký và Bảng 3 · Các đợt thử năm 2026', link:'docs/bao-cao.pdf#page=8',
    text:'TN03 lắp cụm ngày 16/11, rà dây ngày 24–25/11, thử trên nộm ngày 26/11. Video ngày 02/12 ghi phần cứng. Ngày 15/12 có 461 bản tin thử sớm. Ngày 19/12 có 386 mẫu nền, 735 bản tin chạm và 268 nhịp rà lỗi. Ngày 21/12 TN03 thử Wi-Fi qua 4 pha, mỗi pha 5 giây, rồi ghi 5.998 mẫu không tải trong 30 giây và 17 nhịp ép. Một nhịp gồm nhiều bản tin.'
  },
  {
    id:'S6', title:'IIIa · Hình 8–10 và Bảng 4 · Kiểm tra tín hiệu', link:'docs/bao-cao.pdf#page=9',
    text:'Ngày 21/12, trong 5 giây bật Wi-Fi trên bo, F₂ sụt dưới −0,9 N 48 lần. Tắt lại 5 giây có 0 lần, độ lệch chuẩn giảm từ 0,527 xuống 0,236 N. Chưa rõ nguyên nhân. Cả 3 lần trừ bì khi tắt đều thành công. Nền tổng lực trung bình −0,039 N. Gần 200 dòng/giây chưa cho biết tần số cập nhật từng kênh. Trong R56 ngày 19/12, hai vùng bụng cùng đáp ứng ở giây 13,12.'
  },
  {
    id:'S7', title:'IIIa · Bảng 5 và Hình 11–12 · AI và dữ liệu cũ', link:'docs/bao-cao.pdf#page=10',
    text:'ESP32-S3 chạy cây quyết định mẫu 1.000 lượt, trung vị 1 µs, tối đa 10 µs. Chưa đo độ chính xác phân loại hay độ trễ toàn hệ thống. R55 ngày 15/12 có lực trên 120 N khi người thử báo chưa ép, nền chưa rõ nên chỉ minh họa cách tính. Trong 268 nhịp ngày 19/12, kênh chuyển động đứng yên ở 266 nhịp, 47 nhịp thiếu tín hiệu bụng tại đỉnh, 17 nhịp vượt vùng ±7,8 mm.'
  },
  {
    id:'S8', title:'IIIa · Bảng 6 và Hình 13 · R01 đến R17', link:'docs/bao-cao.pdf#page=11',
    text:'Ngày 21/12/2026, TN03 ép 17 nhịp liên tiếp trên nộm, tắt Wi-Fi trên bo. Mỗi dòng lấy đồng thời f1 trái, f2 phải, total (N), e (mm), adc1 và adc2 (mã chạm bụng, không phải N) tại đỉnh tổng lực. Các kênh dùng hệ số mặc định. Làm tròn riêng có thể làm tổng chênh 0,01 N. Cờ xét cả nhịp. R09 có f2 = 23,09 N tại đỉnh, sau đó giảm xuống −1,02 N khi nhả nên có cảnh báo.'
  },
  {
    id:'S9', title:'IIIa · Hình 13a và Bảng 7 · So sánh 17 đỉnh', link:'docs/bao-cao.pdf#page=12',
    text:'R03 và R10 chênh tổng lực 4,94 N, vị trí hợp lực cách 11,45 mm, gối phải chịu 69,9% và 25,8%. Giữ cả R09, trung bình 80,12 N, trung vị 79,95 N, độ lệch chuẩn 12,25 N. Có 14 nhịp lệch trái, 3 lệch phải, chưa thể quy cho người tập. Trong 136 cặp, 26 cặp chênh tối đa 5 N và 8 trong 26 cặp lệch trái dấu. Mốc 5 N chọn sau đo, các cặp dùng chung nhịp.'
  },
  {
    id:'S10', title:'IIIa · Mục 4.4 và Hình 14 · Việc chưa kiểm chứng', link:'docs/bao-cao.pdf#page=13',
    text:'Kế hoạch hiệu chuẩn từng kênh dùng 6 mức 0, 5, 10, 20, 30, 40 kg, tăng và giảm qua 3 vòng thành 36 điểm, kiểm tra độc lập 12 điểm. Mục tiêu sai số lực tối đa 5% ở 10–40 kg. Thử cùng tải tại −10, 0 và +10 mm rồi gá lại để kiểm tra mục tiêu ±2 mm. AI cần nhãn độc lập. Buồng thử Gen-2 so thành phẳng với 4 ray mới là thiết kế, dự toán 270.000–430.000 đồng.'
  },
  {
    id:'S11', title:'Ảnh lắp ráp · tr. 2 và BC-TN03 · mục 3.1.1', link:'docs/lap-rap.pdf#page=2',
    text:'Phiếu cắt mica 19/11/2026 chọn đế 140 × 140 × 5 mm và tấm ép 120 × 120 × 5 mm. Đế 145 mm là phương án khác. Kích thước STL là kích thước bao, chưa đo xác nhận trên máy. BC-TN03 tháng 11 ghi đế bản vẽ ban đầu 140 × 140 × 6 mm và đế gia công 145 × 145 × 5 mm. Hai lá uốn PETG dày 1,4 mm. Bốn bu lông inox 304 M5 × 35 mm lồng trong ống PETG dài 14,5 mm, khe thiết kế 1,0–1,5 mm. Chốt bảo vệ dầm khi quá tải. Các kích thước chốt này thuộc bản tháng 11.'
  },
  {
    id:'S12', title:'BC-TN03 · Mục 3.1.2 · Điện tử tháng 11/2026', link:'docs/bc-tn03.pdf#page=6',
    text:'Hộp rời SideDock 05 kích thước 109 × 72 × 34 mm nối với cụm bụng bằng cáp 1 m. Bo ESP32-S3-N16R8 chạy 240 MHz, Flash 16 MB, PSRAM 8 MB. Hai dầm 50 kg đấu song song vào một HX711 24 bit nên chỉ đọc tổng lực. USB-C UART/COM chạy 921600 bit/giây. Tránh USB-OTG trên bản này vì dùng chung chân GPIO 19 và 20.'
  },
  {
    id:'S13', title:'Bảng kê 22/12 · Đơn mua và dự toán tháng 11', link:'docs/chi-phi.html',
    text:'BC-TN03 tháng 11, Bảng 4, đơn vị nghìn đồng. Hai dầm 90, HX711 80 mẫu/giây giá 20, hai màng FSR 402 giá 45, MPU6050 giá 35, bộ đo áp suất MPS20N0040D và HX710B giá 45, vật tư cơ khí 95. Cộng 330. Bo ESP32-S3 giá 180, màn hình TFT 3,5 inch 480 × 320 giá 180, hộp và phụ kiện 90. Cộng 450. Tổng dự toán 780.000 đồng, chưa gồm nộm. Bảng kê 22/12/2026 có 15 ảnh lịch sử mua hàng, 23 đơn, 45 dòng. Tổng giá món 1.779.464 đồng. Tổng thực trả 1.569.362 đồng gồm dụng cụ dùng lại ước 235.900 đồng, hàng thử và vật tư theo gói. Chưa xác định chi phí một bộ do chưa kiểm lượng thực dùng của 41 dòng ngoài dụng cụ và 10 khoản thiếu chứng từ, trong đó thiếu bằng chứng mua 3 FSR và 1 HX711. Ảnh không ghi số hóa đơn thuế. D10 cặp dầm 50 kg giá 54.000 đồng. D14 vít M4 ảnh M11 trang 7 giá món 17.500 đồng, thực trả 49.074 đồng, chênh 31.574 đồng chưa rõ nguyên nhân. Excel dự toán 943.000 đồng cho phần điện tử Gen2, chưa có đơn riêng. Không cộng với dự toán buồng thử hoặc tiền đã chi cho M1.'
  },
  {
    id:'S14', title:'BC-TN03 · Hình 8 và Bảng 6 · Chạy thử trên nộm', link:'docs/bc-tn03.pdf#page=11',
    text:'Ảnh ngày 26/11/2026 cho thấy màn hình chuyển giữa trạng thái xanh và đỏ khi thử trên nộm. Chú thích ảnh 8a ghi 160,9 N. Màu báo chỉ xác nhận thiết bị có phản hồi. Đến ngày đó TN03 chưa có tệp CSV hiệu chuẩn tĩnh bằng quả cân. Không dùng chữ “Đạt chuẩn” trên màn hình làm căn cứ xác nhận an toàn trên người.'
  },
  {
    id:'S15', title:'Hướng dẫn USB · Trang 1 · Cổng COM và mốc 0', link:'docs/ket-noi-m1.pdf#page=1',
    text:'Giao diện web đã thử qua USB mô phỏng, chưa xác minh với M1 thật. Trên Windows, so danh sách Ports (COM & LPT) trước và sau khi cắm cáp dữ liệu. Đóng ứng dụng giữ cổng COM. Giữ đai vừa đủ, bỏ tay khỏi tấm ép. Buổi đo chuẩn chờ ổn định 15 phút. Nếu máy hỗ trợ MODE/AUTO-TARE theo E4, giữ nút 2 giây sau khởi động để đặt mốc 0. Trừ bì chưa thay thế hiệu chuẩn.'
  },
  {
    id:'S16', title:'Hướng dẫn USB · Trang 2 · Định dạng dữ liệu', link:'docs/ket-noi-m1.pdf#page=2',
    text:'Trong “Theo dõi”, chọn “Kết nối USB”, chọn tốc độ đúng với chương trình trên bo rồi “Chọn cổng USB”. Chưa xác nhận tốc độ bản hai kênh. Mỗi dòng một bản tin. CSV một kênh dùng t_ms,luc_N, hai kênh dùng t_ms,luc1_N,luc2_N, đơn vị ms và N. Hai kênh còn nhận CSV D5 đủ 18 cột hoặc JSON từng dòng. Kiểm tra nhãn “USB · Trực tiếp” và số bản tin tăng.'
  },
  {
    id:'S17', title:'Hướng dẫn USB · Trang 3 · Đọc lực và lưu phiên', link:'docs/ket-noi-m1.pdf#page=3',
    text:'Một kênh chỉ cho tổng lực. Hai mũi tên cùng tỉ lệ trong mỗi khung hình. Chỉ lực dương có mũi tên khi tổng từ 1 N và không có kênh âm. Sau hơn 2 giây thiếu mẫu hợp lệ, trang giữ số cuối và ẩn mũi tên. Kiểm tra “Xem 5 dòng USB gần nhất”. Bộ nhớ tạm giữ tối đa 240.000 bản tin. Bấm “Dừng phiên” rồi “Lưu CSV” trước khi đóng. Dùng “Mở CSV” để phát lại.'
  },
  {
    id:'S18', title:'Hướng dẫn vận hành · Trình diễn và ghép điện thoại', link:'docs/van-hanh.html',
    text:'Trong “Cấu tạo”, chọn phiên bản, bấm “Tách lớp” để xem từng cụm rồi “Ráp lại”. Bấm S mở 14 trang chiếu, N bật hoặc ẩn lời nói. “Phát 17 nhịp” dùng đỉnh đã lưu, thời gian phát chỉ để minh họa. Dùng Chrome hoặc Edge trên máy tính nhận USB. Để xem hai kênh trên điện thoại, chọn “Ghép điện thoại” trên cả hai máy cùng mạng và trao đổi mã riêng. Giữ Wi-Fi trên bo M1 tắt.'
  },
  {
    id:'S19', title:'Thể lệ cấp tỉnh · Văn bản gốc', link:'docs/the-le.html#van-ban',
    text:'Cuộc thi khoa học kỹ thuật học sinh trung học tỉnh Quảng Ngãi năm học 2026–2027. Quy định kèm Quyết định 3195/QĐ-SGDĐT ngày 14/11/2026 dẫn chiếu Thông tư 84/2026/TT-BGDĐT ngày 30/09/2026. Kế hoạch 1562 ngày 20/10 là tiến độ chung, Công văn 5455 ngày 31/10 hướng dẫn cụ thể. Trang tra cứu không xác nhận tư cách dự thi.'
  },
  {
    id:'S20', title:'CV 5455 · Mục 1 và 3.a · Lịch cấp tỉnh', link:'docs/quy-dinh/cv-5455.pdf#page=1',
    text:'Đơn vị dự thi nộp hồ sơ trên hệ thống từ 20/12/2026 đến trước 17 giờ ngày 24/12/2026, theo hướng dẫn cụ thể của Sở dù Kế hoạch 1562 ghi trước 28/12. Thi từ 08/01 đến 10/01/2027. Địa điểm sẽ thông báo sau. Chưa có xác nhận nộp, lịch phỏng vấn cá nhân hoặc phê duyệt TN03 trong các nguồn này.'
  },
  {
    id:'S21', title:'Quy định 3195 · Điều 3 và 4', link:'docs/quy-dinh/quy-dinh-3195.pdf#page=2',
    text:'Dự án một học sinh hoặc hai học sinh cùng trường, một lĩnh vực. Mức đóng góp phải trung thực. Tóm tắt tối đa 300 chữ. Nghiên cứu không quá 12 tháng liên tục và kết thúc ít nhất 15 ngày trước khai mạc, tức muộn nhất 24/12/2026 với khai mạc 08/01/2027. Không dùng kết quả sau ngày kết thúc thực tế.'
  },
  {
    id:'S22', title:'Bản tra cứu TN03 · Cần trường xác nhận', link:'docs/quy-dinh/tra-cuu-tn03.pdf#page=2',
    text:'Bản tra cứu TN03 ghi dự án cá nhân do một học sinh thực hiện, lĩnh vực Vật lý kỹ thuật, có chỗ bản cũ dùng chữ “nhóm”. Cần đối chiếu hồ sơ trường xác nhận. Bản tra cứu ghi cột xác nhận nhật ký còn trống và giới hạn 15 trang của IIIa. Báo cáo IIIa trên web có 15 trang tính cả bìa, khác số 13 trang trong bản tra cứu. Chỉ nêu số liệu đã đối chiếu với dữ liệu gốc. Mã TN03, chủ tài khoản GitHub và tên người hỗ trợ không xác định danh tính thí sinh.'
  },
  {
    id:'S23', title:'CV 5455 · Mục 3.b và 4 · Hồ sơ', link:'docs/quy-dinh/cv-5455.pdf#page=2',
    text:'Học sinh lớp 8 đến 12, học tập và rèn luyện năm học 2025–2026 từ mức Khá. Cần quyết định cử dự án, đăng ký, xác nhận kết quả, thuyết minh chọn dự án, kế hoạch đã duyệt, báo cáo IIIa, tóm tắt IIIb, cam kết và các phiếu theo trường hợp, gồm đánh giá rủi ro, ý kiến chuyên môn, đồng thuận nếu có. Nhật ký và minh chứng dữ liệu gốc ở Phụ lục V, khai báo công nghệ số và AI ở VI theo điều khoản chuyển tiếp. Chuẩn bị poster theo VII.'
  },
  {
    id:'S24', title:'TT 84 · Điều 3.1 · Chuyển tiếp', link:'docs/quy-dinh/tt-84.pdf#page=1',
    text:'Nếu cơ sở giáo dục đã duyệt kế hoạch nghiên cứu trước ngày Thông tư có hiệu lực 30/09/2026, yêu cầu nhật ký, dữ liệu gốc, khai báo công nghệ số và AI chỉ áp dụng với phần nghiên cứu thực hiện từ 30/09/2026. Chưa xác nhận ngày phê duyệt TN03.'
  },
  {
    id:'S25', title:'Quy chế kèm TT 84 · Điều 14 và 15', link:'docs/quy-dinh/tt-84.pdf#page=13',
    text:'Điều 14, tr. 12–13, yêu cầu nhật ký liên tục, xác nhận của người hướng dẫn ít nhất mỗi tháng một lần và giữ dữ liệu, minh chứng gốc. Điều 15 cho tra cứu, kiểm tra chính tả, ngữ pháp không cần khai. Hỗ trợ xử lý hay phân tích dữ liệu, mô phỏng, lập trình, tạo hình, soạn hay dịch báo cáo hoặc poster phải khai trung thực mục đích, phạm vi, mức độ sử dụng, có người hướng dẫn xác nhận. Cấm che giấu, giả mạo, sao chép trái phép hay dùng AI làm thay nội dung nghiên cứu cốt lõi.'
  },
  {
    id:'S26', title:'Website TN03 · Khai báo hỗ trợ và công cụ số', link:'docs/the-le.html#khai-bao',
    text:'Đặng Gia Khánh hỗ trợ phần giải phẫu và kỹ thuật website, gồm giao diện USB, mô hình 3D và biểu đồ lực. Việc viết mã và nội dung web có dùng ChatGPT/Codex. Khai cụ thể ai làm gì với trang web, mô hình 3D, video và công cụ đã dùng. Tên gọi hỗ trợ không thay cho khai đầy đủ. Nếu có người làm thay, báo đúng với trường để rà soát. Theo Điều 16.2 Quy chế kèm TT 84, học sinh phải tự làm phần cốt lõi như thiết kế nghiên cứu, thu thập và xử lý dữ liệu gốc, chế tạo và kiểm tra nguyên mẫu kỹ thuật, kết luận.'
  },
  {
    id:'S27', title:'Đối chiếu poster và ẩn danh', link:'docs/the-le.html#an-danh',
    text:'Theo bản tra cứu TN03 tr. 2–3, cần đối chiếu quy cách chính thức với trường. Rà tên, trường, logo, QR, đường dẫn, mặt người và thuộc tính tệp ở bản dùng để chấm. Ghi nguồn hình và đồ thị. Vẫn khai đầy đủ trong biểu mẫu yêu cầu. Bản tra cứu nêu poster điện tử PDF đúng 4 trang, tối đa 20 MB. Web có PDF 4 trang, bản in riêng 3 tấm. Chưa xác nhận hồ sơ đã đạt.'
  },
  {
    id:'S28', title:'Quy định 3195 · Điều 15 và 16 · Tiêu chí chấm', link:'docs/the-le.html#tieu-chi',
    text:'Ít nhất ba giám khảo đánh giá độc lập qua báo cáo và phỏng vấn tại poster. Theo Phụ lục 2 Quy chế kèm Thông tư 84, dự án kỹ thuật có 20 tiêu chí, mỗi tiêu chí tối đa 5 điểm. Tự đánh giá không phải kết quả chấm. Chỉ dự án giải Nhất cấp tỉnh vào vòng chọn dự thi quốc gia.'
  },
  {
    id:'S29', title:'Cơ chế thở, nuốt và ho · Hình minh họa và giới hạn của M1', link:'docs/giai-phau-m1.html',
    text:'Phim giải phẫu 3D dài 95 giây, 23 cảnh. Khối thức ăn màu tím vào thực quản phía sau khí quản. Hai ví dụ độc lập minh họa khối thức ăn màu tím gây tắc hoàn toàn (00:49) và tắc một phần (00:53,1) ở cửa vào thanh quản. Ho mạnh có thể đẩy dị vật ra khi còn luồng khí. Từ 01:05, phim chuyển sang M1 trên nộm. Có thể so sánh R03 và R10 (S8) ở 00:35 trong phim thực hành hoặc 01:11 trong phim tổng quan. M1 ghi lực và vùng chạm, không phát hiện dị vật hoặc đo áp suất đường thở. Hình minh họa không phải kết quả thử nghiệm trên người.'
  }
];

// data/bang-6.csv · Nguồn S8. Giữ các số đã làm tròn riêng như bảng gốc.
export const table = [
  {"id": "R01", "f1": 30.29, "f2": 41.29, "total": 71.58, "e": 2.0, "adc1": 3504, "adc2": 3367},
  {"id": "R02", "f1": 72.03, "f2": 31.13, "total": 103.16, "e": -5.15, "adc1": 3539, "adc2": 3317},
  {"id": "R03", "f1": 19.48, "f2": 45.14, "total": 64.62, "e": 5.16, "adc1": 3495, "adc2": 3307},
  {"id": "R04", "f1": 47.34, "f2": 50.92, "total": 98.25, "e": 0.47, "adc1": 3591, "adc2": 3417},
  {"id": "R05", "f1": 49.79, "f2": 41.38, "total": 91.17, "e": -1.2, "adc1": 3591, "adc2": 3375},
  {"id": "R06", "f1": 41.27, "f2": 39.43, "total": 80.7, "e": -0.3, "adc1": 3549, "adc2": 3308},
  {"id": "R07", "f1": 54.54, "f2": 42.81, "total": 97.35, "e": -1.57, "adc1": 3493, "adc2": 3474},
  {"id": "R08", "f1": 46.88, "f2": 36.89, "total": 83.77, "e": -1.55, "adc1": 3486, "adc2": 3471},
  {"id": "R09", "f1": 46.95, "f2": 23.09, "total": 70.03, "e": -4.43, "adc1": 3243, "adc2": 3413},
  {"id": "R10", "f1": 51.62, "f2": 17.95, "total": 69.56, "e": -6.29, "adc1": 2824, "adc2": 3435},
  {"id": "R11", "f1": 58.04, "f2": 18.03, "total": 76.07, "e": -6.84, "adc1": 3307, "adc2": 3571},
  {"id": "R12", "f1": 58.51, "f2": 28.68, "total": 87.19, "e": -4.45, "adc1": 3223, "adc2": 3559},
  {"id": "R13", "f1": 56.96, "f2": 19.53, "total": 76.49, "e": -6.36, "adc1": 3159, "adc2": 3574},
  {"id": "R14", "f1": 59.08, "f2": 23.2, "total": 82.27, "e": -5.67, "adc1": 3175, "adc2": 3508},
  {"id": "R15", "f1": 55.09, "f2": 24.87, "total": 79.95, "e": -4.91, "adc1": 3478, "adc2": 3636},
  {"id": "R16", "f1": 53.16, "f2": 21.45, "total": 74.61, "e": -5.53, "adc1": 3428, "adc2": 3527},
  {"id": "R17", "f1": 43.77, "f2": 11.53, "total": 55.29, "e": -7.58, "adc1": 3228, "adc2": 3467}
];
