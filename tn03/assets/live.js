// TN03 | Read-only USB stream, local file replay and optional peer display.
// Only device measurements from the USB read loop are passed to a paired phone.
ICONS.usb='<path d="M8 3v6m8-6v6M6 9h12v5a6 6 0 0 1-12 0zM12 20v2"/>';
ICONS.phone='<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M11 18h2"/>';
window.Live=(()=>{
 const health=window.M1Faults?.create?.();
 const beats=window.M1Beats?.attach?.();
 const get=id=>document.getElementById(id),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const limit=240000;
 let showNext=false,recent=[];
 let frames=[],kind='idle',active=false,connected=false,dirty=false,port=null,reader=null,busy=false,finishing=false;
 // Preserve received rows for CSV and diagnostics. Only fresh, distinctly timed
 // force readings may move the live display, draw a curve or change the maximum.
 let forces=[],held=0,conflicts=0,ambiguous=false,stoppedAt=null;
 const forceOf=r=>r.luc_N??(r.f1+r.f2);
 let started='',last=0,peak=-Infinity,errors=0,reason='',gaps=0,notice='',seq=0;
 let peer={connected:false,role:null},remote=false,playback=[],cursor=0,tick=0,startT=0,paused=false,position=0;
 let beam=false,spinWasOn=false,needPlot=true,resetIndex=0,single=false;
 const totalOnly='Chế độ chỉ đo tổng lực chưa hỗ trợ ghép điện thoại. Hãy lưu CSV rồi mở trên máy xem.';
 // This is a proposed exchange format for a single output, not a claim about
 // the original board's serial protocol. Never treat two unnamed columns as
 // calibrated newtons unless the operator explicitly chose single-channel USB.
 function streamParser(mode='auto'){
   const split=new M1Parser(mode==='single'?'auto':mode);
   let mono=mode==='single',dual=false,sep='',blocked=false;
   const header=/^(?:"t_ms"|t_ms)[ ]*([,;\t])[ ]*(?:"luc_N"|luc_N)$/i;
   function value(s){
     s=s.trim();
     if(s.startsWith('"')&&s.endsWith('"'))s=s.slice(1,-1).trim();
     if(!/^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:e[+-]?\d+)?$/i.test(s))throw Error('Chế độ tổng lực cần hai số t_ms và luc_N.');
     const n=Number(s.replace(',','.'));
     if(!Number.isFinite(n))throw Error('Giá trị ngoài phạm vi.');
     return n;
   }
   return {
     get single(){return mono},
     get layout(){return mono?null:split.layout},
     parse(line){
       if(line.length>8192)throw Error('Dòng vượt quá 8.192 ký tự.');
       if(!['auto','single'].includes(mode))return split.parse(line);
       const text=line.replace(/^\uFEFF/,'').replace(/^ +| +$/g,'');
       if(!text.trim()||/^(?:#|\/\/)/.test(text.trimStart()))return null;
       const match=header.exec(text);
       if(match){
         if(dual)throw Error('Không thể trộn dữ liệu một và hai kênh trong cùng phiên.');
         mono=true;sep=match[1];blocked=false;return null;
       }
       if(!mono){
         const r=split.parse(line);
         if(r||split.fields)dual=true;
         return r;
       }
       if(/^"?[a-z_]/i.test(text))blocked=true;
       if(blocked)throw Error('Chỉ nhận tiêu đề t_ms,luc_N. Kiểm tra đơn vị của dữ liệu.');
       const delim=sep||(text.includes('\t')?'\t':text.includes(';')?';':',');
       const fields=text.split(delim);
       if(fields.length!==2)throw Object.assign(Error('Tổng lực cần đúng hai cột t_ms,luc_N.'),{m1:{expected:2,received:fields.length}});
       const names=['t_ms','luc_N'],missing=names.filter((_,i)=>/^(?:"")?$/.test(fields[i].trim()));
       if(missing.length)throw Object.assign(Error('Thiếu giá trị '+missing.join(', ')+'.'),{m1:{missing}});
       const [t,luc_N]=fields.map((s,i)=>{
         try{return value(s)}catch(err){err.m1={invalid:[names[i]]};throw err}
       });
       if(t<0||t>Number.MAX_SAFE_INTEGER)throw Object.assign(Error(t<0?'Thời gian t_ms phải từ 0 trở lên.':'Mốc t_ms quá lớn. Kiểm tra đơn vị thời gian.'),{m1:{invalid:['t_ms']}});
       sep=delim;return {t,luc_N};
     }
   };
 }
 const running=()=>active||busy||finishing;
 const raw=()=>kind==='usb'||kind==='viewer';
 const show=n=>Number.isFinite(n)?fmt(n):'—';
 const line=(id,val)=>{const a=get(id);if(a&&a.textContent!==String(val))a.textContent=String(val)};
 function action(code,name,ico,cl='small'){
   return '<button class="'+cl+'" data-live="'+code+'">'+icon(ico)+'<span>'+name+'</span></button>'
 }
 function panel(){
   return '<div id="station">'+
   '<div class="row livehead"><div><h2>Phiên đo <em>M1</em></h2><span id="signal" role="status">Chưa kết nối</span></div><div class="actions">'+
   '<button type="button" class="small" data-fault id="faultHead">'+icon('Focus')+'Quét lỗi 3D</button>'+action('demo','Phát 17 nhịp','Play')+action('file','Mở CSV','FileUp')+action('save','Lưu CSV','Download')+
   action('usb','Kết nối USB','usb','small blue only-beam')+action('show','Thoát','Shrink','small only-beam')+
   '</div></div>'+
   '<article class="panel liveplot"><div class="row"><h3 id="traceTitle">Lực theo thời gian</h3><span id="elapsed"></span></div>'+
   '<div class="chankey"><span><i></i>Gối trái F₁</span><span><i></i>Gối phải F₂</span><span><i></i>Tổng lực</span></div>'+
   '<div id="scope"><canvas id="wave" role="img" aria-label="Diễn biến kênh trái, kênh phải và tổng lực"></canvas><div id="emptyScope">Đang chờ tín hiệu từ M1</div></div>'+
   '<div class="row plotfoot"><span id="feedcount"></span><span id="feedrate"></span></div></article>'+
   '<article class="panel livevalues"><div class="row"><h3 id="forceTitle">Phân bố lực</h3><span id="pointLabel"></span></div>'+
   '<div class="forceMain"><strong id="newtons">—</strong> N</div>'+
   '<p id="totalNote" hidden>Một kênh chung chỉ cho biết tổng lực. Không thể xác định lực từng bên hoặc vị trí hợp lực.</p>'+
   '<div class="twoforces"><div>Gối trái <b id="leftN">—</b></div><div>Gối phải <b id="rightN">—</b></div></div>'+
   '<div class="forceaxis"><div id="sharetrack"></div><span id="forcepin" hidden></span></div>'+
   '<div class="row limits"><span>−13 mm</span><span>Tâm</span><span>+13 mm</span></div>'+
   '<div class="row resultline" id="splitResult"><b id="sideNow">Độ lệch</b><b id="offsetNow">—</b></div>'+
   '<div class="row resultline"><span>Tổng lực lớn nhất đã ghi</span><b id="maxNow">—</b></div></article>'+
   '<div id="m1Review" hidden></div>'+
   '<div class="subsignal"><button type="button" data-fault id="usbIssue" class="small" hidden></button><span id="feednote"></span><span id="linkstate"></span></div>'+
   '<div class="sessionOpts"><div class="actions">'+action('pause','Tạm dừng','Pause')+action('end','Dừng phiên','X')+action('phone','Ghép điện thoại','phone')+action('help','Cách kết nối','CircleHelp')+'</div><a href="#du-lieu" class="link">Phân tích 17 nhịp gốc '+icon('ArrowRight')+'</a></div>'+
   '<details class="panel telemetry"><summary>Tín hiệu bổ sung và chất lượng dữ liệu</summary><div id="optional"></div><p id="quality"></p><p id="splitInfo">Chỉ tính độ lệch khi cả hai kênh không âm và tổng lực từ 1 N trở lên. Nếu tổng do máy gửi chênh quá 0,02 N so với phép cộng hai kênh, trang ẩn độ lệch để kiểm tra lại. Đây là điều kiện hiển thị trên nộm.</p><p>Tần số bản tin có thể khác tốc độ chuyển đổi của cảm biến. Các dòng có cờ mẫu mới bằng 0 hoặc trùng mốc đo vẫn được lưu trong CSV nhưng không cập nhật lực.</p><details id="recentUSB" hidden><summary>Xem 5 dòng USB gần nhất</summary><p>Chỉ để kiểm tra định dạng tại máy. Mỗi dòng xem trước tối đa 265 ký tự. Hãy ẩn thông tin riêng trước khi chia sẻ.</p><pre id="recentText"></pre></details></details></div>'+
   '<p class="scope">'+icon('Info')+'<span>Thử nghiệm trên nộm. Cần kiểm tra hiệu chuẩn theo cấu hình máy. Không dùng số đo để xác định mức lực an toàn cho người thật.</span></p>';
 }
 function newSession(source,mono=false){
    single=mono;showNext=true;recent=[];
    forces=[];held=conflicts=0;ambiguous=false;stoppedAt=null;
    clearTimeout(tick);kind=source;active=true;frames=[];playback=[];dirty=false;peak=-Infinity;last=0;
    errors=0;reason='';notice='';gaps=0;seq=0;resetIndex=0;paused=false;position=0;cursor=0;needPlot=true;
    started=new Date().toISOString().replace(/[:.]/g,'-');
    beats?.begin(kind,single);health?.begin(kind,single);
 }
 function canReplace(){return !dirty||!frames.length||confirm('Phiên trước có dữ liệu chưa tải xuống. Bạn muốn thay bằng phiên mới?')}
 function push(r,layout){
    if(!active)return;
    if(!r||!Number.isFinite(r.t)||r.t<0||r.t>Number.MAX_SAFE_INTEGER||
       !Number.isFinite(single?r.luc_N:r.f1+r.f2)||!Number.isFinite(forceOf(r))||
       (r.co_mau_moi!==undefined&&r.co_mau_moi!==0&&r.co_mau_moi!==1)){
      if(kind==='usb'){beats?.invalid();health?.invalid()}return
    }
    const prev=frames.at(-1);
    if(prev&&r.t<prev.t){
      resetIndex=frames.length;forces=[];ambiguous=false;needPlot=true;
      notice='Mốc thời gian bị lùi. Đồ thị bắt đầu lại, CSV giữ các dòng đã nhận.'
    }
    if(prev&&r.t-prev.t>7.5)gaps++;
    if(!prev)last=performance.now();
    frames.push(r);if(raw())dirty=true;
    const lastForce=forces.at(-1);
    if(r.co_mau_moi===0)held++;
    else if(r.t===lastForce?.t){
      if(r.f1!==lastForce.f1||r.f2!==lastForce.f2||forceOf(r)!==forceOf(lastForce)){
        ambiguous=true;conflicts++
      }else held++
    }else{
      if(forces.length>=13000)forces=forces.slice(-6500);
      forces.push(r);last=performance.now();needPlot=true;ambiguous=false;
      peak=Math.max(peak,forceOf(r))
    }
    if(kind==='usb'){beats?.frame(r);health?.frame(r,layout)}
    if(frames.length>=limit&&raw()){notice='Đủ 240.000 bản tin. Hãy lưu CSV và bắt đầu phiên mới.';end()}
 }
 function exportData(){
    if(!frames.length)return;
    const csv=single?['t_ms,luc_N',...frames.map(r=>r.t+','+r.luc_N)].join('\r\n')+'\r\n':kind==='sample'?['nhip,luc1_N,luc2_N,luc_N,ex_mm',...frames.map(r=>[r.id,r.f1,r.f2,r.luc_N,r.e].join(','))].join('\r\n'):M1Parser.toCSV(frames);
    download('TN03-'+kind+'-'+started+'.csv','\uFEFF'+csv,'text/csv;charset=utf-8');
    dirty=false;notify('Đã tạo CSV cho '+frames.length.toLocaleString('vi-VN')+' dòng đã nhận.')
 }
 function help(){
   modal('Kết nối và trình chiếu M1','<a class="link" href="docs/ket-noi-m1.pdf" target="_blank" rel="noopener">Mở hướng dẫn có ảnh · PDF '+icon('FileText')+'</a><p><b>1. Kết nối máy tính.</b> Dùng Chrome hoặc Edge trên máy tính. Cắm cáp dữ liệu vào USB-C UART/COM, tránh USB-OTG trên bản tháng 11. Đóng phần mềm đang giữ cổng. Trang chỉ đọc dữ liệu.</p>'+
    '<p><b>2. Chọn theo cấu hình máy.</b> Báo cáo tháng 11 mô tả hai cảm biến lực đấu song song vào một kênh HX711, truyền qua USB-C UART/COM ở 921600 baud. Với một giá trị lực đã quy đổi sang N, chọn “Tổng lực” và gửi hai cột <code>t_ms,luc_N</code>.</p>'+
    '<p>Quy trình D5 tháng 12 ghi riêng hai lực. Dùng CSV 18 cột, CSV rút gọn <code>t_ms,luc1_N,luc2_N</code> hoặc JSON từng dòng. Chọn baud đúng với máy. Chưa có firmware để xác minh định dạng truyền thực tế của từng phiên bản.</p>'+
    '<p><b>3. Mở bản ghi.</b> Với dữ liệu chỉ có tổng lực, tệp CSV phải có tiêu đề <code>t_ms,luc_N</code>. Dùng mili giây và niutơn. Không nhập số ADC thô vào cột lực.</p>'+
    '<p><b>4. Kiểm tra.</b> Đợi “USB · Trực tiếp” và số bản tin tăng. Gá máy trên nộm, bỏ tải rồi trừ bì bằng chức năng của M1. Trang chỉ đọc. Bấm P để trình chiếu, R để xoay, Esc để thu gọn. Nếu chưa nhận được mẫu, mở “Tín hiệu bổ sung và chất lượng dữ liệu” rồi xem 5 dòng USB gần nhất.</p>'+
    '<p><b>5. Lực 3D.</b> Khi có dữ liệu, mũi tên tự bật trên trình duyệt hỗ trợ WebGL. Bấm Lực 3D nếu đã chuyển góc nhìn. Một mũi tên chỉ tổng lực, không xác định vị trí. Hai mũi tên dùng chung tỉ lệ tại mỗi thời điểm. Với lực lớn, cả hai cùng thu theo khung. Đọc giá trị N trên màn hình. Không suy ra độ lún từ chiều dài mũi tên.</p>'+
    '<p>Ẩn mũi tên khi tổng dưới 1 N, một trong hai lực âm, đã dừng hoặc mất mẫu hợp lệ hơn 2 giây. Mốc 1 N chỉ dùng để hiển thị. Khi có bản ghi, trang ghi rõ “Phát lại”. Việc ghép điện thoại chỉ hỗ trợ USB hai kênh.</p>'+
    '<p><b>6. Kết thúc.</b> Dừng phiên và lưu CSV. Mỗi phiên giữ tạm tối đa 240.000 bản tin. Đóng hoặc tải lại trang sẽ xóa dữ liệu chưa lưu.</p>')
 }
 function settings(){
   if(health?.locked()){notify('Cảnh báo an toàn. Chưa kết nối lại M1.');window.M1FaultPanel?.open();return}
   if(!navigator.serial||!isSecureContext){
      modal('Thiết bị này chưa hỗ trợ Web Serial','<p>Mở trang bằng Chrome hoặc Edge trên máy tính có cáp USB nối M1. Điện thoại có thể nhận trực tiếp hai kênh trên cùng mạng hoặc mở tệp CSV chỉ có tổng lực.</p><div class="actions">'+action('phone','Ghép điện thoại','phone')+action('file','Mở bản ghi','FileUp')+'</div>');return
   }
   if(running()||peer.role==='viewer'){notify('Dừng phiên hiện tại hoặc ngắt chế độ nhận trên điện thoại trước.');return}
   modal('Kết nối với M1','<p>Đóng ứng dụng đang dùng cổng. Báo cáo tháng 11 ghi USB-C UART/COM ở 921600 baud, với hai cảm biến dùng chung một kênh HX711. D5 tháng 12 có hai kênh lực riêng.</p>'+
   '<form id="usbForm"><label>Tốc độ (baud)<input required type="number" id="baud" min="300" max="4000000" value="921600" list="speeds"></label><datalist id="speeds">'+[9600,57600,115200,230400,460800,921600,1000000].map(n=>'<option value="'+n+'">').join('')+'</datalist><label>Định dạng từng dòng<select id="wireFormat"><option value="auto">Tự nhận CSV hoặc JSON</option><option value="single">Tổng lực · t_ms, luc_N</option><option value="d5">CSV D5 · 18 cột</option><option value="csv3">CSV · t_ms, luc1_N, luc2_N</option><option value="jsonl">JSON · mỗi dòng một bản tin</option></select></label><p id="wireInfo"></p><p>Chỉnh baud theo máy thực tế. Chưa xác minh định dạng firmware. Chỉ nhập lực đã quy đổi sang N, không dùng ADC thô.</p><div class="actions"><button type="submit" class="btn blue">'+icon('usb')+'Chọn cổng USB</button></div></form>');
   const wire=get('wireFormat');
   wire.onchange=()=>line('wireInfo',{
     auto:'Tự nhận tổng lực khi có tiêu đề t_ms,luc_N. Không có tiêu đề, hãy chọn chế độ Tổng lực để nhận hai cột.',
     single:'Hai cột thời gian (ms) và tổng lực (N). Ví dụ 1000,64.62. Không suy ra lực từng bên. Lưu và chuyển CSV để xem trên điện thoại.',
     d5:'Nhận đủ 18 cột theo quy trình D5 tháng 12.',
     csv3:'Ví dụ hai kênh lực (ms, N, N) — 1000,19.48,45.14.',
     jsonl:'Mỗi dòng là một đối tượng JSON có t_ms, luc1_N và luc2_N.'
   }[wire.value]);
   wire.onchange();
   get('usbForm').onsubmit=e=>{
     e.preventDefault();
     if(wire.value==='single'&&peer.role){line('wireInfo','Hãy kết thúc phiên ghép điện thoại trước. '+totalOnly);return}
     if(!canReplace())return;
     const speed=Number(get('baud').value),mode=wire.value;
     dialog.close();connect(speed,mode)
   }
 }
 async function connect(baudRate,mode){
   if(running())return;busy=true;
   let device,opened=false,stream,session=false,detached=false;
   // A serial disconnect can arrive before a pending read settles. Never
   // interrupt the active device when an unrelated USB port disappears.
   const unplug=e=>{
     if(e.target!==device||!session||!active||reader!==stream||detached)return;
     detached=true;
     health?.stop('lost');
     notice='Mất kết nối với M1 trong khi đang đo.';
     end();window.M1FaultPanel?.tick()
   };
   try{
     device=await navigator.serial.requestPort();
     if(health?.locked())return;
     await device.open({baudRate,bufferSize:65536});
     opened=true;
     if(health?.locked())return;
     if(!device.readable)throw Error('Cổng không có luồng dữ liệu đọc được.');
     stream=device.readable.getReader();
     const parser=streamParser(mode),dec=new TextDecoder();
     reader=stream;port=device;connected=true;newSession('usb',mode==='single');session=true;busy=false;
     navigator.serial.addEventListener?.('disconnect',unplug);
     let rest='',skip=false;
     function take(s){
       if(skip){skip=false;return}
       if(s.trim()){
         recent.push(s.slice(0,265).replace(/[\x00-\x09\x0B-\x1F]/g,' '));
         if(recent.length>5)recent.shift()
       }
       if(health?.line(s)){
         if(health.locked()){notice='Cảnh báo an toàn. Đã dừng đọc USB, máy có thể còn điện.';end();window.M1FaultPanel?.tick()}
         return
       }
       try{
         const r=parser.parse(s);
         if(parser.single&&!single){
           single=true;needPlot=true;
           beats?.single();health?.single();
           if(peer.role==='host'){window.M1Peer?.stop();notify(totalOnly)}
         }
         if(r){push(r,parser.layout);if(!single&&window.M1Peer&&peer.connected&&peer.role==='host')M1Peer.send(r)}
       }
       catch(err){errors++;reason=err.message;beats?.invalid();health?.invalid(err.m1)}
     }
     while(active){
       const {done,value}=await stream.read();if(done||!active)break;
       const lines=(rest+dec.decode(value,{stream:true})).split(/\r?\n/);rest=lines.pop();
       for(const entry of lines){if(!active)break;take(entry)}
       if(rest.length>8192){skip=true;rest='';errors++;reason='Bản tin quá dài. Kiểm tra baud và dấu xuống dòng.';beats?.invalid();health?.invalid()}
     }
     if(active)notice='Thiết bị đã dừng truyền. Xem vùng cần kiểm tra trên mô hình M1.';
   }catch(e){
     const msg=e.name==='NotFoundError'?'Đã hủy chọn cổng.':'Không đọc được cổng USB. Đóng ứng dụng khác đang dùng cổng, kiểm tra cáp và tốc độ baud.';
     if(!session&&e.name!=='NotFoundError')health?.failed('failed');
     if(session){if(active)notice='Phiên đọc USB bị ngắt. Xem vùng cần kiểm tra trên mô hình M1.'}else notify(msg)
   }finally{
      navigator.serial.removeEventListener?.('disconnect',unplug);
      if(session){if(active)health?.stop('lost');stoppedAt??=performance.now();finishing=true;active=false;connected=false;reader=null;port=null;beats?.stop();
       if(peer.role==='host')window.M1Peer?.stop();
       window.M1FaultPanel?.tick()}
      try{stream?.releaseLock()}catch{}
      if(opened)try{await device.close()}catch{}
      busy=false;finishing=false;needPlot=true;refresh()
   }
 }
 function end(){
   if(!active)return;if(kind==='usb')health?.stop();stoppedAt=performance.now();active=false;clearTimeout(tick);paused=false;
   beats?.stop();
   if(connected&&reader){finishing=true;reader.cancel().catch(()=>{})}
   if(kind==='viewer'&&peer.role==='viewer')window.M1Peer?.stop();
   needPlot=true;refresh()
 }
 function step(){
    if(!active||paused)return;
    const until=performance.now()-startT;
    let budget=3000;
    while(cursor<playback.length&&playback[cursor].t-playback[0].t<=until&&budget-->0)push(playback[cursor++]);
    if(cursor>=playback.length){end();return}
    tick=setTimeout(step,Math.max(4,Math.min(70,playback[cursor].t-playback[0].t-until)))
 }
 function replay(rows,source){
    if(running()||peer.role==='viewer'){notify('Dừng phiên hiện tại trước khi phát lại.');return}
    if(!canReplace())return;
    newSession(source,source==='file'&&rows[0].f1===undefined);playback=rows;startT=performance.now();step();refresh()
 }
 function demo(){
   // t only schedules the display of recorded peaks. Never export it as a device timestamp.
   replay(SAMPLE_TN03.rows.map((r,i)=>({...r,luc_N:r.total,t:i*1400})),'sample')
 }
 async function openCSV(){
   if(running()||peer.role==='viewer'){notify('Dừng phiên hiện tại trước khi mở tệp.');return}
   const input=document.createElement('input');input.type='file';input.accept='.csv,.txt,.jsonl,.ndjson';
   input.onchange=async()=>{
    const f=input.files?.[0];if(!f)return;
    try{
     if(f.size>24*1024*1024)throw Error('Chọn tệp dưới 24 MB.');
     const lines=(await f.text()).split(/\r?\n/),parser=streamParser(),rows=[];
     for(const [i,entry] of lines.entries()){
       try{
         const v=parser.parse(entry);if(!v)continue;
         if(rows.length&&v.t<rows.at(-1).t)throw Error('Thời gian bị lùi. Hãy tách từng phiên máy.');
         if(rows.length>=limit)throw Error('Tệp vượt 240.000 dòng dữ liệu.');
         rows.push(v);
       }catch(e){throw Error('Dòng '+(i+1)+'. '+e.message)}
     }
     if(!rows.length)throw Error('Không tìm thấy bản tin hợp lệ.');
     replay(rows,'file')
    }catch(e){modal('Chưa thể phát lại tệp','<p>'+esc(e.message)+'</p><p>Dùng tiêu đề t_ms,luc_N cho tổng lực hoặc t_ms,luc1_N,luc2_N cho hai kênh. Bảng trích đỉnh từng nhịp không chứa chuỗi thời gian.</p>')}
   };input.click()
 }
 function draw(){
   const cn=get('wave');if(!cn||!cn.clientWidth||!cn.clientHeight)return;
   const wd=cn.clientWidth,ht=cn.clientHeight,dpr=Math.min(2,devicePixelRatio||1);
   if(cn.width!==Math.round(wd*dpr)||cn.height!==Math.round(ht*dpr)){cn.width=Math.round(wd*dpr);cn.height=Math.round(ht*dpr)}
   const ctx=cn.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,wd,ht);
   const sample=kind==='sample',r=forces.at(-1),maxX=sample?16:Math.max(10000,r?r.t-frames[resetIndex].t:0),minX=sample?0:maxX-10000;
   const pts=sample?forces:forces.slice(-6500).filter(p=>p.t-frames[resetIndex].t>=minX);
   const left=43,w=wd-left-14,h=ht-37;
   let max=1,min=0;
   for(const s of pts){
     const total=s.luc_N??s.f1+s.f2;
     max=Math.max(max,total);min=Math.min(min,total);
     if(!single){max=Math.max(max,s.f1,s.f2);min=Math.min(min,s.f1,s.f2)}
   }
   const unit=max<10?1:max<100?5:10;max=Math.ceil(max/unit)*unit;min=Math.floor(min/unit)*unit;
   const X=v=>left+w*(v-minX)/(maxX-minX),Y=v=>12+h*(1-(v-min)/(max-min));
   ctx.font=(beam?14:11)+'px Be, sans-serif';ctx.textAlign='right';ctx.fillStyle='#6b7d95';
   for(let j=0;j<=4;j++){const n=(max-min)*j/4+min,y=Y(n);ctx.strokeStyle='#dce5f2';ctx.lineWidth=1;ctx.setLineDash([4,3]);ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(left+w,y);ctx.stroke();
      if(pts.length)ctx.fillText(Number(n.toFixed(2)).toLocaleString('vi-VN'),left-8,y+4,35)}
   if(!pts.length)return;
   ctx.setLineDash([]);for(let j=0;j<=4;j++){
     const v=minX+(maxX-minX)*j/4;ctx.textAlign=j===4?'right':'center';
     ctx.fillText(sample?'R'+String(v+1).padStart(2,'0'):fmt(v/1000,1)+'s',X(v),ht-4)
   }
   const colors=['#225fed','#049d8d','#34425d'];
   for(let k=2;k>=(single?2:0);k--){
    ctx.beginPath();ctx.strokeStyle=ctx.fillStyle=colors[k];ctx.lineWidth=k===2?1.7:2;ctx.lineJoin='round';
    let prev;
    for(const [i,p] of pts.entries()){
      const x=X(sample?i:p.t-frames[resetIndex].t),y=Y(k===0?p.f1:k===1?p.f2:p.luc_N??p.f1+p.f2);
      if(prev&&!sample&&p.t-prev.t>500)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      if(sample||((!prev||p.t-prev.t>500)&&(i===pts.length-1||pts[i+1].t-p.t>500)))ctx.fillRect(x-2.3,y-2.3,4.6,4.6);
      prev=p;
    }
    ctx.stroke()
   }
 }
 function refresh(){
   if(!get('station'))return;
   const row=frames.at(-1),r=forces.at(-1);
   const expired=raw()&&!!row&&(stoppedAt??performance.now())-last>=2000;
   const stale=active&&expired;
   const sample=kind==='sample',label={idle:'Chưa kết nối',usb:'USB',sample:'Phát lại · 17 đỉnh',file:'Phát lại · CSV',viewer:'Nhận từ máy đo'}[kind];
   const state=busy?'Chọn cổng…':finishing?'Đang ngắt…':label+(kind==='idle'?'':!active?' · Đã dừng':paused?' · Tạm dừng':stale?' · Mất tín hiệu lực':ambiguous?' · Trùng mốc đo':!r?row?' · Chờ mẫu lực mới':' · Chờ dữ liệu':raw()?' · Trực tiếp':'');
   line('signal',state);get('signal').dataset.live=stale||active&&ambiguous?'stale':active&&raw()&&r?'yes':sample||kind==='file'?'recorded':'none';
   const total=r?forceOf(r):NaN,sum=!single&&r?r.f1+r.f2:total;
   const mismatch=!single&&Math.abs(total-sum)>.020000001;
   const negative=!single&&r&&(r.f1<0||r.f2<0);
   const issue=ambiguous?'Trùng mốc đo':mismatch?'Kiểm tra tổng lực':negative?'Có kênh âm':'';
   const e=!single&&!expired&&!issue&&total>=1&&sum>=1?(sample?r.e:13*((r.f2-r.f1)/sum)):NaN;
   const ready=Number.isFinite(e)&&Math.abs(e)<=13;
   const station=get('station');
   const status=!active?(row?'stopped':'waiting'):stale?'stale':paused?'paused':issue?'invalid':r?'active':'waiting';
   const source=sample?'Phát lại · '+(r?.id||'17 đỉnh'):kind==='file'?'Phát lại · CSV':kind==='viewer'?'Máy đo':kind==='usb'?'USB · Trực tiếp':'M1';
   const showNow=showNext&&status==='active';
   // A 3D viewer can infer e from the two channels. Supply only drawable
   // readings and use the same denominator as the live beat detector.
   const visible=status==='active'&&(single||ready||total<1);
   const frame=visible?(ready?{...r,e}:r):null;
   if(!window.M1FaultPanel?.visible())viewer?.telemetry?.({r:frame,mono:single,status,source:status==='invalid'?source+' · '+issue:source},showNow);
   if(showNow)showNext=false;
   const audit=get('recentUSB');audit.hidden=kind!=='usb'||!recent.length;
   if(!audit.hidden&&audit.open)line('recentText',recent.join('\n'));
   else if(audit.hidden)line('recentText','');
   if(station.dataset.single!==String(single)){
     station.dataset.single=String(single);
     for(const el of station.querySelectorAll('.chankey span:not(:last-child),.twoforces,.forceaxis,.limits,#splitResult,#splitInfo'))el.hidden=single;
     get('totalNote').hidden=!single;
     line('forceTitle',single?'Tổng lực':'Phân bố lực');
     get('wave').setAttribute('aria-label',single?'Tổng lực theo thời gian':'Diễn biến kênh trái, kênh phải và tổng lực');
   }
   line('newtons',show(total));line('leftN',!single&&r?show(r.f1)+' N':'—');line('rightN',!single&&r?show(r.f2)+' N':'—');
   line('offsetNow',ready?signed(e)+' mm':'—');line('maxNow',Number.isFinite(peak)?show(peak)+' N':'—');
   line('sideNow',ready?(Math.abs(e)<.005?'Ở tâm':e<0?'Lệch trái':'Lệch phải'):expired?(active?'Chờ mẫu mới':'Mất mẫu lực'):issue||(!single&&r?'Chưa đủ lực':'Độ lệch'));
   get('sharetrack').style.width=ready?100*r.f1/(r.f1+r.f2)+'%':'0%';
   get('sharetrack').parentElement.classList.toggle('hasForce',ready);
   get('forcepin').hidden=!ready;if(ready)get('forcepin').style.left=(50+50*e/13)+'%';
   line('pointLabel',sample&&r?r.id:!r?'Chưa có mẫu':stale||ambiguous||!active?'Giá trị cuối':r!==row?'Mẫu lực gần nhất':'Mẫu mới nhất');
   line('traceTitle',sample?'Đỉnh lực từng nhịp (N)':single?'Tổng lực theo thời gian (N)':'Lực theo thời gian (N)');
   line('elapsed',sample?'21/12/2026':r?fmt((r.t-frames[resetIndex].t)/1000,1)+' s':'10 giây gần nhất');
   get('emptyScope').hidden=!!r;
   line('emptyScope',row?'Chưa có mẫu lực mới.':errors?'Chưa đọc được dữ liệu. Kiểm tra định dạng và baud.':active?'Đang chờ dữ liệu từ M1…':'Kết nối USB hoặc phát lại 17 nhịp đã đo');
   line('feedcount',sample?frames.length+' / 17 nhịp':fmt(frames.length,0)+' bản tin');
   const past=Math.max(resetIndex,frames.length-201),delta=row?row.t-frames[past].t:0;
   line('feedrate',sample?'Nhịp phát lại · 1,4 s/đỉnh':delta>0&&!stale?'≈ '+fmt((frames.length-1-past)*1000/delta,1)+' dòng/s':'');
   const scan=kind==='usb'?health?.snapshot():null;
   const event=scan?.interruption?.event||scan?.alerts.find(e=>e.source!=='probe');
   const warning=get('usbIssue');
   warning.hidden=!event;
   line('usbIssue',event?event.summary+' Xem vùng kiểm tra 3D →':'');
   const previous=event?'':scan?.lastRejected?.length&&active?'Đã nhận lại số đo. Dòng bị bỏ qua gần nhất — '+scan.lastRejected.join(' '):reason;
   const problem=!active&&notice?notice:stale?'Đã 2 giây chưa có mẫu lực mới. Kiểm tra cáp, thời gian và cờ mẫu mới.':
     ambiguous?'Cùng một mốc thời gian có nhiều giá trị lực. Kiểm tra cột t_ms.':
     mismatch?'Tổng lực máy gửi chênh quá 0,02 N so với hai gối. Đã ẩn độ lệch.':'';
   line('feednote',problem||notice||(errors?errors+' dòng lỗi đã bỏ qua. '+previous:sample?'Dữ liệu đỉnh trong Bảng 6. Khoảng cách khi phát do phần mềm đặt.':kind==='idle'?'Chỉ dùng với mô hình nộm. Dữ liệu USB được lưu tạm trên thiết bị.':kind==='file'?'Phát lại theo thời gian trong tệp, không truyền sang máy khác.':'Giữ trang mở. Dừng phiên và lưu CSV trước khi thoát.'));
   line('linkstate',peer.role?peer.status:'');
   line('quality','Dòng lỗi '+errors+'. Khoảng cách giữa hai dòng trên 7,5 ms '+(sample?'không áp dụng':gaps)+'. '+(held?'Dòng lặp hoặc chưa có lực mới '+held+'. ':'')+(conflicts?'Dòng trùng thời gian nhưng khác lực '+conflicts+'. ':'')+(errors?reason:''));
   const labels={co_mau_moi:'Cờ mẫu mới',fsr_trong:'FSR trong (ADC)',fsr_len:'FSR lên (ADC)',goc:'Góc (°)',do_lun:'Độ lún (mm)',ap_suat:'Áp suất (kPa)',ax:'ax (m/s²)',ay:'ay (m/s²)',az:'az (m/s²)',gx:'gx (°/s)',gy:'gy (°/s)',gz:'gz (°/s)',trang_thai:'Trạng thái từ máy'};
   const opts=Object.entries(labels).filter(([k])=>row&&row[k]!==undefined).map(([k,l])=>l+' = '+String(row[k])).join('   ·   ');
   line('optional',single?'Bản ghi gồm thời gian (ms) và tổng lực (N).':opts||'Chưa có kênh bổ sung từ máy.');
   for(const b of document.querySelectorAll('[data-live=usb]')){
     b.disabled=busy||finishing||(!connected&&(active||peer.role==='viewer'));
     const name=connected?'Ngắt USB':'Kết nối USB';if(b.textContent!==name)b.innerHTML=icon('usb')+name
   }
   for(const key of ['demo','file'])for(const b of document.querySelectorAll('[data-live='+key+']'))b.disabled=running()||peer.role==='viewer';
   const control=k=>get('station').querySelector('[data-live='+k+']');
   control('save').disabled=!row;control('pause').hidden=!active||raw();control('end').hidden=!active;
   const pa=paused?'Tiếp tục':'Tạm dừng';if(control('pause').textContent!==pa)control('pause').innerHTML=icon(paused?'Play':'Pause')+pa;
   if(needPlot){draw();needPlot=false}
 }
 function exit(){
    if(!beam)return;beam=false;document.body.classList.remove('beam');
    if(document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{});
    if(!spinWasOn)viewer?.spin?.(false);
    needPlot=true;viewer?.resize?.()
 }
 function present(){
    if(beam){exit();return}
    if(!get('station'))return;
    beam=true;document.body.classList.add('beam');window.scrollTo(0,0);
    spinWasOn=document.querySelector('[data-do=spin]').getAttribute('aria-pressed')==='true';
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&document.querySelector('[data-do=loads]').getAttribute('aria-pressed')!=='true')viewer?.spin?.(true);
    if(document.fullscreenEnabled&&!document.fullscreenElement)document.documentElement.requestFullscreen().catch(()=>{});
    needPlot=true;viewer?.resize?.()
 }
 const watch=new ResizeObserver(()=>{needPlot=true});
 function mounted(i){watch.disconnect();if(i){exit();if(route!=='tong-quan')viewer?.spin?.(false);return}
   watch.observe(get('scope'));needPlot=true;showNext=active;refresh();window.dispatchEvent(new Event('m1mounted'))
 }
 document.addEventListener('fullscreenchange',()=>{if(beam&&!document.fullscreenElement)exit()});
 document.addEventListener('click',ev=>{
    const b=ev.target.closest('[data-live]');if(!b||b.disabled)return;
    if(dialog.open)dialog.close();
    switch(b.dataset.live){
      case 'usb':if(connected)end();else settings();break;
      case 'phone':if(single&&active&&!peer.role)notify(totalOnly);else if(window.M1Peer)M1Peer.open();else notify('Chưa có chức năng ghép nối.');break;
      case 'show':present();break;
      case 'demo':demo();break;
      case 'file':openCSV();break;
      case 'save':exportData();break;
      case 'end':end();break;
      case 'help':help();break;
      case 'pause':if(paused){startT=performance.now()-position;paused=false;step()}else{paused=true;position=performance.now()-startT;clearTimeout(tick)}break
    }refresh()
 });
 window.addEventListener('beforeunload',e=>{if((active&&raw())||dirty){e.preventDefault();e.returnValue=''}});
 window.M1Peer?.init({
   canReceive:()=>remote&&kind==='viewer'||(!running()&&!dirty),
   onState:s=>{
      peer=s;
      if(s.role==='viewer'&&s.connected&&!remote&&!running()&&!dirty){remote=true;newSession('viewer')}
      if(!s.role&&remote){if(kind==='viewer'){stoppedAt??=performance.now();active=false;beats?.stop();notice='Đã ngắt ghép nối. Bạn có thể lưu CSV.'}remote=false}
   },
   onFrame:r=>{if(active&&kind==='viewer')push(r)}
 });
 setInterval(()=>{if(!document.hidden){refresh();window.M1FaultPanel?.tick()}},120);
 // Unlike the toolbar toggle, this action never disconnects an ongoing session.
 function openUSB(){
   if(running()||peer.role==='viewer'){
     notify(connected?'M1 đã kết nối USB.':'Hãy dừng phiên hiện tại trước khi kết nối USB.');
     return;
   }
   settings();refresh();
 }
 return {panel,mounted,present,exit,openUSB,health,end,running};
})();
