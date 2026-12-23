// Chỉ số 0–6 theo novemberParts và decemberParts. Số trang theo số in trên báo cáo.
// costs giữ đúng thứ tự 9 dòng Bảng 4. Chỉ cộng amount, vì một số nhóm dùng chung vật tư.
window.PART_FACTS = {
  nov: [
    {
      fn: 'Giữ cụm đo ở vùng bụng nộm và tạo điểm tựa cho các dầm đo lực.',
      build: 'Dây đai ôm quanh nộm. Hộp điều khiển đặt rời để giảm phần cứng phải gắn lên bụng.',
      material: 'Tấm mica cắt laser. Bảng vật tư có cao su NBR nhưng không ghi loại sợi của đai.',
      spec: 'Đế gia công 145 × 145 × 5 mm. Bản vẽ ban đầu dùng đế 140 × 140 × 6 mm.',
      price: 'Đế thuộc gói cơ khí 95.000 đ. Đai thuộc gói phụ kiện 90.000 đ. Chưa tách giá.',
      source: 'BC-TN03, mục 3.1.1, tr. 3–4, Hình 2–3. Bảng 4, tr. 6, dòng 6 và 9.'
    },
    {
      fn: 'Hai lá uốn dẫn hướng chuyển động. Các chốt giới hạn hành trình để bảo vệ dầm đo.',
      build: 'Bốn bu lông bố trí đối xứng, mỗi bu lông lồng trong một ống chặn. Khi khe hở khép lại, cơ cấu hạn chế tấm ép đi xuống thêm.',
      material: 'Bu lông inox 304. Lá uốn và ống chặn bằng nhựa PETG in 3D.',
      spec: 'Bu lông M5 × 35 mm, ống dài 14,5 mm. Lá uốn dày 1,4 mm, rộng 15 mm, nhịp 32 mm. Khe thiết kế 1,0–1,5 mm.',
      price: 'Nằm trong 95.000 đ cho cả bộ cơ khí. Chưa có đơn giá từng chốt.',
      source: 'BC-TN03, mục 3.1.1, tr. 3, Hình 4a, tr. 4. Bảng 4, tr. 6, dòng 6.'
    },
    {
      fn: 'Đo tổng lực ép truyền từ tấm mica xuống hai dầm.',
      build: 'Hai cảm biến tải đấu song song vào một kênh HX711. Từ một tín hiệu tổng không thể suy ra riêng lực trái và phải.',
      material: 'Hai dầm nhôm. Báo cáo chưa ghi mác hợp kim.',
      spec: 'Tải danh định 50 kg mỗi dầm. Hệ số phân bố 0,50 trong phép tính là giá trị giả định.',
      price: '2 × 45.000 đ = 90.000 đ cho hai dầm. HX711 tính riêng.',
      source: 'BC-TN03, Hình 4b, tr. 4, mục 3.2.1 và Bảng 4, tr. 6, dòng 1.'
    },
    {
      fn: 'Nhận lực từ tay người tập và truyền xuống hai dầm. Cảm biến dưới tấm theo dõi chuyển động.',
      build: 'Tấm ép nằm trên cụm đo. Hai vít M3 giữ cảm biến quán tính MPU6050 ở mặt dưới.',
      material: 'Tấm mica cắt laser. Báo cáo chưa ghi vật liệu của hai vít M3.',
      spec: 'Mặt ép 120 × 120 × 5 mm. MPU6050 có 6 trục, giao tiếp I²C ở 100 kHz.',
      price: 'Tấm ép thuộc gói cơ khí 95.000 đ. MPU6050 dự toán riêng 35.000 đ.',
      source: 'BC-TN03, mục 3.1.1–3.1.2, tr. 3–5, Hình 4b. Bảng 4, tr. 6, dòng 4 và 6.'
    },
    {
      fn: 'Ghi hai thành phần lực hướng vào trong và hướng lên để ước tính góc đẩy trên nộm.',
      build: 'Hai màng FSR 402 đặt vuông góc trong khoang chữ L. Hai đĩa tỳ truyền lực tới các màng.',
      material: 'Màng cảm biến áp trở, đĩa tỳ PETG và màng trượt PTFE.',
      spec: 'Góc đặt 90°, đường kính đĩa 12 mm, lớp PTFE dày 0,2 mm. Sai số góc còn cần kiểm tra trên gá chuẩn.',
      price: '2 × 22.500 đ = 45.000 đ cho hai màng FSR 402.',
      source: 'BC-TN03, mục 3.1.1, tr. 3, Hình 4b, tr. 4. Bảng 4, tr. 6, dòng 3 và Bảng 6, tr. 9.'
    },
    {
      fn: 'Chuyển tín hiệu điện từ hai dầm thành số đọc tổng lực và đưa tín hiệu về bộ điều khiển.',
      build: 'Một mô-đun HX711 đọc hai dầm. Cụm ép nối với hộp SideDock 05 qua bo trung gian và cáp bẹ.',
      material: 'Bo mạch điện tử và cáp bẹ. Hồ sơ chưa nêu vật liệu lõi và lớp bọc cáp.',
      spec: 'HX711 có độ phân giải 24 bit, tốc độ danh định 80 mẫu/giây. Cáp giữa hai cụm dài 1 m.',
      price: '1 HX711 dự toán 20.000 đ. Cáp nằm trong gói phụ kiện 90.000 đ.',
      source: 'BC-TN03, Hình 3 và mục 3.1.2, tr. 4, Bảng 3, tr. 5. Bảng 4, tr. 6, dòng 2 và 9.'
    },
    {
      fn: 'Xử lý tín hiệu, hiển thị trạng thái tập và truyền bản ghi tới máy tính.',
      build: 'Hộp SideDock 05 chứa bo ESP32-S3-N16R8, màn hình TFT ILI9488 và còi. Báo cáo ghi chân chờ cho mô-tơ rung. Kênh áp suất tham chiếu dùng MPS20N0040D và HX710B.',
      material: 'Vỏ PETG, bo đục lỗ hàn linh kiện và màn hình màu TFT.',
      spec: 'Hộp 109 × 72 × 34 mm. Bo 50 × 70 mm. Màn hình 3,5 inch, 480 × 320 điểm ảnh. USB-C UART/COM ở 921600 baud.',
      price: 'Dự toán 450.000 đ cho cả khối, gồm 180.000 đ cho bo, 180.000 đ cho màn hình và 90.000 đ phụ kiện dùng chung.',
      source: 'BC-TN03, mục 3.1.2, tr. 4–5, Hình 7, tr. 8. Bảng 4, tr. 6, dòng 5 và 7–9.'
    }
  ],
  dec: [
    {
      fn: 'Giữ cụm đo cố định trên bụng nộm mà không cần khoan hoặc cắt thân nộm.',
      build: 'Dây đai luồn qua khe ở đế. Sau khi gá cụm đo và mặc áo phủ cho nộm, người vận hành trừ bì khi không tì tay.',
      material: 'Đế mica và dây đai dệt. Hồ sơ chưa ghi loại sợi hay vật liệu của khóa.',
      spec: 'Phiếu cắt 19/11 và Phụ lục IIIa ghi đế 140 × 140 × 5 mm. Báo cáo tháng 11 ghi cạnh 145 mm. Cần đo lại đế đang lắp.',
      price: 'Ảnh A05–A07 cho thấy đai trên nộm. Bảng kê 23 đơn chưa có khoản cắt mica, đai và khóa.',
      source: 'Phụ lục IIIa, mục 2.2, tr. 2–3, Hình 2 và 3a. Mục 2.3.1, tr. 4. Phiếu cắt trong tài liệu lắp ráp, tr. 2.'
    },
    {
      fn: 'Giữ tấm ép song song với đế và hạn chế hành trình khi có tải.',
      build: 'Bốn ngàm giữ hai tấm. Bốn bu lông ở mép khung làm chốt chặn. Ảnh nhìn ngang cho thấy khe giữa hai tấm.',
      material: 'Ngàm nhựa in 3D và bu lông thép theo bản thuyết minh gốc. Chưa xác nhận loại nhựa hoặc mác thép.',
      spec: '4 ngàm và 4 bu lông. Mẫu ống chặn 08B trong tệp STL dài 14,5 mm. Chưa đo ống đang lắp.',
      price: 'D04 có 10 bu lông M5 × 20 mm giá 17.000 đ. D09 có 10 bu lông M5 × 35 mm giá 20.800 đ. Cần kiểm tra loại đang lắp và bổ sung phí in ngàm.',
      source: 'Phụ lục IIIa, mục 2.2, tr. 2–3, Hình 3a–3b. Bản Word gốc, mục 2.2.2. Đối chiếu BC-TN03, mục 3.1.1, tr. 3.'
    },
    {
      fn: 'Đo riêng phản lực ở gối trái F₁ và gối phải F₂ để nhận biết bên chịu tải lớn hơn.',
      build: 'Hai cảm biến nằm đối xứng dưới tấm ép. Phần mềm lấy hai số đọc cùng thời điểm tổng lực đạt đỉnh.',
      material: 'Ảnh cho thấy dầm kim loại. Phụ lục IIIa chưa xác nhận hợp kim của dầm.',
      spec: '50 kg mỗi cảm biến, mỗi gối cách tâm 13 mm. Hai gối cách nhau 26 mm. Số đo dùng hệ số quy đổi mặc định, cần hiệu chuẩn riêng từng kênh.',
      price: 'D10 ghi 54.000 đ cho cặp cảm biến 50 kg. Cảm biến 5 kg ở D19 là loại khác. Cần đối chiếu cặp đang lắp.',
      source: 'Phụ lục IIIa, mục 2.2, tr. 2–3, Hình 3a và 5, tr. 3–4. Bảng 6, tr. 9 và mục 4.4, tr. 11.'
    },
    {
      fn: 'Truyền lực ép xuống hai gối. Chênh lệch phản lực giúp ước tính vị trí hợp lực theo chiều ngang.',
      build: 'Tấm cứng đặt phía trên hai gối. Khi tấm gần cân bằng, gối phải chịu lực lớn hơn thì độ lệch dương, gối trái chịu lực lớn hơn thì độ lệch âm.',
      material: 'Tấm mica. Báo cáo không quy định cấp vật liệu hay độ cứng của tấm.',
      spec: 'Phiếu cắt 19/11 ghi 120 × 120 × 5 mm. Cần đo lại tấm thật. Vị trí hợp lực được ước tính từ hai kênh đo.',
      price: 'Bảng kê chưa có phí cắt hai tấm mica. D16 ghi 46.481 đ cho một mô-đun MPU6050 theo dõi chuyển động.',
      source: 'Phụ lục IIIa, mục 2.2, tr. 2, mục 2.3.2 và Hình 5, tr. 4, mục 4.1, tr. 10.'
    },
    {
      fn: 'Xác định vùng tiếp xúc và thời điểm chạm trong lúc tập trên nộm.',
      build: 'Hai cảm biến đặt ở bụng. Ba cảm biến đặt ở lưng trên, giữa và dưới, ngoài cụm ép đang hiển thị.',
      material: 'Cảm biến điện trở nhạy lực dạng màng mỏng (FSR). Chưa xác nhận mã linh kiện của cả năm vị trí.',
      spec: '5 kênh, ghi bằng mã ADC. Hai kênh bụng có thể cùng tăng khi chạm một vùng. Cần kiểm tra riêng từng kênh trước khi so độ mạnh.',
      price: 'D20 ghi 94.100 đ cho một FSR-402. D21 có thêm một màng mua cùng mô-tơ rung. Cần bổ sung chứng từ cho 3 trong 5 màng theo cấu hình R57.',
      source: 'Phụ lục IIIa, mục 2.2, tr. 2, Hình 10 và Bảng 4, tr. 7, Bảng 6, tr. 9.'
    },
    {
      fn: 'Thu tín hiệu từ cụm ép và chuyển về hộp điều khiển.',
      build: 'Dây từ cảm biến đi về bo đọc. Hai đoạn cáp dẹt nối qua bo trung gian. Cần kiểm tra đầu cắm vì cảm biến quán tính từng ngừng cập nhật.',
      material: 'Ảnh lắp ráp cho thấy bo đục lỗ, đầu cắm và cáp dẹt. D15 có hai bảng mạch đục lỗ và dây nối, chưa rõ số lượng đã lắp.',
      spec: 'R57 khai báo hai kênh HX711. D5 dùng cờ co_mau_moi. Gần 200 dòng ghi/giây chưa cho biết tốc độ chuyển đổi của từng kênh.',
      price: 'D19 ghi 35.749 đ cho cả bộ gồm một HX711 và cảm biến 5 kg. Theo bảng kê, còn thiếu chứng từ cho một HX711. Cần kiểm đếm trên máy.',
      source: 'Phụ lục IIIa, Hình 3b–3e, tr. 3, mục 3.1, tr. 7, mục 3.2.2, tr. 8. Quy trình v2.0, D5, mục 1.'
    },
    {
      fn: 'Nhận số đo, báo lỗi tín hiệu và chuyển dữ liệu qua USB để xem lại trên máy tính.',
      build: 'Hộp rời chứa bo ESP32-S3 và màn hình. Nhóm tắt Wi-Fi trên bo khi đo sau khi quan sát các lần sụt âm của kênh phải.',
      material: 'Vỏ đen, bo mạch điện tử và màn hình TFT. Ảnh chưa cho biết loại nhựa của vỏ.',
      spec: 'ESP32-S3-N16R8 có 16 MB Flash và 8 MB PSRAM. Màn hình TFT 3,5 inch có độ phân giải 480 × 320 điểm ảnh, giao tiếp SPI. Tệp STL 05A và 05B mô tả thân và nắp riêng. Chưa đo hộp sau khi lắp.',
      price: 'D08 ghi 131.040 đ cho một bo ESP32-S3 N16R8. D22 có thêm một bo mua cùng hai nhíp. Chưa xác định bo nào đã lắp. Còn thiếu chứng từ cho màn hình và phí in hộp.',
      source: 'Phụ lục IIIa, Hình 3e, tr. 3, Hình 7a–7b, tr. 6, mục 3.1, Hình 8, tr. 7. Ảnh chi tiết z18 và z23. Tài liệu ESP32-S3-WROOM-1 của Espressif, bảng biến thể N16R8.'
    }
  ],
  costs: [
    {label:'Cảm biến tải 50 kg',amount:90000,scope:'2 dầm nhôm × 45.000 đ'},
    {label:'Mô-đun HX711',amount:20000,scope:'1 bộ chuyển đổi 24 bit, 80 mẫu/giây'},
    {label:'Màng FSR 402',amount:45000,scope:'2 màng × 22.500 đ'},
    {label:'Cảm biến MPU6050',amount:35000,scope:'1 cảm biến quán tính 6 trục'},
    {label:'MPS20N0040D và HX710B',amount:45000,scope:'1 bộ đo áp suất tham chiếu, dải 0–40 kPa'},
    {label:'Vật tư cơ khí',amount:95000,scope:'1 bộ gồm mica 5 mm, 11 chi tiết PETG, NBR, PTFE và ốc'},
    {label:'ESP32-S3-N16R8',amount:180000,scope:'1 bo điều khiển, lắp trên bảng mạch 50 × 70 mm'},
    {label:'Màn hình TFT ILI9488',amount:180000,scope:'1 màn hình 3,5 inch, 480 × 320 điểm ảnh'},
    {label:'Hộp và phụ kiện',amount:90000,scope:'1 bộ gồm vỏ PETG, còi, phần rung dự kiến, đai, cáp 1 m và linh kiện phụ'}
  ],
  costSource: 'BC-TN03 tháng 11/2026, Bảng 4, trang in 6 (trang 8 của PDF), dòng 1–9. Đối chiếu Sổ thu thập dữ liệu v1.0, trang tính K2 Giá thành, dòng 17–46. Số tiền mua hàng lấy từ bảng kê 23 đơn ngày 22/12 và 15 ảnh đơn hàng.',
  costNote: 'Dự toán tháng 11 gồm 330.000 đ cho cơ khí và cảm biến, 450.000 đ cho điều khiển và hiển thị. Tổng 780.000 đ chưa tính thân nộm. Mỗi gói vật tư chỉ tính một lần. Bảng kê ngày 22/12 ghi 1.569.362 đ thực trả cho 23 đơn, gồm cả dụng cụ, vật tư mua theo gói và linh kiện có thể để dự phòng. Cần kiểm đếm phần đã lắp và bổ sung phí gia công để tính giá một bộ M1.'
};
