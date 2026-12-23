// Read only. Simulations never enter the measurement or alarm pipeline.
window.M1FaultPanel=(()=>{
 'use strict';
 const desk=document.getElementById('faultDesk'),safety=document.getElementById('faultSafety');
 const privateRoom='https://tn03-kiem-tra-m1.ai-fafe.chatgpt.site/phong-ky-thuat';
 const makeId=()=>crypto.randomUUID?.()||'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,k=>{const x=crypto.getRandomValues(new Uint8Array(1))[0]&15;return (k==='x'?x:(x&3)|8).toString(16)});
 const tickets=new Map();
 const health=Live.health,F=M1Faults,el=id=>desk.querySelector('#fd-'+id);
 const areas={
  all:['Toàn máy M1','Kiểm tra cụm đo trên nộm và hộp điều khiển.'],
  idc:['Cáp dẹt IDC','Theo cáp trắng từ mạch đọc qua bo nối xanh đến giắc trong hộp. So hai khe cắm, lẫy giữ và mép cáp.'],
  power:['Đường cấp nguồn','Kiểm tra nguồn ngoài, dây và cổng USB-C. Kỹ thuật viên kiểm tra tiếp mạch ổn áp và đường VDD33 trên bo ESP32-S3.'],
  usb:['Cổng USB-C','Kiểm tra hai đầu cáp, cổng trên máy tính và ổ USB-C trên bo. Cáp chỉ sạc có thể cấp điện nhưng không truyền dữ liệu.'],
  esp:['Bo ESP32-S3','Đối chiếu ổ USB, chân hàn và đầu cáp trên bo điều khiển.'],
  hx:['Mạch đọc HX711','Kiểm tra giắc từ gối đo vào HX711, nguồn của mạch đọc và cáp tín hiệu sang hộp.'],
  left:['Gối trái F₁','Theo dây từ đầu gối trái đến giắc trên mạch đọc. Kiểm tra vỏ bọc và vị trí dây đi qua mép đế.'],
  right:['Gối phải F₂','Theo dây từ đầu gối phải đến mạch đọc. Kiểm tra dây bị kẹp, đầu cắm lỏng và tải tì lên gối khi đã nhả tay.'],
  load:['Hai gối đo lực','Đối chiếu cả hai đầu dầm, giắc vào mạch đọc và tín hiệu tổng. Một kênh tổng không tách được bên lỗi.'],
  imu:['Bo quán tính MPU-6050','Theo bó dây từ bo quán tính đến mạch đọc. Kiểm tra giắc và các mối hàn ở cả hai đầu.'],
  fsr:['Cảm biến chạm FSR','Kiểm tra đuôi màng ở vị trí chạm, đoạn gập và ổ cắm trên mạch đọc.'],
  tft:['Màn hình TFT','Kiểm tra bó dây nhiều màu từ ESP32-S3 đến mặt sau màn hình, nhất là chỗ đi qua vỏ hộp.'],
  alert:['Còi báo','Kiểm tra đầu dây còi và mạch điều khiển còi. Vị trí trên hình chỉ là minh họa.'],
  pressure:['Bo áp suất · Bản tháng 11','Đối chiếu đầu nối bo áp suất và đầu còn lại ở hộp điều khiển của bản tháng 11.']
 };
 const cases={
  idc:['Giắc chưa cắm','LOOSE','idc','Đầu cáp dẹt tuột khỏi bo nối.'],
  power:['Thiếu điện','LOW','power','VDD33 chỉ còn 2,87 V khi máy hoạt động.'],
  heat:['Bo nóng','HOT','esp','Bo điều khiển nóng bất thường, có mùi khét.'],
  missing:['Thiếu số đo gối phải','MISSING','right','',['luc2_N'],false],
  missingfsr:['Mất dữ liệu FSR trên','MISSING','fsr','',['fsr_len'],true],
  brown:['Máy tự khởi động lại','BROWN','power','ESP32-S3 báo sụt áp trước khi khởi động lại.'],
  imu:['Cảm biến không phản hồi','NO_ACK','imu','Bo quán tính không phản hồi.'],
  left:['Gối trái đứng số','STATIC','left','F₁ không đổi khi thử trên nộm.'],
  right:['Nhiễu bên phải','DIP','right','Khi nhả tải, F₂ xuống dưới −0,9 N.'],
  hx:['Thiếu mẫu lực','FRESH','hx','Trong 2 giây, cờ mẫu mới luôn bằng 0.'],
  fsr:['Mất tín hiệu chạm','OPEN','fsr','Đường cảm biến FSR bị hở.'],
  tft:['Màn hình tối','SCREEN','tft','Máy vẫn gửi số đo nhưng màn hình tối.'],
  usb:['Mất kết nối','LINK','usb','Máy đột ngột ngừng truyền dữ liệu USB.'],
  alert:['Còi im','OPEN','alert','Đường dây của còi bị hở.'],
  pressure:['Mất dữ liệu áp suất','NO_ACK','pressure','Bo áp suất của bản tháng 11 không phản hồi.'],
  dung:['Đang đo rồi mất kết nối']
 };
 const caution='Dừng sử dụng. Không chạm vào bo hoặc mở hộp. Chỉ ngắt nguồn nếu an toàn. Có khói hoặc lửa, hãy rời nơi nguy hiểm và gọi 114 tại Việt Nam.';
 const powerCause='Nguồn không ổn định, sụt áp trên cáp hoặc giắc, tải tăng hay bộ ổn áp có vấn đề.';
 const heatCause='Chập mạch, quá dòng hoặc tiếp xúc kém có thể sinh nhiệt. Cần kiểm tra trực tiếp để xác định linh kiện hỏng.';
 const notes={
  LOOSE:'Đầu cáp chưa vào hết khe hoặc lẫy giữ bị tuột khiến tín hiệu từ cụm đo không đến hộp.',
  OPEN:'Giắc có thể lỏng, lõi dây đứt hoặc mối hàn nứt. Báo hở mạch chưa phân biệt được ba nguyên nhân này.',
  LOW:powerCause+' Dải màu xanh áp dụng cho nguồn mô-đun, không dùng để đánh giá điện áp ở cổng USB.',
  HIGH:'VDD33 được báo vượt 3,6 V. Cần kiểm tra đường ổn áp và độ chính xác của kênh đo.',
  BROWN:powerCause+' Thông báo brownout xác nhận đã có sự kiện sụt áp, chưa cho biết điện áp cụ thể.',
  HOT:heatCause,OBSERVED:heatCause,OVER_CURRENT:'Tải vượt mức hoặc dây bị chập có thể làm nóng giắc và hỏng bo. Cảnh báo quá dòng chưa chứng minh chip đã cháy.',
  NO_ACK:'Có thể mất nguồn cục bộ, lỏng giắc, sai cấu hình giao tiếp hoặc bo chưa khởi động.',
  STATIC:'Nếu đã tác động đúng vị trí, kênh có thể bị kẹt, dây lỏng hoặc dữ liệu bị làm tròn. Số đo đứng yên khi không tác động là bình thường.',
  DIP:'Có thể do nhiễu dây, lệch điểm không hoặc gối còn chịu tải. Mốc −0,9 N lấy từ loạt thử của M1, chỉ dùng khi không tải.',
  FRESH:'Máy vẫn gửi dữ liệu, nhưng chưa ghi nhận mẫu lực mới. Có thể mạch đọc bị gián đoạn hoặc chương trình chưa cập nhật cờ.',
  SCREEN:'Có thể thiếu nguồn ở màn hình, lỏng cáp hoặc chương trình chưa bật đèn nền.',
  PORT:'Cổng có thể đang được ứng dụng khác sử dụng hoặc chưa được cấp quyền. Đóng ứng dụng chiếm cổng và kiểm tra quyền Web Serial.',
  LINK:'Có thể do cáp rời, cổng USB, mất nguồn hoặc máy khởi động lại. Mất liên lạc không xác định được điện áp.',
  GAP:'Kiểm tra cáp, nguồn và chương trình gửi dữ liệu. Chưa có căn cứ xác định thiếu điện.',
  EMPTY:'Có thể chọn sai cổng, sai tốc độ baud hoặc máy chưa gửi dữ liệu. Cổng mở chưa chứng minh bo đã có đủ điện.',
  MISSING:'Vùng được đánh dấu là nơi cần kiểm tra. Thiếu dữ liệu chưa đủ để kết luận dây lỏng, chưa cắm hay thiếu điện.',
  FORMAT:'Đối chiếu tốc độ baud và định dạng CSV hoặc JSON. Dữ liệu sai định dạng chưa cho biết dây nào bị hỏng.',
  CLOCK:'Chương trình có thể đang lặp lại bản tin trước. Kiểm tra mốc thời gian t_ms tại trạm đo.',
  RESET:'Có thể máy vừa khởi động lại hoặc bộ đếm thời gian quay về đầu. Cần thêm báo sụt áp hoặc số đo nguồn để xác minh.',
  SHORT:'Cần ít nhất 10 mẫu khác thời điểm trải trên 4 giây, đúng trường dữ liệu và không gián đoạn. Thiếu trường trong bản tin chưa chứng minh giắc bị rời.',
  VARIED:'Biến thiên có thể do thao tác hoặc nhiễu. So với đồ thị khi nhả tay để kiểm tra lại.',
  BASE:'Chưa ghi nhận dấu hiệu âm sâu ở gối phải trong 5 giây này. Đây chỉ là một phép thử khi không tải.'
 };
 const tests={left:'Ấn nhẹ rồi nhả phía trái tấm ép trên nộm.',right:'Ấn nhẹ rồi nhả phía phải tấm ép trên nộm.',total:'Ấn nhẹ rồi nhả tấm ép trên nộm.',imu:'Nghiêng nhẹ nộm rồi đưa về vị trí ban đầu.',inside:'Chạm rồi nhả màng FSR phía trong trên nộm.',up:'Chạm rồi nhả màng FSR phía trên trên nộm.',idle:'Để nộm đứng yên và nhả hoàn toàn tấm ép.'};
 const coords={esp:[82.38,56.17],usb:[73.32,59.22],hx:[47.43,50.1],idc:[59.98,40.16],left:[19.22,39.35],right:[25.29,41.28],FSR_IN:[22.05,38.6],FSR_UP:[22.65,31.28],imu:[15.91,56.13],tft:[79.53,36.42],alert:[44.97,43.95]};
 const net=z=>({left:'load',right:'load',power:'usb'})[z]||z;
 const btn=(cmd,label,ic='',extra='')=>'<button type="button" data-fd="'+cmd+'" '+extra+'>'+(ic?icon(ic):'')+label+'</button>';
 const options=obj=>Object.entries(obj).map(([k,v])=>'<option value="'+k+'">'+(Array.isArray(v)?v[0]:v)+'</option>').join('');
 const hot=e=>e.level==='danger';
 const key=e=>[e.code,e.zone,e.part,e.key,e.fields?.join(','),e.optional].join('/');
 const fieldNames={
   luc_N:'Tổng lực',alpha_cop:'Vị trí hợp lực',co_mau_moi:'Cờ mẫu mới',
   fsr_trong:'Chạm hướng vào trong',fsr_len:'Chạm hướng lên',
   ax:'Gia tốc X',ay:'Gia tốc Y',az:'Gia tốc Z',gx:'Tốc độ góc X',gy:'Tốc độ góc Y',gz:'Tốc độ góc Z',
   ap_suat:'Áp suất',goc:'Góc',do_lun:'Độ lún',trang_thai:'Trạng thái'
 };
 const tag={observer:'Bạn ghi nhận',usb:'Dữ liệu USB',probe:'Thử trên nộm',esp:'Nhật ký ESP32-S3',firmware:'Bản tin từ bo',demo:'Tình huống minh họa'};
 let viewer3d=null,demo='',selected='',focus='',last='',whole=false,channel='',activeCase='',returnTo,visible=false;
 let incidentId='',incidentFocus='',recovered=0;
 let example=null;
 // Use a separate clock and detector for the demonstration. Nothing enters
 // Live, the USB buffer, a real repair ticket or a training record.
 function newExample(){
   const start=performance.now();
   let ms=0;
   const d=F.create(()=>ms);
   d.begin('usb');
   return ()=>{
     const elapsed=performance.now()-start;
     while(ms<=elapsed&&ms<2000){
       d.frame({t:ms,f1:11,f2:12});ms+=100
     }
     if(elapsed>=2000&&d.snapshot().active){
       d.line('#M1DIAG,1,OPEN,IDC_OUT');d.stop('lost')
     }
     return d.snapshot().interruption
   }
 }
 const trying=()=>demo==='dung'&&!example?.result;
 function layout(){
  desk.innerHTML=`
   <div class="fdRow fdTop"><div><button type="button" data-fd="close">${icon('ArrowLeft')} Trạm đo</button><h1 tabindex="-1">Kiểm tra lỗi M1</h1></div>
   <div class="fdModes">${btn('scan','Quét qua USB','usb')}${btn('demo','Mô phỏng lỗi','Box')}</div></div>
   <div id="fd-scan" class="fdRow">
    <div class="fdSignal"><strong id="fd-state"></strong><span id="fd-data"></span></div>
    <div class="fdRow">${btn('connect','Kết nối USB','usb','class="fdPrimary"')}${btn('end','Dừng đọc','Pause')}${btn('rescan','Quét lại','ScanLine')}${btn('stopOther','Dừng phát lại','Pause')}</div>
   </div>
   <div id="fd-demo" class="fdRow">
    <div class="fdRow">${Object.entries(cases).slice(0,3).map(([k,v],i)=>btn('case-'+k,v[0],['usb','Activity','TriangleAlert'][i])).join('')}
    <select aria-label="Chọn tình huống mô phỏng" id="fd-examples"><option value="" disabled>Tình huống khác</option>${options(Object.fromEntries(Object.entries(cases).slice(3)))}</select></div>
    <strong>Minh họa · Không phải kết quả USB</strong>
   </div>
   <details id="fd-fields" hidden><summary></summary><p>Các trường tùy chọn có thể để trống tùy cấu hình M1. Chưa đủ căn cứ để báo lỗi dây hay nguồn điện.</p><ul></ul></details>
   <div id="fd-break" role="alert" aria-atomic="true" hidden></div>
   <div id="fd-events" aria-label="Danh sách dấu hiệu"></div>
   <div class="fdGrid">
    <div class="fdScene">
     <div class="fdRow fdTitle"><h2 id="fd-title"></h2>${btn('whole','Toàn máy','Boxes')}</div>
     <div id="fd-canvas"></div>
     <div class="fdRow fdTools"><span id="fd-hint">${icon('Orbit')} Kéo để xoay</span><div>${btn('labels','Nhãn','Eye','aria-label="Chú thích 3D" title="Ẩn hoặc hiện chú thích" aria-pressed="true"')}${btn('out','','ZoomOut','aria-label="Thu nhỏ"')}${btn('in','','ZoomIn','aria-label="Phóng to"')}${btn('reset','','RotateCcw','aria-label="Đặt lại góc nhìn"')}</div></div>
    </div>
    <article id="fd-info" aria-live="polite"></article>
   </div>
   <div id="fd-probe"></div>
   <div class="fdBottom fdRow"><div>${btn('hazard','Báo nóng, khói hoặc mùi khét','TriangleAlert')}<small> Dừng đọc USB không ngắt điện.</small></div>
    <a href="docs/kiem-tra-loi.html" target="_blank" rel="noopener">${icon('BookOpen')} Căn cứ và giới hạn kiểm tra ${icon('ArrowUpRight')}</a></div>
   <div id="fd-emergency" hidden></div>
   <div id="fd-hand" class="fdRow">
    <div><h3 id="fd-label">Phiếu kỹ thuật</h3><p id="fd-explain"></p></div>
    <div class="fdRow">${btn('note','Xem phiếu','FileText')}${btn('ticket','Tải phiếu','Download','class="fdPrimary"')}<a id="fd-room" href="${privateRoom}" target="_blank" rel="noopener">Phòng kỹ thuật M1</a></div>
   </div>
   <div class="fdProof"><a href="docs/du-lieu-kiem-tra.html" target="_blank" rel="noopener">Hướng dẫn cho người mới và dữ liệu kiểm thử</a></div>`;
 }
 function fallback(zone,mode,part){
   const points=zone==='power'?['usb','esp']:zone==='load'?['left','right']:
     zone==='fsr'?(part==='FSR_IN'||part==='FSR_UP'?[part]:['FSR_IN','FSR_UP']):coords[zone]?[zone]:[];
   el('canvas').innerHTML='<div class="fdMap"><img src="assets/diagnostic-map.webp" alt="Vị trí các cụm M1">'+points.map(k=>'<i style="left:'+coords[k][0]+'%;top:'+coords[k][1]+'%;width:'+(k.startsWith('FSR_')?4.2:k==='left'||k==='right'?6:12)+'%;border-color:'+(mode==='heat'?'#ff5f57':'#ffcd65')+'"></i>').join('')+'</div>';
   el('hint').textContent=zone==='pressure'?'Sơ đồ tháng 12 · Không có bo áp suất':'Sơ đồ tĩnh · WebGL không khả dụng';
   el('hint').nextElementSibling.hidden=true
 }
 function aim(z,mode,part){
   const stamp=[z,mode,part,whole].join('-');if(stamp===focus)return;
   focus=stamp;el('title').textContent=areas[whole?'all':z][0];
   const b=desk.querySelector('[data-fd="whole"]');
   b.hidden=z==='all';b.innerHTML=whole?icon('Focus')+'Khoanh vùng':icon('Boxes')+'Toàn máy';
   if(viewer3d)viewer3d.show(whole?'all':z,whole?'view':mode,whole?'':part);
   else fallback(whole?'all':z,mode,part)
 }
 function references(z){
   const path=net(z),cfg=M1Circuits.paths[path];if(!cfg)return '';
   return '<div class="fdRef">'+
    '<button type="button" data-photo="'+ph(cfg.photo)+'"><img src="assets/photos/'+cfg.photo+'.webp" alt="">Ảnh thật</button>'+
    '<a target="_blank" rel="noopener" href="?mach='+path+'#cau-tao">Soi mạch '+icon('ArrowUpRight')+'</a></div>'
 }
 function selectedEvent(s){
   if(s.danger)return s.danger;
   if(demo==='dung'){
     if(trying())return null;
     return {...example.result.event,source:'demo'}
   }
   if(demo){
     const [,code,zone,summary,fields,optional]=cases[demo];
     if(code==='MISSING')return {...F.missingSignals(fields,optional)[0],source:'demo'};
     return {summary,code,zone,source:'demo',level:demo==='heat'?'danger':'check'}
   }
   if(s.probe&&!s.alerts.length)return {zone:F.targets[s.probe.key],code:'TEST',level:'info',source:'probe',summary:F.names[s.probe.key]+' · Đang lấy mẫu'};
   const events=entries(s);
   return events.find(e=>key(e)===selected)||s.interruption?.event||events[0]
 }
 function entries(s){
   const list=s.result&&!s.alerts.includes(s.result)?[...s.alerts,s.result]:s.alerts.slice();
   const rank={stop:3,tech:2,basic:1,watch:0};
   return list.sort((a,b)=>rank[M1Repair.guide(b).level]-rank[M1Repair.guide(a).level]||
    Number(b===s.interruption?.event)-Number(a===s.interruption?.event)||
    Number(a.code==='MISSING')-Number(b.code==='MISSING')||Number(!!a.optional)-Number(!!b.optional))
 }
 // A new interruption takes precedence over an older tab, demo or manual
 // camera angle. Once focused, leave the controls to the user.
 function followSignal(s){
   const p=s.interruption,id=p?[s.session,p.at,p.count].join('/'):'';
   if(!p){
    if(incidentId){selected='';recovered=s.active&&incidentId.startsWith(s.session+'/')?s.session:0}
    incidentId=incidentFocus='';
    return false
   }
   const target=key(p.event)+'/'+p.reason;
   if(id===incidentId&&target===incidentFocus)return false;
   incidentId=id;incidentFocus=target;whole=false;selected=focus=last='';recovered=0;
   if(!visible){open();return true}
   if(demo){
     demo='';example=null;
     const url=new URL(location.href);url.searchParams.set('kiemtra','1');history.replaceState(history.state,'',url)
   }
   if(viewer3d){
    viewer3d.setLabels?.(true);
    desk.querySelector('[data-fd="labels"]').setAttribute('aria-pressed','true')
   }
   return true
 }
 const breaks={LINK:'Mất kết nối USB',GAP:'Đã 2 giây chưa có số đo mới',FORMAT:'Không đọc được số đo mới',CLOCK:'Mốc thời gian trên M1 đứng yên',FRESH:'M1 ngừng cập nhật lực'};
 const when=p=>new Date(Date.now()-(performance.now()-p.at));
 function interruptionPanel(s){
   const p=s.interruption,box=el('break');
   if(demo==='dung'){
     box.hidden=false;box.classList.remove('stop');
     box.innerHTML=trying()?icon('Activity')+'<strong>Mô phỏng · M1 đang truyền số đo…</strong>':
       icon('TriangleAlert')+'<div><strong>Mô phỏng · Mất kết nối USB</strong><span>Sau '+example.result.count+' mẫu thử</span></div>'+btn('case-dung','Xem lại','RotateCcw');
     return
   }
   box.hidden=!!demo||!p;
   if(box.hidden){box.replaceChildren();return}
   const e=p.event;
   const title=areas[e.zone][0];
   const name=e.code!=='MISSING'&&e.target||title[0].toLocaleLowerCase('vi')+title.slice(1);
   const label=s.danger?'Đã dừng đọc để bảo đảm an toàn':e.code==='MISSING'&&p.reason==='FORMAT'?'Thiếu dữ liệu USB · '+e.fields.join(', '):breaks[p.reason];
   const t=when(p).toLocaleTimeString('vi-VN',{hour12:false});
   box.classList.toggle('stop',!!s.danger);
   box.innerHTML=icon('TriangleAlert')+'<div><strong>'+text(label)+'</strong><span>'+text(t)+' · Mẫu thứ '+p.count.toLocaleString('vi-VN')+'</span></div>'+
     (s.danger?'':btn('locate','Xem '+text(name),'Focus','title="Quay lại vùng trạm đề xuất"'))
 }
 function evidenceText(e){
   if(e.code==='LINK'||e.code==='GAP')return 'Kiểm tra cáp và cổng USB trước. Chưa có tín hiệu xác định ổ cắm nào bị lỗi hoặc máy có bị mất nguồn hay không.';
   if(e.code==='FRESH')return 'Các bản tin gần nhất báo chưa có mẫu lực mới. Cần kiểm tra đường đọc lực trước khi kết luận gối đo hỏng.';
   if(e.code==='FORMAT')return 'Trạm nhận được dữ liệu nhưng không giải mã được số đo. Kiểm tra tốc độ truyền và định dạng trước khi kiểm tra bo.';
   if(e.code==='CLOCK')return 'Nhiều bản tin lặp cùng một mốc thời gian. Cần kiểm tra chương trình gửi dữ liệu trên bo.';
   if(e.code==='BROWN'||e.code==='LOW')return 'Bo báo sụt áp gần lúc gián đoạn. Cần đo lại nguồn trên bo để tìm nguyên nhân.';
   if(e.code==='OPEN'||e.code==='NO_ACK')return 'Bo gửi cảnh báo này gần lúc tín hiệu dừng. '+notes[e.code];
   return ''
 }
 function meter(s,e){
   if(e.code!=='LOW'&&e.code!=='HIGH')return '';
   const mv=e.source==='demo'?2870:e.mv,old=e.source!=='demo'&&s.voltage?.stale;
   const percent=Math.min(100,Math.max(0,(mv-2700)/12));
   const label=mv<3000?'Dưới mức tối thiểu':'Trên mức tối đa';
   const gap=F.mvText(mv<3000?3000-mv:mv-3600);
   return '<figure class="fdMeter" aria-label="Điện áp VDD33 trên mô-đun ESP32-S3-WROOM-1">'+
    '<figcaption><b>'+label+' '+gap+'</b> · '+(e.source==='demo'?'Ví dụ':old?'Số đo cũ':'Bo báo')+'</figcaption>'+
    '<div aria-hidden="true"><i style="left:'+percent+'%"></i></div>'+
    '<small><span>3,0 V</span><span>3,3 V</span><span>3,6 V</span></small>'+
    '<a href="docs/kiem-tra-loi.html#nguon-dien" target="_blank" rel="noopener">Dải VDD33 của WROOM-1 '+icon('ArrowUpRight')+'</a></figure>'
 }
 function detail(s,e,z){
   if(trying())return '<span class="fdTag">'+icon('Play')+' Mô phỏng</span><h2>M1 đang đo lực</h2><p>Quan sát mô hình khi tín hiệu dừng. Trạm sẽ tìm cảnh báo gần nhất và chỉ vào vị trí cần kiểm tra.</p>';
   if(!e){
     const title=s.active?s.waiting?'Đang chờ mẫu đầu tiên':'Đang theo dõi tín hiệu':s.link==='stop'?'Đã dừng đọc USB':Live.running()?'Chưa quét phiên này':'Chưa kết nối M1';
     return '<span class="fdTag">'+icon('ScanLine')+' Quét trực tiếp</span><h2>'+title+'</h2>'+
      (!s.active&&Live.running()?'<p>Trạm chỉ quét trên máy tính nối trực tiếp với M1. Dừng phát lại hoặc kết thúc ghép nối trước khi đọc cổng USB.</p>':s.active?'<p>Trạm đang kiểm tra mốc thời gian, mẫu lực mới và các cảnh báo từ bo.</p>':
        '<p>Dùng Chrome hoặc Edge trên máy tính. Cắm cáp truyền dữ liệu rồi chọn <b>Kết nối USB</b>, đúng cổng M1 và tốc độ truyền.</p>')+
       '<div class="fdNote"><b>Khi thiếu dữ liệu</b><p>Trạm báo tên trường bị thiếu nếu nhận diện được và chỉ vùng cần kiểm tra trên mô hình. Khi mất kết nối hoặc sau 2 giây không có mẫu mới, trạm xem lại cảnh báo từ bo.</p></div>'+
       btn('case-dung','Xem thử M1 đang đo rồi dừng','Play','class="fdNext"')
   }
   let evidence=e.summary;
   if(e.code==='TEST')evidence+=' · '+s.probe.left+' giây';
   if(e.count!=null)evidence+=' ('+e.count+' mẫu)';
   let cause=notes[e.code]||tests[s.probe?.key];
   if(e.code==='LOW'&&e.source!=='demo'&&s.voltage?.stale)cause='Đây là số đo cũ. '+cause;
   let inspect=areas[z][1];
   if(e.part==='IDC_IN')inspect='Ưu tiên đầu IDC phía mạch đọc. '+inspect;
   if(e.part==='IDC_OUT')inspect='Ưu tiên đầu IDC phía hộp điều khiển. '+inspect;
   const g=M1Repair.guide(e);
   if(e.code==='TEST')return '<span class="fdTag">'+icon('Activity')+'Đang thử</span><h2>'+text(evidence)+'</h2><p>'+text(cause)+'</p>';
   const strong=!demo&&entries(s)[0],first=strong&&M1Repair.guide(strong);
   const blocked=first&&first.level==='tech'&&g.level==='basic';
   const steps=blocked?['Tạm dừng. Còn cảnh báo cần kỹ thuật viên kiểm tra. Xem phiếu đầy đủ trước khi tiếp tục.']:g.basic;
   const why=e.code==='MISSING'?notes.MISSING:
     demo==='dung'?'Đó là cảnh báo cuối cùng trước khi mất USB. Kỹ thuật viên cần kiểm tra giắc, lõi dây và mối hàn.':
     (s.interruption?.event===e||demo==='usb')&&!hot(e)?evidenceText(e):'';
   return '<span class="fdTag '+(hot(e)?'fdRed':g.level==='watch'?'':'fdAmber')+'">'+icon(hot(e)?'TriangleAlert':'Focus')+' '+tag[e.source]+'</span>'+
    '<h2>'+text(evidence)+'</h2>'+meter(s,e)+
    (why?'<p>'+text(why)+'</p>':'')+
    '<div class="fdAction '+g.level+'"><h3>'+text(blocked?'Cần kiểm tra thêm':g.headline)+'</h3><ol>'+steps.map(t=>'<li>'+text(t)+'</li>').join('')+'</ol></div>'+
    '<details class="fdMore"><summary>'+(why?'Chi tiết cho kỹ thuật viên':'Nguyên nhân và phần cần kiểm tra')+'</summary>'+(why?'':'<p>'+text(cause)+'</p><h3>Dành cho kỹ thuật viên</h3>')+'<p>'+text(g.tech)+'</p><p>'+text(inspect)+'</p><p>'+text(g.replace)+'</p></details>'+references(z)
 }
 function reportTicket(s,e){
   if(!demo&&s.kind!=='usb'&&!s.danger)return null;
   if((!demo&&s.probe)||trying())return null;
   const incident=demo?'demo/'+demo:'session/'+s.session+(s.interruption?'/'+s.interruption.at:'');
   if(!tickets.has(incident))tickets.set(incident,makeId());
   const ticket=M1Ticket.make(s,e,!!demo,tickets.get(incident),!demo&&s.interruption?when(s.interruption).toISOString():undefined);
   if(demo==='dung'){
    ticket.samples=example.result.count;
    ticket.events.push({code:'LINK',zone:'usb'})
   }
   return ticket
 }
 function handoff(s,e){
   const possible=!!(demo||s.kind==='usb'||s.danger)&&!s.probe&&!trying();
   for(const k of ['note','ticket'])desk.querySelector('[data-fd="'+k+'"]').hidden=!possible;
   el('label').textContent=demo?'Phiếu mẫu · Không dùng để sửa máy':'Phiếu cho kỹ thuật viên';
   el('explain').textContent=trying()?'Đang chạy thử…':possible?'Có mã dấu hiệu, thời gian và số đo nguồn nếu có. Bạn tự chọn người nhận.':'Kết nối USB hoặc mở mô phỏng để tạo phiếu. Không tự gửi dữ liệu.';
 }
 function handleTicket(s,action){
   const t=reportTicket(s,selectedEvent(s));
   if(!t){notify('Hãy đợi kết thúc phép thử.');return}
   if(action==='ticket'){download('M1-'+t.mode+'-'+t.id.slice(0,8)+'.json',JSON.stringify(t,null,2),'application/json');notify('Đã tải phiếu M1. Chưa gửi cho ai.');return}
   const note=M1Ticket.note(t);
   modal('Phiếu kiểm tra M1','<pre class="fdMemo">'+text(note)+'</pre><div class="actions"><button class="btn blue" id="fdCopy">Sao chép để báo kỹ thuật</button><button class="btn" id="fdTxt">Tải bản chữ</button></div><p>Chỉ gửi cho người phụ trách. Không tự tháo bo hoặc cấp điện thử khi có dấu hiệu nguy hiểm.</p>');
   document.getElementById('fdTxt').onclick=()=>download('M1-'+t.id.slice(0,8)+'.txt',note,'text/plain;charset=utf-8');
   document.getElementById('fdCopy').onclick=async ev=>{
    const b=ev.currentTarget;
    try{await navigator.clipboard.writeText(note);b.textContent='Đã sao chép'}catch{b.textContent='Hãy chọn Tải bản chữ'}
   }
 }
 function syncSafety(s){
   const head=document.getElementById('faultHead'),n=s.alerts.length;
   if(head&&head.dataset.total!==String(n)){
    head.dataset.total=n;head.innerHTML=icon(n?'TriangleAlert':'Focus')+(n?n+' dấu hiệu · Xem 3D':'Quét lỗi 3D')
   }
   const d=s.danger;
   if(d&&safety.hidden){
    safety.innerHTML='<div class="wrap"><div><b>'+text(d.summary)+'</b> Đã dừng đọc USB. Máy có thể còn điện. '+caution+'</div><button data-fault>Kiểm tra an toàn '+icon('ArrowRight')+'</button></div>';
    safety.hidden=false;demo='';example=null;last='';whole=false;
    if(visible){
      const u=new URL(location.href);u.searchParams.set('kiemtra','1');history.replaceState(history.state,'',u)
    }
   }else if(!d)safety.hidden=true
 }
 function probePanel(s){
  const box=el('probe');
  box.hidden=!!(demo||!s.active||s.danger||s.alerts.some(a=>a.source!=='probe'));
  if(box.hidden)return;
  const keys=s.mono?['total']:['left','right','idle','inside','up','imu'];
  if(!keys.includes(channel))channel=keys[0];
  const ID=keys[0]+channel+!!s.probe;
  if(box.dataset.test!==ID){
    box.dataset.test=ID;
    box.innerHTML='<div><h3>Thử trên nộm · 5 giây</h3><p>'+tests[channel]+'</p></div><div class="fdRow"><select aria-label="Chọn kênh thử" id="fd-channel" '+(s.probe?'disabled':'')+'>'+keys.map(k=>'<option value="'+k+'" '+(k===channel?'selected':'')+'>'+F.names[k]+'</option>').join('')+'</select>'+
      (s.probe?btn('cancel','Hủy thử','X'):btn('start','Bắt đầu','Play','class="fdPrimary"'))+'</div>';
  }
 }
 // Keep optional channels separate from actionable alerts. A deliberate
 // omission in a basic USB profile does not warrant a hardware check.
 function optionalFields(s){
   const box=el('fields'),items=!demo&&s.active&&!s.danger?s.optional||[]:[];
   const reported=new Set((s.missing||[]).flatMap(e=>e.fields));
   const names=items.filter(k=>!reported.has(k));
   const stamp=names.join(',');
   if(box.dataset.fields===stamp)return;
   box.dataset.fields=stamp;
   box.hidden=!names.length;
   if(box.hidden)box.open=false;
   box.querySelector('summary').textContent=names.length+' trường tùy chọn chưa có số liệu';
   box.querySelector('ul').innerHTML=names.map(k=>'<li>'+text(fieldNames[k]||k)+' <code>'+text(k)+'</code></li>').join('')
 }
 function tick(){
  let s=health.snapshot();
  if(s.probe&&s.alerts.length){health.cancel();s=health.snapshot()}
  syncSafety(s);
  const follow=followSignal(s);
  if(!visible)return;
  if(trying())example.result=example.sample();
  const sample=['file','sample','viewer'].includes(s.kind)&&Live.running();
  if(!demo){
    const rejected=(s.lastRejected||[]).map(a=>a.summary||a).join(' ');
    el('data').title=rejected?'Dòng bị bỏ qua gần nhất · '+rejected:'';
    el('data').textContent=[s.kind==='usb'?s.count.toLocaleString('vi-VN')+' mẫu':'',
     s.voltage?'VDD33 '+F.mvText(s.voltage.mv)+(s.voltage.stale?' (số cũ)':''):'VDD33 chưa có số đo',
     s.bad?s.bad+' dòng lỗi':'',s.unknown?s.unknown+' mã chưa hỗ trợ':''].filter(Boolean).join('   ·   ');
  }
  optionalFields(s);
  const e=selectedEvent(s),z=e?.zone||'all',mode=e?.code==='LOOSE'?'unplug':e&&hot(e)?'heat':e?.level==='check'?'check':'view';
  const id=[demo,e&&key(e),z].join(':');
  if(id!==activeCase){activeCase=id;whole=false}
  aim(z,mode,e?.part);
  const events=entries(s);
  const stamp=JSON.stringify([id,s.session,s.kind,s.active,s.waiting,s.link,s.mono,sample,s.probe?.left,!demo&&s.voltage?.stale,e?.summary,e?.count,events.map(ev=>[key(ev),ev.summary]),incidentId,s.interruption?.reason]);
  if(stamp===last)return;last=stamp;
  const button=name=>desk.querySelector('[data-fd="'+name+'"]');
  el('demo').hidden=!demo;el('scan').hidden=!!demo;
  button('demo').disabled=!!(s.danger||s.probe);
  button('scan').setAttribute('aria-pressed',!demo);
  button('demo').setAttribute('aria-pressed',!!demo);
  button('scan').innerHTML=icon('usb')+'Quét qua USB'+(s.alerts.length?' · '+s.alerts.length:'');
  desk.querySelectorAll('#fd-demo button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.fd==='case-'+demo));
  el('examples').value=Object.keys(cases).slice(3).includes(demo)?demo:'';
  el('state').textContent=s.danger?'Đã khóa kết nối USB':s.active?(s.alerts.length?s.alerts.length+' dấu hiệu cần kiểm tra':s.waiting?'Đang chờ dữ liệu':'Đang quét · '+(s.mono?'Tổng lực':'Hai kênh')):sample?'Phiên hiện tại không phải USB':s.link==='stop'?'Phiên đã dừng':s.link?'USB gián đoạn':'USB chưa kết nối';
  if(s.active&&recovered===s.session&&!s.alerts.length)el('state').textContent='Đã nhận lại dữ liệu · Đang quét';
  interruptionPanel(s);
  button('end').hidden=!s.active;button('connect').hidden=!!(sample||s.active||s.danger);
  button('rescan').hidden=!s.active||!!s.probe;button('stopOther').hidden=!sample||s.kind==='viewer';
  button('hazard').hidden=!!s.danger;
  el('events').hidden=!!demo||events.length<2||!!s.danger;
  el('events').innerHTML=el('events').hidden?'':events.map((ev,i)=>btn('event-'+i,text(ev.target||areas[ev.zone][0])+' · '+text(ev.code==='MISSING'?'Thiếu '+ev.fields.join(', '):({GAP:'Mất mẫu',EMPTY:'Chờ mẫu',LINK:'Ngắt kết nối',PORT:'Cổng',STATIC:'Đứng số',FORMAT:'Định dạng',BROWN:'Sụt áp',LOW:'Áp thấp',OPEN:'Hở mạch',NO_ACK:'Mất phản hồi',FRESH:'Mẫu cũ',RESET:'Khởi động lại',CLOCK:'Đồng hồ',VARIED:'Có thay đổi',DIP:'Nhiễu',BASE:'Không tải',SHORT:'Thiếu mẫu'})[ev.code]||ev.code),'','aria-pressed="'+(ev===e)+'"')).join('');
  el('info').innerHTML=detail(s,e,z);
  el('emergency').hidden=!s.danger;
  if(s.danger)el('emergency').innerHTML='<b>Không cấp điện thử lại. Chỉ mở khóa khi người có chuyên môn đã xác nhận an toàn.</b>'+btn('ack','Xác nhận kiểm tra an toàn','CircleCheck');
  handoff(s,e);probePanel(s);
  if(follow&&!dialog.open){
   const box=s.danger?safety:el('break'),bounds=box.getBoundingClientRect();
   if(bounds.top<64||bounds.bottom>window.innerHeight)box.scrollIntoView({block:'start'})
  }
 }
 function setDemo(k){
   if(k&&(health.locked()||health.snapshot().probe))k='';
   demo=Object.hasOwn(cases,k)?k:'';
   example=demo==='dung'?{sample:newExample(),result:null}:null;
   const url=new URL(location.href);url.searchParams.set('kiemtra',demo||'1');history.replaceState(history.state,'',url);
   last='';selected='';tick()
 }
 function open(which){
   if(!visible){
     returnTo=document.activeElement;
     toStation();Live.exit();viewer?.spin?.(false);
     document.body.classList.add('faultOpen');desk.hidden=false;visible=true;
     layout();viewer3d=window.M1FaultView?.(el('canvas'));
     desk.querySelector('h1').focus({preventScroll:true})
   }
   setDemo(health.locked()?'':which);window.scrollTo(0,0)
 }
 function close(restore=true){
   if(!visible)return;
   viewer3d?.destroy();viewer3d=null;visible=false;
   desk.hidden=true;desk.replaceChildren();document.body.classList.remove('faultOpen');
   const url=new URL(location.href);url.searchParams.delete('kiemtra');history.replaceState(history.state,'',url);
   focus=activeCase=demo=last=selected='';whole=false;example=null;
   if(restore){viewer?.resize?.();window.scrollTo(0,0);if(returnTo?.isConnected)returnTo.focus?.({preventScroll:true})}
 }
 function report(){
   modal('Dừng sử dụng M1','<p>'+caution+'</p><p>Chỉ chọn vị trí đã quan sát từ xa. Không đến gần để tìm điểm nóng.</p><label>Vùng nghi ngờ <select id="fd-place">'+options({...areas,all:['Chưa rõ vị trí']})+'</select></label><div class="actions">'+btn('flag','Ghi nhận và dừng đọc USB','TriangleAlert','class="btn blue"')+'</div>')
 }
 document.addEventListener('click',ev=>{
  const a=ev.target.closest('a,button');if(!a)return;
  if(a.hasAttribute('data-fault')){open();return}
  if(!visible)return;
  if(a.getAttribute('href')==='#theo-doi'){close();return}
  const op=a.dataset.fd;if(!op)return;
  const s=health.snapshot();
  switch(op){
   case 'note':case 'ticket':handleTicket(s,op);return;
   case 'close':close();return;
   case 'demo':setDemo('idc');return;
   case 'scan':setDemo('');return;
   case 'connect':Live.openUSB();return;
   case 'stopOther':case 'end':Live.end();break;
   case 'rescan':health.rescan();selected='';notify('Đã kiểm tra lại dữ liệu USB. Cảnh báo từ bo được giữ đến khi có cập nhật.');break;
   case 'start':if(health.start(channel))selected='';break;
   case 'cancel':health.cancel();break;
   case 'in':viewer3d?.zoom(1.25);return;
   case 'out':viewer3d?.zoom(.8);return;
   case 'reset':viewer3d?.reset();return;
   case 'labels':{
     const on=a.getAttribute('aria-pressed')!=='true';
     a.setAttribute('aria-pressed',on);viewer3d?.setLabels?.(on);return
   }
   case 'locate':
     selected=focus='';whole=false;
     desk.querySelector('[data-fd="labels"]').setAttribute('aria-pressed','true');
     viewer3d?.setLabels?.(true);break;
   case 'whole':whole=!whole;break;
   case 'hazard':report();return;
   case 'flag':{
     const zone=document.getElementById('fd-place').value;dialog.close();
     if(!s.danger){health.manualStop(zone);if(s.active)Live.end()}
     setDemo('');window.scrollTo(0,0);break;
   }
   case 'ack':modal('Mở lại kết nối USB?','<p>Chỉ xác nhận sau khi kỹ thuật viên đã kiểm tra M1 và cho phép cấp điện. Thao tác này xóa cảnh báo trong phiên, không tự kết nối.</p><div class="actions">'+btn('unlock','Đã được xác nhận an toàn','CircleCheck','class="btn blue"')+'</div>');return;
   case 'unlock':dialog.close();health.acknowledge();window.scrollTo(0,0);break;
   default:if(op.startsWith('case-')){setDemo(op.slice(5));return}
    if(op.startsWith('event-')){const item=entries(s)[+op.slice(6)];if(item){health.cancel();selected=key(item)}}
  }
  last='';tick()
 });
 desk.addEventListener('change',e=>{
   if(e.target.id==='fd-examples')setDemo(e.target.value);
   if(e.target.id==='fd-channel'){channel=e.target.value;probePanel(health.snapshot());el('channel').focus({preventScroll:true})}
 });
 const initial=new URLSearchParams(location.search).get('kiemtra');
 if(initial&&location.hash==='#theo-doi')open(initial);
 return {open,close,tick,visible:()=>visible}
})();
