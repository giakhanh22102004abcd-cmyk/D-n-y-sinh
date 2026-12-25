// Local, evidence-based Q&A. Only the archived results feed the examples, even after an XLSX import.
(()=>{
 'use strict';
 const pdf=(n,title)=>[title+' · PDF '+n,'docs/bao-cao.pdf#page='+n],table=pdf(11,'Bảng 6'),stats=pdf(12,'Bảng 7'),formula=pdf(6,'Nguyên lý đo'),scope=pdf(13,'Giới hạn'),archive=['17 nhịp · CSV','data/bang-6.csv'],demo=['Thực nghiệm','#du-lieu'],model=['Mô hình 3D','#cau-tao'];
 const intro=[
 ['start','M1 là gì và dùng để làm gì?','m1|tn03|xin chào|chào bạn|giới thiệu|tôi chưa biết gì|người mới|đây là gì|dự án này làm gì|máy này là gì|mục đích|đề tài là gì|hiểu đề tài|bắt đầu từ đâu|m1 là cái gì|nói dễ hiểu|máy này có tác dụng gì|giải thích đề tài|tóm tắt','M1 gắn lên bụng nộm để quan sát lực khi tập sơ cứu hóc dị vật. Người hướng dẫn xem một lần ép mạnh bao nhiêu và lực dồn sang bên nào.','Hãy hình dung một tấm ván đặt trên hai chiếc cân. Ấn bên phải thì cân bên phải thường nhận nhiều lực hơn. M1 dùng hai gối đo dưới tấm ép theo nguyên lý đó. Mỗi lần ép rồi nhả là một nhịp.','3,6',['method','result','origin']],
 ['method','Từ lúc ấn tay đến khi có con số, máy đo thế nào?','cách đo|hoạt động|cơ chế|nguyên lý|quy trình|đo kiểu gì|làm sao đo|làm như thế nào|hai cái cân|đo cái gì|đo hoạt động thế nào','Tấm ép truyền lực xuống hai cảm biến gọi là gối đo. Mạch đọc tín hiệu bên trái và bên phải, bộ điều khiển gửi kết quả qua USB.','Gá thiết bị lên nộm, bỏ tải và đưa số đọc về không. Trong mỗi nhịp, TN03 tìm thời điểm tổng lực lớn nhất. Hai giá trị trái và phải phải được đọc ở cùng thời điểm đó. Kênh tiếp xúc cho biết chỗ nào có chạm.','5,6,11',['units','result','calc']],
 ['result','Kết quả quan trọng nhất là gì?','kết quả|kết luận|kết quả nghiên cứu|tìm ra điều gì|cho thấy điều gì|lợi ích|đóng góp|điểm mới|tính mới|thấy gì|thành quả|đạt được gì|ý nghĩa đề tài','Hai lần ép có tổng lực gần nhau nhưng tải dồn về hai phía khác nhau. Ở R03 gối phải chịu 69,9% tải. Đến R10, tỉ lệ ấy chỉ còn 25,8%.','Ngày 21/12/2026 TN03 ghi 17 nhịp trên nộm. R03 đạt 64,62 N và R10 đạt 69,56 N. Tổng lực cách nhau 4,94 N, còn hai vị trí hợp lực quy đổi cách nhau 11,45 mm. Vẫn cần hiệu chuẩn từng kênh.','11,12,13',['pair','origin','limits']],
 ['origin','Số liệu này do ai đo, lấy từ đâu?','nguồn|minh chứng|lấy từ đâu|dữ liệu gốc|bằng chứng|kết quả ở đâu|số liệu lấy ở đâu|dựa vào đâu|ai đo|nguồn gốc|thông tin ở đâu|lấy thông tin ở đâu|có thật không|kiểm chứng|số liệu|số đo|đo ở đâu','Các số đo do TN03 báo cáo sau một lượt thử trên nộm ngày 21/12/2026, khi Wi-Fi trên bo đã tắt. Bảng 6 lưu 17 đỉnh lực từ R01 đến R17.','Mở Bảng 6 để kiểm tra từng cột, rồi xem Hình 13a và Bảng 7 để đối chiếu phép tính. Tệp CSV là bản trích 17 đỉnh. Muốn kiểm tra việc tìm đỉnh từ đầu cần nhật ký tín hiệu liên tục. Tư liệu đang công bố chưa kèm nhật ký đó.','11,12',['pair','proof','limits']],
 ['units','Đọc N, mm, F₁, F₂ và eₓ thế nào?','đơn vị|niutơn|newton|n là gì|mm là gì|ký hiệu|f1 là gì|f2 là gì|e là gì|đọc số|đọc bảng|từ viết tắt|đọc biểu đồ|đọc kết quả','N là niutơn, đơn vị đo lực. F₁ là lực bên trái và F₂ là lực bên phải. Tổng hai lực là F. Độ lệch eₓ tính bằng milimét (mm).','Hãy lấy giữa tấm ép làm mốc 0. Dấu cộng chỉ phía phải, dấu trừ chỉ phía trái. eₓ là vị trí quy đổi của lực tổng hợp trên trục ngang. Cần phép đo khác để xác định chính xác vị trí của tay.','6,11,12',['calc','pair','limits']],
 ['calc','Tại sao có số 13 và công thức tính độ lệch?','tính lực|tính độ lệch|công thức|cách tính|tính thế nào|tính toán|số 13|13 mm|mômen|mô men|tâm áp lực|hợp lực là gì|lệch trái phải','Hai gối cách nhau 26 mm và đặt đối xứng nên mỗi bên cách tâm 13 mm. Khi tấm gần cân bằng, lấy lực phải trừ lực trái, chia cho tổng lực rồi nhân 13 mm.','Với R03, 13 × (45,14 − 19,48) / 64,62 ≈ +5,16 mm. Hai bên bằng nhau thì hiệu bằng 0. Khi tổng lực gần 0, phép chia dễ khuếch đại nhiễu nên tránh diễn giải độ lệch lúc nhả tay.','6,12',['pair','units','origin']],
 ['limits','Đã chứng minh người tập làm đúng hay an toàn chưa?','hạn chế|giới hạn|an toàn|ép bao nhiêu là đúng|tốt hay xấu|tập đúng|chữa bệnh|bệnh nhân|người thật|hiệu quả|cấp cứu|lực chuẩn|đạt hay không|chính xác không|ứng dụng thực tế|thực hành trên người','Chưa. M1 cung cấp số liệu cơ học trên nộm. Loạt đo này chưa xác định được ngưỡng lực an toàn, mức tiến bộ của người tập hay hiệu quả sơ cứu trên người.','Hai kênh có thể khác độ nhạy và đế có thể bị lệch. Cần hiệu chuẩn riêng, kiểm tra vị trí bằng phép đo độc lập rồi mới nghiên cứu khả năng đánh giá kỹ năng. Chỉ dùng nguyên mẫu để học trên nộm có hướng dẫn.','3,12,13',['proof','result','origin']],
 ['proof','Có ai xác nhận độc lập kết quả không?','ai xác minh|ai xác nhận|kiểm chứng độc lập|bệnh viện|giấy xác nhận|đã nghiệm thu|công nhận|độ tin cậy|chuyên gia|nghiệm thu|ai chứng minh','Nguồn trực tiếp là báo cáo TN03. Tài liệu công khai hiện có chưa đủ để kết luận một đơn vị độc lập đã xác nhận độ chính xác của máy.','Bạn có thể tính lại từ 17 dòng ở Bảng 6. Muốn xác nhận độ chính xác còn cần tải chuẩn, phép thử độc lập và biên bản có kết quả. Danh mục biểu mẫu trong mục Tiến độ chỉ giúp theo dõi công việc.','11,13',['origin','limits','result']],
 ['pairs','Vì sao so sánh 136 cặp lại còn 8 cặp?','136|26 cặp|8 cặp|mốc 5 n|lọc cặp|tiêu chí chọn cặp|chọn hai nhịp|chọn cặp|chọn ví dụ','Từ 17 nhịp, ghép hai nhịp khác nhau được 17 × 16 / 2 = 136 cặp. Có 26 cặp chênh tổng lực tối đa 5 N. Trong số đó, 8 cặp có độ lệch trái dấu.','Mốc 5 N do TN03 chọn sau khi đo để so sánh. Một nhịp có thể thuộc nhiều cặp. Vì vậy 8/26 chỉ mô tả loạt đo này và chưa cho biết xác suất ở người học khác.','11,12',['pair','origin','limits']],
 ['mean','Nhịp nào mạnh nhất, yếu nhất và trung bình bao nhiêu?','mạnh nhất|cao nhất|yếu nhất|lớn nhất|nhỏ nhất|thấp nhất|bao nhiêu niutơn|trung bình|80,12|thống kê|trung vị|độ lệch chuẩn lực','Tổng lực cao nhất là 103,16 N ở R02, thấp nhất là 55,29 N ở R17. Trung bình 17 giá trị là 80,12 N.','Bảng 7 giữ cả R09. Trung vị là 79,95 N. Độ lệch chuẩn của tổng lực là 12,25 N khi chia cho 17. Độ phân tán giữa các lần ép khác nhau chưa cho biết máy lặp lại chính xác đến đâu ở cùng một tải.','11,12',['origin','units','limits']],
 ['learn','Học theo thứ tự nào để hiểu đề tài?','tự học|hướng dẫn học|học thế nào|lộ trình học|học trên web|đọc ở đâu|thuyết minh|xem phim|xem video|phim quy trình|gắn máy trừ bì và đo lực|bản tin khoa học|bản tin y sinh|phim ngắn|tài liệu tham khảo|phản biện','Xem “Gắn máy, trừ bì và đo lực” trong 1 phút để hiểu bảy bước thực hành. Mở phim “Cơ chế thở, nuốt và ho” dài 95 giây để xem đường thở. Sau đó, xem bản tin y sinh dài 100 giây. Từ 00:20 của bản tin, tìm hai gối đo và thử đoán bên nào chịu lực nhiều hơn ở R03 và R10. Đến 01:16, đối chiếu với Bảng 6.','Trong phim “Gắn máy, trừ bì và đo lực”, xem R03 ở 00:18 và R10 ở 00:24. Dừng ở 00:35 để so sánh hướng lệch của hai nhịp.','5,11',['start','method','pair']]
 ].map(([id,q,k,answer,why,p,next])=>({id,q,keys:k.split('|'),answer,why,next,refs:p.split(',').map(n=>pdf(n,'IIIa')).concat(id==='learn'?[['Gắn máy, trừ bì và đo lực · 01:00','#quy-trinh'],['Cơ chế thở, nuốt và ho · 01:35','#giai-phau-m1'],['Bản tin y sinh · 01:40','#ban-tin'],['Luyện phản biện','luyen-tap.html']]:id==='origin'?[archive]:['start','method'].includes(id)?[model]:[demo])}));
 const orig=SAMPLE_TN03.rows,dec=(n,d=2)=>fmt(n,d);
 const row=id=>orig[Number(id)-1];
 const loc=a=>a.e>0?'phải':a.e<0?'trái':'tâm';
 const note=a=>a.id==='R09'?' R09 có cảnh báo khi nhả tay, lúc F₂ xuống −1,02 N. Cột ở đây ghi tại đỉnh.':'';
 const rounding=rs=>rs.some(a=>Math.abs(a.f1+a.f2-a.total)>.005)?' Các cột được làm tròn riêng nên tổng hiển thị có thể chênh 0,01 N so với phép cộng hai cột.':'';
 function readRows(ids){
  const [a,b]=ids.map(row);
  const refs=[table,pdf(6,'Cách đo'),archive,demo];
  if(b&&ids.includes(3)&&ids.includes(10))refs[1]=pdf(12,'Hình 13a');
  const one=r=>r.id+' có tổng lực '+dec(r.total)+' N, lệch '+dec(Math.abs(r.e))+' mm sang '+loc(r)+'.';
  const ratio=r=>r.id+' lấy '+dec(r.f2)+' / '+dec(r.total)+' × 100 ≈ '+dec(100*r.f2/r.total,1)+'% tải ở gối phải.';
  const delta=b?Math.abs(b.e-a.e):0;
  const f=i=>dec(i,2);
  const work=ids.map(row).map(r=>r.id+'  ·  13 × ('+f(r.f2)+' − '+f(r.f1)+') / '+f(r.total)+' ≈ '+signed(13*(r.f2-r.f1)/r.total)+' mm');
  if(b)work.push('Chênh tổng lực  ·  |'+f(a.total)+' − '+f(b.total)+'| = '+f(Math.abs(a.total-b.total))+' N','Cách nhau  ·  |('+signed(a.e)+') − ('+signed(b.e)+')| = '+f(delta)+' mm');
  return {id:'rows',ids,q:b?'So sánh '+a.id+' với '+b.id:a.id+' đo được gì?',refs,rows:ids.map(row),work,
   answer:b?'Tổng lực chênh '+dec(Math.abs(b.total-a.total))+' N. Hai vị trí hợp lực cách nhau '+dec(delta)+' mm. '+a.id+' lệch '+loc(a)+', '+b.id+' lệch '+loc(b)+'.':one(a)+' Gối phải chịu '+dec(a.f2*100/a.total,1)+'% tải.',
   why:ids.map(row).map(r=>ratio(r)+note(r)).join(' ')+' Mỗi gối cách tâm 13 mm. Tính độ lệch bằng cách nhân 13 với hiệu lực phải trừ trái, rồi chia cho tổng lực. Các kênh còn chờ hiệu chuẩn riêng.'+rounding(ids.map(row))+(ids.map(row).some(r=>Math.abs(r.e-13*(r.f2-r.f1)/r.total)>.005)?' Khi tính từ các số đã làm tròn, độ lệch có thể khác 0,01 mm. Biểu đồ giữ số gốc.':''),
   next:['calc','pairs','limits']};
 }
 const partsQA=PART_FACTS.dec.map((p,i)=>({
   id:'pt'+i,q:decemberParts[i][0]+' có cấu tạo và chức năng gì?',
   keys:[['đế','đế và đai','dây đai','đế mica'],['ngàm','bu lông','ốc vít','chốt','m5'],['gối đo','gối là gì','load cell','cảm biến lực','hai gối','dầm đo lực'],['tấm ép','tấm mica','tấm nhận lực','vật liệu tấm ép'],['FSR','cảm biến chạm','cảm biến tiếp xúc','màng cảm biến'],['mạch đọc','cáp dẹt','đường dây','bo mạch đọc'],['ESP32','ESP32 S3','màn hình','hộp điều khiển','mạch điều khiển','TFT']][i],
   answer:p.fn+' '+p.build,why:p.material+' '+p.spec+' '+p.price,refs:[pdf(4,'Thiết kế'),pdf(5,'Ảnh nguyên mẫu'),['Ảnh cận cảnh','assets/photos/'+studyParts[i].photos[0]+'.webp'],model],next:['c3','c14','method']
 }));
 const extra=[
 {id:'filterCheck',tag:'Kiểm chứng · Bảng 6',q:'Nếu bỏ R09 hoặc giảm mốc chênh lực thì sao?',
   keys:['bỏ nhịp R09','nếu loại R09','còn mấy cặp khi bỏ R09','giảm mốc còn 2 N','thử mốc 2 N','thay đổi tiêu chí chọn cặp'],
   answer:'Với mốc 5 N, có 8 cặp trái dấu trong 26 cặp thỏa điều kiện. Thử bỏ R09 thì còn 7 trong 23 cặp. Giữ đủ 17 nhịp và hạ mốc xuống 2 N thì có 2 trong 9 cặp.',
   simple:'Khi thay cách lọc, vẫn có những cặp gần bằng tổng lực nhưng lệch sang hai phía.',
   why:'Ở R09, cảnh báo xảy ra sau đỉnh. Bảng 6 giữ nhịp này. Hai phép thử thay đổi cách chọn cặp chỉ để đối chiếu, mỗi lần chỉ đổi một điều kiện.',
   fact:'Các cặp có thể chung một nhịp. Tỉ lệ cặp trái dấu không cho biết tỉ lệ thực hành sai.',refs:[['Thử đổi mốc và bỏ R09','index.html?kiemchung=cap'],table,stats],next:['m9','pairs','calibrationCheck']},
 {id:'calibrationCheck',tag:'Kế hoạch hiệu chuẩn · IIIa',q:'Dải lực nào cần kiểm tra thêm?',
   keys:['15 trong 17 đỉnh','98,1 N','đã hiệu chuẩn xong chưa','sai số 5%','độ nhạy hai kênh'],
   answer:'Có 15 trong 17 đỉnh dưới 98,1 N. Kế hoạch đặt mục tiêu sai số tối đa 5% tại các mức tải từ 10 đến 40 kg. Chưa thể khẳng định máy đạt mức này trong dải đã đo.',
   simple:'Chưa biết máy đo đúng đến đâu. Cần thử thêm ở vùng lực thường gặp trên nộm.',
   why:'Tải tĩnh 10 kg có trọng lượng khoảng 98,1 N. Cần đối chiếu từng kênh với tải chuẩn, kiểm tra tải tăng và giảm, thử các vị trí đã biết và đo lại sau khi gá máy.',
   fact:'Thay đổi độ nhạy trên web là giả định toán học. Không có dữ liệu hiệu chuẩn mới từ thao tác này.',refs:[['Thử thay đổi độ nhạy','index.html?kiemchung=saiso'],scope,table],next:['m16','m17','filterCheck']},
 {id:'photos',q:'Ảnh gốc và video của máy thật ở đâu?',keys:['hình thật','video thực tế','video máy thật','phim thật','ảnh thực tế','ảnh thật','ảnh gốc','hình ảnh','video gốc'],answer:'Phim nguyên mẫu dài 24 giây, trong đó có 17 giây quay máy thật. Từ 00:03, bạn có thể thấy hộp điều khiển, cáp dẹt và cụm ép. Lời thuyết minh tiếng Việt thay cho âm thanh hiện trường. Trong phần Đối chiếu với máy thật, chọn từng cụm để so với mô hình có thể xoay.',why:'Ảnh và phim cho phép kiểm tra hình dáng và bố trí. Kích thước lấy theo báo cáo từng phiên bản. Chi tiết ren và đường dây trên mô hình được minh họa theo ảnh.',refs:[['15 ảnh thiết bị','docs/anh-thiet-bi.pdf'],['Ảnh khi lắp ráp','docs/lap-rap.pdf#page=1'],['Phim nguyên mẫu · 00:24','#phim-that'],['Tải MP4','media/nguyen-mau.mp4?v=m1nam'],pdf(5,'Ảnh Hình 3'),model],next:['hardware','learn','c17']},
 {id:'sample',q:'17 nhịp có đủ để kết luận không?',keys:['cỡ mẫu','đủ mẫu','17 nhịp đủ không','bao nhiêu người','mẫu nhỏ','bao nhiêu học sinh','đối tượng thử nghiệm'],answer:'17 lần ép đủ để chỉ ra ví dụ hai nhịp có tổng lực gần nhau nhưng lệch về hai phía. Số lần ép chưa cho biết số người tham gia hay mức tiến bộ của người học.',why:'Các nhịp nằm trong cùng loạt thử trên nộm. Một nhịp còn có thể xuất hiện trong nhiều cặp so sánh. Để đánh giá hiệu quả huấn luyện cần thử nghiệm có người học và tiêu chí độc lập.',refs:[table,stats,scope],next:['pairs','proof','limits']},
 {id:'sensors',q:'Có bao nhiêu cảm biến trên M1?',keys:['mấy cảm biến','số cảm biến','cảm biến nào','bao nhiêu cảm biến'],answer:'Báo cáo tháng 12 mô tả 2 gối đo lực, 5 cảm biến chạm và 1 cảm biến chuyển động MPU-6050. Trong 5 vùng chạm, có 2 vùng ở bụng và 3 vùng ở lưng.',why:'Hai gối cho biết tải mỗi bên. Các màng tiếp xúc cung cấp tín hiệu chạm. Cảm biến chuyển động theo dõi cụm ép. Ba vùng ở lưng nằm ngoài cụm bụng trong mô hình 3D.',refs:[pdf(4,'Cấu tạo'),pdf(5,'Ảnh 3a–3e'),pdf(9,'Kiểm tra')],next:['pt2','pt4','c3']},
 {id:'hardware',q:'M1 gồm những bộ phận nào?',keys:['linh kiện','cấu tạo','cấu trúc','bộ phận','thành phần','chi tiết máy','vật liệu','mô hình 3d','xoay','tách lớp','ráp lại','tách dây','nối dây','tách cáp','tách dây trên mô hình','cách tách dây','xem đường dây','tháo dây'],answer:'Trên nộm có đế và đai, ngàm và bu lông, hai gối đo, tấm ép, màng nhận biết tiếp xúc và mạch đọc. Cáp đi tới hộp điều khiển đặt ngoài. Trong mục Cấu tạo, bấm “Tách dây” hoặc tách hết các lớp để thấy dây rời khỏi cụm. Bấm “Nối dây” để nối lại cáp hoặc “Ráp lại” để xem cả máy.',why:'Đó là bảy nhóm trong mô hình tháng 12. Hãy chọn một nhóm để xem cạnh ảnh thật. Ba cảm biến ở lưng nằm ngoài cụm bụng. Màu và đường đi dây chỉ để minh họa. Không dùng mô hình làm sơ đồ đấu điện.',refs:[pdf(4,'Thiết kế'),pdf(5,'Ảnh 3a–3e'),['Tách dây trên mô hình','?day=1#cau-tao'],model],next:['pt2','pt4','c14']},
 {id:'gen',q:'Gen-2 đã chế tạo và thử nghiệm chưa?',keys:['gen 2','gen2','thế hệ 2','viên bi','bốn ray','buồng thử','tương lai','hướng phát triển','kế hoạch tiếp theo'],answer:'Gen-2 mới ở bước thiết kế buồng thử. TN03 dự kiến so sánh thành phẳng với bốn ray, dùng chung viên bi và khung đỡ.',why:'Khe hở tính theo dung sai có thể xuống −0,035 mm, làm cấn bi. Khoảng 270.000–430.000 đồng là chi phí dự kiến cho buồng thử. Chưa có kết quả thực nghiệm Gen-2.',refs:[pdf(13,'Hình 14')],next:['c14','m16','m18']},
 {id:'terms',q:'Nộm, gối đo và một nhịp ép nghĩa là gì?',keys:['nộm là gì','nộm','ma nơ canh','gối đo là gì','nhịp là gì','một nhịp','nhịp ép là gì','hóc dị vật là gì','giải thích thuật ngữ'],answer:'Nộm là mô hình cơ thể dùng để tập. Một lần ép rồi nhả là một nhịp. Hai gối đo là hai bộ phận đỡ dưới tấm ép và ghi lực ở từng bên.',why:'Ở đây người học tập trên nộm trong tình huống giả định đường thở bị dị vật cản trở. R01 đến R17 đánh số các lần ép, chưa cho biết có bao nhiêu người tham gia.',refs:[pdf(3,'Mục tiêu'),pdf(5,'Ảnh 3a–3e'),table],next:['units','method','result']},
 {id:'refs',q:'Công trình nào là cơ sở tham khảo của dự án?',keys:['tài liệu tham khảo','nghiên cứu trước','cơ sở khoa học','bài báo','tác giả nào','dựa trên nghiên cứu nào','tài liệu y khoa','nguồn tham khảo'],answer:'Báo cáo nêu các hướng dẫn sơ cứu năm 2025 ở tài liệu [1] và [2]. TN03 cũng tham khảo nghiên cứu về tâm áp lực và quá trình nhả lực khi ép ngực ở [17]–[21].',why:'Cần phân biệt nguồn cho ý tưởng thiết kế với nguồn của số đo. Các giá trị R01 đến R17 do TN03 ghi khi thử ép bụng trên nộm. Các bài tham khảo không kiểm định chính nguyên mẫu này.',refs:[pdf(14,'Tài liệu [1]–[17]'),pdf(15,'Tài liệu tiếp theo'),table,['Danh mục nguồn','#tai-lieu']],next:['origin','proof','limits']}
 ];

 // Original contact codes from data/bang-6.csv.
 const adc=SAMPLE_TN03.contactADC;
 const all=[...intro,...extra,...partsQA,...window.TN03_QA,...window.M1_EXTRA].map(item=>{
   const proof=window.M1_PROOF[item.id]||item;
   return {...item,...proof}
 });
 const byid=Object.fromEntries(all.map(x=>[x.id,x]));
 byid.c1.why='R03 dồn lực sang phải, R10 dồn lực sang trái. Tổng lực chênh 4,94 N. M1 ghi lực và vùng chạm, không phát hiện dị vật.';
 byid.c1.refs=[...byid.c1.refs,['Ép nộm và xem lực','?epnom=1#cau-tao'],['Gắn máy, trừ bì và đo lực · 01:00','#quy-trinh'],['Cơ chế thở, nuốt và ho · 01:35','#giai-phau-m1']];
 byid.u10.refs=[['Ghép từ trạm đo','#theo-doi'],['Hướng dẫn sử dụng','docs/van-hanh.html']];
 byid.u8.answer='Ở chế độ tổng lực, một mũi tên thể hiện lực chung. Nếu có hai kênh, mỗi gối có mũi tên theo lực của nó. Gối có số đọc bằng 0 sẽ không hiện mũi tên.';
 byid.u8.why+=' Cần nhìn tên chế độ để biết máy đang gửi một hay hai kênh.';
 Object.assign(byid.c9,{costName:'mpu6050'});
 Object.assign(byid.c10,{costName:'ap suat'});
 byid.gen.refs.push(['Giới hạn của M1',scope[1]],model);
 byid.u13.refs.push(['Cách mở trạm đo','docs/van-hanh.html']);
 byid.hardware.why+=' Hai tấm chính bằng mica. Có thể xem cấu tạo và vật liệu của từng nhóm trong mục Cấu tạo.';
 const basic={
   method:'Hai cảm biến đỡ tấm ép như hai chiếc cân. Cộng hai số để biết lực ép. So từng bên để biết lực dồn về đâu.',
   origin:'TN03 đặt M1 trên nộm rồi ép và nhả 17 lần. Bảng 6 ghi lại lúc lực mạnh nhất của từng lần.',
   units:'N cho biết bạn ép mạnh bao nhiêu. Số mm có dấu cộng hay trừ cho biết lực dồn sang phải hay trái so với giữa tấm ép.',
   limits:'M1 cho biết điều gì xảy ra trên nộm. Từng ấy dữ liệu chưa cho biết ép thế nào là an toàn với người thật.',
   proof:'Có thể kiểm tra phép tính trong báo cáo. Muốn biết máy đo có đúng không, còn phải thử bằng lực và vị trí đã biết trước.',
   pairs:'Ghép các nhịp thành từng đôi. Giữ các đôi ép gần mạnh như nhau, rồi đếm xem có bao nhiêu đôi dồn lực về hai phía ngược nhau.',
   mean:'Lấy tổng lực ở lúc mạnh nhất của từng lần ép, cộng cả 17 số rồi chia cho 17. Kết quả chỉ mô tả lượt thử trên nộm.',
   learn:'Xem phim “Cơ chế thở, nuốt và ho”. Từ 01:05, tìm hai gối đo rồi so hai lần ép R03 và R10. Thử đoán bên nào chịu lực nhiều hơn.',
   photos:'Bấm vào một ảnh để phóng to. Hai mũi tên cho phép đổi góc chụp. Mở cảnh quay để xem từng bộ phận trước khi gá lên nộm.',
   sample:'17 nhịp nghĩa là 17 lần ép và nhả. Một người có thể thực hiện nhiều lần nên chưa biết có bao nhiêu người tập.',
   sensors:'Hai gối đo lực như hai chiếc cân. Các miếng chạm cho biết nơi có tiếp xúc. Còn một cảm biến theo dõi chuyển động.',
   hardware:'Đai giữ máy trên nộm. Khi bạn ấn tấm trên, hai gối bên dưới nhận lực. Mạch đọc chuyển tín hiệu đến hộp hiển thị.',
   gen:'TN03 đã vẽ phương án thử tiếp theo. Cần chế tạo và thử mới biết nó có hoạt động như dự tính không.',
   terms:'Tập trên một mô hình cơ thể gọi là nộm. Mỗi lần ấn rồi nhả là một nhịp. Gối đo là chỗ đỡ có cảm biến.',
   refs:'TN03 đọc hướng dẫn và bài nghiên cứu để chọn cách làm. Số liệu về M1 đến từ thử nghiệm trên nộm.',
   pt0:'Đế giống một cái nền. Dây đai giữ nền này trên bụng nộm để cụm đo ít xê dịch khi tập.',
   pt1:'Ngàm giữ các chi tiết ở đúng chỗ. Chốt giúp giới hạn quãng đường tấm ép có thể đi xuống.',
   pt2:'Hãy tưởng tượng đặt một tấm ván lên hai chiếc cân. Gối đo chính là hai chiếc cân đó, một bên trái và một bên phải.',
   pt3:'Đây là tấm bạn ấn vào. Nó truyền lực xuống hai gối đo bên dưới.',
   pt4:'Phần tròn trên dải mỏng giống một điểm báo chạm. Khi ấn vào đó, tín hiệu điện thay đổi.',
   pt5:'Mạch đọc biến tín hiệu rất nhỏ từ cảm biến thành con số. Cáp dẹt nối các phần điện tử với nhau.',
   pt6:'Hộp rời chứa bo xử lý và màn hình. Người hướng dẫn có thể đọc số mà không cần nhìn sát vùng đang ép.'
 };
 Object.assign(basic,{
   "m1": "Hãy hình dung một tấm ván đặt trên hai chiếc cân. M1 đọc cả hai cân nên biết lực dồn nhiều hơn về bên nào.",
   "m2": "Lúc ép mạnh nhất, lấy lực bên phải trừ lực bên trái, chia cho tổng hai lực rồi nhân với 13 mm. Dấu cộng là lệch phải, dấu trừ là lệch trái.",
   "m3": "Hai bên có thể chịu lực mạnh nhất vào hai lúc khác nhau. Để biết mỗi bên chịu bao nhiêu khi cả tấm bị ép mạnh nhất, phải đọc cả hai bên ngay lúc đó.",
   "m4": "Hai lần ép mạnh gần bằng nhau. Ở R03, bên phải chịu nhiều lực hơn, còn ở R10, bên trái chịu nhiều hơn.",
   "m5": "Bảng làm tròn từng số riêng. Vì thế, cộng hai số đã làm tròn ra 69,57 N, cao hơn 0,01 N so với tổng ghi trong bảng.",
   "m6": "Còn những cặp khác nữa. Trong 26 cặp có tổng lực chênh nhau tối đa 5 N, có 8 cặp gồm một nhịp lệch trái và một nhịp lệch phải.",
   "m7": "Lấy số đo lúc ép mạnh nhất của mỗi nhịp rồi tính trung bình, ta được 80,12 N. Nhịp nhẹ nhất đạt 55,29 N, nhịp mạnh nhất đạt 103,16 N.",
   "m8": "Chưa thể nói người tập đặt tay sai. Nếu máy gắn hơi nghiêng hoặc một bên nhạy hơn, số đo cũng có thể nghiêng về bên trái.",
   "m9": "Khi người tập nhả tay ở R09, số đo bên phải tụt xuống dưới 0. TN03 giữ lại nhịp này để mọi người có thể kiểm tra điều bất thường đó.",
   "m10": "Trong 5 giây bật Wi-Fi, số đo bên phải tụt dưới −0,9 N tới 48 lần. Khi tắt lại, 5 giây tiếp theo không có lần nào, nhưng cần thử thêm để biết nguyên nhân.",
   "m11": "Máy ghi gần 200 dòng mỗi giây, nhưng hai dòng liên tiếp có thể dùng lại cùng một số đo. Cần đếm số lần từng cảm biến thực sự gửi số mới.",
   "m12": "Chưa rõ vì sao R55 hiện hơn 120 N khi người thử nói chưa ép. Vì chưa biết máy lấy mốc 0 thế nào, TN03 chỉ dùng bản ghi này để minh họa cách tính.",
   "m13": "TN03 dùng 268 nhịp ngày 19/12 để tìm lỗi máy. Hai ngày sau, TN03 đo riêng 17 nhịp để xem lực dồn về bên nào.",
   "m14": "Các miếng cảm biến cho biết vùng nào có chạm. Một miếng báo số lớn hơn có thể do nó nhạy hơn, nên chưa thể nói chỗ đó bị ép mạnh hơn.",
   "m15": "Giống như dùng cân, trừ bì là chỉnh về 0 khi chưa đặt gì lên. Hiệu chuẩn là đặt vật đã biết khối lượng lên để kiểm tra và chỉnh cách máy đo.",
   "m16": "TN03 sẽ đặt cùng một tải nhiều lần để xem máy có báo đều không. Sau khi dùng 36 lần đo để chỉnh máy, TN03 sẽ dùng 12 lần đo khác để kiểm tra độ chính xác.",
   "m17": "TN03 muốn máy báo vị trí lệch không quá 2 mm so với vị trí đặt tải đã biết. Mục tiêu này vẫn chờ kiểm tra.",
   "m18": "TN03 mới đo xem chương trình AI mẫu chạy nhanh đến đâu, chưa đo xem nó nhận ra lỗi đúng bao nhiêu lần. Các cảnh báo hiện có dựa trên quy tắc viết sẵn.",
   "m19": "Chưa có số liệu cho thấy người học tiến bộ nhờ M1. TN03 dự định so sánh hai nhóm học viên, một nhóm được máy phản hồi khi tập và một nhóm không được phản hồi.",
   "m20": "80,12 N là mức trung bình của 17 lần ép thử trên nộm. Không dùng con số này để quyết định lực ép lên người.",
   "x1": "Hai thanh kim loại nằm trong khe giữa hai tấm mica chính là hai gối đo. Miếng tròn trên mặt tấm giúp nhận biết chỗ chạm.",
   "x2": "Mạch biến tín hiệu điện từ miếng cảm biến thành một con số gọi là mã ADC. Muốn biết lực ép, bạn hãy đọc cột F có đơn vị N.",
   "x3": "Lực cho biết bạn ấn mạnh đến đâu, còn áp suất cho biết mỗi phần diện tích chịu bao nhiêu lực. Cùng một lực, đầu ngón tay tạo áp suất lớn hơn lòng bàn tay vì chạm vào vùng nhỏ hơn.",
   "x4": "Dấu trừ trước số đo bằng mm nghĩa là lực dồn về bên trái. Dấu trừ trước số đo bằng N nghĩa là máy đang báo dưới mốc 0 và cần kiểm tra lại tín hiệu.",
   "x5": "Nếu ấn đều ở hai điểm đối xứng, máy cũng có thể báo lực nằm giữa. Chỉ nhìn con số đó thì chưa biết bàn tay chạm ở đâu.",
   "x6": "TN03 chọn 100 điểm cách đều để đồ thị dễ nhìn. Khi tính các con số bên dưới hình, TN03 vẫn dùng cả 5.998 mẫu.",
   "x7": "Bảng chỉ cho biết lúc mạnh nhất mỗi lần ép đạt bao nhiêu. Muốn tính thời gian, cần biết cả lúc bắt đầu ép lẫn lúc nhả xong.",
   "x8": "Trong Hình 12, P1 đến P3 chỉ là tên ba nhóm bản ghi cũ. Ba giai đoạn tập trong Hình 6 mới là kế hoạch.",
   "x9": "Một chiếc cân lần nào cũng báo thừa 1 kg thì đo rất đều nhưng vẫn sai. Muốn biết máy có đo đúng, hãy so với một vật đã biết khối lượng.",
   "x10": "Ngay cả khi không chạm vào máy, tín hiệu điện vẫn có thể dao động nhẹ. Chỉnh về 0 chỉ đặt lại mốc ban đầu nên số đọc đôi lúc vẫn nhích lên hoặc xuống.",
   "x11": "TN03 muốn xem lúc thêm tải đến 20 kg và lúc bớt tải còn 20 kg, máy có báo như nhau không. Cách thử này giúp kiểm tra cả lúc ép vào lẫn lúc nhả ra.",
   "x12": "Xếp 17 số đo từ nhỏ đến lớn rồi lấy số đứng thứ chín. Số ở giữa là 79,95 N của lần ép thứ 15.",
   "x13": "Độ lệch cho biết lực dồn sang trái hay phải bao xa. Độ lún cho biết tấm ép đi xuống bao sâu.",
   "x14": "Tìm cùng mã nhịp trong tệp CSV và Bảng 6 rồi so từng cột. Chẳng hạn, ở R01, số 30.29 trong tệp chính là 30,29 N ở cột lực bên trái của báo cáo.",
   "c1": "Hai lần ép mạnh gần như nhau vẫn có thể dồn lực sang hai bên khác nhau. M1 giúp bạn thấy bên nào chịu lực nhiều hơn và vùng nào trên nộm có chạm.",
   "c2": "Khi ép mạnh, màng đo cũ khó phân biệt được lực tăng thêm, còn thanh trượt dễ kẹt khi đẩy xiên. TN03 chuyển sang đo lực ở hai bên và dùng màng để nhận biết chỗ chạm.",
   "c3": "Bản tháng 11 cho một con số chung cho cả hai bên. Bản tháng 12 ghi riêng từng bên nên bạn biết lực dồn sang trái hay phải.",
   "c4": "Phiếu cắt chọn đế 140 mm và tấm ép 120 mm, cùng dày 5 mm. Có phương án đế 145 mm nên cần đo máy thật trước khi thay.",
   "c5": "Ngàm giữ tấm ép song song với đế. Bốn bu lông chặn tấm ép để nó không đi xuống quá xa.",
   "c6": "Không thể cộng hai số 50 kg để kết luận máy chịu được 100 kg. Khi ép lệch, một bên có thể phải chịu phần lớn lực.",
   "c7": "Mạch đọc có thể gửi lại số cũ trong lúc chờ số đo mới. Vì vậy, gần 200 dòng mỗi giây chưa chắc là gần 200 lần đo mới.",
   "c8": "FSR là màng mỏng giúp máy nhận ra chỗ nào có chạm. Bản tháng 12 có hai màng ở bụng, ba màng còn lại nằm ở lưng nộm.",
   "c9": "MPU6050 giúp theo dõi tấm ép chuyển động ra sao. Tín hiệu từng bị đứng nên TN03 chưa thể dựa vào đó để biết tấm ép lún bao sâu.",
   "c10": "Bản tháng 11 có bộ đo áp suất qua ống hoặc túi khí. Chỉ nhìn ảnh mạch đỏ thì chưa xác nhận được mã linh kiện hay độ chính xác của số đo.",
   "c11": "Đặt hộp màn hình bên ngoài giúp phần gắn trên bụng nộm mỏng hơn. Dây cáp dẹt đưa tín hiệu từ cụm ép về hộp.",
   "c12": "Dùng đai cố định cụm đo ở bụng nộm rồi mặc áo phủ. Bỏ tay khỏi tấm ép và dùng chức năng trừ bì để máy lấy lúc chưa ép làm mốc 0.",
   "c13": "Trong lần thử ngắn, số đo bên phải bớt dao động khi tắt Wi-Fi trên bo M1. TN03 dùng cáp USB để ghi lực và vẫn giữ Wi-Fi trên bo ở trạng thái tắt.",
   "c14": "780.000 đồng là dự toán tháng 11. Tổng 1.569.362 đồng gồm cả dụng cụ và vật tư dư. TN03 chưa xác định được giá một bộ M1.",
   "c15": "Theo dự toán tháng 11, hai dầm giá 90.000 đồng và đã nằm trong 235.000 đồng cho cảm biến cùng mạch đọc. Thêm 95.000 đồng vật tư cơ khí là 330.000 đồng.",
   "c16": "Có 15 ảnh chụp lịch sử mua hàng cho 23 đơn. Ảnh ghi tiền cuối đơn và tên cửa hàng, chưa thấy số hóa đơn thuế.",
   "c17": "Ảnh ngày 26/11 cho thấy màn hình đổi màu khi TN03 ép thử trên nộm. Ảnh xác nhận máy có phản hồi, còn độ chính xác cần kiểm tra riêng.",
   "c18": "TN03 dự kiến đặt vật có khối lượng đã biết lên tấm ép rồi so số đo với giá trị chuẩn. Sau đó, TN03 sẽ dịch vật sang hai bên để kiểm tra máy báo lệch bao nhiêu.",
   "u1": "Cắm cáp USB truyền dữ liệu, mở “Theo dõi” trên Chrome hoặc Edge ở máy tính rồi bấm “Kết nối USB”. Chọn đúng tốc độ, kiểu dữ liệu và cổng COM của M1.",
   "u2": "Với bản tháng 11, cắm cáp vào cổng USB-C ghi UART/COM. Trong Trình quản lý thiết bị của Windows, xem số COM nào vừa xuất hiện ở mục Ports (COM & LPT).",
   "u3": "Bản tháng 11 dùng tốc độ 921600 baud. Với bản hai kênh, hãy xem chương trình trên máy M1 đặt tốc độ bao nhiêu rồi chọn đúng số đó.",
   "u4": "Đai quá chặt có thể ép sẵn lên tấm đo. Chỉnh đai vừa đủ giữ máy, bỏ tay khỏi tấm rồi trừ bì và kiểm tra số đo có về gần 0 N không.",
   "u5": "Máy gửi một số đo lực thì chọn “Tổng lực”. Chỉ chọn hai kênh khi máy gửi riêng số đo bên trái và bên phải.",
   "u6": "Mỗi lần đo ghi một dòng, bắt đầu bằng thời gian tính theo mili giây. Sau đó ghi tổng lực hoặc lần lượt lực trái và lực phải, tính bằng niutơn (N).",
   "u7": "Bấm “Xem 5 dòng USB gần nhất” để xem máy có gửi số liệu không. Nếu trống, kiểm tra cáp và cổng COM, còn nếu chữ bị lỗi, kiểm tra tốc độ truyền.",
   "u8": "Mũi tên chỉ tổng lực hoặc lực từng bên, càng dài thì lực càng lớn ở cùng thời điểm. Chỉ lực dương mới có mũi tên khi tổng đạt ít nhất 1 N và không bên nào âm.",
   "u9": "Trước khi đóng trang, bấm “Dừng phiên” rồi “Lưu CSV”. Muốn xem lại, bấm “Mở CSV” và chọn tệp vừa tải về.",
   "u10": "Khi máy tính nhận hai lực qua USB, cho điện thoại dùng chung Wi-Fi với máy tính và mở “Ghép điện thoại” trên cả hai. Gửi riêng mã mời sang điện thoại rồi gửi mã trả lời về máy tính để kết nối.",
   "u11": "Bấm S để mở bài chiếu rồi đến trang 4 và chọn “Trạm đo USB”. Bấm “Slide” để quay lại bài nói.",
   "u12": "Vào “Theo dõi” và chọn “Phát 17 nhịp”. Hãy nói rõ đây là các đỉnh lực đã ghi trên nộm và khoảng cách thời gian giữa các nhịp chỉ để trình diễn.",
   "u13": "Nếu đã tải bản ZIP và máy có Python 3, bạn có thể mở trạm đo ngay trên máy khi mất mạng. Giải nén rồi làm theo mục cuối trang 3 của hướng dẫn kết nối USB.",
   "u14": "Trong “Cấu tạo”, chọn phiên bản rồi bấm vào bộ phận muốn xem. Bấm “Dự toán” để xem giá ước tính của bản tháng 11, trong đó một số món được tính chung."
});
 for(const [id,entry] of Object.entries(basic))byid[id].simple=entry;
 const filteredPairs=[];
 let closeCount=0;
 for(let i=0;i<orig.length;i++)for(const b of orig.slice(i+1)){
   const a=orig[i];
   if(Math.abs(Math.round(100*a.total)-Math.round(100*b.total))>500)continue;
   closeCount++;
   if(a.e*b.e<0)filteredPairs.push([a.id,b.id])
 }
 const sumForce=orig.reduce((s,a)=>s+a.total,0);
 for(const id of ['mean','m7'])byid[id].work=['Cộng 17 giá trị ở cột tổng lực của Bảng 6 được '+dec(sumForce)+' N.',dec(sumForce)+' / 17 ≈ '+dec(sumForce/17)+' N. Mỗi nhịp đóng góp một đỉnh lực.'];
 for(const id of ['pairs','m6'])byid[id].pairList=filteredPairs;
 byid.pairs.work=['Có 17 cách chọn nhịp đầu và 16 cách chọn nhịp còn lại. Bỏ thứ tự, ta có 17 × 16 / 2 = 136 cặp.','Giữ '+closeCount+' cặp chênh tổng lực không quá 5 N.','Trong đó có '+filteredPairs.length+' cặp mà hai độ lệch trái dấu. Chọn một cặp để đối chiếu.'];
 byid.swallow.why='Trong cảnh nuốt, miệng khép và lưỡi đẩy viên thức ăn về phía hầu. '+byid.swallow.why;
 const guide=makeM1Guide({all,byid,orig,readRows,fmt,adc});
 byid.pair=guide.rows([3,10]);
 const example=readRows([3,10]);
 for(const id of ['result','m4'])Object.assign(byid[id],{rows:example.rows,work:example.work,ids:[3,10]});
 for(const id of ['m9','m5','calc']){
  const r=readRows([id==='m9'?9:id==='m5'?10:3]);
  Object.assign(byid[id],{rows:r.rows,ids:r.ids,work:id==='calc'?r.work:[]});
 }
 function complete(item){
   if(!item)return null;
   const proof=window.M1_PROOF[item.proofKey||item.id]||{};
   const next={...proof,...item};
   if(item.id==='costLine')next.images=proof.images;
   const unique=new Map();
   for(const ref of [next.source,...(next.refs||[])]){
     if(!ref||unique.has(ref[1].split("?")[0])||ref[1].includes('assets/photos/'))continue;
     unique.set(ref[1].split("?")[0],ref)
   }
   if(next.rows)unique.set(table[1],table);
   next.refs=[...unique.values()];
   next.next=[...new Set(next.next||[])].filter(id=>byid[id]&&id!==next.id);
   return next
 }
 const topics=[
  ['Bắt đầu',['start','terms','throat','c1','method','result','origin','photos','photoSet','learn','refs','units','limits']],
  ['Cấu tạo',['hardware','sensors','x1','pt0','pt1','pt2','pt3','pt4','pt5','pt6',...Array.from({length:12},(_,i)=>'c'+(i+2)),'c17']],
  ['Đọc số liệu',['pair','calc','m1','m2','m3','m4','m5','m6','m7','m8','m9','m10','m11','m12','m13','m14','mean','pairs','x2','x3','x4','x5','x6','x7','x12','x13','x14']],
  ['Y khoa',['swallow','throat','signs','ageScope','modelEvidence','m20','limits','refs']],
  ['Kiểm chứng',['filterCheck','calibrationCheck','origin','sample','proof','webAI','c18','m15','m16','m17','m18','m19','m20','gen','x8','x9','x10','x11']],
  ['Chi phí',['orders','c14','d14','missingCost','toolsCost','c16','c15','u14','genCost','gen']],
  ['Sử dụng',Array.from({length:14},(_,i)=>'u'+(i+1))],
  ['Thể lệ dự thi',window.M1_EXTRA.filter(item=>item.contest).map(item=>item.id)]
 ];
 // CHAT UI
 const root=document.createElement('dialog');root.id='askM1';root.setAttribute('aria-labelledby','askTitle');document.body.append(root);
 const get=s=>root.querySelector(s);
 const button=(id,name)=>'<button type="button" data-question="'+id+'">'+text(name||byid[id].q)+'</button>';
 const mark='<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M6 3h12a3 3 0 013 3v9a3 3 0 01-3 3h-8l-6 4v-4a3 3 0 01-2-3V6a3 3 0 013-3zM7 8h9M7 12h5"/></svg>';
 root.innerHTML='<div class="askHead"><img src="assets/logo.svg" alt=""><div><h2 id="askTitle">Hỏi về M1</h2><p>Hồ sơ nghiên cứu TN03</p></div><button id="resetQA" type="button">Hỏi lại từ đầu</button><button type="button" id="exitQA" aria-label="Đóng hỏi đáp">'+icon('X')+'</button></div>'+
 '<div class="askBody"><aside class="askSide"><h3>Câu hỏi theo chủ đề</h3><div class="askTabs">'+topics.map(([t],i)=>'<button type="button" data-topic="'+i+'"'+(i===topics.length-1&&topics.length%2?' style="grid-column:1 / -1"':'')+'>'+t+'</button>').join('')+'</div><div id="askChoices"></div></aside>'+
 '<section class="askChat"><div id="askLog" role="log" aria-label="Hội thoại" aria-live="polite"></div>'+
 '<div class="askFoot"><div id="askMatches" hidden></div><form id="askForm"><input name="question" autocomplete="off" maxlength="900" aria-label="Nhập câu hỏi về M1" placeholder="Hỏi về M1, ví dụ “Máy đo thế nào?”" required><button type="submit" aria-label="Gửi câu hỏi">'+icon('ArrowRight')+'</button></form><small>Tra cứu từ hồ sơ và 17 nhịp gốc. Câu hỏi ở lại thiết bị của bạn.</small></div></section></div>';
 const log=get('#askLog'),input=get('input'),matches=get('#askMatches');
 function choose(i,expand=true){
   root.querySelectorAll('[data-topic]').forEach(b=>b.setAttribute('aria-pressed',String(i===+b.dataset.topic)));
   const side=get('#askChoices');side.innerHTML=topics[i][1].map(id=>button(id)).join('');
   side.scrollTop=0;
   get('.askSide').classList.toggle('expanded',expand);
 }
 function figures(rs){
  return '<div class="askNumbers">'+rs.map(r=>{
   let a=100*r.f1/(r.f1+r.f2);
   return '<div class="askNumeric"><div><b>'+r.id+'</b> &nbsp; '+dec(r.total)+' N <strong>'+signed(r.e)+' mm</strong></div><div class="askBar"><i style="width:'+a+'%"></i></div><div>Trái '+dec(r.f1)+' N <span>Phải '+dec(r.f2)+' N</span></div></div>'
  }).join('')+'<small>Trái và phải tại đỉnh lực · Độ lệch âm về trái, dương về phải · Bảng 6, ngày 21/12/2026</small></div>'
 }
 const pagePattern=/^docs\/(bao-cao|bc-tn03|ket-noi-m1)\.pdf#page=(\d+)$/;
 const bookInfo={'bao-cao':['Phụ lục IIIa',15],'bc-tn03':['BC-TN03',13],'ket-noi-m1':['Kết nối M1',3]};
 const groupTitle=id=>topics.find(([name,ids])=>ids.includes(id))?.[0]||'Hồ sơ TN03';
 const emphasize=s=>text(s).replace(/(R\d{2}\b|[+−]?\d[\d.]*,?\d*(?:\s(?:mm|N|kg|Hz|đồng|nhịp)\b|%))/g,'<strong>$1</strong>');
 function photoStrip(ids,hero=false){
   return '<div class="askPhotos'+(hero?' askHero':'')+'" data-album="'+text(ids.join(' '))+'">'+ids.map((id,i)=>{
     const p=photos[ph(id)];
     return '<button type="button" data-picture="'+i+'" aria-label="Phóng to ảnh '+text(p.title)+'"><img src="assets/photos/'+text(p.file)+'" alt="'+text(p.title)+'"><span>'+icon('ZoomIn')+text(p.title)+'</span></button>';
   }).join('')+'</div>';
 }
 function welcome(){
   bridge?.clear();guide.reset();input.value='';matches.hidden=true;choose(0,false);
   log.innerHTML='<div class="askWelcome"><span class="askTag">BẮT ĐẦU TÌM HIỂU</span><h3>Khi bạn ép lên nộm, M1 đo được gì?</h3><p>M1 giúp người học quan sát lực khi tập sơ cứu hóc dị vật trên nộm. Bạn có thể hỏi bằng lời của mình, xem ảnh máy thật và kiểm tra từng con số trong báo cáo.</p>'+
     photoStrip(['setup'],true)+'<div class="askStarters">'+button('start','M1 giúp gì cho người học?')+button('m20','Lực bao nhiêu là đủ?')+button('swallow','Khi nuốt, đường thở được bảo vệ thế nào?')+button('m18','AI đã chấm được chưa?')+button('pair','So sánh R03 với R10')+button('filterCheck','Nếu bỏ R09 thì sao?')+button('proof','Ai đã kiểm chứng?')+button('rules','Thể lệ ở đâu?')+'</div></div>';
   log.scrollTop=0;
 }
 function refLink([label,url],primary=false){
   const page=url.match(pagePattern),local=url.startsWith('#');
   const title=page?label+' · tr. '+Number(page[2]):label;
   return '<a href="'+text(url)+'" '+(local?'':'target="_blank" rel="noopener" ')+(page?'aria-haspopup="dialog" ':'')+'class="'+(primary?'askPrimary':'')+'">'+icon(page?'FileText':local?'ArrowRight':url.includes('.csv')?'FileSpreadsheet':'ExternalLink')+text(page&&/PDF \d+|tr\. \d+/.test(label)?label:title)+'</a>';
 }
 function evidence(it){
   const links=it.refs.slice(1).map(r=>refLink(r)).join('');
   return '<div class="askEvidence"><div class="askRefs"><b>Đối chiếu</b>'+refLink(it.refs[0],true)+'</div>'+
    (it.fact?'<p>'+emphasize(it.fact)+'</p>':'')+'</div>'+
    (it.images?.length?photoStrip(it.images):'')+
    (links?'<div class="askRefs moreRefs">'+links+'</div>':'');
 }
 function renderItem(it){
   let tag=it.tag||((it.rows?'Bảng 6':it.id==='costLine'?'Chi phí':groupTitle(it.id))+'  /  TN03');
   let work=it.work?.length?'<ol class="askWork">'+it.work.map(w=>'<li>'+text(w)+'</li>').join('')+'</ol>':'';
   if(it.pairList)work+='<div class="askPairs">'+it.pairList.map(ids=>'<button type="button" data-compare="'+ids.join(' ')+'">'+ids.join(' ↔ ')+'</button>').join('')+'</div>';
   const detail=it.detail==='why',why=it.why&&it.why!==it.answer&&it.why!==it.fact?'<p>'+text(it.why)+'</p>':'';
   const more=work||why?'<details '+(detail?'open':'')+'><summary>'+(work?'Xem cách tính từng bước':'Giải thích thêm và giới hạn')+'</summary>'+work+why+'</details>':'';
   return '<article data-answer="'+it.id+'"><div class="askTag">'+text(tag)+'</div><p>'+emphasize(it.answer)+'</p>'+
     (it.rows?figures(it.rows):'')+more+evidence(it)+'</article>';
 }
 function reply(query,known){
   if(known)bridge?.archive();
   else if(bridge?.handle(query,()=>complete(guide.resolve(query))))return;
   const msg=document.createElement('div');
   msg.className='askExchange';msg.innerHTML='<div class="askUser">'+text(query)+'</div>';
   matches.hidden=true;input.value='';get('.askSide').classList.remove('expanded');
   const provided=known?[query]:query.split(/[?;]+/).map(x=>x.trim()).filter(Boolean);
   const questions=provided.length===2&&!/^[a-zà-ỹ ]{0,16}$/i.test(provided[1])?provided:
     provided.length===2&&provided.every(q=>guide.resolve(q))?provided:[query];
   let it;
   for(const q of questions){
     it=complete(known||guide.resolve(q));
     if(it){
       guide.remember(it);
       msg.insertAdjacentHTML('beforeend',renderItem(it));
     }else{
       const suggestions=guide.ranked(q).filter(s=>s.score>.36).slice(0,3);
       msg.insertAdjacentHTML('beforeend','<article data-answer="unknown"><p>Mình chưa tìm thấy đủ căn cứ trong hồ sơ TN03 để trả lời'+(questions.length>1?' phần “'+text(q)+'”':' câu này')+'. Bạn có thể nêu tên bộ phận, một mã nhịp từ R01 đến R17 hoặc chọn câu gần nhất dưới đây.</p></article><div class="askFurther">'+(suggestions.length?suggestions.map(s=>button(s.item.id)).join(''):button('start')+button('origin')+button('limits'))+'</div>');
     }
   }
   if(it){
     const next=it.next.slice(0,3).map(id=>button(id)).join('');
     msg.insertAdjacentHTML('beforeend','<div class="askFurther"><b>Hỏi tiếp</b>'+next+'</div>');
     if(it.id!=='outside'){
       const more=document.createElement('div');more.className='askDeep';
       for(const [type,label] of [['simple','Nói dễ hiểu hơn'],['why',it.work?.length?'Tính thế nào?':'Giải thích kỹ hơn'],['source','Dựa vào đâu?']]){
         if(it.detail===type)continue;
         const btn=document.createElement('button');btn.textContent=label;btn.type='button';
         btn.addEventListener('click',()=>reply(label,guide.recap(it,type)));
         more.append(btn);
       }
       msg.querySelector('article:last-of-type').after(more);
     }
   }
   if(!log.querySelector('.askExchange'))log.replaceChildren();
   if(log.childElementCount>=30)log.firstElementChild.remove();
   log.append(msg);log.scrollTop=msg.offsetTop-10;
 }
 const viewer=document.createElement('dialog');
 viewer.id='askViewer';viewer.setAttribute('aria-labelledby','askViewTitle');document.body.append(viewer);
 const ctl=(k,ic,title)=>'<button type="button" aria-label="'+title+'" title="'+title+'" data-view="'+k+'">'+icon(ic)+'</button>';
 viewer.innerHTML='<div class="viewTop"><strong id="askViewTitle"></strong>'+ctl('smaller','ZoomOut','Thu nhỏ')+ctl('larger','ZoomIn','Phóng to')+ctl('close','X','Đóng minh chứng')+'</div>'+
 '<div class="viewCanvas" tabindex="0"><img alt=""></div><div class="viewBottom">'+ctl('back','ChevronLeft','Trang hoặc ảnh trước')+'<div><span></span><a target="_blank" rel="noopener">Mở PDF gốc</a></div>'+ctl('next','ChevronRight','Trang hoặc ảnh sau')+'</div>';
 const see=s=>viewer.querySelector(s),canvas=see('.viewCanvas'),image=see('img');
 let book,album,pos,count,scale;
 function zoom(n){
    scale=Math.min(4,Math.max(1,n));
    image.style.width=(100*scale)+'%';image.style.height=scale===1?'100%':'auto';
    see('[data-view=smaller]').disabled=scale===1;see('[data-view=larger]').disabled=scale===4;
 }
 function showEvidence(){
   const page=pos+1,photo=book?null:photos[ph(album[pos])];
   const title=book?bookInfo[book][0]+' · Trang '+page+' / '+count:photo.title;
   see('#askViewTitle').textContent=title;
   see('.viewBottom span').textContent=book?'Trang '+page+' trên '+count:photo.note;
   const anchor=see('.viewBottom a');
   anchor.hidden=!book;
   if(book)anchor.href='docs/'+book+'.pdf#page='+page;
   see('[data-view=back]').disabled=!pos;see('[data-view=next]').disabled=pos===count-1;
   image.alt=title;
   image.src=book?'docs/pages/'+book+'-'+String(page).padStart(book==='ket-noi-m1'?1:2,'0')+'.jpg':'assets/photos/'+photo.file;
   if(!viewer.open)viewer.showModal();
   zoom(1);canvas.scrollTo(0,0);
 }
 function handleEvidence(e,target){
   if(target.hasAttribute('data-picture')){
      book=null;album=target.closest('[data-album]').dataset.album.split(' ');pos=Number(target.dataset.picture);count=album.length;
   }else{
      const m=target.getAttribute('href')?.match(pagePattern);
      if(!m||e.ctrlKey||e.metaKey||e.shiftKey)return false;
      book=m[1];count=bookInfo[book][1];pos=Number(m[2])-1;
   }
   e.preventDefault();showEvidence();return true
 }
 function stepView(dir){
    if(pos+dir>=0&&pos+dir<count){pos+=dir;showEvidence()}
 }
 viewer.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();stepView(e.key==='ArrowRight'?1:-1)}
 });
 viewer.addEventListener('click',e=>{
    const action=e.target.closest('button')?.dataset.view;
    if(action==='close')viewer.close();
    if(action==='smaller'||action==='larger')zoom(scale+(action==='smaller'?-.5:.5));
    if(action==='back'||action==='next')stepView(action==='back'?-1:1);
    if(e.target===image)zoom(scale===1?2:1);
 });

 function openQA(){
  if(root.open)return;
  menu(false);root.showModal();if(innerWidth>740)input.focus({preventScroll:true});if(guide.memory.last){const last=log.lastElementChild;log.scrollTop=Math.min(log.scrollHeight,last.offsetTop-14)}
 }
 root.addEventListener('click',e=>{
  const target=e.target.closest('button,a');if(!target)return;
  if(handleEvidence(e,target))return;
  if(target.dataset.compare){reply('So sánh '+target.dataset.compare.replace(' ',' với '));return}
  if(target.id==='exitQA'){root.close();return}
  if(target.id==='resetQA'){welcome();return}
  if(target.hasAttribute('data-topic')){
    const reopen=target.getAttribute('aria-pressed')!=='true'||!get('.askSide').classList.contains('expanded');
    choose(+target.dataset.topic,reopen);return
  }
  if(target.hasAttribute('data-question')){
    const item=byid[target.dataset.question];reply(item.q,item);return;
  }
  if(target.matches('a[href^="#"]'))root.close()
 });
 root.addEventListener('keydown',e=>{if(e.key==='Escape'&&!matches.hidden){matches.hidden=true;e.preventDefault()}e.stopPropagation()});
 get('#askForm').addEventListener('submit',e=>{e.preventDefault();const v=input.value.trim();if(!v)return;reply(v);if(innerWidth<740)input.blur()});
 input.addEventListener('input',()=>{
   const q=input.value.trim();
   const items=!bridge?.online&&q.length>=3?guide.ranked(q).filter(r=>r.score>=.48).slice(0,3):[];
   matches.hidden=!items.length;
   matches.innerHTML=items.map(r=>button(r.item.id)).join('')
 });
 root.addEventListener('pointerdown',e=>{if(!e.target.closest('.askFoot'))matches.hidden=true;if(!e.target.closest('.askSide'))get('.askSide').classList.remove('expanded')});
 document.addEventListener('click',e=>{if(e.target.closest('[data-ask]'))openQA()});
 const routeQA=()=>{if(location.hash==='#hoi-dap')openQA();else if(root.open){viewer.close();root.close()}};
 window.addEventListener('hashchange',routeQA);
 root.addEventListener('close',()=>{if(location.hash==='#hoi-dap')history.replaceState(null,'',location.pathname+location.search+'#tong-quan')});
 document.querySelector('.openAsk').innerHTML=mark+'Hỏi về M1';
 const bridge=window.mountM1Chat?.({root,log,input,refLink,photoStrip,emphasize,reply,resetGuide:guide.reset});
 welcome();routeQA();
})();
