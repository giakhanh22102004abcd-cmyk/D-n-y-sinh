window.M1_EXTRA = [
  {
    "id": "x1",
    "q": "Nhìn ảnh, làm sao phân biệt gối đo với miếng tròn trên mặt ép?",
    "keys": [
      "gối đo có phải cái gối không",
      "gối có phải đệm mềm không",
      "gối ở chỗ nào trong ảnh",
      "gối đo trông như thế nào",
      "đâu là hai gối đỡ",
      "miếng tròn trên mặt ép là gì",
      "gối khác màng thế nào",
      "thanh kim loại và miếng tròn",
      "cách nhận ra gối đo",
      "gối đo có mềm không"
    ],
    "answer": "Hãy nhìn ngang vào khe giữa hai tấm mica. Hai thanh kim loại đỡ tấm trên là gối đo, còn miếng tròn trên mặt ép là phần nhạy của cảm biến chạm.",
    "why": "Chữ “gối” ở đây có nghĩa là điểm tựa. Cũng như mặt cầu truyền tải xuống các trụ, tấm ép truyền lực xuống hai gối. Để biết bên nào chịu nhiều lực hơn, hãy đọc hai kênh lực bên dưới tấm.",
    "refs": [
      [
        "Mục 2.2 · IIIa",
        "docs/bao-cao.pdf#page=4"
      ],
      [
        "Hình 3a–3e · IIIa",
        "docs/bao-cao.pdf#page=5"
      ],
      [
        "Hình 5 · IIIa",
        "docs/bao-cao.pdf#page=6"
      ]
    ],
    "images": [
      "z04",
      "z02"
    ],
    "fact": "Hai gối cách nhau 26 mm. Hai màng ở bụng ghi nhận tiếp xúc trên mặt cụm ép.",
    "source": [
      "Mục 2.2 · IIIa",
      "docs/bao-cao.pdf#page=4"
    ],
    "next": [
      "pt2",
      "pt4"
    ]
  },
  {
    "id": "x2",
    "q": "Mã ADC trong cột cảm biến bụng là gì?",
    "keys": [
      "ADC nghĩa là gì",
      "mã ADC là gì",
      "ADC đọc như thế nào",
      "ADC có phải niutơn không",
      "cột bụng 1 bụng 2 là gì",
      "số hàng nghìn ở cột bụng",
      "tại sao số ở cột chạm lớn thế",
      "vì sao ADC không có đơn vị N",
      "bung_1_ADC",
      "bung_2_ADC",
      "mạch đổi điện áp thành số"
    ],
    "answer": "ADC là bộ chuyển tín hiệu điện thành số. Trong cột cảm biến bụng, số này cho biết mạch đã đọc được tín hiệu nào từ màng chạm.",
    "why": "Khi màng bị ép, điện trở thay đổi và điện áp đưa vào mạch đọc cũng thay đổi. Ở R03, máy ghi 3.495 và 3.307 mã ADC cho hai vùng bụng. Muốn biết tổng lực của nhịp đó, đọc cột F được 64,62 N. Không cộng hai mã ADC để tính lực.",
    "refs": [
      [
        "Bảng 6 · IIIa",
        "docs/bao-cao.pdf#page=11"
      ],
      [
        "Bảng 4 · IIIa",
        "docs/bao-cao.pdf#page=9"
      ],
      [
        "Bảng 3 · BC-TN03",
        "docs/bc-tn03.pdf#page=7"
      ]
    ],
    "images": [
      "z02",
      "z08"
    ],
    "fact": "Ở R03, hai cột bụng ghi 3.495 và 3.307 mã ADC, còn tổng lực là 64,62 N.",
    "source": [
      "Bảng 6 · IIIa",
      "docs/bao-cao.pdf#page=11"
    ],
    "next": [
      "m14",
      "c8"
    ]
  },
  {
    "id": "x3",
    "q": "Lực ép và áp suất khác nhau thế nào?",
    "keys": [
      "lực khác áp suất ra sao",
      "áp lực và áp suất",
      "N và kPa",
      "đổi niutơn sang kPa",
      "lực trên diện tích",
      "diện tích tiếp xúc có ảnh hưởng gì",
      "ấn bằng ngón tay và lòng bàn tay",
      "vì sao không đổi lực ra áp suất",
      "áp suất là gì",
      "lực và áp suất có giống nhau không"
    ],
    "answer": "Lực cho biết mức đẩy lên một vật. Áp suất trung bình cho biết lực ép vuông góc phân bố trên mỗi đơn vị diện tích.",
    "why": "Hãy ấn cùng một lực lên miếng mút bằng đầu ngón tay rồi bằng cả lòng bàn tay. Đầu ngón tay có diện tích tiếp xúc nhỏ hơn nên tạo áp suất trung bình lớn hơn. M1 đo lực trên tấm ép nhưng chưa xác định được diện tích tiếp xúc thực. Áp suất đường thở lại là đại lượng khác, cần phép đo riêng.",
    "refs": [
      [
        "Mục 1.1 · IIIa",
        "docs/bao-cao.pdf#page=3"
      ],
      [
        "Hình 5 · IIIa",
        "docs/bao-cao.pdf#page=6"
      ],
      [
        "Bảng 6 · IIIa",
        "docs/bao-cao.pdf#page=11"
      ]
    ],
    "images": [
      "z07",
      "z04"
    ],
    "fact": "Bảng 6 ghi lực bằng N. Công trình được dẫn ở mục 1.1 đo áp suất thực quản bằng cmH₂O.",
    "source": [
      "Mục 1.1 · IIIa",
      "docs/bao-cao.pdf#page=3"
    ],
    "next": [
      "c10",
      "m20"
    ]
  },
  {
    "id": "x4",
    "q": "Độ lệch âm và lực âm có cùng nghĩa không?",
    "keys": [
      "độ lệch âm là gì",
      "lực âm nghĩa là gì",
      "âm mm khác âm N thế nào",
      "vì sao có dấu trừ",
      "số âm có phải lỗi không",
      "lệch âm có phải lực âm",
      "độ lệch âm có bất thường không",
      "ex âm F2 âm",
      "số âm ở hai cột",
      "lệch trái mà cả hai lực đều dương"
    ],
    "answer": "Số âm ở cột eₓ tính bằng mm chỉ hợp lực lệch sang trái. Nếu một kênh lực tính bằng N xuống dưới mốc 0, cần xem lại tín hiệu và thời điểm xuất hiện.",
    "why": "Ở R06, gối trái chịu 41,27 N và gối phải chịu 39,43 N. Cả hai đều dương, nhưng bên trái chịu nhiều hơn nên eₓ bằng −0,30 mm. Ở R09, số −1,02 N lại xuất hiện trên kênh phải sau đỉnh khi nhả tay. Máy đánh dấu nhịp đó để kiểm tra.",
    "refs": [
      [
        "Bảng 6 và phần pha nhả · IIIa",
        "docs/bao-cao.pdf#page=11"
      ],
      [
        "Hình 5 · IIIa",
        "docs/bao-cao.pdf#page=6"
      ]
    ],
    "images": [
      "z04",
      "z03"
    ],
    "fact": "R06 có hai lực dương và độ lệch −0,30 mm. Ở R09, kênh phải xuống −1,02 N sau đỉnh.",
    "source": [
      "Bảng 6 và phần pha nhả · IIIa",
      "docs/bao-cao.pdf#page=11"
    ],
    "next": [
      "m2",
      "m9"
    ]
  },
  {
    "id": "x5",
    "q": "Nếu hợp lực ở giữa thì tay chắc chắn đặt đúng giữa không?",
    "keys": [
      "ex bằng 0 có nghĩa gì",
      "hai bên bằng nhau thì tay ở đâu",
      "điểm đặt tay có trùng hợp lực",
      "có nhìn ra dấu bàn tay không",
      "một điểm giữa và hai điểm hai bên",
      "có biết tay đặt ở đâu không",
      "lực cân bằng có chắc tay ở giữa",
      "độ lệch bằng không",
      "máy có đo được từng ngón tay",
      "hình dạng vùng chạm"
    ],
    "answer": "Chưa chắc. Hai điểm ép đối xứng chịu lực bằng nhau có thể tạo cùng một vị trí hợp lực với một điểm ép ngay giữa.",
    "why": "Hãy hình dung một chiếc bập bênh. Hai vật giống nhau đặt cách trục cùng một khoảng về hai phía sẽ giữ bập bênh cân bằng. Hai gối đo giúp M1 tính một vị trí tương đương theo chiều ngang. Muốn biết chính xác bàn tay chạm ở đâu, cần quan sát thêm bằng cách khác.",
    "refs": [
      [
        "Hình 5 · IIIa",
        "docs/bao-cao.pdf#page=6"
      ],
      [
        "Mục 4.1 · IIIa",
        "docs/bao-cao.pdf#page=12"
      ]
    ],
    "images": [
      "z07",
      "z04"
    ],
    "fact": "Hình 5 quy ước tâm giữa hai gối là mốc 0 mm. Khi hai lực bằng nhau và dương, eₓ bằng 0.",
    "source": [
      "Hình 5 · IIIa",
      "docs/bao-cao.pdf#page=6"
    ],
    "next": [
      "m2",
      "m17"
    ]
  },
  {
    "id": "x6",
    "q": "Máy ghi 5.998 mẫu, sao đồ thị chỉ có 100 điểm?",
    "keys": [
      "vì sao hình 9 chỉ có 100 điểm",
      "vì sao chỉ vẽ một trăm điểm",
      "đồ thị không tải có bị thiếu mẫu",
      "100 điểm và 5998 mẫu",
      "100 điểm và 5.998 mẫu",
      "các chấm trên hình 9",
      "mấy nghìn mẫu sao vẽ ít thế",
      "đếm số điểm trên đồ thị",
      "đồ thị nền rút gọn",
      "mẫu trên đồ thị là gì"
    ],
    "answer": "Hình 9 chỉ vẽ 100 điểm cách đều để người đọc dễ xem. Phần thống kê bên dưới dùng đủ 5.998 mẫu trong 30 giây không tải.",
    "why": "Hãy hình dung một cuốn phim được minh họa bằng vài khung hình. Những gì xảy ra giữa các khung có thể không hiện lên. Vì vậy, muốn rà một lần tín hiệu sụt rất nhanh, cần mở bản ghi theo thời gian thay vì chỉ nhìn các chấm trên hình.",
    "refs": [
      [
        "Hình 9 · IIIa",
        "docs/bao-cao.pdf#page=9"
      ],
      [
        "Bảng 3 · IIIa",
        "docs/bao-cao.pdf#page=8"
      ]
    ],
    "images": [
      "z08",
      "z15"
    ],
    "fact": "Hình 9 hiển thị 100 điểm cách đều. Trung bình của cả 5.998 mẫu là −0,039 N.",
    "source": [
      "Hình 9 · IIIa",
      "docs/bao-cao.pdf#page=9"
    ],
    "next": [
      "m11",
      "m10"
    ]
  },
  {
    "id": "x7",
    "q": "Có thể biết một lần ép kéo dài bao lâu chỉ từ Bảng 6 không?",
    "keys": [
      "mỗi nhịp kéo dài bao lâu",
      "thời gian một nhịp",
      "từ lúc ấn đến lúc nhả mất bao lâu",
      "cách tìm lúc bắt đầu và kết thúc",
      "đỉnh có cho biết thời gian không",
      "tần suất ép mỗi phút",
      "có tính tốc độ ép từ bảng được không",
      "sao bảng 6 không có thời gian",
      "xem diễn biến trước sau đỉnh",
      "bảng đỉnh có phải toàn bộ bản ghi"
    ],
    "answer": "Không. Mỗi hàng trong Bảng 6 chỉ giữ số đo tại đỉnh tổng lực cùng ghi chú của nhịp, không có mốc bắt đầu và kết thúc.",
    "why": "Một lần ép có thể tăng lực nhanh rồi nhả ngay hoặc giữ lâu rồi mới nhả. Dù hai đỉnh bằng nhau, thời lượng vẫn có thể khác. Muốn đo thời lượng, cần chuỗi số đọc kèm thời gian và quy tắc xác định lúc bắt đầu, lúc kết thúc.",
    "refs": [
      [
        "Bảng 6 · IIIa",
        "docs/bao-cao.pdf#page=11"
      ],
      [
        "Tải bảng 17 nhịp · CSV",
        "data/bang-6.csv"
      ],
      [
        "Hình 7b và Bảng 3 · IIIa",
        "docs/bao-cao.pdf#page=8"
      ]
    ],
    "images": [
      "setup",
      "z15"
    ],
    "fact": "Bảng 6 có 17 hàng từ R01 đến R17. Tệp trích đỉnh không có cột thời gian.",
    "source": [
      "Bảng 6 · IIIa",
      "docs/bao-cao.pdf#page=11"
    ],
    "next": [
      "m3",
      "u12"
    ]
  },
  {
    "id": "x8",
    "q": "P1, P2 và P3 trên đồ thị cũ có phải ba đợt học viên đã tập không?",
    "keys": [
      "P1 P2 P3 là gì",
      "P1 trên hình 12",
      "ký hiệu P1 P2 P3",
      "mã phân nhóm cũ",
      "ba pha có làm rồi chưa",
      "đã đo trước tập sau tập chưa",
      "hình 6 khác hình 12",
      "ba nhóm trên đồ thị là ai",
      "mã P có phải người tham gia",
      "17 nhịp có phải 17 học viên"
    ],
    "answer": "Không. Ở Hình 12, P1–P3 chỉ là mã phân nhóm bản ghi cũ. Hình 6 dùng các ký hiệu này cho kế hoạch đánh giá người học còn chưa triển khai.",
    "why": "Trong kế hoạch, P1 là đo trước tập, P2 là luyện tập và P3 là đo sau tập. Loạt R01–R17 ngày 21/12 đếm 17 lần ép liên tiếp trên nộm. Từ số nhịp đó không thể suy ra có 17 người tham gia.",
    "refs": [
      [
        "Hình 12 · IIIa",
        "docs/bao-cao.pdf#page=10"
      ],
      [
        "Hình 6 · IIIa",
        "docs/bao-cao.pdf#page=7"
      ],
      [
        "Bảng 6 · IIIa",
        "docs/bao-cao.pdf#page=11"
      ]
    ],
    "images": [
      "setup",
      "z01"
    ],
    "fact": "Hình 12 phân nhóm 268 nhịp cũ. Hình 6 mô tả ba pha đánh giá dự kiến.",
    "source": [
      "Hình 12 · IIIa",
      "docs/bao-cao.pdf#page=10"
    ],
    "next": [
      "m13",
      "m19"
    ]
  },
  {
    "id": "x9",
    "q": "Máy đo rất đều thì có chắc là đo đúng không?",
    "keys": [
      "đo đều có đúng không",
      "độ lặp lại khác độ chính xác",
      "sai số và độ lặp lại",
      "độ chụm là gì",
      "máy ổn định vẫn sai được không",
      "sai số tính thế nào",
      "phân biệt sai số và dao động",
      "vì sao phải so với chuẩn",
      "thế nào là sai lệch hệ thống",
      "hai phần trăm và năm phần trăm"
    ],
    "answer": "Một chiếc cân có thể lần nào cũng báo cao hơn khối lượng thật. M1 cũng cần hai phép kiểm tra, một để xem các lần đo có gần nhau và một để xem chúng có gần giá trị chuẩn.",
    "why": "Ví dụ minh họa, nếu lực chuẩn là 100 N mà máy luôn báo 104 N, các lần đo trùng nhau nhưng sai số là 4%. Với M1, nhóm dự kiến kiểm tra độ lặp lại ở cùng tải và dành riêng một vòng đối chiếu với chuẩn. Ví dụ 100 N này chỉ giải thích cách tính.",
    "refs": [
      [
        "Mục 4.4 · IIIa",
        "docs/bao-cao.pdf#page=13"
      ],
      [
        "Ghi chú Bảng 7 · IIIa",
        "docs/bao-cao.pdf#page=12"
      ]
    ],
    "images": [
      "z04",
      "z07"
    ],
    "fact": "Kế hoạch dành 36 điểm để tìm hệ số quy đổi và 12 điểm để kiểm tra độc lập.",
    "source": [
      "Mục 4.4 · IIIa",
      "docs/bao-cao.pdf#page=13"
    ],
    "next": [
      "m16",
      "m17"
    ]
  },
  {
    "id": "x10",
    "q": "Khi không ai chạm vào máy, vì sao số đọc vẫn nhấp nhô?",
    "keys": [
      "nhiễu nền là gì",
      "không tải nghĩa là gì",
      "số đọc dao động quanh không",
      "trừ bì xong sao vẫn dao động",
      "độ trôi khác độ lệch chuẩn",
      "số đọc nhấp nhô",
      "độ trôi nền là gì",
      "vì sao không đứng ở số 0",
      "độ lệch chuẩn khi không tải",
      "máy đứng yên số vẫn nhảy"
    ],
    "answer": "Trừ bì đặt lại mốc 0 nhưng tín hiệu điện vẫn có thể dao động nhẹ. Cần xem cả một đoạn không tải để phân biệt dao động tức thời với mốc nền thay đổi dần.",
    "why": "Giá trị trung bình cho biết số đọc thường nằm quanh đâu. Độ lệch chuẩn cho biết các số đọc phân tán quanh mức ấy ra sao. Độ trôi mô tả mức nền dịch chuyển theo thời gian. Đây là ba cách nhìn khác nhau về cùng đoạn ghi.",
    "refs": [
      [
        "Hình 9 · IIIa",
        "docs/bao-cao.pdf#page=9"
      ],
      [
        "Mục 2.3.1 · IIIa",
        "docs/bao-cao.pdf#page=6"
      ]
    ],
    "images": [
      "z08",
      "z10"
    ],
    "fact": "Trong 30 giây không tải, tổng lực trung bình là −0,039 N, độ lệch chuẩn 0,287 N và độ trôi không quá 0,096 N.",
    "source": [
      "Hình 9 · IIIa",
      "docs/bao-cao.pdf#page=9"
    ],
    "next": [
      "m15",
      "u4"
    ]
  },
  {
    "id": "x11",
    "q": "Vì sao phải đặt thêm tải rồi lại tháo bớt từng mức?",
    "keys": [
      "tại sao thử tải hai chiều",
      "tải tăng tải giảm",
      "đo khi đặt và tháo quả cân",
      "vì sao không chỉ tăng tải",
      "cùng tải khi tăng và giảm",
      "độ trễ cơ học là gì",
      "chiều tăng và chiều giảm",
      "đo đi đo lại cùng một mức",
      "phép thử tăng giảm tải",
      "vì sao phải hạ tải"
    ],
    "answer": "Nhóm muốn biết máy có báo cùng một số khi đi đến cùng mức tải từ hai phía hay không. Điều này quan trọng vì mỗi nhịp đều có lúc tăng lực và lúc nhả.",
    "why": "Chẳng hạn, khi tăng tải từ 10 lên 20 kg, ta ghi số đọc tại 20 kg. Lúc giảm từ 30 xuống 20 kg, ta ghi lại ở đúng mức đó để so sánh. Hai lượt có chênh nhau hay không vẫn cần đo thực tế.",
    "refs": [
      [
        "Mục 4.4 · IIIa",
        "docs/bao-cao.pdf#page=13"
      ],
      [
        "Bảng 1 · IIIa",
        "docs/bao-cao.pdf#page=7"
      ]
    ],
    "images": [
      "z03",
      "z04"
    ],
    "fact": "Sáu mức tải dự kiến là 0, 5, 10, 20, 30 và 40 kg. Nhóm sẽ thử cả chiều tăng lẫn chiều giảm.",
    "source": [
      "Mục 4.4 · IIIa",
      "docs/bao-cao.pdf#page=13"
    ],
    "next": [
      "m16",
      "c18"
    ]
  },
  {
    "id": "x12",
    "q": "Trung vị của 17 nhịp có phải là lực ở nhịp thứ chín không?",
    "keys": [
      "trung vị nghĩa là gì",
      "trung vị khác trung bình thế nào",
      "cách tìm trung vị",
      "số ở giữa sau khi sắp xếp",
      "vì sao trung vị là 79,95",
      "trung vị có phải nhịp giữa",
      "chọn số thứ chín thế nào",
      "sắp xếp 17 nhịp",
      "trung vị và thứ tự thời gian",
      "trung vị có phải lần ép thứ chín"
    ],
    "answer": "Trung vị là giá trị thứ chín sau khi xếp 17 tổng lực từ nhỏ đến lớn. Ở loạt này, đó là 79,95 N của R15.",
    "why": "Có tám giá trị nhỏ hơn và tám giá trị lớn hơn 79,95 N. R09 là lần ép thứ chín theo thời gian, tổng lực 70,03 N. Còn để tính trung bình, ta cộng cả 17 tổng lực rồi chia cho 17, được khoảng 80,12 N.",
    "refs": [
      [
        "Bảng 6 · IIIa",
        "docs/bao-cao.pdf#page=11"
      ],
      [
        "Bảng 7 · IIIa",
        "docs/bao-cao.pdf#page=12"
      ],
      [
        "Tải bảng 17 nhịp · CSV",
        "data/bang-6.csv"
      ]
    ],
    "images": [
      "z04",
      "z07"
    ],
    "fact": "Khi xếp tăng dần theo tổng lực, R15 đứng thứ chín với 79,95 N.",
    "source": [
      "Bảng 6 · IIIa",
      "docs/bao-cao.pdf#page=11"
    ],
    "next": [
      "m7",
      "m9"
    ]
  },
  {
    "id": "x13",
    "q": "Độ lệch tính bằng mm có phải độ lún của tấm ép không?",
    "keys": [
      "độ lún khác độ lệch thế nào",
      "độ lệch có phải độ sâu",
      "lệch ngang và lún xuống",
      "độ sâu của nhịp ép",
      "mm có phải độ lún không",
      "ex có phải góc đẩy",
      "góc và vị trí khác nhau thế nào",
      "tấm ép dịch sang ngang bao xa",
      "độ lệch có phải quãng đường",
      "có đổi mm sang độ được không"
    ],
    "answer": "eₓ cho biết vị trí hợp lực lệch sang trái hay phải so với tâm. Độ lún lại là quãng đường tấm ép đi xuống. Cả hai có thể cùng dùng mm nhưng mô tả hai điều khác nhau.",
    "why": "Ở R03, số +5,16 mm nghĩa là hợp lực nằm về phía gối phải. Từ số đó không thể suy ra tấm ép lún bao nhiêu hoặc người tập đẩy theo góc nào. Kênh theo dõi chuyển động còn gặp lỗi tiếp xúc nên nhóm chưa đủ dữ liệu đánh giá góc.",
    "refs": [
      [
        "Hình 13a · IIIa",
        "docs/bao-cao.pdf#page=12"
      ],
      [
        "Hình 5 · IIIa",
        "docs/bao-cao.pdf#page=6"
      ],
      [
        "Bảng 1 · IIIa",
        "docs/bao-cao.pdf#page=7"
      ]
    ],
    "images": [
      "z03",
      "z07"
    ],
    "fact": "Ở R03, +5,16 mm là độ lệch ngang của hợp lực so với tâm giữa hai gối.",
    "source": [
      "Hình 13a · IIIa",
      "docs/bao-cao.pdf#page=12"
    ],
    "next": [
      "m2",
      "c9"
    ]
  },
  {
    "id": "x14",
    "q": "Tôi muốn kiểm tra một dòng CSV với báo cáo thì làm thế nào?",
    "keys": [
      "đối chiếu CSV với bảng 6",
      "kiểm tra một hàng trong tệp",
      "dấu chấm và dấu phẩy thập phân",
      "các cột trong CSV nghĩa là gì",
      "cột total_N là gì",
      "cột ex_mm là gì",
      "so số trong file và báo cáo",
      "dữ liệu bảng tính dùng dấu chấm",
      "CSV dồn vào một cột",
      "tự kiểm tra số liệu bằng tay"
    ],
    "answer": "Mở tệp 17 nhịp và chọn đúng mã ở cột id để tìm hàng tương ứng trong Bảng 6. Nếu các số dồn vào một cột, hãy nhập tệp với dấu phẩy ngăn cột và dấu chấm thập phân.",
    "why": "Ở R01, cột f1_N ghi 30.29 và f2_N ghi 41.29. Viết theo dấu phẩy thập phân của báo cáo, ta có 30,29 + 41,29 = 71,58 N, đúng với cột total_N. Cột ex_mm ghi 2.00, tương ứng +2,00 mm trong báo cáo.",
    "refs": [
      [
        "Bảng 6 · IIIa",
        "docs/bao-cao.pdf#page=11"
      ],
      [
        "Tải bảng 17 nhịp · CSV",
        "data/bang-6.csv"
      ]
    ],
    "images": [
      "z04",
      "z15"
    ],
    "fact": "Dòng R01 ghi 30,29 N bên trái, 41,29 N bên phải, tổng lực 71,58 N và độ lệch +2,00 mm.",
    "source": [
      "Bảng 6 · IIIa",
      "docs/bao-cao.pdf#page=11"
    ],
    "next": [
      "m2",
      "m5"
    ]
  }
];
