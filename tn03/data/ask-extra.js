window.M1_EXTRA = [
  {
    id:'throat',q:'Trong phim 3D, nuốt và hóc khác nhau ở đâu?',
    keys:['hầu họng','giải phẫu vùng họng','mặt cắt vùng cổ','phim giải phẫu','phim 3d','phim thở nuốt và ho','cơ chế thở nuốt và ho','thở nuốt và ho','đường thở và đường nuốt','khối thức ăn màu tím','viên màu tím','đường đi của thức ăn','ho đẩy dị vật','M1 có phát hiện dị vật không','tắc một phần','tắc hoàn toàn','cửa vào thanh quản','thức ăn đi đâu'],
    answer:'Khi nuốt, viên tím qua hầu rồi vào thực quản phía sau khí quản. Trong cảnh hóc riêng, dị vật mắc ở cửa vào thanh quản và cản luồng khí. Phim minh họa một vị trí có thể bị tắc. M1 không xác định được vị trí dị vật.',
    simple:'Ống phía trước dẫn khí. Ống phía sau dẫn thức ăn. Dị vật có thể chặn lối vào đường thở.',
    why:'Ở 00:49, dị vật bít kín đường thở. Ở 00:53,1, phim chuyển sang ví dụ tắc một phần, vẫn còn khe cho khí đi qua. Ho mạnh có thể đẩy dị vật ra ngoài.',
    fact:'Từ 01:05, phim chuyển sang M1. Máy đo lực ép trên nộm, không phát hiện dị vật hoặc đo áp suất đường thở.',
    source:['So sánh mặt cắt vùng họng','docs/giai-phau-m1.html#doi-chieu'],
    refs:[['Cơ chế thở, nuốt và ho · 23 cảnh','#giai-phau-m1'],['15 mốc giải phẫu','?use=throat#cau-tao'],['Liên hệ giữa các cấu trúc','docs/giai-phau-m1.html#moc'],['Bảng 6 · IIIa','docs/bao-cao.pdf#page=11']],
    next:['swallow','signs','modelEvidence']
  },
  {
    id:'webAI',tag:'Hỏi đáp · TN03',q:'AI trong phần hỏi đáp có phải AI trên M1 không?',
    keys:['AI trên web','AI trong web','AI hỏi đáp','GPT trên web','chatbot M1'],
    answer:'Hai phần có chức năng khác nhau. Mục hỏi đáp tra cứu hồ sơ có sẵn và có tùy chọn kết nối GPT. Trên bo ESP32-S3, TN03 mới thử thời gian chạy một cây quyết định mẫu.',
    simple:'Web giúp tìm thông tin. Thử nghiệm trên bo mới đo thời gian tính.',
    why:'Các cảnh báo hiện tại dựa trên quy tắc phần mềm. Câu trả lời của GPT có thể sai, cần đối chiếu bảng số liệu và nguồn gốc.',
    fact:'Bảng 5 ghi thời gian chạy qua 1.000 lượt. Chưa có kết quả kiểm tra độ chính xác của AI khi chấm động tác.',
    source:['Bảng 5 · IIIa','docs/bao-cao.pdf#page=10'],
    refs:[['Hỏi đáp và GPT','docs/gpt-usb.html']],
    next:['m18','modelEvidence','proof']
  },
  {
    id:'swallow',tag:'Giải phẫu · TN03',q:'Khi nuốt, đường thở được bảo vệ thế nào?',
    keys:['vì sao nuốt không bị sặc','nắp thanh môn có tác dụng gì','khép dây thanh','thanh quản khi nuốt','khẩu cái mềm khi nuốt'],
    answer:'Khi nuốt, nhịp thở tạm dừng. Thanh quản nâng lên và dịch ra trước. Hai dây thanh và tiền đình thanh quản khép lại, nắp thanh môn gập ra sau và xuống dưới. Các động tác này phối hợp bảo vệ đường thở.',
    simple:'Khi nuốt, nhiều phần của thanh quản cùng khép lại. Thức ăn đi qua hầu vào thực quản.',
    why:'Khẩu cái mềm nâng lên để khép đường lên hầu mũi. Ở phía dưới, viên thức ăn có thể đi hai bên cửa vào thanh quản rồi xuống thực quản.',
    fact:'Hình chiếu nghiêng gộp hai bên lên cùng mặt phẳng. Vì vậy, hình viên tím có thể chồng lên bờ thanh quản dù thức ăn đi bên cạnh.',
    source:['Cơ chế nuốt · Matsuo và Palmer','docs/giai-phau-m1.html#n2'],
    refs:[['Xem động tác nuốt 3D','?use=throat&goc=3d&nuot=1#cau-tao'],['So sánh khi thở và nuốt','docs/doi-chieu-tho-nuot.html#nap-thanh-mon']],
    next:['throat','signs','modelEvidence']
  },
  {
    id:'signs',tag:'Nhận biết hóc dị vật',q:'Dấu hiệu nào gợi ý tắc đường thở nặng?',
    keys:['dấu hiệu tắc','triệu chứng hóc','làm sao biết bị hóc','không nói được','ho yếu','không thở được','không ho được','tắc đường thở nặng'],
    answer:'Khi bị hóc, nếu người đó đột ngột không thở được, ho yếu, không ho được hoặc không thể nói, hãy gọi cấp cứu ngay. Ở người lớn, ho mạnh và còn nói được cho thấy khí vẫn đi qua.',
    simple:'Không nói được, không thở được hoặc không ho hiệu quả khi hóc là dấu hiệu nguy hiểm. Hãy gọi cấp cứu ngay.',
    why:'Tắc một phần vẫn có thể nguy hiểm. Khi đường thở bị bít kín, không khí không qua được để tạo cơn ho hiệu quả.',
    fact:'Phim minh họa hai tình huống khác nhau. M1 đo lực trên nộm và không đánh giá mức độ tắc đường thở trên người.',
    source:['Dấu hiệu cấp cứu và nguồn y khoa','docs/giai-phau-m1.html#phim'],
    refs:[['MedlinePlus và Hội Chữ thập đỏ Hoa Kỳ','docs/giai-phau-m1.html#n8'],['Hóc dị vật ở người lớn','docs/tai-lieu-tham-khao.html#nguoi-lon']],
    next:['ageScope','throat','modelEvidence']
  },
  {
    id:'ageScope',tag:'Phạm vi thử nghiệm · TN03',q:'M1 dùng cho trẻ nhỏ hay người lớn?',
    keys:['trẻ em','trẻ nhỏ','trẻ sơ sinh','trẻ dưới một tuổi','trẻ dưới 1 tuổi','trẻ và người lớn','M1 dùng cho người lớn không','độ tuổi phù hợp'],
    answer:'TN03 chỉ thử M1 trên nộm người lớn. Không dùng nguyên mẫu trên người. Không suy ra cách sơ cứu trẻ nhỏ từ cảnh minh họa người lớn.',
    simple:'M1 chỉ được thử trên nộm người lớn. Không dùng M1 trên trẻ em hoặc người lớn.',
    why:'Dữ liệu của dự án không xác định lực ép an toàn hay hiệu quả cho bất kỳ lứa tuổi nào. Chỉ dùng nguyên mẫu để tập trên nộm có hướng dẫn.',
    fact:'Bảng 6 ghi 17 lần ép trên nộm, không phải thử nghiệm trên 17 người.',
    source:['Phạm vi theo lứa tuổi','docs/tai-lieu-tham-khao.html#gioi-han-tuoi'],
    refs:[['Bảng 6 · IIIa','docs/bao-cao.pdf#page=11'],['Giới hạn của M1','docs/bao-cao.pdf#page=13']],
    next:['signs','m20','modelEvidence']
  },
  {
    id:'modelEvidence',tag:'Minh họa và số đo · TN03',q:'Cảnh dị vật bật ra có phải kết quả đo của M1 không?',
    keys:['dị vật bật ra thật không','M1 có đẩy dị vật ra không','cảnh 3D có thật không','phân biệt mô phỏng và kết quả đo','mô phỏng hay thật','hiệu quả tống dị vật','R03 có đẩy được dị vật không'],
    answer:'Không. Đường đi của dị vật trong cảnh 3D do người dựng phim minh họa. M1 ghi lực ở hai gối đo và tín hiệu chạm trên nộm. Máy không phát hiện dị vật hay đo áp suất đường thở.',
    simple:'Số đo trên nộm là dữ liệu thử nghiệm. Viên tím di chuyển theo kịch bản minh họa.',
    why:'Hai cảnh xuất hiện cùng lúc để tiện theo dõi. Chưa có bằng chứng rằng mức lực của R03 hoặc R10 có thể đẩy dị vật ra trên người.',
    fact:'Bảng 6 ghi tổng lực đỉnh R03 là 64,62 N và R10 là 69,56 N. Hai con số này dùng để so sánh các nhịp trên nộm.',
    source:['Bảng 6 · IIIa','docs/bao-cao.pdf#page=11'],
    refs:[['Giới hạn của phép đo','docs/giai-phau-m1.html#luc'],['Cảnh minh họa người lớn','docs/tai-lieu-tham-khao.html#nguoi-lon']],
    next:['pair','m20','m18']
  },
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
    "why": "Ví dụ minh họa, nếu lực chuẩn là 100 N mà máy luôn báo 104 N, các lần đo trùng nhau nhưng sai số là 4%. Với M1, TN03 dự kiến kiểm tra độ lặp lại ở cùng tải và dành riêng một vòng đối chiếu với chuẩn. Ví dụ 100 N này chỉ giải thích cách tính.",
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
    "answer": "TN03 muốn biết máy có báo cùng một số khi đi đến cùng mức tải từ hai phía hay không. Điều này quan trọng vì mỗi nhịp đều có lúc tăng lực và lúc nhả.",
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
    "fact": "Sáu mức tải dự kiến là 0, 5, 10, 20, 30 và 40 kg. TN03 sẽ thử cả chiều tăng lẫn chiều giảm.",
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
    "why": "Ở R03, số +5,16 mm nghĩa là hợp lực nằm về phía gối phải. Từ số đó không thể suy ra tấm ép lún bao nhiêu hoặc người tập đẩy theo góc nào. Kênh theo dõi chuyển động còn gặp lỗi tiếp xúc nên TN03 chưa đủ dữ liệu đánh giá góc.",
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

// Văn bản do trường cung cấp. Bản tra cứu mô tả TN03, không thay cho hồ sơ đã duyệt.
(()=>{
  const guide=(title,id)=>[title,'docs/the-le.html#'+id];
  const pdf=(title,file,page)=>[title+' · tr. '+page,'docs/quy-dinh/'+file+'.pdf#page='+page];
  const circular=n=>pdf('TT 84','tt-84',n);
  const regulation=n=>pdf('Quy định 3195','quy-dinh-3195',n);
  const notice=n=>pdf('CV 5455','cv-5455',n);
  const review=n=>pdf('Bản tra cứu TN03','tra-cuu-tn03',n);
  const list=guide('Hồ sơ cần đối chiếu','ho-so');
  const disclose=guide('Khai báo và hỗ trợ','khai-bao');
  const documents=guide('Văn bản gốc','van-ban');
  const items=[
    {
      id:'rules',q:'Xem thể lệ cuộc thi ở đâu?',
      keys:['thể lệ','quy chế cuộc thi','văn bản gốc','quy định 3195','thông tư 84','kế hoạch 1562','công văn 5455','thi khoa học kỹ thuật'],
      answer:'Mở mục Thể lệ dự thi để xem các văn bản của cuộc thi khoa học kỹ thuật cấp tỉnh Quảng Ngãi năm học 2026–2027. Xem Công văn 5455 để biết lịch và hồ sơ, Quy định kèm Quyết định 3195 để biết điều kiện và cách chấm.',
      why:'Kế hoạch 1562 nêu tiến độ chung. Thông tư 84/2026/TT-BGDĐT ban hành quy chế cấp quốc gia mà quy định của tỉnh dẫn chiếu.',
      fact:'Bản tra cứu TN03 giúp tìm điều khoản. Việc dự án có đủ điều kiện dự thi hay không phải qua thẩm định.',
      refs:[documents,pdf('Quyết định 3195','qd-3195',1),notice(1),regulation(7)],
      next:['schedule','dossier','grading']
    },
    {
      id:'schedule',q:'Khi nào nộp hồ sơ và khi nào thi?',
      keys:['lịch thi','ngày thi','hạn nộp hồ sơ','hạn cuối','nộp bài','tổng duyệt','tiến độ','ngày khai mạc','thi ở đâu','24/12'],
      answer:'Đơn vị dự thi nộp hồ sơ trên hệ thống từ 20/12/2026 đến trước 17 giờ ngày 24/12/2026. Cuộc thi cấp tỉnh diễn ra từ 08/01 đến 10/01/2027. Công văn 5455 chưa nêu địa điểm cụ thể.',
      why:'Kế hoạch 1562 ghi mốc chung trước 28/12 và yêu cầu theo hướng dẫn của Sở. Hãy dùng hạn cụ thể trong Công văn 5455, mục 3.a. Nhờ trường kiểm tra xác nhận nộp trên hệ thống.',
      fact:'Khoảng thời gian tổ chức cuộc thi chưa cho biết giờ phỏng vấn riêng của TN03. Dấu kiểm trên web chỉ lưu tiến độ cá nhân.',
      refs:[notice(1),pdf('KH 1562','kh-1562',3),list,['Tiến độ','#tien-do']],
      next:['dossier','cutoff','rules']
    },
    {
      id:'dossier',q:'Hồ sơ dự thi gồm những gì và TN03 đã đủ chưa?',
      keys:['hồ sơ dự thi','biểu mẫu','giấy tờ','phê duyệt','đủ điều kiện','đã nộp chưa','chữ ký','còn thiếu gì','cam kết','phụ lục IIIa','phụ lục IIIb'],
      answer:'Chưa thể xác nhận TN03 đã đủ hồ sơ hay đã nộp. Cùng nhà trường kiểm tra quyết định cử dự án, đăng ký, xác nhận học tập và rèn luyện, thuyết minh tuyển chọn, kế hoạch đã duyệt, báo cáo IIIa, tóm tắt IIIb và các cam kết.',
      why:'Đối chiếu phiếu, đánh giá rủi ro, ý kiến chuyên môn và đồng thuận theo trường hợp. Rà nhật ký, dữ liệu gốc và khai báo công nghệ số theo quy định chuyển tiếp. Chuẩn bị poster theo Phụ lục VII.',
      fact:'Bản tóm tắt tối đa 300 chữ. Chỉ trình bày kết quả có minh chứng. Loạt 17 nhịp đo trên nộm chưa chứng minh hiệu quả trên người học.',
      refs:[list,notice(2),regulation(6),regulation(2)],next:['schedule','journal','declaration']
    },
    {
      id:'report',q:'Báo cáo IIIa và tóm tắt IIIb cần bao nhiêu trang hoặc chữ?',
      keys:['báo cáo bao nhiêu trang','IIIa dài bao nhiêu','IIIb tối đa','300 chữ','15 trang','giới hạn báo cáo'],
      answer:'Báo cáo tóm tắt IIIb dài tối đa 300 chữ theo Quy định 3195. Bản tra cứu TN03 nêu giới hạn 15 trang cho báo cáo IIIa. Hãy đối chiếu cách tính và định dạng trong Phụ lục III của trường.',
      why:'Kiểm tra số trang và chữ trên tệp sẽ nộp. Cả hai bản phải thống nhất với dữ liệu gốc. Loạt 17 nhịp trên nộm minh họa phân bố lực. Chưa có kết quả chứng minh hiệu quả huấn luyện trên người.',
      fact:'Tệp IIIa đang công khai có 15 trang tính cả bìa. Con số 13 trang trong bản tra cứu không phản ánh số trang của tệp PDF này.',
      refs:[regulation(2),review(2),['Báo cáo trên web','docs/bao-cao.pdf'],list],next:['dossier','anonymity','origin']
    },
    {
      id:'author',q:'TN03 là dự án cá nhân hay tập thể?',
      keys:['ai thực hiện đề tài TN03','tên tác giả','nhóm tác giả','ai chế tạo','ai làm ra','dự án cá nhân','dự án tập thể','lĩnh vực dự thi','mấy học sinh','bao nhiêu thành viên'],
      answer:'Bản tra cứu TN03 ghi dự án cá nhân, một học sinh, lĩnh vực Vật lý kỹ thuật. Cần đối chiếu đăng ký với nhà trường để xác nhận. Một số tài liệu và lời đọc cũ vẫn dùng chữ “nhóm”.',
      why:'Quy định cấp tỉnh cho phép một học sinh hoặc hai học sinh cùng trường thực hiện một dự án. Mỗi dự án chỉ đăng ký một lĩnh vực. Không suy ra danh tính thí sinh từ tài khoản đăng mã nguồn.',
      fact:'Website ghi nhận Đặng Gia Khánh hỗ trợ kỹ thuật website và giải phẫu. Hồ sơ cần nêu đúng phần việc của học sinh và của từng người hỗ trợ.',
      refs:[review(2),regulation(2),disclose],next:['support','eligibility','declaration']
    },
    {
      id:'support',q:'Ai hỗ trợ website và học sinh phải tự làm gì?',
      keys:['ai làm web','đặng gia khánh','GK','hỗ trợ giải phẫu','hỗ trợ phần giải phẫu','ai hỗ trợ giải phẫu','hỗ trợ kỹ thuật','người hỗ trợ','làm thay','người hướng dẫn','liêm chính','phần cốt lõi','tự thực hiện'],
      answer:'Đặng Gia Khánh hỗ trợ phần giải phẫu và kỹ thuật website, gồm giao diện USB, mô hình 3D và biểu đồ lực. Việc viết mã và nội dung web có dùng ChatGPT/Codex. Học sinh phải tự thực hiện phần nghiên cứu cốt lõi và giải thích được kết quả.',
      why:'Với dự án kỹ thuật, phần cốt lõi gồm thiết kế nghiên cứu, thu thập và xử lý dữ liệu gốc, chế tạo, kiểm tra nguyên mẫu hoặc mô hình và kết luận. Nếu có người khác làm thay một phần, báo đúng việc đó với trường để rà soát trước khi nộp.',
      fact:'Đối chiếu nhật ký và tệp gốc để khai rõ ai đã làm gì, kể cả với mô hình và video. Chỉ ghi “hỗ trợ” chưa đủ để xác định mức đóng góp.',
      refs:[disclose,circular(14),regulation(3),review(2)],next:['declaration','journal','author']
    },
    {
      id:'declaration',q:'Khi nào phải khai báo việc dùng AI hoặc công cụ số?',
      keys:['khai báo AI','ChatGPT','Codex','trí tuệ nhân tạo dự thi','công nghệ số','phụ lục VI','dùng AI viết code','giấu AI','lời nhắc','câu lệnh','khai báo mô phỏng'],
      answer:'Phải khai khi dùng công cụ số hoặc AI để hỗ trợ xử lý, phân tích dữ liệu, mô phỏng, lập trình, tạo hình, soạn hay dịch báo cáo và poster. Ghi trung thực công cụ, mục đích, phạm vi và mức sử dụng ở Phụ lục VI. Nhờ người hướng dẫn xác nhận.',
      why:'Điều 15 cho phép tra cứu thông tin, tài liệu tham khảo hoặc kiểm tra chính tả, ngữ pháp mà không phải khai. Cấm che giấu, tạo số liệu hoặc minh chứng giả và dùng AI làm thay phần cốt lõi. Đối chiếu câu lệnh đã dùng với mẫu của trường.',
      fact:'Nếu trường đã duyệt kế hoạch trước 30/09/2026, yêu cầu này áp dụng cho phần nghiên cứu thực hiện từ 30/09/2026. Cần xác nhận ngày duyệt thực tế.',
      refs:[disclose,circular(13),circular(1),notice(2)],next:['support','journal','m18']
    },
    {
      id:'journal',q:'Nhật ký nghiên cứu cần có gì?',
      keys:['nhật ký nghiên cứu','xác nhận hàng tháng','minh chứng dữ liệu gốc','phụ lục V','ký lùi ngày','quy định chuyển tiếp'],
      answer:'Ghi liên tục thời gian, việc đã làm, cách thực hiện và kết quả từng giai đoạn. Người hướng dẫn xác nhận ít nhất mỗi tháng một lần. Giữ dữ liệu gốc, tài liệu, ảnh và video để đối chiếu khi có yêu cầu.',
      why:'Nếu kế hoạch được trường duyệt trước 30/09/2026, yêu cầu về nhật ký, dữ liệu gốc và khai báo công nghệ số áp dụng cho phần nghiên cứu từ ngày đó. Hãy kiểm tra bản duyệt và báo trường nếu thiếu xác nhận. Không ký lùi ngày.',
      fact:'Bản tra cứu TN03 lưu ý cột xác nhận còn trống. Nhật ký trên web không chứng minh hồ sơ đã có chữ ký.',
      refs:[circular(12),circular(1),review(2),disclose],next:['declaration','cutoff','dossier']
    },
    {
      id:'cutoff',q:'Được dùng số liệu đến ngày nào?',
      keys:['ngày kết thúc nghiên cứu','hạn chốt số liệu','dữ liệu sau khi kết thúc','đo thêm','12 tháng liên tục','15 ngày trước khai mạc'],
      answer:'Chỉ dùng dữ liệu đến ngày kết thúc nghiên cứu thực tế. Thời gian nghiên cứu tối đa 12 tháng liên tục và phải kết thúc ít nhất 15 ngày trước khai mạc. Tính từ 08/01/2027, ngày muộn nhất là 24/12/2026.',
      why:'Mốc 31/12 trong Công văn 5455 không cho phép đưa dữ liệu sau ngày kết thúc vào kết quả dự thi. Nếu hồ sơ ghi kết thúc ngày 21/12 thì kết quả đo sau ngày đó không thuộc đợt này.',
      fact:'Bảng 6 ghi 17 nhịp ngày 21/12/2026. Ngày cập nhật website và hạn nộp hồ sơ không thay đổi ngày đo.',
      refs:[regulation(2),notice(1),notice(2),['Bảng 6','docs/bao-cao.pdf#page=11']],next:['schedule','journal','origin']
    },
    {
      id:'anonymity',q:'Poster và báo cáo cần ẩn danh thế nào?',
      keys:['ẩn danh','logo','mã QR','đường dẫn web','poster điện tử','poster in','poster bao nhiêu trang','dẫn nguồn ảnh','tên trường','rõ mặt'],
      answer:'Theo bản tra cứu TN03, hãy kiểm tra báo cáo và poster gửi chấm để tránh lộ tên trường, tên học sinh, logo, mã QR, đường dẫn và khuôn mặt. Kiểm tra cả thuộc tính tệp, ghi nguồn hình và đồ thị. Nhờ trường đối chiếu mẫu gốc trước khi nộp.',
      why:'Bản tra cứu nêu poster điện tử PDF 4 trang, tối đa 20 MB. Website có thông tin kỹ thuật công khai. Các biểu mẫu khai báo đóng góp và người hỗ trợ vẫn cần ghi đầy đủ theo yêu cầu.',
      fact:'Tệp poster điện tử trên web có 4 trang. Bản 3 tấm dành cho in. Số trang chưa chứng minh bản đã được duyệt.',
      refs:[guide('Kiểm tra bản ẩn danh','an-danh'),review(2),review(3),['Poster điện tử','docs/poster.pdf'],notice(3)],next:['dossier','support','grading']
    },
    {
      id:'grading',q:'Giám khảo chấm dự án kỹ thuật thế nào?',
      keys:['tiêu chí chấm','chấm điểm','cách chấm thi','20 tiêu chí','thang điểm','phỏng vấn giám khảo','đi quốc gia'],
      answer:'Ít nhất ba giám khảo đánh giá độc lập qua hồ sơ và phỏng vấn tại poster. Dự án kỹ thuật có 20 tiêu chí, mỗi tiêu chí tối đa 5 điểm. Khi tập trình bày, hãy chỉ rõ vấn đề, thiết kế, thử nghiệm, sáng tạo và minh chứng.',
      why:'Với M1, có thể dùng R03 và R10 để giải thích vì sao hai lực tổng gần nhau lại dồn về hai phía. Nêu rõ giới hạn vì từng kênh vẫn cần hiệu chuẩn riêng.',
      fact:'Phần tự đánh giá trong bản tra cứu không phải điểm chấm. Dự án đạt giải Nhất cấp tỉnh mới được tham gia vòng chọn dự án dự thi quốc gia.',
      refs:[guide('Tiêu chí chấm','tieu-chi'),regulation(7),regulation(8),circular(25),['Luyện phản biện','luyen-tap.html']],next:['proof','m16','rules']
    },
    {
      id:'eligibility',q:'Học sinh nào được dự thi cấp tỉnh?',
      keys:['điều kiện dự thi','lớp mấy','đối tượng dự thi','học lực','rèn luyện','học sinh dự thi'],
      answer:'Học sinh lớp 8 đến lớp 12 tự nguyện và được đơn vị chọn, mỗi em chỉ tham gia một dự án. Công văn 5455 yêu cầu học tập và rèn luyện năm học 2025–2026 từ mức Khá trở lên. Trường cần xác nhận kết quả và kỳ xét.',
      why:'Mỗi dự án cần ít nhất một giáo viên hoặc nhân viên có chuyên môn phù hợp tại trường làm người hướng dẫn. Mỗi người hướng dẫn chỉ phụ trách một dự án trong kỳ thi.',
      fact:'Hồ sơ TN03 còn cần đối chiếu với giấy xác nhận của trường và danh sách được phê duyệt.',
      refs:[notice(2),regulation(3),review(2)],next:['author','dossier','schedule']
    }
  ];
  window.M1_EXTRA.push(...items.map(item=>({...item,contest:true,source:item.refs[0]})));
})();
