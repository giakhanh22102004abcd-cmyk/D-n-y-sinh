// Các ảnh gốc chỉ minh họa phần cứng. Số đo, mốc thử và dự toán lấy từ nguồn ghi ở từng mục.
// Số trang PDF tính cả bìa. Ảnh được tra bằng tên tệp không có đuôi trong data/gallery.js.
window.M1_PROOF = (() => {
  const iii = (page, label) => [label + ' · IIIa', 'docs/bao-cao.pdf#page=' + page];
  const bc = (page, label) => [label + ' · BC-TN03', 'docs/bc-tn03.pdf#page=' + page];
  const usb = page => ['Hướng dẫn USB · tr. ' + page, 'docs/ket-noi-m1.pdf#page=' + page];
  const item = (images, fact, source, next) => ({images, fact, source, next});
  const peaks = iii(11, 'Bảng 6');
  const avg = iii(12, 'Bảng 7');
  const structure = iii(4, 'Mục 2.2');
  const formula = iii(6, 'Hình 5');
  const plan = iii(13, 'Mục 4.4');
  const prices = bc(8, 'Bảng 4');

  return {
    start: item(['setup','z04'], 'Hai gối đỡ cách nhau 26 mm. Trên bản tháng 12, mỗi gối cho một số đọc lực riêng khi ép bụng trên nộm.', structure, ['method','result','learn']),
    method: item(['z04','z14'], 'M1 ghi hai lực cùng thời điểm tổng lực đạt đỉnh. Tín hiệu chạm ở hai vùng bụng được lưu riêng theo mã ADC.', iii(11,'Mục 3.3'), ['m3','sensors','calc']),
    result: item(['z07','z04'], 'Từ R03 sang R10, tổng lực tăng 4,94 N nhưng phần tải trên gối phải giảm từ 69,9% xuống 25,8%.', iii(12,'Hình 13a'), ['m4','pairs','limits']),
    origin: item(['setup','z15'], 'Ngày 21/12/2026, nhóm ghi 5.998 mẫu không tải trong 30 giây và 17 nhịp ép. Hai tập số liệu có mục đích riêng.', iii(8,'Bảng 3'), ['m11','m13','proof']),
    units: item(['z04','z07'], 'R03 có F₁ = 19,48 N và F₂ = 45,14 N. Gối phải chịu lực lớn hơn nên độ lệch mang dấu dương, +5,16 mm.', peaks, ['calc','m5','terms']),
    calc: item(['z04','z03'], 'Hai gối cách tâm 13 mm về hai phía. Khi cả hai lực đều dương, vị trí hợp lực nằm giữa −13 mm và +13 mm.', formula, ['m2','m3','m17']),
    limits: item(['setup','hinh-8a'], 'Nhóm mới thử trên nộm. Màu trên màn hình chưa chứng minh hiệu quả sơ cứu hay xác lập ngưỡng lực an toàn trên người.', iii(3,'Mục 1.2'), ['m20','m19','proof']),
    proof: item(['z04','setup'], 'Bảng kiểm tra ghi nhận M1 phân biệt được bên chịu lực lớn hơn. Sai số vị trí vẫn chờ đối chiếu với các vị trí chuẩn.', iii(7,'Bảng 1'), ['c18','m19','refs']),
    pairs: item(['z04','z07'], 'Từ 17 nhịp có 136 cặp khác nhau. Trong 26 cặp chênh tổng lực tối đa 5 N, có 8 cặp lệch về hai phía của tâm.', iii(12,'Mục 4.2'), ['m6','m4','sample']),
    mean: item(['z04','setup'], 'Lực đỉnh thấp nhất là 55,29 N ở R17 và cao nhất là 103,16 N ở R02. Hai giá trị cách nhau 47,87 N.', peaks, ['m7','m9','m20']),
    learn: item(['z01','z07'], 'Trong bản tin, hai gối đo xuất hiện ở 00:20, dây ở 00:45 và ảnh lắp thử ở 01:09. Cảnh nút xốp bật ra ở 01:11 chỉ là minh họa. R03 lệch phải ở 01:16, R10 lệch trái ở 01:19.', ['Bản tin y sinh · 01:28','#ban-tin'], ['hardware','m4','u12']),
    schedule: item(['z01','setup'], 'Theo kế hoạch, nhóm tổng duyệt ngày 08/01/2027, kiểm tra thiết bị ngày 09/01 và dự thi ngày 10/01.', ['Lịch dự kiến của nhóm','#tien-do'], ['u11','u13','u1']),
    photos: item(['z01','z15'], 'Hình 3a đến 3e tập hợp 23 góc chụp phần cứng. Dùng ảnh để xem cách lắp và đường dây, không suy ra độ chính xác phép đo.', iii(5,'Hình 3a đến 3e'), ['c17','hardware','pt5']),
    author: item(['setup','z01'], 'Bìa báo cáo tháng 12 ghi lĩnh vực Vật lý kỹ thuật và năm học 2026–2027. Bản công khai không nêu tên cá nhân.', iii(1,'Bìa báo cáo'), ['origin','proof','refs']),
    sample: item(['setup','z07'], 'R01 đến R17 là 17 nhịp liên tiếp trên nộm trong cùng một lượt thử. Một nhịp có thể xuất hiện trong nhiều cặp so sánh.', iii(12,'Mục 4.2'), ['pairs','m19','m8']),
    sensors: item(['z04','z02'], 'Ngoài hai gối đo và năm vùng chạm, hồ sơ tháng 12 còn ghi cảm biến MPU-6050 theo dõi chuyển động của cụm ép.', structure, ['pt2','c8','c9']),
    hardware: item(['z01','z15'], 'Cáp dẹt nối cụm ép với hộp điều khiển qua một bo trung gian. Có thể lần theo đường cáp ở Hình 3d và 3e.', iii(5,'Hình 3d và 3e'), ['pt0','pt5','pt6']),
    gen: item(['z01','z03'], 'Ảnh là M1 hiện có. Buồng thử Gen-2 mới ở bước thiết kế, dự toán 270.000–430.000 đồng, chưa có số đo thực nghiệm.', iii(13,'Hình 14'), ['c14','c18','m18']),
    terms: item(['hinh-2','z04'], 'R01 là nhịp ép đầu tiên trong loạt 17 nhịp trên nộm. Tại đỉnh, gối trái ghi 30,29 N và gối phải ghi 41,29 N.', peaks, ['units','method','start']),
    refs: item(['setup','z07'], 'Tài liệu [17] nghiên cứu điểm đặt lực khi ép ngực. Số liệu ép bụng trên nộm của M1 được trình bày riêng ở Bảng 6.', iii(14,'Tài liệu [17]'), ['origin','proof','limits']),

    pt0: item(['z13', 'z05'], 'Phiếu cắt chọn đế mica 140 × 140 × 5 mm. Cần đo lại đế trên máy để xác nhận.', ['Kích thước thiết kế · tr. 2', 'docs/lap-rap.pdf#page=2'], ['c4', 'c12', 'pt1']),
    pt1: item(['z03','z07'], 'Bản tháng 12 có 4 ngàm giữ hai tấm song song và 4 bu lông giới hạn hành trình. Báo cáo này chưa ghi chiều dài chốt.', structure, ['c5','pt2','c3']),
    pt2: item(['z04','z03'], 'Hai dầm đặt đối xứng cách nhau 26 mm. Tải danh định ghi cho từng cảm biến là 50 kg.', structure, ['c6','m2','m15']),
    pt3: item(['z07', 'z03'], 'Trên bản vẽ, tấm ép 120 × 120 × 5 mm nhỏ hơn đế 20 mm theo mỗi cạnh.', ['Kích thước thiết kế · tr. 2', 'docs/lap-rap.pdf#page=2'], ['c4', 'pt2', 'calc']),
    pt4: item(['z02','z07'], 'Ở giây 13,12 của bản ghi R56, hai màng bụng cùng đáp ứng. Số đọc lần lượt là 2.333 và 2.123 mã ADC.', iii(9,'Bảng 4'), ['c8','m14','sensors']),
    pt5: item(['z08','z14'], 'Bo trung gian có hai đầu cắm cáp dẹt. Khi lắp lại, cần kiểm tra đầu cắm và độ căng của dây dẫn.', iii(5,'Hình 3b và 3d'), ['c7','c11','pt6']),
    pt6: item(['z15','z18'], 'Bản tháng 11 dùng bo ESP32-S3 và màn hình TFT 3,5 inch, độ phân giải 480 × 320 điểm ảnh.', prices, ['c11','u1','m18']),

    m1: item(['z04','z07'], 'Hai nhịp R01 và R10 chênh tổng lực 2,02 N, trong khi vị trí hợp lực quy đổi cách nhau 8,29 mm.', iii(12,'Mục 4.1'), ['m2','m4','m6']),
    m2: item(['z04','z03'], 'Với R03, lấy 13 × (45,14 − 19,48) / 64,62 được khoảng +5,16 mm. Dấu cộng chỉ phía gối phải.', iii(12,'Mục 4.1'), ['calc','m5','m17']),
    m3: item(['z07','z04'], 'Khi tổng lực gần 0, nhiễu nhỏ có thể làm độ lệch tính ra thay đổi mạnh. Nhóm dùng giá trị ở đỉnh mỗi nhịp.', formula, ['m2','m9','m11']),
    m4: item(['z04','z07'], 'R03 lệch +5,16 mm, R10 lệch −6,29 mm. Khoảng cách 11,45 mm mô tả hai vị trí hợp lực, chưa cho biết bàn tay dịch bao xa.', iii(12,'Hình 13a'), ['m5','m6','m17']),
    m5: item(['z04','z07'], 'R10 có 51,62 + 17,95 = 69,57 N. Do làm tròn từng cột, số này cao hơn 0,01 N so với tổng 69,56 N đã lưu.', iii(11,'Ghi chú Bảng 6'), ['m2','m4','m7']),
    m6: item(['z07','z04'], 'Ở R01 và R10, độ lệch lần lượt là +2,00 và −6,29 mm. Chênh lệch tổng lực chỉ 2,02 N.', peaks, ['pairs','result','m8']),
    m7: item(['setup','z04'], 'Khi giữ cả R09, trung bình 17 đỉnh là 80,12 N và trung vị là 79,95 N. Độ lệch chuẩn giữa các đỉnh là 12,25 N.', avg, ['m9','m16','m20']),
    m8: item(['z05','z04'], 'Từ R05 đến R17 có 13 nhịp liên tiếp lệch trái. Độ nhạy của hai kênh và cách gá máy đều cần được kiểm tra.', iii(12,'Mục 4.2'), ['m15','m17','c12']),
    m9: item(['z04','z08'], 'R09 có lực phải 23,09 N ở đỉnh. Mức −1,02 N xuất hiện sau đỉnh, khi nhả tay. Dòng R09 chỉ ghi số đo tại đỉnh.', iii(11,'Hình 13 và Bảng 6'), ['m3','m10','m7']),
    m10: item(['z15','z16'], 'Trong 5 giây bật Wi-Fi, độ lệch chuẩn của lực phải là 0,527 N. Khi tắt lại, mức này về 0,236 N. Cơ chế nhiễu còn chưa rõ.', iii(9,'Hình 8'), ['c13','m11','u10']),
    m11: item(['z08','z15'], 'Khi tắt Wi-Fi, 5.998 mẫu không tải trong 30 giây có tổng lực trung bình −0,039 N và độ lệch chuẩn 0,287 N.', iii(9,'Hình 9'), ['c7','m10','u3']),
    m12: item(['setup','z04'], 'R55 ngày 15/12 gồm 461 bản tin. Tại giây 21,953 và 22,266, tổng lực là 124,11 và 125,31 N. Nền chưa xác định.', iii(10,'Hình 11'), ['u4','m15','m13']),
    m13: item(['z10','z06'], 'Trong 268 nhịp rà lỗi ngày 19/12, có 47 nhịp thiếu tín hiệu bụng ở đỉnh. Loạt đo chính diễn ra sau đó hai ngày.', iii(10,'Hình 12'), ['c9','m14','origin']),
    m14: item(['z02','z06'], 'Khi vùng lưng giữa đạt 2.593 mã ADC, lưng dưới cũng ghi 267 mã. Tín hiệu chạm có thể lan sang vùng kế bên.', iii(9,'Bảng 4'), ['c8','pt4','m13']),
    m15: item(['z04','z05'], 'Bảng 6 dùng hệ số quy đổi mặc định cho hai kênh lực. Đặt lại mốc 0 chưa xác nhận độ chính xác khi có tải.', iii(11,'Ghi chú Bảng 6'), ['m16','c18','u4']),
    m16: item(['z04','z07'], 'Dự kiến dùng 6 mức tải, tăng rồi giảm trong 3 vòng để có 36 điểm xác định hệ số. Vòng kiểm tra độc lập có 12 điểm.', plan, ['m15','m17','proof']),
    m17: item(['z07','z04'], 'Nhóm dự kiến đặt cùng tải tại −10, 0 và +10 mm rồi lặp lại sau khi tháo và gá máy. ±2 mm là mục tiêu sai số.', plan, ['m2','m8','c18']),
    m18: item(['z15','z23'], 'Trong 1.000 lượt chạy cây quyết định mẫu, thời gian trung vị là 1 µs và tối đa 10 µs. Chưa đánh giá độ chính xác phân loại.', iii(10,'Bảng 5'), ['proof','m19','limits']),
    m19: item(['setup','hinh-2'], 'Kế hoạch dự kiến tuyển 52–60 sinh viên từ 18 tuổi và chia ngẫu nhiên vào hai nhóm. Nhóm chưa triển khai trên người học.', iii(7,'Mục 2.4.1'), ['sample','proof','m20']),
    m20: item(['setup','hinh-8b'], '80,12 N là trung bình lực đỉnh trên nộm. Dự án chưa xác lập ngưỡng lực an toàn hoặc hiệu quả sơ cứu trên người.', iii(3,'Mục 1.2'), ['m7','limits','m19']),

    c1: item(['setup','z02'], 'Bảng 6 ghi hai lực và hai tín hiệu tiếp xúc bụng tại đỉnh. Cả 17 nhịp đều có tín hiệu ở cả hai vùng bụng.', iii(11,'Mục 3.3'), ['m1','m14','m20']),
    c2: item(['z02','z04'], 'Hai phương án đầu chỉ đo một kênh lực. Ở bản tháng 12, hai gối nhận tải và cảm biến màng theo dõi tiếp xúc.', iii(4,'Mục 2.1'), ['c3','pt2','pt4']),
    c3: item(['z08','z04'], 'Tháng 11, hai dầm nối song song vào một kênh HX711. Số đọc chung này không cho biết lực riêng ở mỗi dầm.', bc(8,'Mục 3.2.1'), ['u5','c4','m1']),
    c4: item(['z13', 'z05'], 'Các kích thước trong bảng STL là kích thước bao từng chi tiết trước khi lắp. Chưa có phiếu đo hoàn chỉnh trên máy.', ['Kích thước thiết kế · tr. 2', 'docs/lap-rap.pdf#page=2'], ['photoSet', 'c3', 'c5']),
    c5: item(['z03','z07'], 'Riêng bản tháng 11 ghi 4 bu lông M5 × 35 mm, mỗi chiếc lồng trong một ống chặn PETG dài 14,5 mm.', bc(5,'Mục 3.1.1'), ['pt1','c6','c4']),
    c6: item(['z04','z03'], 'R02 có tổng lực 103,16 N. Gối trái chịu 72,03 N, gối phải chịu 31,13 N. Hai gối cùng loại vẫn có thể chịu tải khác nhau.', peaks, ['pt2','m1','m20']),
    c7: item(['z08','z15'], 'Bản tháng 11 ghi HX711 ở 80 mẫu mỗi giây. Đếm dòng do bo điều khiển gửi chưa cho biết bao nhiêu số đọc là mới.', bc(8,'Bảng 4, dòng 2'), ['m11','u3','pt5']),
    c8: item(['z02','z07'], 'Thử nghiệm R56 ngày 19/12 có 735 bản tin của 5 vùng chạm. Hai vùng nằm ở bụng và ba vùng ở lưng.', iii(9,'Hình 10 và Bảng 4'), ['sensors','m14','pt4']),
    c9: item(['z06','z10'], 'Ngày 19/12, kênh cảm biến chuyển động đứng yên ở 266 trong 268 nhịp rà lỗi. Nhật ký ghi nhận đầu cắm lỏng.', iii(10,'Hình 12'), ['m13','u7','c18']),
    c10: item(['z24','z25'], 'Báo cáo tháng 11 ghi đường ống 4–6 mm và tín hiệu áp suất chưa hiệu chuẩn. Chỉ nhìn ảnh chưa thể xác nhận mã mô-đun đỏ.', bc(7,'Mục 3.1.2'), ['sensors','c11','photos']),
    c11: item(['hinh-2','z19'], 'Hộp SideDock 05 tháng 11 có kích thước 109 × 72 × 34 mm. Cáp dài 1 m nối hộp với cụm ép trên nộm.', bc(6,'Mục 3.1.2'), ['pt6','pt5','c12']),
    c12: item(['setup','z05'], 'Quy trình đặt mốc 0 sau khi gá cụm ép và phủ áo lên nộm. Lúc trừ bì, người vận hành cần bỏ tay khỏi tấm ép.', iii(6,'Mục 2.3.1'), ['u4','m15','pt0']),
    c13: item(['z15','setup'], 'Khi tắt Wi-Fi trên bo, cả 3 lượt trừ bì đều thành công. Nhóm chuyển sang USB để ghi dữ liệu ở lượt thử ngày 21/12.', iii(9,'Hình 8'), ['m10','u1','u10']),
    c14: item(['z01','z15'], 'Dự toán tháng 11 gồm 330.000 đồng cho cụm đo và 450.000 đồng cho khối điều khiển cùng phụ kiện. Chưa gồm thân nộm.', prices, ['orders','missingCost','c15']),
    c15: item(['z04','z08'], 'Dự toán tháng 11 ghi 2 dầm × 45.000 đồng, thêm 20.000 đồng cho một HX711. Ba linh kiện này cộng lại là 110.000 đồng.', bc(8,'Bảng 4, dòng 1–2'), ['c14','c16','c7']),
    c16: item(['z15', 'z18'], 'Ví dụ, đơn D08 ghi 131.040 đồng cho bo ESP32-S3. Đơn D22 có thêm một bo cùng hai nhíp. Chưa xác nhận bo nào đang lắp trên M1.', ['Bảng kê và ảnh đơn hàng', 'docs/don-hang.pdf'], ['orders', 'd14', 'missingCost']),
    orders: item(['z01', 'z15'], '12 đơn có số tiền thấp hơn tổng giá món, 6 đơn bằng giá món và 5 đơn cao hơn. Đơn D14 cần kiểm tra thêm.', ['23 đơn mua hàng', 'docs/chi-phi.html#don-hang'], ['d14', 'toolsCost', 'missingCost']),
    d14: item(['z13', 'z05'], 'Ảnh M11 chứa hai đơn D14 và D15. D15 có thành tiền riêng là 53.210 đồng.', ['Ảnh M11 · tr. 7', 'docs/don-hang.pdf#page=7'], ['orders', 'c16', 'missingCost']),
    missingCost: item(['z02', 'z08'], 'Ô chưa điền trong bảng tính có nghĩa là chưa kiểm tra. Không được coi khoản chưa có chứng từ là 0 đồng.', ['10 khoản cần bổ sung', 'docs/chi-phi.html#can-bo-sung'], ['c14', 'orders', 'c16']),
    toolsCost: item(['z15', 'z08'], 'Mở trang Tổng hợp trong Excel để xem cách phân bổ. Số tiền từng đơn lấy từ ảnh lịch sử mua hàng.', ['Chi tiết chi phí · Excel', 'data/chi-phi.xlsx'], ['orders', 'missingCost', 'genCost']),
    genCost: item(['z01', 'z03'], 'Hai ảnh minh họa là nguyên mẫu M1. Chưa có kết quả thử nghiệm buồng Gen-2.', ['Chi tiết chi phí · Excel', 'data/chi-phi.xlsx'], ['gen', 'c14', 'orders']),
    photoSet: item(['setup', 'z14'], 'Các số chú thích trong PDF được bổ sung sau khi chụp, có AI hỗ trợ. Kích thước dựa trên bản vẽ.', ['Ảnh thiết bị A01–A15', 'docs/anh-thiet-bi.pdf'], ['photos', 'c4', 'pt5']),
    c17: item(['hinh-8a','hinh-8b'], 'Hai ảnh ngày 26/11/2026 ghi trạng thái xanh và đỏ khi thử trên nộm. Màu báo chỉ cho thấy màn hình có phản hồi.', bc(11,'Hình 8'), ['photos','proof','limits']),
    c18: item(['z07','z04'], 'Ở các mức 10, 20, 30 và 40 kg, nhóm đặt mục tiêu sai số lực tối đa 5% khi tăng và giảm tải. Chưa có kết quả kiểm tra.', plan, ['m16','m17','m15']),

    u1: item(['setup','z15'], 'Giao diện đã được thử bằng cổng USB mô phỏng. Cần đối chiếu đúng tốc độ và định dạng trước khi thử với M1 thật.', usb(1), ['u2','u3','u5']),
    u2: item(['z15','setup'], 'Bản tháng 11 dùng cổng USB-C UART/COM. GPIO 19 và 20 dùng chung đường tín hiệu với USB-OTG.', bc(6,'Mục 3.1.2'), ['u1','u3','u7']),
    u3: item(['z15','z16'], '921600 baud là thông số của bản tháng 11. Tốc độ truyền của bản hai kênh cần kiểm tra trên chương trình đang chạy.', usb(2), ['u5','u6','u7']),
    u4: item(['z05','setup'], 'Với máy hỗ trợ MODE/AUTO-TARE theo E4, sau khi khởi động hãy bỏ tay khỏi tấm ép, giữ nút 2 giây rồi thả.', usb(1), ['c12','m15','m12']),
    u5: item(['z04','z08'], 'CSV rút gọn có 2 cột cho thời gian và tổng lực, hoặc 3 cột cho thời gian và hai lực riêng. Không chia đôi tổng lực.', usb(2), ['c3','u6','u8']),
    u6: item(['z15','z14'], 'Ví dụ hai kênh có tiêu đề t_ms,luc1_N,luc2_N. Thời gian tính bằng mili giây và lực tính bằng niutơn.', usb(2), ['u3','u5','u7']),
    u7: item(['z10','z19'], 'Sau hơn 2 giây không có bản tin hợp lệ, trang giữ số cuối và ẩn mũi tên. Hãy xem 5 dòng USB gần nhất để tìm lỗi.', usb(3), ['u6','u3','u2']),
    u8: item(['z04','z07'], 'Hai mũi tên dùng chung tỉ lệ ở cùng thời điểm. Hãy đọc số N để so sánh các thời điểm. Chiều dài mũi tên không đo độ lún.', usb(3), ['u5','m4','u7']),
    u9: item(['setup','z15'], 'Bộ nhớ tạm giữ tối đa 240.000 bản tin. Hãy dừng phiên và lưu CSV trước khi tải lại trang để tránh mất dữ liệu.', usb(3), ['u6','u12','u13']),
    u10: item(['setup','z15'], 'Máy tính gửi mã mời, điện thoại gửi mã trả lời. Trao đổi cả hai mã qua kênh riêng vì mã có thể chứa địa chỉ mạng nội bộ.', ['Ghép điện thoại · Theo dõi','#theo-doi'], ['u1','c13','u9']),
    u11: item(['setup','z12'], 'Ở trang chiếu 4, chọn “Trạm đo USB” để mở giao diện theo dõi. Khi trình bày, dùng phím N để hiện hoặc ẩn lời nói.', ['Bài chiếu 14 trang','#thuyet-trinh'], ['u12','u1','schedule']),
    u12: item(['z04','setup'], 'Nút “Phát 17 nhịp” dùng các đỉnh R01–R17. Tệp trích đỉnh không lưu thời điểm nên không thể suy ra nhịp độ ép thật.', ['17 đỉnh lực · CSV','data/bang-6.csv'], ['m4','u8','u11']),
    u13: item(['setup','z01'], 'Bản ZIP chạy trên máy có Python 3 qua cổng 8080. Giữ cửa sổ lệnh mở trong lúc dùng trang cục bộ.', usb(3), ['u12','u1','u9']),
    u14: item(['z01','z18'], 'Mô hình cho xem 7 cụm. Nút “Dự toán” mở 9 khoản tháng 11. Một số vật tư dùng chung nên không có giá riêng từng cụm.', ['Cấu tạo và dự toán','#cau-tao'], ['orders','c16','hardware']),

    rows: item(['z04','z07'], 'Trong Bảng 6, mỗi dòng ứng với đỉnh tổng lực của một nhịp. Cờ chất lượng xét cả nhịp, kể cả sau khi lực đạt đỉnh.', iii(11,'Mục 3.3 và Bảng 6'), ['calc','m5','m9'])
  };
})();
