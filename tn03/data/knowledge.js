window.TN03_QA = [
 {
  "id": "m1",
  "q": "M1 đo gì mà một cảm biến tổng lực dễ bỏ sót?",
  "keys": [
   "M1 đo gì",
   "vì sao dùng hai cảm biến lực",
   "hai gối đo",
   "đo riêng trái phải",
   "điểm mới của M1",
   "một kênh và hai kênh khác nhau thế nào",
   "phân bố lực trên nộm"
  ],
  "answer": "Bản M1 tháng 12 đo lực truyền xuống từng gối đỡ dưới tấm ép. Nhờ vậy, người hướng dẫn thấy bên nào chịu tải lớn hơn ngay cả khi hai nhịp có tổng lực gần nhau.",
  "why": "Hai gối cách nhau 26 mm. Nếu chỉ biết tổng lực, ta có thể chia tổng ấy thành nhiều cặp lực trái và phải khác nhau. M1 còn ghi hai vùng chạm ở bụng và ba vùng ở lưng để người hướng dẫn đối chiếu từng nhịp.",
  "refs": [
   [
    "Mục 1.2 · IIIa",
    "docs/bao-cao.pdf#page=3"
   ],
   [
    "Hình 2 và 3 · IIIa",
    "docs/bao-cao.pdf#page=4"
   ],
   [
    "Xem cấu tạo 3D",
    "#cau-tao"
   ]
  ]
 },
 {
  "id": "m2",
  "q": "Tính độ lệch eₓ từ hai lực như thế nào?",
  "keys": [
   "công thức ex",
   "eₓ là gì",
   "F1 F2",
   "vì sao nhân 13",
   "cân bằng mômen",
   "dấu âm dương",
   "đơn vị mm",
   "vị trí hợp lực"
  ],
  "answer": "Gọi F₁ là lực bên trái và F₂ là lực bên phải, cùng tính bằng newton. Tổng lực F = F₁ + F₂ và độ lệch eₓ = 13 × (F₂ − F₁) / F, tính bằng milimét.",
  "why": "Khi tấm ép gần cân bằng, mỗi gối cách tâm 13 mm nên mômen quanh tâm bằng 13 × (F₂ − F₁) tính theo N·mm. Chia mômen cho tổng lực dương sẽ cho vị trí tương đương của lực trên trục ngang. Dấu dương chỉ bên phải, dấu âm chỉ bên trái. Nếu hai gối chịu lực bằng nhau thì eₓ bằng 0.",
  "refs": [
   [
    "Mục 2.3.2 và Hình 5 · IIIa",
    "docs/bao-cao.pdf#page=6"
   ],
   [
    "Phép tính ở hai nhịp · IIIa",
    "docs/bao-cao.pdf#page=12"
   ]
  ]
 },
 {
  "id": "m3",
  "q": "Vì sao phải đọc hai kênh cùng lúc ở đỉnh tổng lực?",
  "keys": [
   "chọn đỉnh lực thế nào",
   "đỉnh tổng lực",
   "đo cùng thời điểm",
   "cộng hai cực đại được không",
   "khi lực gần 0",
   "nhả tay tính ex",
   "lấy mẫu tại đỉnh"
  ],
  "answer": "M1 tìm thời điểm tổng lực lớn nhất trong từng nhịp rồi lấy cả hai số đọc ở thời điểm đó. Nếu cộng hai cực đại xuất hiện vào hai lúc khác nhau, tổng thu được có thể chưa từng xảy ra.",
  "why": "Tổng lực F nằm ở mẫu số của công thức tính eₓ. Khi tay vừa chạm hoặc gần nhả hết, F có thể gần 0 khiến nhiễu nhỏ làm eₓ thay đổi rất mạnh. Nhóm dùng đỉnh để so sánh giữa các nhịp nhưng vẫn rà tín hiệu cả trước và sau đỉnh để phát hiện bất thường.",
  "refs": [
   [
    "Mục 2.3.2 · IIIa",
    "docs/bao-cao.pdf#page=6"
   ],
   [
    "Mục 3.3 · IIIa",
    "docs/bao-cao.pdf#page=11"
   ]
  ]
 },
 {
  "id": "m4",
  "q": "R03 và R10 khác nhau thế nào?",
  "keys": [
   "so sánh R03 R10",
   "nhịp 3 và nhịp 10",
   "R03",
   "R10",
   "4,94 N",
   "11,45 mm",
   "69,9%",
   "25,8%",
   "vì sao chọn hai nhịp này"
  ],
  "answer": "R03 có tổng lực 64,62 N và lệch phải 5,16 mm. R10 có tổng lực 69,56 N và lệch trái 6,29 mm.",
  "why": "Gối phải chịu 45,14 / 64,62 ≈ 69,9% tải ở R03 và 17,95 / 69,56 ≈ 25,8% ở R10. Tổng lực chỉ chênh 69,56 − 64,62 = 4,94 N. Vì hai vị trí hợp lực nằm ở hai phía của tâm nên chúng cách nhau 5,16 + 6,29 = 11,45 mm. Hai kênh còn chờ hiệu chuẩn riêng.",
  "refs": [
   [
    "Bảng 6 · IIIa",
    "docs/bao-cao.pdf#page=11"
   ],
   [
    "Hình 13a · IIIa",
    "docs/bao-cao.pdf#page=12"
   ],
   [
    "So sánh các nhịp",
    "#du-lieu"
   ]
  ]
 },
 {
  "id": "m5",
  "q": "Vì sao cộng hai lực ở R10 lại ra 69,57 N?",
  "keys": [
   "sai số làm tròn",
   "69,57 hay 69,56",
   "tổng không khớp",
   "chênh 0,01 N",
   "cộng F1 F2 bị lệch",
   "lỗi cộng số",
   "bảng 6 tính sai không"
  ],
  "answer": "Bảng 6 làm tròn riêng từng cột. Ở R10, hai giá trị hiển thị cộng thành 69,57 N, còn cột tổng trong bản ghi là 69,56 N.",
  "why": "Phép cộng 51,62 + 17,95 dùng hai số đã rút gọn đến hàng phần trăm. Chênh lệch 0,01 N có thể xuất hiện do làm tròn và chưa cho biết sai số của cảm biến. Để đối chiếu kết quả báo cáo, hãy dùng tổng 69,56 N trong Bảng 6.",
  "refs": [
   [
    "Chú thích Bảng 6 · IIIa",
    "docs/bao-cao.pdf#page=11"
   ],
   [
    "Mục 4.1 · IIIa",
    "docs/bao-cao.pdf#page=12"
   ]
  ]
 },
 {
  "id": "m6",
  "q": "Có phải chỉ R03 và R10 mới lệch về hai phía?",
  "keys": [
   "chọn mẫu có thiên lệch không",
   "136 cặp",
   "8 trong 26 cặp",
   "ngưỡng 5 N",
   "cặp khác",
   "R01 và R10",
   "chọn ví dụ có lợi",
   "hai nhịp gần bằng nhau là bao nhiêu"
  ],
  "answer": "Trong 17 nhịp, có 26 cặp chênh tổng lực không quá 5 N. Tám trong số đó có vị trí hợp lực ở hai phía của tâm.",
  "why": "Ghép mỗi nhịp với từng nhịp còn lại và bỏ các cặp đảo thứ tự cho 17 × 16 / 2 = 136 cặp. Chẳng hạn, R01 và R10 chênh 2,02 N nhưng hai vị trí cách nhau 8,29 mm. Nhóm chọn mốc 5 N sau khi đo để mô tả dữ liệu. Nhiều cặp dùng chung nhịp nên không thể xem là các lần thử độc lập.",
  "refs": [
   [
    "Bảng 6 · IIIa",
    "docs/bao-cao.pdf#page=11"
   ],
   [
    "Mục 4.1 và 4.2 · IIIa",
    "docs/bao-cao.pdf#page=12"
   ]
  ]
 },
 {
  "id": "m7",
  "q": "Trong 17 nhịp, lực trung bình và khoảng đo là bao nhiêu?",
  "keys": [
   "kết quả 17 nhịp",
   "thống kê lực",
   "trung bình",
   "trung vị",
   "độ lệch chuẩn 12,25",
   "lực lớn nhất nhỏ nhất",
   "R02",
   "R17",
   "17 người hay 17 lần",
   "Bảng 7"
  ],
  "answer": "Ngày 21/12/2026, nhóm ghi 17 nhịp liên tiếp trên nộm. Tổng lực tại đỉnh trung bình là 80,12 N, thấp nhất 55,29 N ở R17 và cao nhất 103,16 N ở R02.",
  "why": "Trung vị là 79,95 N. Bảng 7 giữ cả R09 và dùng mẫu số 17 để mô tả độ lệch chuẩn 12,25 N của cả loạt. Các nhịp có thể khác nhau về cách ép, nên con số này chưa cho biết máy lặp lại tốt đến đâu khi đặt cùng một tải. Số 17 đếm nhịp, chưa có thông tin để suy ra số người tham gia.",
  "refs": [
   [
    "Bảng 6 · IIIa",
    "docs/bao-cao.pdf#page=11"
   ],
   [
    "Bảng 7 · IIIa",
    "docs/bao-cao.pdf#page=12"
   ]
  ]
 },
 {
  "id": "m8",
  "q": "Có 14 nhịp lệch trái thì người tập đã đặt tay sai chưa?",
  "keys": [
   "14 trên 17 lệch trái",
   "82,4%",
   "âm 3,19 mm",
   "vùng 7,8 mm",
   "bao nhiêu nhịp đạt",
   "thiên lệch bên trái",
   "đặt tay sai",
   "hợp lực có phải vị trí tay"
  ],
  "answer": "Chưa thể kết luận người tập đặt sai tay. Có 14/17 nhịp lệch trái, nhưng khác biệt độ nhạy giữa hai kênh hoặc cách gá nộm cũng có thể làm số đo lệch về một phía.",
  "why": "Từ R05 đến R17, eₓ đều âm. Độ lệch trung bình cả loạt là −3,19 mm và cả 17 nhịp nằm trong vùng theo dõi ±7,8 mm do dự án quy ước. Vùng này chưa được xác nhận để chấm đạt. Hai vùng tiếp xúc đối xứng cũng có thể cho cùng vị trí hợp lực với một điểm ép chính giữa.",
  "refs": [
   [
    "Hình 5 · IIIa",
    "docs/bao-cao.pdf#page=6"
   ],
   [
    "Bảng 6 · IIIa",
    "docs/bao-cao.pdf#page=11"
   ],
   [
    "Mục 4.2 · IIIa",
    "docs/bao-cao.pdf#page=12"
   ]
  ]
 },
 {
  "id": "m9",
  "q": "Vì sao R09 có cảnh báo mà vẫn được giữ lại?",
  "keys": [
   "R09",
   "nhịp 9",
   "cờ pha nhả",
   "âm 1,02 N",
   "điểm đỏ trên đồ thị",
   "loại nhịp lỗi",
   "mất tiếp xúc khi nhả"
  ],
  "answer": "Ở R09, cảnh báo xuất hiện sau đỉnh khi kênh phải giảm xuống −1,02 N. Nhóm giữ nhịp này và đánh dấu để người đọc kiểm tra diễn biến khi nhả tay.",
  "why": "Tại đỉnh, tổng lực là 70,03 N và hai vùng bụng vẫn ghi nhận tiếp xúc với mã 3.243 và 3.413. Phần mềm xét tín hiệu của cả nhịp nên một nhịp có thể có số đọc tại đỉnh và cảnh báo ở pha sau. Cần xem lại tín hiệu quanh lần sụt âm mới xác định được nguyên nhân.",
  "refs": [
   [
    "Hình 13 và Bảng 6 · IIIa",
    "docs/bao-cao.pdf#page=11"
   ],
   [
    "Bảng 7 · IIIa",
    "docs/bao-cao.pdf#page=12"
   ]
  ]
 },
 {
  "id": "m10",
  "q": "Wi-Fi có phải nguyên nhân làm kênh phải sụt âm?",
  "keys": [
   "wifi",
   "nhiễu Wi-Fi",
   "48 lần sụt âm",
   "vì sao chọn USB",
   "ngưỡng âm 0,9 N",
   "đối chứng không tải",
   "trừ bì gián đoạn",
   "0,527 N",
   "bật tắt bộ phát"
  ],
  "answer": "Khi bật Wi-Fi trên bo, kênh phải sụt dưới −0,9 N 48 lần trong 5 giây. Khi tắt lại, nhóm ghi nhận 0 lần trong 5 giây kế tiếp, nhưng phép thử ngắn này chưa đủ để xác lập nguyên nhân.",
  "why": "Nhóm theo dõi bốn pha không tải liên tiếp, mỗi pha 5 giây. Ở hai pha trên, độ lệch chuẩn của kênh phải giảm từ 0,527 N xuống 0,236 N. Cả ba lượt trừ bì khi tắt Wi-Fi đều thành công và nhóm chọn truyền qua USB. Để kiểm tra quan hệ nhân quả, có thể lặp phép thử và đổi thứ tự bật, tắt.",
  "refs": [
   [
    "Bảng 3 · IIIa",
    "docs/bao-cao.pdf#page=8"
   ],
   [
    "Hình 8 · IIIa",
    "docs/bao-cao.pdf#page=9"
   ]
  ]
 },
 {
  "id": "m11",
  "q": "Ghi 5.998 mẫu trong 30 giây có nghĩa là cảm biến đo ở 200 Hz?",
  "keys": [
   "5998 mẫu",
   "5.998 dòng",
   "200 Hz",
   "tần số lấy mẫu",
   "tốc độ HX711",
   "chu kỳ 5 ms",
   "độ trôi nền",
   "30 giây không tải",
   "tốc độ ghi"
  ],
  "answer": "5.998 dòng trong 30 giây tương đương khoảng 199,9 dòng mỗi giây. Muốn biết mỗi cảm biến tạo ra bao nhiêu số đo mới trong một giây, cần kiểm tra thời điểm cập nhật của từng kênh.",
  "why": "Một dòng dữ liệu có thể chứa số đọc của kênh chưa cập nhật kể từ dòng trước. Trong bản ghi không tải này, tổng lực trung bình là −0,039 N, độ lệch chuẩn 0,287 N và độ trôi không quá 0,096 N. Hình 9 chỉ chọn 100 điểm cách đều để vẽ.",
  "refs": [
   [
    "Bảng 3 · IIIa",
    "docs/bao-cao.pdf#page=8"
   ],
   [
    "Hình 9 · IIIa",
    "docs/bao-cao.pdf#page=9"
   ]
  ]
 },
 {
  "id": "m12",
  "q": "Vì sao bản ghi R55 có lực hơn 120 N dù người thử chưa ép?",
  "keys": [
   "R55",
   "461 bản tin",
   "15 tháng 12",
   "chưa ép đã có lực",
   "nền chưa xác định",
   "124,11 N",
   "125,31 N",
   "bản ghi thử sớm"
  ],
  "answer": "Chưa xác định được mức nền của R55 và người thử cho biết lúc đó chưa ép. Nhóm chỉ dùng bản ghi ngày 15/12 để minh họa phép tính độ lệch.",
  "why": "Ở giây 21,953 và 22,266, tổng lực hiển thị là 124,11 N và 125,31 N. Hiệu giữa kênh phải và kênh trái đổi từ −2,79 N sang +12,11 N, cho eₓ khoảng −0,29 mm và +1,26 mm. Hai thời điểm này cùng thuộc một bản ghi 461 dòng và không được gộp vào loạt 17 nhịp ngày 21/12.",
  "refs": [
   [
    "Bảng 3 · IIIa",
    "docs/bao-cao.pdf#page=8"
   ],
   [
    "Mục 3.2.1 và Hình 11 · IIIa",
    "docs/bao-cao.pdf#page=10"
   ]
  ]
 },
 {
  "id": "m13",
  "q": "Vì sao tách 268 nhịp cũ khỏi 17 nhịp ngày 21/12?",
  "keys": [
   "268 nhịp",
   "19 tháng 12",
   "266 nhịp",
   "47 nhịp",
   "IMU đứng yên",
   "đầu cắm lỏng",
   "góc đẩy",
   "17 nhịp vượt ngưỡng",
   "gộp dữ liệu cũ"
  ],
  "answer": "Loạt 268 nhịp ngày 19/12 phục vụ rà lỗi tín hiệu. Con số 17 nhịp vượt vùng ±7,8 mm trong loạt cũ dễ bị nhầm với 17 nhịp đo riêng ngày 21/12.",
  "why": "Ở loạt cũ, tín hiệu cảm biến chuyển động đứng yên trong 266 nhịp và 47 nhịp thiếu tín hiệu bụng tại đỉnh. Một nhịp có thể gặp cả hai vấn đề. Nhật ký ghi đầu cắm lỏng và mặt đệm cong nhẹ. Dữ liệu chuyển động chưa đủ để đánh giá góc đẩy.",
  "refs": [
   [
    "Bảng 1 · IIIa",
    "docs/bao-cao.pdf#page=7"
   ],
   [
    "Hình 12 · IIIa",
    "docs/bao-cao.pdf#page=10"
   ],
   [
    "Bảng 6 · IIIa",
    "docs/bao-cao.pdf#page=11"
   ]
  ]
 },
 {
  "id": "m14",
  "q": "Năm cảm biến chạm có cho biết vùng nào bị ép mạnh hơn?",
  "keys": [
   "FSR",
   "vùng chạm bụng và lưng",
   "mã ADC",
   "R56",
   "735 bản tin",
   "hai vùng bụng",
   "ba vùng lưng",
   "tín hiệu lan sang vùng bên",
   "đo lực bằng màng"
  ],
  "answer": "Các cảm biến màng giúp nhận biết vùng tiếp xúc. Chưa thể so lực bằng cách lấy mã số của vùng này so với vùng khác.",
  "why": "Bản ghi R56 có 735 dòng và cả năm vùng đều đáp ứng. Ở giây 13,12, hai vùng bụng cùng tăng lên 2.333 và 2.123 mã ADC, cho thấy một lần chạm có thể ảnh hưởng vùng kế bên. Đây là số đọc điện tử chưa quy đổi sang newton. Trong loạt ngày 21/12, cả 17 đỉnh đều có tín hiệu ở hai vùng bụng.",
  "refs": [
   [
    "Mục 2.1 và 2.2 · IIIa",
    "docs/bao-cao.pdf#page=4"
   ],
   [
    "Hình 10 và Bảng 4 · IIIa",
    "docs/bao-cao.pdf#page=9"
   ],
   [
    "Bảng 6 · IIIa",
    "docs/bao-cao.pdf#page=11"
   ]
  ]
 },
 {
  "id": "m15",
  "q": "Đã trừ bì thì vì sao vẫn phải hiệu chuẩn?",
  "keys": [
   "trừ bì là gì",
   "đưa về không",
   "tare",
   "khi nào trừ bì",
   "hiệu chuẩn riêng hai kênh",
   "hệ số mặc định",
   "số đo tuyệt đối có chính xác không"
  ],
  "answer": "Trừ bì giúp đưa số đọc về mốc 0 khi chưa ép. Hiệu chuẩn bằng tải đã biết mới giúp kiểm tra mỗi kênh quy đổi tín hiệu thành lực chính xác đến đâu.",
  "why": "Nhóm gá cụm ép và áo phủ lên nộm rồi trừ bì khi không tải. Hai kênh có thể cùng về 0 nhưng vẫn cho số đọc khác nhau khi đặt cùng một tải. Bảng 6 dùng hệ số mặc định nên cần hiệu chuẩn riêng từng kênh trước khi đánh giá sai số lực.",
  "refs": [
   [
    "Mục 2.3.1 · IIIa",
    "docs/bao-cao.pdf#page=6"
   ],
   [
    "Ghi chú Bảng 6 · IIIa",
    "docs/bao-cao.pdf#page=11"
   ],
   [
    "Mục 4.4 · IIIa",
    "docs/bao-cao.pdf#page=13"
   ]
  ]
 },
 {
  "id": "m16",
  "q": "Nhóm sẽ kiểm tra sai số lực và độ lặp lại ra sao?",
  "keys": [
   "hiệu chuẩn tải chuẩn",
   "36 điểm",
   "12 điểm độc lập",
   "sáu mức tải",
   "hệ số biến thiên",
   "CV 2%",
   "sai số 5%",
   "quy trình D1",
   "độ lặp lại"
  ],
  "answer": "Nhóm dự kiến dùng 36 điểm để xác định hệ số quy đổi rồi kiểm tra độc lập ở 12 điểm. Các mức sai số và độ lặp lại trong kế hoạch vẫn cần được kiểm chứng.",
  "why": "Sáu mức 0, 5, 10, 20, 30 và 40 kg được thử theo hai chiều tăng, giảm trong ba vòng, nên có 6 × 2 × 3 = 36 điểm. Tại bốn mức từ 10 đến 40 kg, mục tiêu sai số tối đa là 5% ở cả hai chiều. Mức 0 kg kiểm tra nền và 5 kg dùng tham khảo. Khi lặp cùng tải, D1 đặt mục tiêu hệ số biến thiên tối đa 2%, chặt hơn mục tiêu thiết kế ban đầu dưới 5%.",
  "refs": [
   [
    "Tiêu chí thiết kế · IIIa",
    "docs/bao-cao.pdf#page=3"
   ],
   [
    "Kế hoạch hiệu chuẩn · IIIa",
    "docs/bao-cao.pdf#page=13"
   ]
  ]
 },
 {
  "id": "m17",
  "q": "M1 đã xác định vị trí chính xác đến ±2 mm chưa?",
  "keys": [
   "sai số vị trí",
   "độ chính xác 2 mm",
   "kiểm tra ex",
   "tải lệch tâm",
   "âm 10 mm",
   "tháo gá lại",
   "đo vị trí bàn tay",
   "thử trên nộm khác"
  ],
  "answer": "±2 mm là mục tiêu kiểm tra vị trí hợp lực. Nhóm chưa có kết quả đối chiếu bằng các vị trí chuẩn để xác nhận mức chính xác này.",
  "why": "Kế hoạch là đặt cùng một tải cách tâm 10 mm về bên trái, ngay giữa và cách tâm 10 mm về bên phải. Nhóm sẽ đối chiếu eₓ với từng vị trí đã biết, rồi tháo và gá lại để kiểm tra ảnh hưởng của cách lắp. Khi đổi nộm, cần xem lại độ cong, độ cứng bề mặt và mức siết đai.",
  "refs": [
   [
    "Bảng 1 · IIIa",
    "docs/bao-cao.pdf#page=7"
   ],
   [
    "Mục 4.3 và 4.4 · IIIa",
    "docs/bao-cao.pdf#page=13"
   ]
  ]
 },
 {
  "id": "m18",
  "q": "AI trên M1 đã phát hiện lỗi chính xác đến mức nào?",
  "keys": [
   "AI làm được gì",
   "độ chính xác phân loại",
   "cây quyết định",
   "1 micro giây",
   "1000 lượt",
   "độ trễ phản hồi",
   "ESP32-S3",
   "C1 C2 C3",
   "nhãn độc lập"
  ],
  "answer": "Nhóm mới đo thời gian chạy một cây quyết định mẫu trên ESP32-S3. Chưa có kết quả về độ chính xác phân loại, còn các cảnh báo hiện tại do quy tắc phần mềm tạo ra.",
  "why": "Qua 1.000 lượt, thời gian tính trung vị là 1 microgiây và tối đa là 10 microgiây. Phép thử chưa đo thời gian từ lúc ép đến lúc màn hình phản hồi. Nhóm dự kiến so sánh ba cách dùng dữ liệu, lần lượt là tổng lực, thêm độ lệch, rồi thêm diễn biến lực và năm vùng chạm. Cần người chấm độc lập và tách người tham gia giữa tập huấn luyện và tập kiểm tra.",
  "refs": [
   [
    "Mục 2.3.3 · IIIa",
    "docs/bao-cao.pdf#page=6"
   ],
   [
    "Bảng 5 · IIIa",
    "docs/bao-cao.pdf#page=10"
   ]
  ]
 },
 {
  "id": "m19",
  "q": "Đã chứng minh người học tiến bộ nhờ M1 chưa?",
  "keys": [
   "hiệu quả đào tạo",
   "52 đến 60 sinh viên",
   "thử nghiệm người học",
   "P1 P2 P3",
   "nhóm đối chứng",
   "phản hồi khi luyện",
   "đánh giá sau 7 ngày",
   "200 đoạn video",
   "bốc thăm"
  ],
  "answer": "Chưa có kết quả thử trên người học. Sau khi có ý kiến chuyên môn và đồng thuận, nhóm dự kiến tuyển 52–60 sinh viên từ 18 tuổi rồi bốc thăm chia thành hai nhóm.",
  "why": "Mỗi người thực hiện 10 nhịp trước tập, luyện 3 lượt mỗi lượt 10 nhịp, rồi thực hiện 10 nhịp sau tập trên nộm. Chỉ nhóm A nhận phản hồi lúc luyện, còn hai lần đánh giá đều tắt phản hồi. Nhóm sẽ so mức thay đổi số nhịp đạt trên 10 giữa hai nhóm và kiểm tra lại sau 7 ngày. Hai người chấm độc lập dự kiến xem 200 đoạn video đã ẩn nhóm và pha.",
  "refs": [
   [
    "Hình 6 và mục 2.4.1 · IIIa",
    "docs/bao-cao.pdf#page=7"
   ],
   [
    "Giới hạn ứng dụng · IIIa",
    "docs/bao-cao.pdf#page=13"
   ]
  ]
 },
 {
  "id": "m20",
  "q": "Có thể lấy 80,12 N làm mức lực an toàn cho người không?",
  "keys": [
   "lực bao nhiêu là an toàn",
   "lực chuẩn",
   "80,12 N",
   "ngưỡng an toàn",
   "ép trên người",
   "áp suất đường thở",
   "hiệu quả sơ cứu",
   "áp lực và lực khác nhau thế nào"
  ],
  "answer": "80,12 N là trung bình lực đỉnh của 17 nhịp trên nộm. Dự án chưa xác lập ngưỡng lực an toàn cho người hay khả năng giải phóng dị vật từ số đo này.",
  "why": "M1 đo lực truyền xuống tấm ép bằng newton. Các nghiên cứu được báo cáo dẫn lại đo áp suất ở những vị trí và đối tượng khác nhau, nên chưa có cơ sở quy đổi trực tiếp thành một mức lực chung. Trong phạm vi dự án, số đo dùng để so sánh cách phân bố lực giữa các nhịp trên nộm.",
  "refs": [
   [
    "Mục 1.1 và 1.2 · IIIa",
    "docs/bao-cao.pdf#page=3"
   ],
   [
    "Bảng 7 · IIIa",
    "docs/bao-cao.pdf#page=12"
   ],
   [
    "Mục 4.3 · IIIa",
    "docs/bao-cao.pdf#page=13"
   ]
  ]
 },
 {
  "id": "c1",
  "q": "M1 giúp người tập trên nộm biết thêm điều gì?",
  "keys": [
   "M1 dùng để làm gì",
   "chức năng của M1",
   "vì sao cần hai gối đo",
   "khác gì nộm bật dị vật",
   "lực dồn bên nào",
   "hai cảm biến lực",
   "điểm mới của thiết bị"
  ],
  "answer": "M1 cho biết bên nào của tấm ép chịu lực nhiều hơn và vùng nào trên nộm có tiếp xúc. Người hướng dẫn có thể xem lại từng nhịp cùng người tập.",
  "why": "Ở nhịp R03, gối phải chịu 69,9% tổng lực. Ở R10, gối phải chỉ chịu 25,8% dù tổng lực hai nhịp chênh nhau 4,94 N. Chỉ nhìn nút mô phỏng dị vật bật ra sẽ khó nhận thấy sự khác biệt này.",
  "refs": [
   [
    "Mục 1.1–1.2 · Phụ lục IIIa",
    "docs/bao-cao.pdf#page=3"
   ],
   [
    "Hình 13a · Phụ lục IIIa",
    "docs/bao-cao.pdf#page=12"
   ]
  ]
 },
 {
  "id": "c2",
  "q": "Vì sao nhóm bỏ phương án dùng một cảm biến lực?",
  "keys": [
   "tại sao bỏ một cảm biến",
   "vì sao không dùng một FSR",
   "thanh trượt bị kẹt",
   "phương án ban đầu",
   "lựa chọn thiết kế",
   "PA1 PA2",
   "lực đẩy xiên",
   "bão hòa cảm biến"
  ],
  "answer": "Màng cảm biến đặt ngay dưới tay dễ bão hòa khi ép mạnh. Phương án dùng một dầm với thanh trượt lại dễ kẹt khi người tập đẩy xiên.",
  "why": "Khi màng bão hòa, tăng lực thêm cũng khó làm số đọc thay đổi rõ. Nhóm chuyển sang tấm cứng tựa trên hai dầm đo lực và dành các màng mỏng cho việc phát hiện tiếp xúc. Bản tháng 12 ghi riêng lực của từng dầm.",
  "refs": [
   [
    "Bảng 2 · BC-TN03",
    "docs/bc-tn03.pdf#page=5"
   ],
   [
    "Mục 2.1 · Phụ lục IIIa",
    "docs/bao-cao.pdf#page=4"
   ]
  ]
 },
 {
  "id": "c3",
  "q": "Bản tháng 12 khác bản tháng 11 ở đâu?",
  "keys": [
   "so sánh tháng 11 và tháng 12",
   "thay đổi giữa hai phiên bản",
   "một kênh hay hai kênh",
   "khác nhau giữa hai báo cáo",
   "nâng cấp phần cứng",
   "hai dầm đấu song song",
   "vì sao có hai bản M1"
  ],
  "answer": "Tháng 11, hai dầm đấu song song vào một kênh HX711 nên máy chỉ đọc được tổng lực. Tháng 12, bảng kết quả có hai số đọc riêng F₁ bên trái và F₂ bên phải.",
  "why": "Hai dầm cùng chịu tải không có nghĩa là máy biết lực ở mỗi bên. Bản tháng 11 dùng giả định chia đều để tính tổng lực. Bản tháng 12 có thể so sánh hai bên nhưng còn chờ hiệu chuẩn từng kênh. Bảng số liệu chưa cho biết chính xác có bao nhiêu bo chuyển đổi.",
  "refs": [
   [
    "Mục 3.2.1 · BC-TN03",
    "docs/bc-tn03.pdf#page=8"
   ],
   [
    "Mục 2.3.2 · Phụ lục IIIa",
    "docs/bao-cao.pdf#page=6"
   ],
   [
    "Bảng 6 · Phụ lục IIIa",
    "docs/bao-cao.pdf#page=11"
   ]
  ]
 },
 {
  "id": "c4",
  "q": "Đế mica rộng 140 hay 145 mm?",
  "keys": [
   "kích thước đế mica",
   "đế 140 hay 145",
   "mặt ép bao nhiêu",
   "tấm ép dày mấy mm",
   "hai tấm mica",
   "độ dày đế",
   "bản vẽ ban đầu",
   "phiếu cắt mica",
   "kích thước thực tế",
   "kích thước tấm ép",
   "đế 140 mm"
  ],
  "answer": "Phiếu cắt mica ngày 19/11 chọn đế 140 × 140 × 5 mm và tấm ép 120 × 120 × 5 mm. Đây là kích thước thiết kế. Cần đo lại trên M1 để xác nhận kích thước thực tế.",
  "why": "Báo cáo tháng 11 ghi đế 145 × 145 × 5 mm sau gia công và bản vẽ ban đầu dày 6 mm. Tài liệu lắp ráp xếp đế 145 mm vào phương án khác. Báo cáo tiến độ dùng đế 140 mm. Hai tâm cảm biến cách nhau 26 mm theo thiết kế.",
  "refs": [
   [
    "Kích thước thiết kế · tr. 2",
    "docs/lap-rap.pdf#page=2"
   ],
   [
    "Tiến độ 22/12 · tr. 2",
    "docs/tien-do-22-12.pdf#page=2"
   ],
   [
    "Mục 3.1.1 · BC-TN03",
    "docs/bc-tn03.pdf#page=5"
   ],
   [
    "Mục 2.2 · Phụ lục IIIa",
    "docs/bao-cao.pdf#page=4"
   ],
   [
    "So sánh hai bản 3D",
    "#cau-tao"
   ]
  ]
 },
 {
  "id": "c5",
  "q": "Ngàm và bu lông có cùng nhiệm vụ không?",
  "keys": [
   "ngàm làm gì",
   "bu lông để làm gì",
   "chốt chặn hành trình",
   "bốn ngàm in 3D",
   "ống chặn PETG",
   "bảo vệ quá tải",
   "khe hở hai tấm",
   "M5 35",
   "hard stop"
  ],
  "answer": "Ngàm giữ tấm ép song song với đế. Bốn bu lông giới hạn quãng đường tấm ép đi xuống để bảo vệ dầm đo.",
  "why": "Bản tháng 11 dùng hai lá uốn PETG dày 1,4 mm và bốn bu lông inox M5 × 35 mm lồng trong ống chặn dài 14,5 mm. Khe hành trình thiết kế là 1,0–1,5 mm. Phụ lục IIIa tháng 12 mô tả bốn ngàm in 3D và bốn bu lông nhưng không nêu lại các kích thước chốt này.",
  "refs": [
   [
    "Mục 3.1.1 · BC-TN03",
    "docs/bc-tn03.pdf#page=5"
   ],
   [
    "Hình 4a · BC-TN03",
    "docs/bc-tn03.pdf#page=6"
   ],
   [
    "Mục 2.2 · Phụ lục IIIa",
    "docs/bao-cao.pdf#page=4"
   ]
  ]
 },
 {
  "id": "c6",
  "q": "Hai dầm 50 kg có nghĩa là được ép tới 100 kg không?",
  "keys": [
   "tải tối đa bao nhiêu",
   "hai loadcell 50 kg",
   "ép được 100 kg",
   "giới hạn tải",
   "tải trọng danh định",
   "420 N có an toàn không",
   "mức lực an toàn",
   "khả năng chịu tải"
  ],
  "answer": "Không. 50 kg là tải danh định của mỗi cảm biến, còn lực phân bố lên hai dầm có thể rất khác nhau.",
  "why": "Hai dầm của M1 cách nhau 26 mm. Khi lực lệch về một phía, dầm bên đó chịu phần tải lớn hơn. Mốc khoảng 420 N trong thiết kế tháng 11 dùng cho cơ cấu bảo vệ dầm. Thử nghiệm trên nộm chưa xác lập mức lực an toàn cho người.",
  "refs": [
   [
    "Mục 3.1.1 · BC-TN03",
    "docs/bc-tn03.pdf#page=5"
   ],
   [
    "Mục 2.2 · Phụ lục IIIa",
    "docs/bao-cao.pdf#page=4"
   ],
   [
    "Mục 1.2 · Phụ lục IIIa",
    "docs/bao-cao.pdf#page=3"
   ]
  ]
 },
 {
  "id": "c7",
  "q": "Vì sao HX711 ghi 80 mẫu mỗi giây mà tệp có gần 200 dòng mỗi giây?",
  "keys": [
   "HX711 dùng làm gì",
   "80 SPS",
   "200 Hz",
   "tốc độ đọc lực",
   "tần số lấy mẫu",
   "200 dòng mỗi giây",
   "24 bit",
   "tốc độ chuyển đổi",
   "5998 mẫu"
  ],
  "answer": "HX711 chuyển tín hiệu điện của dầm thành số. Tốc độ chuyển đổi của linh kiện và tốc độ ghi dòng vào tệp là hai đại lượng khác nhau.",
  "why": "Bản tháng 11 mô tả HX711 24 bit ở 80 mẫu mỗi giây. Bản tháng 12 có 5.998 dòng không tải trong 30 giây, tức khoảng 199,9 dòng mỗi giây. Chỉ đếm số dòng chưa thể xác nhận mỗi kênh có gần 200 giá trị mới mỗi giây.",
  "refs": [
   [
    "Mục 3.1.2 · BC-TN03",
    "docs/bc-tn03.pdf#page=6"
   ],
   [
    "Hình 9 · Phụ lục IIIa",
    "docs/bao-cao.pdf#page=9"
   ]
  ]
 },
 {
  "id": "c8",
  "q": "FSR là gì và vì sao trên cụm bụng chỉ thấy hai màng?",
  "keys": [
   "FSR là gì",
   "cảm biến màng",
   "FSR 402",
   "năm vùng chạm ở đâu",
   "hai bụng ba lưng",
   "cảm biến lưng",
   "mã ADC",
   "số lượng FSR",
   "đo hướng lực"
  ],
  "answer": "FSR là màng có điện trở thay đổi khi bị ép. Bản tháng 12 có hai màng ở bụng và ba màng ở lưng trên, giữa và dưới.",
  "why": "Bản tháng 11 mô tả hai FSR 402 đặt vuông góc để ước lượng hướng đẩy. Bản tháng 12 ghi năm kênh tiếp xúc bằng mã số điện tử, chưa quy đổi thành lực. Trong bản ghi R56 ở giây 13,12, hai kênh bụng cùng tăng lên 2.333 và 2.123 nên một lần chạm có thể ảnh hưởng cả hai vùng.",
  "refs": [
   [
    "Bảng 4, dòng 3 · BC-TN03",
    "docs/bc-tn03.pdf#page=8"
   ],
   [
    "Mục 2.2 · Phụ lục IIIa",
    "docs/bao-cao.pdf#page=4"
   ],
   [
    "Bảng 4 · Phụ lục IIIa",
    "docs/bao-cao.pdf#page=9"
   ]
  ]
 },
 {
  "id": "c9",
  "q": "Cảm biến MPU6050 làm gì khi ép nộm?",
  "keys": [
   "MPU6050 dùng làm gì",
   "MPU-6050",
   "IMU",
   "cảm biến quán tính",
   "độ lún",
   "chuyển động của tấm ép",
   "đầu cắm lỏng",
   "266 nhịp"
  ],
  "answer": "MPU6050 theo dõi chuyển động của cụm ép. Nhóm cần kiểm tra tín hiệu này trước khi dùng để ước lượng độ lún.",
  "why": "Ở bản tháng 11, cảm biến sáu trục nằm dưới mặt ép, cố định bằng hai vít M3. Khi rà lại 268 nhịp cũ ngày 19/12, nhóm thấy kênh quán tính không thay đổi ở 266 nhịp. Nhật ký có ghi đầu cắm lỏng nên phần mềm được bổ sung cảnh báo khi tín hiệu ngừng cập nhật.",
  "refs": [
   [
    "Mục 3.1.2 · BC-TN03",
    "docs/bc-tn03.pdf#page=7"
   ],
   [
    "Mục 3.2.2 · Phụ lục IIIa",
    "docs/bao-cao.pdf#page=10"
   ],
   [
    "Mục 4.4 · Phụ lục IIIa",
    "docs/bao-cao.pdf#page=13"
   ]
  ]
 },
 {
  "id": "c10",
  "q": "Mạch đỏ có đầu nối ống đo áp suất gì?",
  "keys": [
   "cảm biến áp suất",
   "mạch đỏ bốn chân",
   "MPS20N0040D",
   "HX710B",
   "ống dẫn khí",
   "áp suất đường thở",
   "đầu nối ống",
   "40 kPa"
  ],
  "answer": "Bản tháng 11 dùng MPS20N0040D và HX710B để đọc áp suất tương đối qua ống hoặc túi khí. Số đo này chưa được đối chiếu với áp kế chuẩn.",
  "why": "Bảng vật tư ghi dải 0–40 kPa. Hai dầm dưới tấm ép đo lực theo đơn vị newton. Không thể lấy trực tiếp lực ép trên nộm để suy ra áp suất đường thở của người.",
  "refs": [
   [
    "Mục 3.1.2 · BC-TN03",
    "docs/bc-tn03.pdf#page=7"
   ],
   [
    "Bảng 4, dòng 5 · BC-TN03",
    "docs/bc-tn03.pdf#page=8"
   ],
   [
    "Mục 1.1 · Phụ lục IIIa",
    "docs/bao-cao.pdf#page=3"
   ]
  ]
 },
 {
  "id": "c11",
  "q": "Vì sao hộp màn hình được đặt rời khỏi nộm?",
  "keys": [
   "hộp điều khiển làm gì",
   "tại sao tách hai cụm",
   "SideDock 05",
   "ESP32-S3",
   "N16R8",
   "thông số màn hình TFT",
   "ILI9488",
   "còi báo",
   "cáp bẹ dài bao nhiêu"
  ],
  "answer": "Nhóm tách bộ điều khiển và màn hình ra để cụm gắn ở bụng bớt dày. Cáp dẹt đưa tín hiệu từ cụm ép về hộp xử lý.",
  "why": "Theo bản tháng 11, hộp SideDock 05 có kích thước 109 × 72 × 34 mm, nối với cụm bụng bằng cáp dài 1 m. Bo ESP32-S3-N16R8 xử lý tín hiệu và điều khiển màn hình màu ILI9488 3,5 inch, độ phân giải 480 × 320 điểm ảnh. Còi mặc định tắt khi khởi động.",
  "refs": [
   [
    "Bảng 2, phương án 3 · BC-TN03",
    "docs/bc-tn03.pdf#page=5"
   ],
   [
    "Mục 3.1.2 · BC-TN03",
    "docs/bc-tn03.pdf#page=6"
   ],
   [
    "Bảng 3 · BC-TN03",
    "docs/bc-tn03.pdf#page=7"
   ],
   [
    "Bảng 4, dòng 8 · BC-TN03",
    "docs/bc-tn03.pdf#page=8"
   ]
  ]
 },
 {
  "id": "c12",
  "q": "Lắp M1 vào nộm và đưa số đo về 0 thế nào?",
  "keys": [
   "cách lắp thiết bị",
   "gá lên nộm",
   "cách dùng dây đai",
   "có cần khoan nộm",
   "trừ bì là gì",
   "về 0 trước khi đo",
   "áo phủ",
   "thay nộm"
  ],
  "answer": "Dùng dây đai giữ cụm đo trên bụng nộm rồi mặc áo phủ. Khi chưa có tay tì lên tấm ép, thực hiện trừ bì để máy lấy trạng thái đó làm mốc 0.",
  "why": "M1 được thiết kế để gá ngoài, không cần khoan thân nộm. Trước khi ghi, kiểm tra đầu cắm và độ căng của cáp. Khi đổi nộm, cần kiểm tra lại độ cong, độ cứng bề mặt, vị trí gá và mức siết đai vì các yếu tố này có thể làm thay đổi số đo.",
  "refs": [
   [
    "Mục 1.2 · Phụ lục IIIa",
    "docs/bao-cao.pdf#page=3"
   ],
   [
    "Hình 3a–3e · Phụ lục IIIa",
    "docs/bao-cao.pdf#page=5"
   ],
   [
    "Mục 2.3.1 · Phụ lục IIIa",
    "docs/bao-cao.pdf#page=6"
   ],
   [
    "Mục 4.3 · Phụ lục IIIa",
    "docs/bao-cao.pdf#page=13"
   ]
  ]
 },
 {
  "id": "c13",
  "q": "Vì sao nhóm dùng USB thay cho Wi-Fi khi ghi lực?",
  "keys": [
   "vì sao tắt wifi",
   "nhiễu Wi-Fi",
   "trừ bì bị gián đoạn",
   "F2 sụt âm",
   "kết nối máy tính",
   "USB-C",
   "UART COM",
   "921600 baud"
  ],
  "answer": "Nhóm chọn USB sau khi thấy kênh lực bên phải ổn định hơn lúc tắt Wi-Fi trên thiết bị thử.",
  "why": "Trong 5 giây bật Wi-Fi, kênh phải có 48 lần sụt dưới −0,9 N. Trong 5 giây sau khi tắt lại, số lần sụt là 0 và độ lệch chuẩn giảm từ 0,527 xuống 0,236 N. Cả ba lần trừ bì khi tắt Wi-Fi đều thành công. Tốc độ 921600 bit mỗi giây là thông số cổng USB-C nối tiếp ghi trong bản tháng 11.",
  "refs": [
   [
    "Hình 8 · Phụ lục IIIa",
    "docs/bao-cao.pdf#page=9"
   ],
   [
    "Mục 3.1.2 · BC-TN03",
    "docs/bc-tn03.pdf#page=6"
   ]
  ]
 },
 {
  "id": "c14",
  "q": "Một bộ M1 có giá bao nhiêu?",
  "keys": [
   "chi phí chế tạo",
   "giá thiết bị",
   "giá thành bao nhiêu",
   "dự toán M1",
   "780000 đồng",
   "780 nghìn",
   "tổng tiền linh kiện",
   "có tính thân nộm không",
   "780.000 và 1.569.362",
   "giá một bộ m1",
   "giá thực tế của máy"
  ],
  "answer": "Chưa đủ dữ liệu để tính giá một bộ M1. Nhóm dự toán 780.000 đồng tiền linh kiện tháng 11, chưa gồm thân nộm. Còn 1.569.362 đồng là tổng thực trả cho 23 đơn, gồm cả dụng cụ và vật tư mua theo gói.",
  "why": "Dự toán gồm 330.000 đồng cho cơ khí và cảm biến cùng 450.000 đồng cho phần điều khiển và phụ kiện. Phạm vi hai bảng khác nhau nên không thể lấy hiệu để kết luận vượt dự toán.",
  "refs": [
   [
    "23 đơn mua hàng",
    "docs/chi-phi.html#don-hang"
   ],
   [
    "Tiến độ 22/12 · tr. 3",
    "docs/tien-do-22-12.pdf#page=3"
   ],
   [
    "Dự toán tháng 11 · Bảng 4",
    "docs/bc-tn03.pdf#page=8"
   ],
   [
    "10 khoản cần bổ sung",
    "docs/chi-phi.html#can-bo-sung"
   ],
   [
    "Dự toán 9 khoản · CSV",
    "data/du-toan.csv"
   ]
  ]
 },
 {
  "id": "c15",
  "q": "Hai dầm đo lực và các cảm biến hết bao nhiêu tiền?",
  "keys": [
   "giá từng linh kiện",
   "đơn giá cảm biến",
   "giá loadcell",
   "giá HX711",
   "giá FSR",
   "giá MPU6050",
   "giá mạch áp suất",
   "giá mica và ngàm",
   "330000 đồng"
  ],
  "answer": "Đơn D10 ghi 54.000 đồng cho cặp cảm biến lực 50 kg. Trước đó, nhóm dự toán 90.000 đồng cho hai dầm. Cần đối chiếu linh kiện thực lắp để tính giá một bộ.",
  "why": "Tháng 11, năm khoản cảm biến và mạch đọc được dự toán 235.000 đồng, cộng thêm 95.000 đồng phần cơ khí. Đơn D19 có bộ 5 kg kèm HX711, khác với cặp 50 kg ở D10.",
  "refs": [
   [
    "D10 · Ảnh M09, tr. 5",
    "docs/don-hang.pdf#page=5"
   ],
   [
    "Dự toán tháng 11 · Bảng 4",
    "docs/bc-tn03.pdf#page=8"
   ],
   [
    "Chi tiết chi phí · Excel",
    "data/chi-phi.xlsx"
   ]
  ]
 },
 {
  "id": "c16",
  "q": "Giá linh kiện lấy ở đâu, có hóa đơn chưa?",
  "keys": [
   "nguồn báo giá",
   "mua linh kiện ở đâu",
   "địa chỉ cửa hàng",
   "giá tham khảo từ đâu",
   "hóa đơn mua hàng",
   "giá thực trả",
   "nhà cung cấp",
   "bảng kê vật tư",
   "ảnh lịch sử mua hàng",
   "hóa đơn thuế",
   "chứng từ mua hàng",
   "tên cửa hàng"
  ],
  "answer": "Bảng kê ngày 22/12 ghi tên cửa hàng và số tiền của 23 đơn dựa trên 15 ảnh lịch sử mua hàng. Ảnh cho thấy dòng “Thành tiền” nhưng không thể hiện số hóa đơn thuế.",
  "why": "Các mã D01–D23 chỉ dùng để tra đơn. M01–M15 là mã ảnh. Một ảnh có thể chứa nhiều đơn. Mở bảng kê để xem từng đơn và ảnh tương ứng.",
  "refs": [
   [
    "Bảng kê và ảnh đơn hàng",
    "docs/don-hang.pdf"
   ],
   [
    "23 đơn mua hàng",
    "docs/chi-phi.html#don-hang"
   ],
   [
    "Chi tiết chi phí · Excel",
    "data/chi-phi.xlsx"
   ],
   [
    "Dự toán tháng 11 · Bảng 4",
    "docs/bc-tn03.pdf#page=8"
   ]
  ]
 },
 {
  "id": "c17",
  "q": "Có bằng chứng M1 đã được lắp và chạy thử không?",
  "keys": [
   "ảnh nguyên mẫu thật",
   "có chế tạo thật không",
   "nhật ký chế tạo",
   "quá trình làm máy",
   "minh chứng phần cứng",
   "video chạy thử",
   "ảnh lắp ráp",
   "màn hình đạt chuẩn"
  ],
  "answer": "Có ảnh lắp máy, ảnh màn hình khi thử trên nộm và ba khung hình trích từ video phần cứng. Những tư liệu này cho thấy máy đã được lắp và có phản hồi.",
  "why": "Ngày 16/11, nhóm lắp các tấm mica, ngàm và mạch. Ngày 24–25/11, nhóm dùng đồng hồ đo để tìm dây đấu nhầm. Ảnh ngày 26/11 ghi lại màn hình đổi trạng thái khi ép thử, còn video ngày 02/12 cho thấy hộp và bo đọc. Chữ “Đạt chuẩn” trên màn hình thử chưa chứng minh mức lực an toàn trên người.",
  "refs": [
   [
    "Nhật ký và Hình 7a · Phụ lục IIIa",
    "docs/bao-cao.pdf#page=8"
   ],
   [
    "Hình 8 và Bảng 6 · BC-TN03",
    "docs/bc-tn03.pdf#page=11"
   ],
   [
    "Mục 4.3 · Phụ lục IIIa",
    "docs/bao-cao.pdf#page=13"
   ]
  ]
 },
 {
  "id": "c18",
  "q": "Làm sao kiểm tra máy có đo đúng lực và vị trí không?",
  "keys": [
   "kế hoạch kiểm định",
   "hiệu chuẩn từng kênh",
   "thử quả cân",
   "36 điểm",
   "12 điểm độc lập",
   "sai số 2 mm",
   "độ lặp lại",
   "kiểm tra vị trí tải",
   "khó khăn còn lại"
  ],
  "answer": "Nhóm dự kiến dùng tải đã biết để kiểm tra từng kênh lực, rồi dịch cùng một tải sang trái và phải để kiểm tra vị trí. Các phép thử này còn chờ thực hiện.",
  "why": "Sáu mức tải 0, 5, 10, 20, 30 và 40 kg theo hai chiều tăng giảm trong ba vòng tạo thành 36 điểm để tìm hệ số quy đổi. Nhóm dành 12 điểm khác để kiểm tra độc lập. Với vị trí, nhóm sẽ đặt tải ở −10, 0 và +10 mm rồi tháo và gá lại thiết bị để kiểm tra mục tiêu sai số trong ±2 mm.",
  "refs": [
   [
    "Mục 4.4 · Phụ lục IIIa",
    "docs/bao-cao.pdf#page=13"
   ],
   [
    "Ghi chú Bảng 6 · Phụ lục IIIa",
    "docs/bao-cao.pdf#page=11"
   ]
  ]
 },
 {
  "id": "u1",
  "q": "Làm sao kết nối M1 với máy tính?",
  "keys": [
   "cách kết nối M1 qua USB",
   "cắm máy vào máy tính",
   "mở trạm đo",
   "đo trực tiếp",
   "bắt đầu phiên đo",
   "kết nối thiết bị",
   "Web Serial",
   "Chrome hay Edge"
  ],
  "answer": "Dùng cáp USB truyền dữ liệu, mở trang TN03 bằng Chrome hoặc Edge trên máy tính rồi vào “Theo dõi”. Bấm “Kết nối USB”, chọn tốc độ và định dạng khớp với máy, sau đó bấm “Chọn cổng USB” và cấp quyền cho đúng cổng COM.",
  "why": "Khi trang hiện “USB · Trực tiếp” và số bản tin tăng, trình duyệt đang nhận dữ liệu hợp lệ. Trang chỉ đọc, không gửi lệnh bắt đầu đo. Giao diện đã được thử với USB mô phỏng, chưa xác minh kết nối với M1 thật.",
  "refs": [
   [
    "Mở trạm đo",
    "#theo-doi"
   ],
   [
    "Hướng dẫn · tr. 2",
    "docs/ket-noi-m1.pdf#page=2"
   ]
  ]
 },
 {
  "id": "u2",
  "q": "Cắm vào cổng nào và tìm số COM ở đâu?",
  "keys": [
   "máy không hiện cổng COM",
   "chọn cổng nào",
   "không thấy USB",
   "USB-C UART",
   "USB-OTG",
   "trình quản lý thiết bị",
   "COM bị chiếm",
   "cáp chỉ sạc"
  ],
  "answer": "Trên bản tháng 11, cắm cáp dữ liệu vào cổng USB-C UART/COM và tránh cổng USB-OTG. Trong Windows, nhấn Windows + X, mở Device Manager rồi tìm cổng mới xuất hiện ở Ports (COM & LPT).",
  "why": "So sánh danh sách trước và sau khi cắm, vì số COM thay đổi tùy máy tính. Nếu không thấy cổng mới, thử cáp dữ liệu khác và kiểm tra trình điều khiển USB. Nếu đã có cổng nhưng không mở được, đóng Serial Monitor hoặc ứng dụng đang dùng cổng.",
  "refs": [
   [
    "Hướng dẫn · tr. 1",
    "docs/ket-noi-m1.pdf#page=1"
   ],
   [
    "BC-TN03 · mục 3.1.2",
    "docs/bc-tn03.pdf#page=6"
   ]
  ]
 },
 {
  "id": "u3",
  "q": "Nên chọn tốc độ truyền bao nhiêu?",
  "keys": [
   "chọn baud nào",
   "baud rate",
   "921600",
   "115200",
   "tốc độ cổng nối tiếp",
   "ký tự bị rác",
   "sai baud",
   "tốc độ truyền USB"
  ],
  "answer": "Bản tháng 11 ghi 921600 baud qua USB-C UART/COM. Với bản hai kênh tháng 12, cần xem tốc độ mà chương trình trên bo đang dùng.",
  "why": "Giá trị điền sẵn trong cửa sổ kết nối chưa xác nhận tốc độ của từng máy. Nếu chỉ thấy ký tự lạ, đối chiếu tốc độ với cấu hình trên bo rồi kết nối lại. Baud là tốc độ truyền qua cổng, còn số dòng mỗi giây cho biết tần suất nhận bản tin.",
  "refs": [
   [
    "BC-TN03 · mục 3.1.2",
    "docs/bc-tn03.pdf#page=6"
   ],
   [
    "Hướng dẫn · tr. 2",
    "docs/ket-noi-m1.pdf#page=2"
   ]
  ]
 },
 {
  "id": "u4",
  "q": "Tại sao chưa ép mà máy đã báo lực?",
  "keys": [
   "cách trừ bì",
   "lấy điểm 0",
   "lực nghỉ không về 0",
   "lệch nền",
   "không tải",
   "nút mode auto tare",
   "giữ nút bao lâu",
   "dây đai siết quá chặt"
  ],
  "answer": "Kiểm tra đai có ép sẵn lên tấm đo không, bỏ tay khỏi tấm rồi trừ bì trên máy. Nếu máy có chức năng MODE/AUTO-TARE theo quy trình E4, sau khi khởi động hãy giữ nút 2 giây rồi thả.",
  "why": "Để nút ở trạng thái nhả lúc cấp nguồn. Với buổi đo chuẩn, chờ máy ổn định 15 phút rồi lấy mốc không. Kiểm tra lực nghỉ gần 0 N và cảnh báo đã hết. Trừ bì chỉ đặt lại mốc không, còn độ chính xác cần được kiểm tra bằng tải chuẩn.",
  "refs": [
   [
    "Hướng dẫn · tr. 1",
    "docs/ket-noi-m1.pdf#page=1"
   ],
   [
    "Phụ lục IIIa · mục 2.3.1",
    "docs/bao-cao.pdf#page=6"
   ]
  ]
 },
 {
  "id": "u5",
  "q": "Khi nào chọn tổng lực, khi nào chọn hai kênh?",
  "keys": [
   "một hay hai kênh",
   "tại sao chỉ có tổng lực",
   "chọn chế độ tổng lực",
   "không thấy lực trái phải",
   "khác nhau tháng 11 tháng 12",
   "hai dầm chung một HX711",
   "tách lực từng bên",
   "một kênh"
  ],
  "answer": "Nếu máy chỉ gửi thời gian và một giá trị lực, chọn “Tổng lực”. Chỉ chọn hai kênh khi máy gửi riêng lực trái và lực phải.",
  "why": "Bản tháng 11 nối hai dầm vào cùng một kênh HX711. Cùng tổng 60 N có thể là 20 N bên trái và 40 N bên phải hoặc ngược lại, nên không thể chia tổng để tìm lực từng bên. Bảng 6 tháng 12 có số đo riêng của hai gối.",
  "refs": [
   [
    "Hướng dẫn · tr. 1",
    "docs/ket-noi-m1.pdf#page=1"
   ],
   [
    "BC-TN03 · mục 3.2.1",
    "docs/bc-tn03.pdf#page=8"
   ],
   [
    "Phụ lục IIIa · Bảng 6",
    "docs/bao-cao.pdf#page=11"
   ]
  ]
 },
 {
  "id": "u6",
  "q": "Máy cần gửi dữ liệu theo định dạng nào?",
  "keys": [
   "định dạng CSV",
   "tiêu đề t_ms",
   "luc_N",
   "luc1_N luc2_N",
   "mẫu bản tin",
   "CSV D5 18 cột",
   "JSON từng dòng",
   "gói cũ 11 cột",
   "mã ADC"
  ],
  "answer": "Mỗi dòng là một bản tin, thời gian tính bằng mili giây và lực tính bằng niutơn. Dùng tiêu đề t_ms,luc_N cho tổng lực hoặc t_ms,luc1_N,luc2_N cho hai kênh.",
  "why": "Ví dụ minh họa 1000,19.48,45.14 biểu thị 19,48 N bên trái và 45,14 N bên phải tại giây thứ nhất. Trang cũng nhận CSV D5 đủ 18 cột hoặc JSON từng dòng cho hai kênh. Với luồng USB hai cột thiếu tiêu đề, chọn “Tổng lực”. Gói cũ 11 cột cần đối chiếu thứ tự và đơn vị, tránh gán mã ADC thô cho lực.",
  "refs": [
   [
    "Hướng dẫn · tr. 2",
    "docs/ket-noi-m1.pdf#page=2"
   ],
   [
    "Mở trạm đo",
    "#theo-doi"
   ]
  ]
 },
 {
  "id": "u7",
  "q": "Đã kết nối USB nhưng đồ thị đứng yên thì làm gì?",
  "keys": [
   "không thấy số đo",
   "mất tín hiệu",
   "chờ dữ liệu",
   "đồ thị không chạy",
   "dòng lỗi",
   "xem 5 dòng USB gần nhất",
   "bản tin không tăng",
   "lỗi định dạng"
  ],
  "answer": "Ở “Theo dõi”, mở “Tín hiệu bổ sung và chất lượng dữ liệu”. Nếu đã có dòng gửi tới, chọn “Xem 5 dòng USB gần nhất” để kiểm tra ký tự, tên cột và đơn vị.",
  "why": "Nếu không thấy dòng nào, kiểm tra cáp, cổng COM và việc máy có đang gửi bản tin xuống dòng hay không. Nếu có dòng lỗi, đối chiếu tốc độ truyền và định dạng đã chọn. Sau hơn 2 giây không nhận mẫu hợp lệ, trang giữ số cuối và ẩn mũi tên. Lưu phiên trước khi thử kết nối lại.",
  "refs": [
   [
    "Mở trạm đo",
    "#theo-doi"
   ],
   [
    "Hướng dẫn · tr. 3",
    "docs/ket-noi-m1.pdf#page=3"
   ]
  ]
 },
 {
  "id": "u8",
  "q": "Mũi tên Lực 3D thể hiện điều gì?",
  "keys": [
   "ý nghĩa mũi tên",
   "lực 3D",
   "mất mũi tên",
   "không thấy mô hình",
   "WebGL",
   "chiều dài mũi tên",
   "mũi tên tổng lực",
   "độ lún"
  ],
  "answer": "Ở “Theo dõi”, một mũi tên biểu diễn tổng lực và không cho biết điểm đặt lực. Hai mũi tên biểu diễn lực tại hai gối theo cùng một tỉ lệ trong từng khung hình.",
  "why": "Khi lực lớn, hai mũi tên cùng thu nhỏ để vừa khung, nên hãy đọc số N để so sánh các thời điểm. Chiều dài mũi tên không đo độ lún. Trang ẩn mũi tên khi tổng dưới 1 N, có kênh âm, đã dừng phiên hoặc mất tín hiệu hơn 2 giây. Trình duyệt cần hỗ trợ WebGL để xem mô hình tương tác.",
  "refs": [
   [
    "Hướng dẫn · tr. 3",
    "docs/ket-noi-m1.pdf#page=3"
   ],
   [
    "Theo dõi trực tiếp",
    "#theo-doi"
   ]
  ]
 },
 {
  "id": "u9",
  "q": "Lưu phiên đo và mở lại CSV thế nào?",
  "keys": [
   "tải kết quả về máy",
   "lưu CSV",
   "dừng phiên",
   "mở CSV",
   "phát lại tệp",
   "giới hạn bản tin",
   "240000",
   "dữ liệu có tự lưu không",
   "mất bản ghi"
  ],
  "answer": "Trong “Theo dõi”, bấm “Dừng phiên” rồi “Lưu CSV” trước khi đóng trang hoặc rút cáp. Kiểm tra thư mục tải xuống và dùng “Mở CSV” để phát lại.",
  "why": "Trang giữ tạm tối đa 240.000 bản tin, tương đương khoảng 20 phút nếu máy gửi đều 200 dòng mỗi giây. Tải lại trang sẽ xóa phiên chưa lưu. Tệp một kênh cần tiêu đề t_ms,luc_N. Bảng chỉ có các đỉnh lực không đủ mốc thời gian để phát lại dưới dạng chuỗi đo.",
  "refs": [
   [
    "Hướng dẫn · tr. 3",
    "docs/ket-noi-m1.pdf#page=3"
   ],
   [
    "Mở trạm đo",
    "#theo-doi"
   ]
  ]
 },
 {
  "id": "u10",
  "q": "Làm sao xem lực trên điện thoại?",
  "keys": [
   "ghép điện thoại",
   "tạo mã mời",
   "mã trả lời",
   "xem trên máy khác",
   "ghép nối thất bại",
   "chia sẻ trực tiếp",
   "WebRTC",
   "dùng chung Wi-Fi"
  ],
  "answer": "Cho máy tính và điện thoại dùng chung Wi-Fi rồi mở “Theo dõi” và “Ghép điện thoại” trên cả hai. Khi máy tính đang nhận USB hai kênh, bấm “Tạo mã mời” và gửi riêng mã này sang điện thoại.",
  "why": "Trên điện thoại, dán mã mời và chọn “Tạo mã trả lời”. Gửi riêng mã trả lời về máy tính, dán vào đó rồi bấm “Kết nối” trong vòng 5 phút. Giữ cả hai trang mở, không cần bật Wi-Fi trên bo M1. Nếu mạng chặn kết nối giữa hai máy hoặc máy chỉ có tổng lực, hãy lưu CSV và chuyển tệp riêng.",
  "refs": [
   [
    "Ghép từ trạm đo",
    "#theo-doi"
   ],
   [
    "Hướng dẫn · tr. 3",
    "docs/ket-noi-m1.pdf#page=3"
   ]
  ]
 },
 {
  "id": "u11",
  "q": "Trình chiếu bài thi và chuyển sang máy đo thế nào?",
  "keys": [
   "mở 14 slide",
   "trình chiếu hội thi",
   "phím tắt",
   "xem lời thuyết trình",
   "ẩn ghi chú",
   "trạm đo USB ở slide 4",
   "toàn màn hình",
   "trở lại slide"
  ],
  "answer": "Bấm S để mở bài chiếu, dùng mũi tên trái và phải để chuyển trang. Ở trang 04, chọn “Trạm đo USB” để trình diễn máy rồi dùng nút “Slide” để quay lại bài nói.",
  "why": "Trang 1–10 dành cho bài nói 5 phút, trang 11–14 hỗ trợ phản biện. Trong bài chiếu, N bật hoặc ẩn lời nói, F mở toàn màn hình và H ẩn thanh công cụ. Khi chiếu nhân đôi màn hình, nhớ ẩn lời nói. Ở trạm đo, P phóng lớn, R bật hoặc dừng xoay và Esc thu gọn.",
  "refs": [
   [
    "Mở 14 slide",
    "#thuyet-trinh"
   ],
   [
    "Trạm đo USB",
    "#theo-doi"
   ],
   [
    "Hướng dẫn · tr. 3",
    "docs/ket-noi-m1.pdf#page=3"
   ]
  ]
 },
 {
  "id": "u12",
  "q": "Không có máy M1 thì trình diễn bằng gì?",
  "keys": [
   "không có thiết bị",
   "phát 17 nhịp",
   "xem thử dữ liệu",
   "dữ liệu mẫu",
   "phân biệt phát lại và trực tiếp",
   "R03 R10 trên mô hình",
   "không mang máy đi thi"
  ],
  "answer": "Mở “Theo dõi” và chọn “Phát 17 nhịp” để xem lại các đỉnh lực đã ghi trên nộm. Trong “Cấu tạo”, chọn “Lực 3D” rồi so sánh R03 với R10.",
  "why": "Các đỉnh được lấy từ Bảng 6 ngày 21/12/2026, còn khoảng cách 1,4 giây giữa hai đỉnh do phần mềm đặt để trình diễn. R03 lệch phải, R10 lệch trái dù tổng lực chỉ chênh 4,94 N. Hãy nói rõ đang phát lại các đỉnh đã lưu và chưa có luồng đo trực tiếp.",
  "refs": [
   [
    "Phát lại trong trạm đo",
    "#theo-doi"
   ],
   [
    "Cấu tạo và Lực 3D",
    "#cau-tao"
   ],
   [
    "Phụ lục IIIa · Bảng 6",
    "docs/bao-cao.pdf#page=11"
   ]
  ]
 },
 {
  "id": "u13",
  "q": "Khi mất Internet có mở trạm đo được không?",
  "keys": [
   "chạy ngoại tuyến",
   "không có Internet",
   "bản ZIP",
   "localhost",
   "Python",
   "cổng 8080",
   "mở trên máy cục bộ",
   "mở file html không nhận USB"
  ],
  "answer": "Có, nếu đã tải và giải nén bản ZIP trên máy có Python 3. Mở Terminal tại thư mục chứa thư mục tn03 rồi chạy lệnh py -m http.server 8080 --bind 127.0.0.1 trên Windows.",
  "why": "Nếu máy dùng lệnh python3, thay py bằng python3. Giữ Terminal mở và bấm địa chỉ cục bộ ở cuối trang 3 của hướng dẫn trên chính máy đó. Trình duyệt cần trang HTTPS hoặc địa chỉ cục bộ tin cậy để truy cập cổng nối tiếp.",
  "refs": [
   [
    "Lệnh và địa chỉ cục bộ · tr. 3",
    "docs/ket-noi-m1.pdf#page=3"
   ]
  ]
 },
 {
  "id": "u14",
  "q": "Xem vật liệu và giá từng bộ phận ở đâu?",
  "keys": [
   "xem chi tiết linh kiện",
   "dự toán ở đâu",
   "cấu tạo máy",
   "tách lớp",
   "ráp lại",
   "giá từng cụm",
   "ảnh đối chiếu",
   "phím B",
   "mở bảng vật tư"
  ],
  "answer": "Vào “Cấu tạo” để xem vật liệu và thông số từng cụm. Mở bảng chi phí để tra 23 đơn theo mã, hoặc tải Excel để xem 45 dòng hàng.",
  "why": "Bảng 4 tháng 11 có chín khoản dự toán. Bảng mới ghi tiền đã trả theo đơn. Với đơn nhiều món, bảng tính phân bổ số tiền theo tỉ lệ giá từng món. Phần chia cho từng món là số ước tính.",
  "refs": [
   [
    "23 đơn mua hàng",
    "docs/chi-phi.html#don-hang"
   ],
   [
    "Chi tiết chi phí · Excel",
    "data/chi-phi.xlsx"
   ],
   [
    "Mở mô hình",
    "#cau-tao"
   ],
   [
    "BC-TN03 · Bảng 4",
    "docs/bc-tn03.pdf#page=8"
   ],
   [
    "Bảng dự toán CSV",
    "data/du-toan.csv"
   ]
  ]
 },
 {
  "id": "orders",
  "q": "Nhóm đã chi bao nhiêu tiền mua hàng?",
  "keys": [
   "tổng thực trả",
   "chi phí thực tế",
   "bảng kê 23 đơn",
   "tiền mua linh kiện",
   "1.569.362 đồng",
   "45 dòng hàng",
   "15 ảnh đơn hàng"
  ],
  "answer": "Nhóm đã trả 1.569.362 đồng cho 23 đơn mua hàng, gồm 45 dòng hàng trong 15 ảnh. Mỗi đơn được cộng một lần theo dòng “Thành tiền”.",
  "why": "Tổng giá từng món là 1.779.464 đồng. Sau các khoản cộng và giảm trên đơn, tổng thực trả thấp hơn 210.102 đồng. Một số khoản cộng thêm chưa rõ nguyên nhân. Tổng này gồm cả dụng cụ dùng lại và vật tư mua theo gói.",
  "refs": [
   [
    "23 đơn mua hàng",
    "docs/chi-phi.html#don-hang"
   ],
   [
    "Bảng kê và ảnh đơn hàng",
    "docs/don-hang.pdf"
   ],
   [
    "Tiến độ 22/12 · tr. 3",
    "docs/tien-do-22-12.pdf#page=3"
   ],
   [
    "Chi tiết chi phí · Excel",
    "data/chi-phi.xlsx"
   ]
  ]
 },
 {
  "id": "d14",
  "q": "Vì sao đơn D14 chênh 31.574 đồng?",
  "keys": [
   "D14",
   "ảnh M11",
   "đơn vít inox M4",
   "17.500 đồng",
   "49.074 đồng",
   "chênh lệch đơn D14"
  ],
  "answer": "Đơn D14 ghi giá vít inox M4 là 17.500 đồng nhưng dòng “Thành tiền” ghi 49.074 đồng. Ảnh M11 chưa cho biết vì sao số tiền tăng 31.574 đồng.",
  "why": "Nhóm giữ nguyên 49.074 đồng khi cộng tổng thực trả. Cần mở chi tiết đơn trên ứng dụng mua hàng để xác định khoản chênh trước khi phân loại.",
  "refs": [
   [
    "Đơn D14",
    "docs/chi-phi.html#D14"
   ],
   [
    "Ảnh M11 · tr. 7",
    "docs/don-hang.pdf#page=7"
   ],
   [
    "Chi tiết chi phí · Excel",
    "data/chi-phi.xlsx"
   ]
  ]
 },
 {
  "id": "missingCost",
  "q": "Còn thiếu chứng từ nào để tính giá M1?",
  "keys": [
   "10 khoản chưa có trong đơn",
   "thiếu chứng từ",
   "còn thiếu hóa đơn",
   "chưa có trong đơn",
   "giá làm thêm một bộ"
  ],
  "answer": "Bảng tính liệt kê 10 khoản còn thiếu minh chứng. Trong 15 ảnh đơn hàng, nhóm chỉ thấy 2 trong 5 cảm biến chạm FSR và 1 trong 2 mạch HX711 cần đối chiếu. Chưa thể kết luận máy thiếu linh kiện.",
  "why": "Cần bổ sung chứng từ cho màn hình TFT, cắt mica, in 3D, đai và khóa, nút nhấn, cáp USB, vải và đệm, công hàn và phí giao hàng khác. Nhóm cũng cần kiểm đếm lượng thực dùng của 41 dòng ngoài dụng cụ.",
  "refs": [
   [
    "10 khoản cần bổ sung",
    "docs/chi-phi.html#can-bo-sung"
   ],
   [
    "Chi tiết chi phí · Excel",
    "data/chi-phi.xlsx"
   ],
   [
    "Tiến độ 22/12 · tr. 3",
    "docs/tien-do-22-12.pdf#page=3"
   ],
   [
    "Ảnh thiết bị A01–A15",
    "docs/anh-thiet-bi.pdf"
   ]
  ]
 },
 {
  "id": "toolsCost",
  "q": "Dụng cụ dùng lại được chiếm bao nhiêu tiền?",
  "keys": [
   "dụng cụ dùng chung",
   "chi phí nghiên cứu và phát triển",
   "235.900",
   "1.333.462"
  ],
  "answer": "Khoảng 235.900 đồng được phân bổ cho máy phân tích logic, hai nhíp và đầu chuyển USB-C. Sau khi trừ dụng cụ còn khoảng 1.333.462 đồng, gồm cả vật tư thử nghiệm và phần dư.",
  "why": "Đơn D22 gồm cả nhíp và bo mạch nên tiền dụng cụ được chia theo tỉ lệ giá món. Chưa có số lượng lắp thực tế để tách chính xác chi phí nghiên cứu khỏi chi phí một bộ.",
  "refs": [
   [
    "Chi tiết chi phí · Excel",
    "data/chi-phi.xlsx"
   ],
   [
    "23 đơn mua hàng",
    "docs/chi-phi.html#don-hang"
   ],
   [
    "10 khoản cần bổ sung",
    "docs/chi-phi.html#can-bo-sung"
   ]
  ]
 },
 {
  "id": "genCost",
  "q": "Các dự toán Gen2 có phạm vi nào?",
  "keys": [
   "943.000 đồng",
   "phần điện tử Gen2",
   "kinh phí gen 2",
   "Gen2 đã mua chưa"
  ],
  "answer": "Bảng chi phí ngày 22/12 ghi dự toán 943.000 đồng cho phần điện tử Gen2. Trong 15 ảnh chưa thấy đơn nào xác định là mua riêng cho phần này.",
  "why": "Báo cáo IIIa đề cập dự toán 270.000–430.000 đồng cho buồng thử Gen-2. Hồ sơ chưa làm rõ mức trùng lặp giữa hai dự toán nên không cộng hai khoản hoặc tính vào tiền đã mua cho M1.",
  "refs": [
   [
    "Chi tiết chi phí · Excel",
    "data/chi-phi.xlsx"
   ],
   [
    "Buồng thử · IIIa, tr. 13",
    "docs/bao-cao.pdf#page=13"
   ]
  ]
 },
 {
  "id": "photoSet",
  "q": "Tìm ảnh thiết bị A01 đến A15 ở đâu?",
  "keys": [
   "ảnh thiết bị",
   "ảnh lắp ráp",
   "ảnh bó dây",
   "ảnh A08",
   "ảnh M1 trên nộm",
   "ảnh 15 bộ phận"
  ],
  "answer": "Mở bộ ảnh thiết bị. A01–A04 cho thấy hộp và cổng nối, A05–A07 là nộm và hai đai, A08 là ba điểm chạm ở lưng, A09–A13 là cụm bụng, A14 là bó dây và A15 là màn hình.",
  "why": "Ảnh lắp ráp trước khi bọc đệm cho thấy mạch và các đầu cắm. Vị trí dây có thể đã thay đổi. Cần chụp rõ hai đầu nối trước khi xác định sơ đồ chân.",
  "refs": [
   [
    "Ảnh thiết bị A01–A15",
    "docs/anh-thiet-bi.pdf"
   ],
   [
    "Ảnh lắp ráp · tr. 1",
    "docs/lap-rap.pdf#page=1"
   ],
   [
    "Tiến độ 22/12 · tr. 3",
    "docs/tien-do-22-12.pdf#page=3"
   ]
  ]
 }
];
