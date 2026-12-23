// A decision aid for a single observation. Hardware and simulated results stay
// separate in the calling view. Never infer a damaged part from a signal alone.
window.M1Repair=(()=>{
 'use strict';
 const points={
  all:['cụm đo và hộp điều khiển','Tách từng cụm để xác định nơi tín hiệu bị gián đoạn.'],
  usb:['cáp dữ liệu và cổng USB-C','Đối chiếu với cáp dữ liệu và cổng đã kiểm tra. Phân biệt lỗi cáp với lỗi ổ cắm.'],
  power:['nguồn, cáp USB và bộ ổn áp','Đối chiếu nguồn vào và VDD33 dưới tải. Kiểm tra độ chính xác của phép đo.'],
  esp:['bo điều khiển ESP32-S3','Kiểm tra nguồn, nhật ký khởi động và chương trình của bo.'],
  hx:['mạch đọc HX711','Đối chiếu nguồn, tín hiệu sẵn sàng và cáp từ hai gối đo.'],
  left:['gối trái F₁','Kiểm tra dây từ gối trái tới mạch đọc và đối chiếu với kênh phải.'],
  right:['gối phải F₂','Kiểm tra dây từ gối phải tới mạch đọc và đối chiếu với kênh trái.'],
  load:['hai gối đo lực','Đo riêng từng nhánh. Tổng lực chưa chỉ ra bên nào gặp lỗi.'],
  imu:['bo quán tính MPU-6050','Kiểm tra giắc, nguồn, địa chỉ và phản hồi của bo quán tính.'],
  fsr:['màng cảm biến chạm FSR','Kiểm tra đuôi màng, khe cắm và đáp ứng khi chạm đúng vị trí.'],
  idc:['cáp dẹt IDC','So lẫy giữ, hai đầu cáp trắng và bo nối. Đo thông mạch khi đã cách ly nguồn.'],
  tft:['màn hình TFT','Kiểm tra nguồn, đèn nền và cáp từ bo điều khiển tới mặt sau màn hình.'],
  alert:['còi báo','Xác minh phiên bản có bật còi, rồi kiểm tra dây và mạch điều khiển còi.'],
  pressure:['bo áp suất','Xác minh phiên bản có bo áp suất, rồi kiểm tra giắc, nguồn và tín hiệu.']
 };
 const candidates={
  usb:'cáp dữ liệu hoặc ổ USB-C',power:'cáp, nguồn hoặc bộ ổn áp',esp:'giắc hoặc bo ESP32-S3',
  hx:'dây, giắc hoặc bo HX711',left:'dây hoặc gối đo bên trái',right:'dây hoặc gối đo bên phải',
  load:'dây hoặc gối đo bị lỗi',imu:'giắc hoặc bo MPU-6050',fsr:'giắc hoặc màng FSR',
  idc:'cáp dẹt hoặc giắc IDC',tft:'cáp hoặc màn hình TFT',alert:'dây hoặc còi báo',
  pressure:'giắc hoặc bo áp suất'
 };
 const detail={IDC_IN:'đầu cáp dẹt phía mạch đọc',IDC_OUT:'đầu cáp dẹt phía hộp điều khiển',
  FSR_IN:'đuôi màng FSR phía trong',FSR_UP:'đuôi màng FSR phía trên'};
 const channels={left:'Gối trái',right:'Gối phải',inside:'FSR trong',up:'FSR lên',total:'Tổng lực',imu:'Bo quán tính'};
 const hazard={
  HIGH:'Điện áp báo về vượt mức khuyến nghị của mô-đun. Cần xác minh cả nguồn và phép đo.',
  HOT:'Cảnh báo quá nhiệt chưa xác định linh kiện nào đã hỏng.',
  OVER_CURRENT:'Quá dòng có thể xuất phát từ tải lớn hoặc dây bị chập.',
  OBSERVED:'Nóng bất thường hoặc có mùi khét là lý do dừng máy ngay cả khi USB vẫn có số.'
 };
 const own=(obj,k)=>Object.prototype.hasOwnProperty.call(obj,k);
 const external='Tắt M1 và ngắt mọi nguồn nếu an toàn. Chỉ quan sát dây USB ngoài vỏ.';
 const protect='Không mở hộp hoặc tự cắm dây bên trong. Báo kỹ thuật viên.';
 const none='Chưa có căn cứ thay linh kiện.';
 function guide(event){
  const e=Array.isArray(event)?{code:event[1],zone:event[2]}:event||{};
  const code=e.code;
  const [area,test]=own(points,e.zone)?points[e.zone]:points.all;
  const side=own(detail,e.part)?detail[e.part]:e.key==='inside'?detail.FSR_IN:e.key==='up'?detail.FSR_UP:area;
  const check='Kiểm tra '+side+'. '+test;
  const unit=own(candidates,e.zone)?candidates[e.zone]:'linh kiện';
  const replace='Chỉ thay '+unit+' nếu kỹ thuật viên xác nhận đúng bộ phận đó hỏng.';
  const result=(level,headline,basic,reason,tech=check,part=none)=>({level,headline,basic,reason,tech,replace:part});
  if(e.level==='danger'||e.level==='stop'||own(hazard,code)){
   return result('stop','Dừng sử dụng ngay',[
    'Có khói hoặc lửa, rời nơi nguy hiểm và gọi 114 tại Việt Nam từ nơi an toàn.',
    'Không chạm vào máy. Chỉ ngắt nguồn nếu an toàn. Dừng đọc USB không cắt điện.',
    'Không cấp điện lại trước khi kỹ thuật viên xác nhận an toàn.'
   ],own(hazard,code)?hazard[code]:'Có cảnh báo nguy hiểm. Không đợi quét lại.',
   'Cách ly nguồn. Kiểm tra dấu vết quá nhiệt và chập mạch tại '+side+'.'+(code==='HIGH'?' Xác minh điện áp VDD33 và mạch ổn áp.':''),replace)
  }
  switch(code){
   case 'LINK':case 'GAP':case 'EMPTY':
    return result('basic','Kiểm tra dây USB bên ngoài',[
     external,
     'Nếu dây rách, chân cắm cong hoặc ổ cắm lỏng, để máy tắt và báo kỹ thuật viên.',
     'Nếu mọi thứ nguyên vẹn, cắm chắc hai đầu cáp truyền dữ liệu. Chọn lại cổng M1. Nếu vẫn mất tín hiệu, báo kỹ thuật viên.'
    ],code==='EMPTY'?'Đã mở cổng nhưng chưa nhận được số đo. Cáp chỉ sạc không truyền dữ liệu.':'Mất dữ liệu cũng có thể do cáp hoặc cổng. Chưa đủ bằng chứng máy thiếu điện.',
    points.usb[1]+' Kiểm tra tốc độ truyền và nguồn nếu vẫn mất dữ liệu.',
    'Chỉ thay cáp nếu kỹ thuật viên xác nhận cáp hỏng. Dùng cáp truyền dữ liệu nếu dây cũ chỉ sạc.')
   case 'PORT':
    return result('basic','Kiểm tra quyền truy cập USB',[
     'Đóng ứng dụng khác đang đọc M1.',
     'Mở bằng Chrome hoặc Edge trên máy tính. Chọn Kết nối USB và cấp quyền cho đúng cổng M1.',
     'Nếu không thấy cổng, ghi lại thông báo và báo kỹ thuật viên.'
    ],'Ứng dụng khác có thể đang giữ cổng hoặc trình duyệt chưa có quyền.','Kiểm tra quyền cổng nối tiếp, trình điều khiển USB và loại cáp.')
   case 'MISSING':
    return result('basic',e.optional?'Đối chiếu kênh bổ sung':'Kiểm tra dữ liệu gửi về',[
     e.optional?'M1 vẫn gửi số đo cơ bản. Kiểm tra xem máy có bật kênh này trong chế độ hiện tại không.':
       'Dòng thiếu đã được bỏ qua. Đối chiếu định dạng đã chọn với dữ liệu máy gửi.',
     'Nếu lỗi lặp lại, lưu phiếu và gửi kỹ thuật viên. Không tự mở hộp hoặc cắm dây bên trong.'
    ],'Dữ liệu thiếu chưa chứng minh dây lỏng, giắc chưa cắm hay nguồn yếu.',
    'Đối chiếu '+(e.fields?.join(', ')||'các trường cần có')+' trong bản tin và cấu hình gửi. '+check)
   case 'FORMAT':
    return result('basic','Đối chiếu cài đặt kết nối',[
     'Kiểm tra đúng cổng M1, tốc độ truyền và định dạng theo hồ sơ máy.',
     'Nếu không biết cài đặt hoặc vẫn có lỗi, gửi thông báo cho kỹ thuật viên.'
    ],'Web chưa đọc được dòng dữ liệu. Chưa xác định lỗi dây.','Đối chiếu tốc độ baud, tiêu đề cột và định dạng từng dòng với chương trình trên bo.')
   case 'LOW':case 'BROWN':
    return result('tech','Tạm dừng và báo lỗi nguồn',[
     external,
     'Ghi lại nếu dây lỏng hoặc vỏ cáp hở. Không tăng điện áp hay tự đổi bộ nguồn.',
     'Gửi cảnh báo kèm thời điểm máy ngừng đo. Chờ kiểm tra nguồn trước khi dùng tiếp.'
    ],code==='BROWN'?'Bo từng báo sụt áp. Chưa biết điện áp đã xuống bao nhiêu.':'Điện áp thấp trên mô-đun có thể do nguồn, cáp hoặc tải. Đây chưa phải số đo điện áp cổng USB.',
    points.power[1],'Chỉ thay cáp, nguồn hoặc bộ ổn áp nếu kỹ thuật viên xác nhận chính bộ phận đó gây sụt áp.')
   case 'OPEN':case 'NO_ACK':case 'LOOSE':case 'SCREEN':
    return result('tech','Báo kỹ thuật viên kiểm tra '+side,[
     'Tạm dừng máy. Ngắt nguồn nếu an toàn.',
     'Ghi lại vị trí được đánh dấu trên hình. '+protect
    ],{OPEN:'Đường điện bị hở có thể do giắc lỏng, dây đứt hoặc mối hàn nứt.',
       NO_ACK:'Thiếu phản hồi cũng có thể do cấu hình hoặc nguồn cấp cho bo.',
       LOOSE:'Đầu cáp chưa vào hết khe có thể làm gián đoạn tín hiệu.',
       SCREEN:'USB vẫn có số chưa chứng minh màn hình được cấp điện.'}[code],
    check,code==='LOOSE'||code==='OPEN'?'Giắc lỏng có thể chỉ cần gài lại. Chỉ thay dây hoặc giắc khi kỹ thuật viên xác nhận hỏng.':replace)
   case 'FRESH':case 'CLOCK':case 'RESET':
    return result('tech','Tạm dừng ghi kết quả',[
     'Ghi lại lúc số đo ngừng đổi hoặc đồng hồ chạy lùi.',
     'Gửi thông tin cho kỹ thuật viên. Không dùng đoạn dữ liệu này để đánh giá lực.'
    ],{FRESH:'Có bản tin nhưng thiếu mẫu lực mới. Chưa thể kết luận hỏng gối đo.',
       CLOCK:'Máy có thể đang gửi lặp một bản tin.',
       RESET:'Đồng hồ lùi có thể do máy khởi động lại hoặc bộ đếm quay về đầu. Chưa đủ căn cứ báo thiếu điện.'}[code],
    check+' Đối chiếu mốc thời gian và chương trình gửi mẫu.')
   case 'STATIC':case 'DIP':case 'SHORT':
    return result('basic','Kiểm tra lại trên nộm',[
     'Chỉ thử nếu máy an toàn và không có cảnh báo khác.',
     code==='DIP'?'Để nộm đứng yên, bỏ hết tải trên tấm ép. Chọn Không tải trong 5 giây.':
      code==='SHORT'?'Chọn kênh máy có gửi. Giữ kết nối và làm theo hướng dẫn đủ 5 giây.':
      'Chọn '+(own(channels,e.key)?'kênh '+channels[e.key]:'đúng kênh')+'. Làm theo hướng dẫn trên nộm trong 5 giây.',
     'Nếu vẫn gặp tình trạng này, dừng thử và gửi cả hai kết quả cho kỹ thuật viên.'
    ],{DIP:'Gối phải có thể còn chịu tải, bị nhiễu hoặc lệch điểm không.',
       STATIC:'Giá trị đứng yên có thể do tác động chưa đúng vị trí.',
       SHORT:'Mẫu ít hoặc thiếu cột dữ liệu chưa chứng minh dây bị tuột.'}[code],
    code==='SHORT'?'Kiểm tra trường dữ liệu và khoảng cách giữa các mẫu.':check+(code==='DIP'?' Kiểm tra điểm không và nhiễu khi đã nhả tải.':''))
   case 'VARIED':case 'BASE':case 'VDD':
    return result('watch','Theo dõi thêm',[
     'Lưu kết quả để đối chiếu. Nếu máy vẫn có biểu hiện bất thường, báo kỹ thuật viên.'
    ],{VARIED:'Có thay đổi trong lần thử. Tín hiệu có thể chứa nhiễu.',
       BASE:'Lần thử không tải này chưa ghi nhận F₂ dưới −0,9 N.',
       VDD:'Điện áp chỉ phản ánh thời điểm lấy mẫu. Chưa đánh giá được toàn máy.'}[code])
   default:
    return result('watch','Chưa đủ dữ liệu để kết luận',[
     'Nếu máy nóng bất thường hoặc có mùi khét, dừng sử dụng. Có khói hoặc lửa, rời nơi nguy hiểm và gọi 114 tại Việt Nam.',
     'Nếu máy an toàn, chọn Quét qua USB. Ghi lại dấu hiệu để báo kỹ thuật viên nếu lỗi lặp lại.'
    ],'Chưa có cảnh báo rõ ràng. Web không xác nhận toàn bộ thiết bị an toàn.')
  }
 }
 return {guide}
})();
