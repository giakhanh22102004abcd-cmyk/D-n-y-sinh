// Local, evidence-based Q&A. Only the archived results feed the examples, even after an XLSX import.
(()=>{
 'use strict';
 const pdf=(n,title)=>[title+' · PDF '+n,'docs/bao-cao.pdf#page='+n],table=pdf(11,'Bảng 6'),stats=pdf(12,'Bảng 7'),formula=pdf(6,'Nguyên lý đo'),scope=pdf(13,'Giới hạn'),archive=['17 nhịp · CSV','data/bang-6.csv'],demo=['Thực nghiệm','#du-lieu'],model=['Mô hình 3D','#cau-tao'];
 const intro=[
 ['start','M1 là gì và dùng để làm gì?','m1|tn03|xin chào|chào bạn|giới thiệu|tôi chưa biết gì|người mới|đây là gì|dự án này làm gì|máy này là gì|mục đích|đề tài là gì|hiểu đề tài|bắt đầu từ đâu|m1 là cái gì|nói dễ hiểu|máy này có tác dụng gì|giải thích đề tài|tóm tắt','M1 gắn lên bụng nộm để quan sát lực khi tập sơ cứu hóc dị vật. Người hướng dẫn xem một lần ép mạnh bao nhiêu và lực dồn sang bên nào.','Hãy hình dung một tấm ván đặt trên hai chiếc cân. Ấn bên phải thì cân bên phải thường nhận nhiều lực hơn. M1 dùng hai gối đo dưới tấm ép theo nguyên lý đó. Mỗi lần ép rồi nhả là một nhịp.','3,6',['method','result','origin']],
 ['method','Từ lúc ấn tay đến khi có con số, máy đo thế nào?','cách đo|hoạt động|cơ chế|nguyên lý|quy trình|đo kiểu gì|làm sao đo|làm như thế nào|hai cái cân|đo cái gì|đo hoạt động thế nào','Tấm ép truyền lực xuống hai cảm biến gọi là gối đo. Mạch đọc tín hiệu bên trái và bên phải, bộ điều khiển gửi kết quả qua USB.','Gá thiết bị lên nộm, bỏ tải và đưa số đọc về không. Trong mỗi nhịp, nhóm tìm thời điểm tổng lực lớn nhất. Hai giá trị trái và phải phải được đọc ở cùng thời điểm đó. Kênh tiếp xúc cho biết chỗ nào có chạm.','5,6,11',['units','result','calc']],
 ['result','Kết quả quan trọng nhất là gì?','kết quả|kết luận|kết quả nghiên cứu|tìm ra điều gì|cho thấy điều gì|lợi ích|đóng góp|điểm mới|tính mới|thấy gì|thành quả|đạt được gì|ý nghĩa đề tài','Hai lần ép có tổng lực gần nhau nhưng tải dồn về hai phía khác nhau. Ở R03 gối phải chịu 69,9% tải. Đến R10, tỉ lệ ấy chỉ còn 25,8%.','Ngày 21/12/2026 nhóm ghi 17 nhịp trên nộm. R03 đạt 64,62 N và R10 đạt 69,56 N. Tổng lực cách nhau 4,94 N, còn hai vị trí hợp lực quy đổi cách nhau 11,45 mm. Vẫn cần hiệu chuẩn từng kênh.','11,12,13',['pair','origin','limits']],
 ['origin','Số liệu này do ai đo, lấy từ đâu?','nguồn|minh chứng|lấy từ đâu|dữ liệu gốc|bằng chứng|kết quả ở đâu|số liệu lấy ở đâu|dựa vào đâu|ai đo|nguồn gốc|thông tin ở đâu|lấy thông tin ở đâu|có thật không|kiểm chứng|số liệu|số đo|đo ở đâu','Các số đo do nhóm TN03 báo cáo sau một lượt thử trên nộm ngày 21/12/2026, khi Wi-Fi trên bo đã tắt. Bảng 6 lưu 17 đỉnh lực từ R01 đến R17.','Mở Bảng 6 để kiểm tra từng cột, rồi xem Hình 13a và Bảng 7 để đối chiếu phép tính. Tệp CSV là bản trích 17 đỉnh. Muốn kiểm tra việc tìm đỉnh từ đầu cần nhật ký tín hiệu liên tục. Tư liệu đang công bố chưa kèm nhật ký đó.','11,12',['pair','proof','limits']],
 ['units','Đọc N, mm, F₁, F₂ và eₓ thế nào?','đơn vị|niutơn|newton|n là gì|mm là gì|ký hiệu|f1 là gì|f2 là gì|e là gì|đọc số|đọc bảng|từ viết tắt|đọc biểu đồ|đọc kết quả','N là niutơn, đơn vị đo lực. F₁ là lực bên trái và F₂ là lực bên phải. Tổng hai lực là F. Độ lệch eₓ tính bằng milimét (mm).','Hãy lấy giữa tấm ép làm mốc 0. Dấu cộng chỉ phía phải, dấu trừ chỉ phía trái. eₓ là vị trí quy đổi của lực tổng hợp trên trục ngang. Cần phép đo khác để xác định chính xác vị trí của tay.','6,11,12',['calc','pair','limits']],
 ['calc','Tại sao có số 13 và công thức tính độ lệch?','tính lực|tính độ lệch|công thức|cách tính|tính thế nào|tính toán|số 13|13 mm|mômen|mô men|tâm áp lực|hợp lực là gì|lệch trái phải','Hai gối cách nhau 26 mm và đặt đối xứng nên mỗi bên cách tâm 13 mm. Khi tấm gần cân bằng, lấy lực phải trừ lực trái, chia cho tổng lực rồi nhân 13 mm.','Với R03, 13 × (45,14 − 19,48) / 64,62 ≈ +5,16 mm. Hai bên bằng nhau thì hiệu bằng 0. Khi tổng lực gần 0, phép chia dễ khuếch đại nhiễu nên tránh diễn giải độ lệch lúc nhả tay.','6,12',['pair','units','origin']],
 ['limits','Đã chứng minh người tập làm đúng hay an toàn chưa?','hạn chế|giới hạn|an toàn|ép bao nhiêu là đúng|tốt hay xấu|tập đúng|chữa bệnh|bệnh nhân|người thật|hiệu quả|cấp cứu|lực chuẩn|đạt hay không|chính xác không|ứng dụng thực tế|thực hành trên người','Chưa. M1 cung cấp số liệu cơ học trên nộm. Loạt đo này chưa xác định được ngưỡng lực an toàn, mức tiến bộ của người tập hay hiệu quả sơ cứu trên người.','Hai kênh có thể khác độ nhạy và đế có thể bị lệch. Cần hiệu chuẩn riêng, kiểm tra vị trí bằng phép đo độc lập rồi mới nghiên cứu khả năng đánh giá kỹ năng. Chỉ dùng nguyên mẫu để học trên nộm có hướng dẫn.','3,12,13',['proof','result','origin']],
 ['proof','Có ai xác nhận độc lập kết quả không?','ai xác minh|ai xác nhận|kiểm chứng độc lập|bệnh viện|giấy xác nhận|đã nghiệm thu|công nhận|độ tin cậy|chuyên gia|nghiệm thu|ai chứng minh|tác giả|ai làm|nhóm nào','Nguồn trực tiếp là báo cáo của nhóm TN03. Tài liệu công khai hiện có chưa đủ để kết luận một đơn vị độc lập đã xác nhận độ chính xác của máy.','Bạn có thể tính lại từ 17 dòng ở Bảng 6. Muốn xác nhận độ chính xác còn cần tải chuẩn, phép thử độc lập và biên bản có kết quả. Danh mục biểu mẫu trong mục Tiến độ chỉ giúp theo dõi công việc.','11,13',['origin','limits','result']],
 ['pairs','Vì sao so sánh 136 cặp lại còn 8 cặp?','136|26 cặp|8 cặp|mốc 5 n|lọc cặp|tiêu chí chọn cặp|chọn hai nhịp|chọn cặp|chọn ví dụ','Từ 17 nhịp, ghép hai nhịp khác nhau được 17 × 16 / 2 = 136 cặp. Có 26 cặp chênh tổng lực tối đa 5 N. Trong số đó, 8 cặp có độ lệch trái dấu.','Mốc 5 N do nhóm chọn sau khi đo để so sánh. Một nhịp có thể thuộc nhiều cặp. Vì vậy 8/26 chỉ mô tả loạt đo này và chưa cho biết xác suất ở người học khác.','11,12',['pair','origin','limits']],
 ['mean','Nhịp nào mạnh nhất, yếu nhất và trung bình bao nhiêu?','mạnh nhất|cao nhất|yếu nhất|lớn nhất|nhỏ nhất|thấp nhất|bao nhiêu niutơn|trung bình|80,12|thống kê|trung vị|độ lệch chuẩn lực','Tổng lực cao nhất là 103,16 N ở R02, thấp nhất là 55,29 N ở R17. Trung bình 17 giá trị là 80,12 N.','Bảng 7 giữ cả R09. Trung vị là 79,95 N. Độ lệch chuẩn của tổng lực là 12,25 N khi chia cho 17. Độ phân tán giữa các lần ép khác nhau chưa cho biết máy lặp lại chính xác đến đâu ở cùng một tải.','11,12',['origin','units','limits']],
 ['learn','Học theo thứ tự nào để hiểu đề tài?','tự học|hướng dẫn học|học thế nào|lộ trình học|học trên web|đọc ở đâu|thuyết minh|xem phim|xem video|tài liệu tham khảo|phản biện','Xem đoạn phim từ máy thật đến kết quả, chọn một cụm 3D để tìm chi tiết tương ứng trong ảnh, rồi thử giải thích R03 và R10 trước khi xem lời giải.','Mốc 00:19 cho thấy các lớp. Từ 00:37 là chốt M5 của bản tháng 11. Đến 01:25, phim so sánh hai nhịp đo tháng 12. Bạn có thể tự kiểm tra lại bằng các câu hỏi phản biện.','5,11',['start','method','pair']]
 ].map(([id,q,k,answer,why,p,next])=>({id,q,keys:k.split('|'),answer,why,next,refs:p.split(',').map(n=>pdf(n,'IIIa')).concat(id==='learn'?[['Phim 01:47','media/m1-3d.mp4?v=film107'],['Luyện phản biện','luyen-tap.html']]:id==='origin'?[archive]:['start','method'].includes(id)?[model]:[demo])}));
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
  return {id:'rows',ids,q:b?'So sánh '+a.id+' với '+b.id:a.id+' đo được gì?',refs,rows:ids.map(row),
   answer:b?'Tổng lực chênh '+dec(Math.abs(b.total-a.total))+' N. Hai vị trí hợp lực cách nhau '+dec(delta)+' mm, '+(a.e*b.e<0?'ở hai phía của tâm.':'cùng về phía '+loc(a)+'.'):one(a)+' Gối phải chịu '+dec(a.f2*100/a.total,1)+'% tải.',
   why:ids.map(row).map(r=>ratio(r)+note(r)).join(' ')+(b?' Lấy hiệu tuyệt đối của hai độ lệch để tính khoảng cách.':' Mỗi gối cách tâm 13 mm. Độ lệch xấp xỉ 13 × (lực phải − lực trái) / tổng lực. Các kênh còn chờ hiệu chuẩn riêng.')+rounding(ids.map(row)),
   next:['calc','pairs','limits']};
 }
 const partsQA=PART_FACTS.dec.map((p,i)=>({
   id:'pt'+i,q:decemberParts[i][0]+' có cấu tạo và chức năng gì?',
   keys:[['đế','đế và đai','dây đai','đế mica'],['ngàm','bu lông','ốc vít','chốt','m5'],['gối đo','gối là gì','load cell','cảm biến lực','hai gối','dầm đo lực'],['tấm ép','tấm mica','tấm nhận lực','vật liệu tấm ép'],['FSR','cảm biến chạm','cảm biến tiếp xúc','màng cảm biến'],['mạch đọc','cáp dẹt','đường dây','bo mạch đọc'],['ESP32','ESP32 S3','màn hình','hộp điều khiển','mạch điều khiển','TFT']][i],
   answer:p.fn+' '+p.build,why:p.material+' '+p.spec+' '+p.price,refs:[pdf(4,'Thiết kế'),pdf(5,'Ảnh nguyên mẫu'),['Ảnh cận cảnh','assets/photos/'+studyParts[i].photos[0]+'.webp'],model],next:['c3','c14','method']
 }));
 const extra=[
 {id:'schedule',q:'Nhóm cần chuẩn bị gì trước ngày thi?',keys:['lịch thi','ngày thi','cuộc thi','hạn nộp','việc còn lại','tiến độ','tổng duyệt','nộp sở','chữ ký','còn việc gì','còn thiếu gì'],answer:'Theo lịch chuẩn bị của nhóm, cần hoàn tất hồ sơ và lưu xác nhận nộp trước 17 giờ ngày 24/12/2026. Dự kiến thi ngày 10/01/2027.',why:'Từ 25/12 đến 05/01 chạy thử thiết bị. Chốt poster trước 05/01 và bài nói trước 07/01. Tổng duyệt ngày 08/01, kiểm tra hậu cần ngày 09/01. Dấu kiểm trên trang do từng người tự lưu.',refs:[['Lịch và biểu mẫu','#tien-do'],['Bảng tiến độ','data/TN03.xlsx']],next:['u11','u1','u12']},
 {id:'photos',q:'Ảnh gốc và video của máy thật ở đâu?',keys:['hình thật','video thực tế','video máy thật','phim thật','ảnh thực tế','ảnh thật','ảnh gốc','hình ảnh','video gốc'],answer:'Bộ ảnh và cảnh quay cho thấy cụm ép, mạch đọc, cáp dẹt và hộp điều khiển của nguyên mẫu. Trong phần Đối chiếu với máy thật, chọn từng cụm để so với mô hình có thể xoay.',why:'Ảnh và phim cho phép kiểm tra hình dáng và bố trí. Kích thước lấy theo báo cáo từng phiên bản. Chi tiết ren và đường dây trên mô hình được minh họa theo ảnh.',refs:[['Cảnh quay nguyên mẫu','media/nguyen-mau.mp4'],pdf(5,'Ảnh Hình 3'),model],next:['hardware','learn','c17']},
 {id:'author',q:'Ai thực hiện đề tài TN03?',keys:['tên tác giả','nhóm tác giả','ai làm ra','ai làm đề tài','ai chế tạo','của ai','người thực hiện','tác giả'],answer:'Tài liệu công khai ghi mã dự án TN03 trong cuộc thi khoa học kỹ thuật dành cho học sinh trung học. Bản công khai không nêu tên từng người thực hiện.',why:'Các kết quả gắn với nhóm nghiên cứu TN03. Tên tài khoản lưu mã nguồn không đủ để xác định học sinh, người hướng dẫn hoặc đơn vị xác nhận.',refs:[pdf(1,'Bìa báo cáo'),pdf(3,'Đề tài')],next:['origin','proof','refs']},
 {id:'sample',q:'17 nhịp có đủ để kết luận không?',keys:['cỡ mẫu','đủ mẫu','17 nhịp đủ không','bao nhiêu người','mẫu nhỏ','bao nhiêu học sinh','đối tượng thử nghiệm'],answer:'17 lần ép đủ để chỉ ra ví dụ hai nhịp có tổng lực gần nhau nhưng lệch về hai phía. Số lần ép chưa cho biết số người tham gia hay mức tiến bộ của người học.',why:'Các nhịp nằm trong cùng loạt thử trên nộm. Một nhịp còn có thể xuất hiện trong nhiều cặp so sánh. Để đánh giá hiệu quả huấn luyện cần thử nghiệm có người học và tiêu chí độc lập.',refs:[table,stats,scope],next:['pairs','proof','limits']},
 {id:'sensors',q:'Có bao nhiêu cảm biến trên M1?',keys:['mấy cảm biến','số cảm biến','cảm biến nào','bao nhiêu cảm biến'],answer:'Bản tháng 12 ghi riêng hai gối đo lực và năm vùng cảm biến tiếp xúc. Hai vùng ở bụng và ba vùng ở lưng. Cụm ép 3D chỉ hiển thị các vùng ở bụng.',why:'Hai gối cho biết tải mỗi bên. Các màng tiếp xúc cung cấp tín hiệu chạm. Đây là các kênh liên quan đến phép thử, chưa phải danh sách mọi linh kiện điện tử trên máy.',refs:[pdf(4,'Cấu tạo'),pdf(5,'Hình 3'),pdf(9,'Kiểm tra')],next:['pt2','pt4','c3']},
 {id:'hardware',q:'M1 gồm những bộ phận nào?',keys:['linh kiện','cấu tạo','cấu trúc','bộ phận','thành phần','chi tiết máy','vật liệu','mô hình 3d','xoay','tách lớp','ráp lại'],answer:'Trên nộm có đế và đai, ngàm và bu lông, hai gối đo, tấm ép, màng nhận biết tiếp xúc và mạch đọc. Cáp đi tới hộp điều khiển đặt ngoài.',why:'Đó là bảy nhóm trong mô hình tháng 12. Hãy chọn một nhóm để xem cạnh ảnh thật. Ba cảm biến ở lưng nằm ngoài cụm bụng. Một số đường dây, vị trí mạch và ren vít được dựng gần đúng theo ảnh.',refs:[pdf(4,'Thiết kế'),pdf(5,'Hình 3'),model],next:['pt2','pt4','c14']},
 {id:'gen',q:'Gen-2 đã chế tạo và thử nghiệm chưa?',keys:['gen 2','gen2','thế hệ 2','viên bi','bốn ray','buồng thử','tương lai','hướng phát triển','kế hoạch tiếp theo'],answer:'Gen-2 mới ở bước thiết kế buồng thử. Nhóm dự kiến so sánh thành phẳng với bốn ray, dùng chung viên bi và khung đỡ.',why:'Khe hở tính theo dung sai có thể xuống −0,035 mm, làm cấn bi. Khoảng 270.000–430.000 đồng là chi phí dự kiến cho buồng thử. Chưa có kết quả thực nghiệm Gen-2.',refs:[pdf(13,'Hình 14')],next:['c14','m16','m18']},
 {id:'terms',q:'Nộm, gối đo và một nhịp ép nghĩa là gì?',keys:['nộm là gì','nộm','ma nơ canh','gối đo là gì','nhịp là gì','một nhịp','nhịp ép là gì','hóc dị vật là gì','giải thích thuật ngữ'],answer:'Nộm là mô hình cơ thể dùng để tập. Một lần ép rồi nhả là một nhịp. Hai gối đo là hai bộ phận đỡ dưới tấm ép và ghi lực ở từng bên.',why:'Ở đây người học tập trên nộm trong tình huống giả định đường thở bị dị vật cản trở. R01 đến R17 đánh số các lần ép, chưa cho biết có bao nhiêu người tham gia.',refs:[pdf(3,'Mục tiêu'),pdf(5,'Hình 3'),table],next:['units','method','result']},
 {id:'refs',q:'Công trình nào là cơ sở tham khảo của dự án?',keys:['tài liệu tham khảo','nghiên cứu trước','cơ sở khoa học','bài báo','tác giả nào','dựa trên nghiên cứu nào','tài liệu y khoa','nguồn tham khảo'],answer:'Báo cáo nêu các hướng dẫn sơ cứu năm 2025 ở tài liệu [1] và [2]. Nhóm cũng tham khảo nghiên cứu về tâm áp lực và quá trình nhả lực khi ép ngực ở [17]–[21].',why:'Cần phân biệt nguồn cho ý tưởng thiết kế với nguồn của số đo. Các giá trị R01 đến R17 do nhóm TN03 ghi khi thử ép bụng trên nộm. Các bài tham khảo không kiểm định chính nguyên mẫu này.',refs:[pdf(14,'Tài liệu [1]–[17]'),pdf(15,'Tài liệu tiếp theo'),table,['Danh mục nguồn','#tai-lieu']],next:['origin','proof','limits']}
 ];
 const all=[...intro,...extra,...partsQA,...window.TN03_QA],byid=Object.fromEntries(all.map(x=>[x.id,x]));
 const pair=readRows([3,10]);byid.pair=pair;
 const normal=t=>String(t).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/wi[- ]fi/g,'wifi').replace(/(\d)[.,](?=\d)/g,'$1_').replace(/[^a-z0-9_]+/g,' ').replace(/\s+/g,' ').trim();
 const empty=new Set('toi em minh ban hay cho xin hoi ve duoc gi nhu nao the la voi mot vay tren toi nay tai sao khi ra thi da co bao nhieu cua hop giup no chua rat khong va de o tu gi do vi ma di nhe nho day minh muon lam may m1 tn03'.split(' '));
 const split=t=>Array.from(new Set(normal(t).split(' ').filter(k=>k&&!empty.has(k))));
 const vocab=new Map();
 all.forEach(i=>{i.forms=[i.q,...i.keys].map(normal).filter(Boolean);i.tokens=i.forms.map(split);new Set(i.tokens.flat()).forEach(k=>vocab.set(k,(vocab.get(k)||0)+1))});
 const weight=t=>Math.min(4.5,1+Math.log((all.length+1)/(1+(vocab.get(t)||0))));
 function ranked(q){
  const ts=split(q),sum=ts.reduce((s,w)=>s+weight(w),0);
  return all.map(item=>{
   let top=0;
   item.tokens.forEach((ks,j)=>{
    const exact=item.forms[j];
    if(q===exact){top=Math.max(top,j===0?4:3);return}
    const found=ks.filter(k=>ts.includes(k));if(!found.length||!sum)return;
    const value=found.reduce((s,w)=>s+weight(w),0);
    const coverage=value/sum,match=value/ks.reduce((s,w)=>s+weight(w),0);
    const phrase=(' '+q+' ').includes(' '+exact+' ')&&exact.length>=3;
    if(found.length===1&&(coverage<.27&&!phrase||found[0].length<2))return;
    top=Math.max(top,.68*coverage+.27*match+(phrase?.18:0)+Math.min(.13,.04*found.length));
   });
   return {item,score:top}
  }).sort((a,b)=>b.score-a.score)
 }
 const map=[
  [/\b(tac gia|ai lam|ai (da )?(thuc hien|che tao|thiet ke)|ten nhom|nhom nao)\b/,'author'],
  [/\b(anh that|anh goc|hinh anh|phim that|video that|video goc|video thuc te)\b/,'photos'],
  [/\b(17 nhip.*(du |it |thieu)|co mau|bao nhieu nguoi|bao nhieu hoc sinh|doi tuong thu)\b/,'sample'],
  [/\b(bao nhieu|may|so luong) (loai )?cam bien\b/,'sensors'],
  [/\b(cam bien gi|bo phan nao|cai gi) (dung de )?do luc\b/,'pt2'],
  [/\b(chip|vi dieu khien|esp32|bo xu ly)\b/,'pt6'],
  [/\b(usb|ket noi).*(khong (len|co|hien|chay|nhan)|dung yen|loi|that bai)/,'u7'],
  [/\b(ket noi|ghep|xem).*(dien thoai|di dong)/,'u10'],
  [/\b(baud|921600|toc do truyen)\b/,'u3'],
  [/\b(ket noi|cam day|cam may|usb)\b/,'u1'],
  [/\b(du lieu|so lieu|nguon|ket qua) .*(tu dau|o dau|dau ra|lay dau)/,'origin'],
  [/\b(ket qua|ket luan|moi nhat|phat hien duoc gi)\b/,'result'],
  [/\b(an toan|tren nguoi|benh nhan|nguoi that|ep manh bao nhieu|luc chuan|cap cuu|chua benh|cuu nguoi)\b/,'limits'],
  [/\b(gen ?2|bon ray|buong thu)\b/,'gen'],
  [/\b(hoa don|gia.*(o dau|lay tu dau)|bao gia|chung tu|gia that)\b/,'c16'],
  [/\b(gia|tien|chi phi|du toan|780_?000|780 nghin|780k|kinh phi|bao nhieu dong)\b/,'c14'],
  [/\b(ai|tri tue nhan tao)\b.*(phan loai|huan luyen|chinh xac|hoc may|du bao|phat hien)|\btri tue nhan tao\b|^ai$/,'m18'],
  [/\b(ai (kiem|xac|chung|xay|lam|thuc hien|nghien cuu|kiem chung)|kiem dinh|benh vien|xac nhan|doc lap|chuyen gia)\b/,'proof'],
  [/(tai lieu tham khao|nguon tham khao|nghien cuu truoc|bai bao|co so khoa hoc)/,'refs'],
  [/\b(wifi|sut am|48 lan|nhieu am)\b/,'m10'],
  [/\b(136|26 cap|8 cap|5 n|chon cap)\b/,'pairs'],
  [/\b(268|19 12)\b/,'m13'],
  [/\b(14 nhip|14 17|82_4|7_8|vi sao lech trai)\b/,'m8'],
  [/\b(13 mm|cong thuc|tinh do lech|cach tinh ex|can bang momen)\b/,'calc'],
  [/\b(4_94|11_45|69_9|25_8|64_62|69_56)\b/,'pair'],
  [/\b(80_12|luc trung binh|nhip nao.*nhat|tong luc trung binh)\b/,'mean'],
  [/\b(nguon|du lieu goc|lay o dau|tu dau|dua vao dau|so lieu o dau|minh chung|bang chung|so lieu nay|co that|kiem chung)\b/,'origin'],
  [/(khong biet gi|chua biet gi|lan dau|la cau chuyen gi|gioi thieu|tom tat|bat dau tu dau|may nay lam gi|de tai nay la gi|^m1 la gi|^xin chao|^hello$|^chao$)/,'start']
 ];
 let previous=null;
 const recommend=(it)=>it.next||(it.id.startsWith('c')?['hardware','c14','c17']:it.id.startsWith('u')?['method','origin','learn']:['origin','pair','limits']);
 function find(raw){
  const q=normal(raw),prev=previous;
  if(!q)return null;
  if(prev&&/^(va |the |vay )?(nguon|nguon nao|nguon o dau|tu dau|tu dau ra|lay o dau|tai sao|vi sao|giai thich them|noi ro hon|dua vao dau|chi tiet hon|chi tiet|minh chung|bang chung|vi sao vay|cach tinh|cach tinh the nao|tinh the nao|ban tinh the nao|dua tren dau|con so (do|nay) (tu dau|o dau)|so (do|nay) (lay |co )?(tu dau|o dau)|lay dau ra|co chac khong|xem o dau|thong tin nay tu dau)( ra| the| vay| nua)?$/.test(q)){
   return {...prev,id:'detail',base:prev.base||prev,answer:(prev.base||prev).why,why:'Hãy mở '+prev.refs[0][0]+' bên dưới để đối chiếu với tài liệu.'}
  }
  if(prev&&/^(con )?(tiep|tiep theo|hoi tiep|cau tiep theo|ke tiep)$/.test(q))return byid[recommend(prev).find(id=>id!==prev.id)]||byid.result;
  const exact=all.find(i=>i.forms[0]===q);if(exact)return exact;
  if(/\br ?55\b/.test(q))return byid.m12;
  if(/\b(69_57|lam tron|chenh 0_01|le(ch)? 0_01)\b/.test(q))return byid.m5;
  if(/\b(r ?0?9|nhip (thu )?0?9|canh bao)\b/.test(q)&&/canh bao|loi|giu lai|bat thuong|nha|sut/.test(q))return byid.m9;
  const list=[...q.matchAll(/\b(?:r ?|nhip (?:so |thu )?)(\d{1,3})\b/g)].map(m=>+m[1]);
  const pairNums=q.match(/(?:r ?|nhip (?:so |thu )?|so sanh )(\d+) (?:va|voi|so voi|hay) (?:r ?|nhip (?:so |thu )?)?(\d+)\b/);
  if(pairNums)list.push(+pairNums[1],+pairNums[2]);
  const ids=[...new Set(list)];
  if(ids.length){
   if(ids.length>2||ids.some(n=>n<1||n>17))return {id:'outside',answer:'Bảng 6 có các mã từ R01 đến R17. Mỗi lần hãy chọn một hoặc hai nhịp để đối chiếu.',why:'Ví dụ, nhập “R03 và R10”. Bản ghi R55 thuộc lần thử khác.',refs:[table,archive],next:['pair','m12','m13']};
   if(/so sanh|so voi/.test(q)&&ids.length===1&&prev?.ids?.length===1&&ids[0]!==prev.ids[0])ids.unshift(prev.ids[0]);
   return readRows(ids);
  }
  if(/\b(an toan|tren nguoi|nguoi that)\b/.test(q))return byid.limits;
  if(q==='ai')return byid.m18;
  if(/\b(mua|gia) .*(cam bien|dam|linh kien|bo mach)/.test(q)&&!q.includes('tac gia'))return byid.c15;
  if(/\b\d{3,}\b/.test(q)&&!/(921600|115200|780000|2026|2027|1000|268|136|200|120|1536|711|6050|480|320|5998|461|402|780|450|330)/.test(q))return null;
  if(/\b(ngoai tuyen|mat mang|khong co mang|mat internet|offline)\b/.test(q))return byid.u13;
  if(/\b(so lieu|ket qua|con so|thong tin)( nay| do)? .*(tu dau|lay dau|dau ra)/.test(q))return byid.origin;
  const suggestions=ranked(q);
  if(suggestions[0].score>=3)return suggestions[0].item;
  for(const [rx,id] of map)if(rx.test(q))return byid[id];
  if(suggestions[0].score>=.615)return suggestions[0].item;
  return null;
 }
 const topics=[
 ['Bắt đầu',['start','terms','method','result','origin','photos','learn','refs','limits','proof','author','units']],
 ['Cấu tạo',['hardware','sensors','pt0','pt1','pt2','pt3','pt4','pt5','pt6','c2','c3','c4','c5','c6','c7','c8','c9','c10','c11','c12','c13','c17']],
 ['Số liệu',['pair','calc','m3','m5','m6','m7','m8','m9','m10','m11','m12','m13','m14','mean','pairs']],
 ['Kiểm chứng',['origin','sample','proof','c18','m15','m16','m17','m18','m19','m20','gen']],
 ['Chi phí',['c14','c15','c16','u14','gen']],
 ['Sử dụng',['schedule',...Array.from({length:14},(_,i)=>'u'+(i+1))]]
 ];
 const root=document.createElement('dialog');root.id='askM1';root.setAttribute('aria-labelledby','askTitle');document.body.append(root);
 const get=s=>root.querySelector(s);
 const button=(id,name)=>'<button type="button" data-question="'+id+'">'+text(name||byid[id].q)+'</button>';
 const mark='<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M6 3h12a3 3 0 013 3v9a3 3 0 01-3 3h-8l-6 4v-4a3 3 0 01-2-3V6a3 3 0 013-3zM7 8h9M7 12h5"/></svg>';
 root.innerHTML='<div class="askHead"><img src="assets/logo.svg" alt=""><div><h2 id="askTitle">Hỏi về M1</h2><p>Tra cứu trong hồ sơ TN03</p></div><button id="resetQA" type="button">Hỏi lại từ đầu</button><button type="button" id="exitQA" aria-label="Đóng hỏi đáp">'+icon('X')+'</button></div>'+
 '<div class="askBody"><aside class="askSide"><h3>Câu hỏi theo chủ đề</h3><div class="askTabs">'+topics.map(([t],i)=>'<button type="button" data-topic="'+i+'">'+t+'</button>').join('')+'</div><div id="askChoices"></div></aside>'+
 '<section class="askChat"><div id="askLog" role="log" aria-label="Hội thoại" aria-live="polite"></div>'+
 '<div class="askFoot"><div id="askMatches" hidden></div><form id="askForm"><input name="question" autocomplete="off" maxlength="320" aria-label="Nhập câu hỏi về M1" placeholder="Ví dụ, R03 khác R10 thế nào?" required><button type="submit" aria-label="Gửi câu hỏi">'+icon('ArrowRight')+'</button></form><small>Tra cứu cục bộ theo từ khóa và số đo gốc. Câu hỏi ở trên thiết bị này.</small></div></section></div>';
 const log=get('#askLog'),input=get('input'),matches=get('#askMatches');
 function choose(i,expand=true){
   root.querySelectorAll('[data-topic]').forEach(b=>b.setAttribute('aria-pressed',String(i===+b.dataset.topic)));
   const side=get('#askChoices');side.innerHTML=topics[i][1].map(id=>button(id)).join('');
   side.scrollTop=0;
   get('.askSide').classList.toggle('expanded',expand);
 }
 function welcome(){
  previous=null;input.value='';matches.hidden=true;choose(0,false);
  log.innerHTML='<div class="askWelcome"><span class="askTag">DỰ ÁN TN03 &nbsp; / &nbsp; TRÊN NỘM</span><h3>Hai lần ép gần bằng nhau.<br>Điều gì khác biệt?</h3><p>Thử hình dung một tấm ván đặt trên hai chiếc cân. Khi bạn ấn lệch sang phải, chiếc cân nào nhận nhiều lực hơn?</p><p>M1 dùng hai gối đo để tìm câu trả lời. Bạn có thể bắt đầu bằng một câu dưới đây hoặc gõ câu hỏi của mình.</p><div class="askStarters">'+button('start','M1 là gì?')+button('result','Nhóm tìm ra điều gì?')+button('origin','Số liệu này từ đâu?')+button('pair','So sánh R03 với R10')+button('limits','Đã kiểm chứng đến đâu?')+button('c14','Máy giá bao nhiêu?')+'</div></div>';
  log.scrollTop=0
 }
 function figures(rs){
  return '<div class="askNumbers">'+rs.map(r=>{
   let a=100*r.f1/(r.f1+r.f2);
   return '<div class="askNumeric"><div><b>'+r.id+'</b> &nbsp; '+dec(r.total)+' N <strong>'+signed(r.e)+' mm</strong></div><div class="askBar"><i style="width:'+a+'%"></i></div><div>Trái '+dec(r.f1)+' N <span>Phải '+dec(r.f2)+' N</span></div></div>'
  }).join('')+'<small>Tỉ lệ tải từng bên tại đỉnh lực · Bảng 6, ngày 21/12/2026</small></div>'
 }
 function reply(query,known){
  const item=known||find(query),msg=document.createElement('div');
  msg.className='askExchange';msg.innerHTML='<div class="askUser">'+text(query)+'</div>';
  matches.hidden=true;input.value='';get('.askSide').classList.remove('expanded');
  if(item){
   previous=item.base||item;
   const links=item.refs.map(([name,href])=>'<a '+(href.startsWith('#')?'':'target="_blank" rel="noopener" ')+'href="'+text(href)+'">'+icon(href.startsWith('#')?'ArrowRight':'ExternalLink')+text(name)+'</a>').join('');
   const next=recommend(previous).filter(id=>id!==previous.id&&byid[id]).slice(0,3);
   msg.innerHTML+='<article data-answer="'+item.id+'"><div class="askTag">TN03 &nbsp; / &nbsp; '+(item.rows?'BẢNG 6':item.id==='detail'?'GIẢI THÍCH':/^u\d/.test(item.id)?'HƯỚNG DẪN':'HỒ SƠ DỰ ÁN')+'</div><p>'+text(item.answer)+'</p>'+(item.rows?figures(item.rows):'')+'<details '+(item.id==='detail'?'open':'')+'><summary>'+(item.rows?'Xem cách tính':'Giải thích và giới hạn')+'</summary><p>'+text(item.why)+'</p></details><div class="askRefs"><b>Đối chiếu</b>'+links+'</div></article><div class="askFurther">'+next.map(id=>button(id)).join('')+'</div>';
  }else{
   const suggestions=ranked(normal(query)).filter(s=>s.score>.32).slice(0,3);
   msg.innerHTML+='<article data-answer="unknown"><p>Mình chưa tìm được câu trả lời đủ căn cứ trong hồ sơ TN03. '+(suggestions.length?'Bạn có muốn hỏi một trong những câu gần nhất dưới đây?':'Bạn có thể hỏi về thiết bị, cách đo hoặc một mã nhịp từ R01 đến R17.')+'</p></article><div class="askFurther">'+(suggestions.length?suggestions.map(s=>button(s.item.id)).join(''):button('start')+button('origin')+button('limits'))+'</div>';
  }
  if(!log.querySelector('.askExchange'))log.replaceChildren();
  if(log.childElementCount>49)log.firstElementChild.remove();
  log.append(msg);log.scrollTop=log.scrollHeight;log.scrollTop=Math.min(log.scrollTop,msg.offsetTop-15);
 }
 function openQA(){
  if(root.open)return;
  menu(false);root.showModal();if(innerWidth>740)input.focus({preventScroll:true});if(previous){const last=log.lastElementChild;log.scrollTop=Math.min(log.scrollHeight,last.offsetTop-14)}
 }
 root.addEventListener('click',e=>{
  const target=e.target.closest('button,a');if(!target)return;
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
   const q=normal(input.value);
   const items=q.length>=3?ranked(q).filter(r=>r.score>=.48).slice(0,3):[];
   matches.hidden=!items.length;
   matches.innerHTML=items.map(r=>button(r.item.id)).join('')
 });
 root.addEventListener('pointerdown',e=>{if(!e.target.closest('.askFoot'))matches.hidden=true;if(!e.target.closest('.askSide'))get('.askSide').classList.remove('expanded')});
 document.addEventListener('click',e=>{if(e.target.closest('[data-ask]'))openQA()});
 const routeQA=()=>{if(location.hash==='#hoi-dap')openQA();else if(root.open)root.close()};
 window.addEventListener('hashchange',routeQA);
 root.addEventListener('close',()=>{if(location.hash==='#hoi-dap')history.replaceState(null,'',location.pathname+location.search+'#tong-quan')});
 document.querySelector('.openAsk').innerHTML=mark+'Hỏi về M1';
 welcome();routeQA();
})();
