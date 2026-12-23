// One path at a time. The endpoints come from the assembled Three.js tubes.
// The November GPIO assignments describe the report, not the illustrated pins.
window.M1Circuits=(()=>{
 const espPDF='https://www.espressif.com/sites/default/files/documentation/esp32-s3-wroom-1_wroom-1u_datasheet_en.pdf#page=3';
 const jumperColors=['Vàng','Đỏ','Xanh dương'];
 const paths={
  esp:{
   title:'Bo điều khiển ESP32-S3',short:'ESP32-S3',photo:'z23',ends:['Giắc cáp','ESP32-S3'],
   line:'Những dây ngắn nối giắc cáp với hàng chân của bo. ESP32-S3 xử lý số đo rồi chuyển kết quả tới màn hình và máy tính.',
   spec:[['Bộ xử lý','2 lõi · tối đa 240 MHz'],['Flash lưu chương trình','16 MB'],['PSRAM làm việc','8 MB'],['Bo nền tháng 11','50 × 70 mm']],
   pin:'Nút MODE / trừ bì dùng GPIO 0. GPIO 19 được dùng cho xung của HX711. Báo cáo ghi đường truyền máy tính qua UART/COM.',
   check:'Ảnh cận ghi N16R8. Với 1.000 lượt chạy cây quyết định mẫu, thời gian trung vị là 1 µs, tối đa 10 µs. Đây là thời gian của riêng phép tính.',page:10,source:'Bảng 5 · Thử trên ESP32-S3',angle:[.39,1.26],
   from:['Dây nhảy đến giắc cáp',1],to:['Dây nhảy đến giắc cáp',0]
  },
  load:{
   title:'Hai gối đo lực',short:'Gối đo',photo:'z06',ends:['Đầu dầm','Giắc mạch đọc'],
   line:'Lực uốn nhẹ hai dầm. Hai bó dây đưa tín hiệu điện về giắc ở đầu mạch đọc.',
   spec:[['Tải danh định','50 kg mỗi dầm'],['Khoảng cách hai gối','26 mm · bản tháng 12'],['Nhịp R03','19,48 N và 45,14 N']],
   pin:'Tháng 11, hai dầm nối song song vào một kênh HX711. Đường ra bộ đọc dùng GPIO 18 và 19.',
   check:'Tháng 12 có hai số đọc F₁, F₂. Số 50 kg là thông số cảm biến, không phải lực ép mục tiêu.',page:11,source:'Bảng 6 · 17 nhịp trên nộm',angle:[.17,1.08],
   from:['Dây tín hiệu',0],to:['Dây tín hiệu',1]
  },
  fsr:{
   title:'Màng cảm biến chạm',short:'FSR',photo:'z02',ends:['Đuôi FSR','Ổ cắm FSR'],
   line:'Khi tay chạm vào màng, điện trở thay đổi. Hai cặp dây đưa tín hiệu về mạch để nhận biết vùng chạm.',
   spec:[['Tháng 11','2 màng FSR 402'],['Mạch chia áp','1 kΩ · tụ 100 nF'],['Tháng 12','2 vùng bụng và 3 vùng lưng']],
   pin:'GPIO 4 nhận tín hiệu hướng vào trong. GPIO 5 nhận tín hiệu hướng lên. Bảng 3 chỉ mô tả cặp màng tháng 11.',
   check:'Mô hình này cho thấy hai màng trên cụm ép bụng. Mã ADC phản ánh tiếp xúc, không có đơn vị newton.',page:9,source:'Hình 10 · Năm kênh chạm',angle:[.78,1.09],
   from:['Dây nối FSR',0],to:['Dây nối FSR',1]
  },
  imu:{
   title:'Bo quán tính MPU-6050',short:'MPU-6050',photo:'z02',ends:['Bo quán tính','Mạch đọc'],
   line:'Bo nhỏ đi theo tấm ép. Cảm biến ghi gia tốc và tốc độ xoay để theo dõi chuyển động của tấm.',
   spec:[['Cảm biến','6 trục'],['Bus tháng 11','I²C · 100 kHz'],['Địa chỉ tháng 11','0x68']],
   pin:'SDA truyền dữ liệu qua GPIO 8. SCL cấp xung đồng hồ qua GPIO 9.',
   check:'Hồ sơ ghi nhận đầu cắm lỏng và đề nghị sửa đầu nối IMU. Cần kiểm tra tín hiệu trước khi diễn giải chuyển động.',page:10,source:'Mục 3.2.2 · Kiểm tra tín hiệu',angle:[.22,1.05],
   from:['Dây tín hiệu bo quán tính',0],to:['Dây tín hiệu bo quán tính',1]
  },
  hx:{
   title:'Ba dây nối trên bo HX711',short:'HX711',photo:'z08',ends:['Điểm hàn A','Điểm hàn B'],
   line:'HX711 đọc tín hiệu từ hai gối đo lực. Ba dây ngắn bên mép bo minh họa cách nối hai nhóm điểm hàn.',
   spec:[['Bộ chuyển đổi','HX711 · 24 bit'],['Tốc độ tháng 11','80 mẫu/giây danh định'],['Đầu vào tháng 11','Hai dầm chung một kênh']],
   pin:'DOUT đưa dữ liệu tới GPIO 18. SCK nhận xung từ GPIO 19. Chân RATE (15) được kéo lên 3,3 V qua điện trở 1 kΩ.',
   check:'Ảnh nguyên mẫu chưa đủ rõ để xác định chức năng từng dây theo màu. Cần đối chiếu sơ đồ của đúng phiên bản trước khi đấu nối.',page:5,source:'Hình 3 · Mạch đọc và cáp',angle:[.23,1.24],
   from:['Dây nối bo HX711',0],to:['Dây nối bo HX711',1]
  },
  idc:{
   title:'Cáp dẹt và bo nối IDC',short:'Cáp dẹt',photo:'z14',ends:['Mạch đọc','Giắc trong hộp'],
   line:'Cáp dẹt từ mạch đọc đi qua hai giắc trên bo trung gian. Đoạn thứ hai đi qua khe vỏ tới giắc trong hộp.',
   spec:[['Trên ảnh','2 đoạn cáp · 1 bo nối'],['Bó cáp tháng 11','1 m theo thiết kế'],['Vạch đỏ','Đánh dấu mép cáp']],
   pin:'Bảng 3 nêu chân tín hiệu trên ESP32-S3. Tài liệu chưa ghi thứ tự từng lõi qua hai đầu IDC.',
   check:'Khe trên vỏ chỉ dẫn cáp đi qua. Điểm tiếp xúc điện nằm ở giắc trên bo bên trong.',page:5,source:'Hình 3 · Bo trung gian',angle:[.31,1.28],
   from:['Cáp dẹt',0,27],to:['Cáp dẹt trong hộp',1]
  },
  tft:{
   title:'Màn hình TFT',short:'Màn TFT',photo:'z18',ends:['ESP32-S3','Mặt sau TFT'],
   line:'Bó dây màu từ hàng chân còn lại đi trong ống bọc đen tới bo đỏ sau màn hình. Bộ điều khiển gửi lệnh vẽ và dữ liệu theo giao tiếp SPI.',
   spec:[['Màn hình','3,5 inch · 480 × 320 px'],['Tháng 11','ILI9488 · SPI 24 MHz'],['Nguồn tháng 11','VCC 5 V · LED 3,3 V'],['Làm mới theo thiết kế','10 lần/giây']],
   pin:'CS chọn màn hình ở GPIO 10. MOSI gửi dữ liệu ở 11, SCK cấp xung ở 12, DC chọn lệnh hoặc dữ liệu ở 13. RST đặt lại màn hình ở GPIO 6.',
   check:'Ảnh mặt sau ghi TFT SPI và 480 × 320. Mã chip điều khiển tháng 12 chưa được xác nhận.',page:5,source:'Hình 3 · Hộp hiển thị',angle:[.04,1.20],
   from:['Dây TFT',0],to:['Dây phía sau TFT',0],reverse:true
  },
  usb:{
   title:'Cổng USB-C',short:'USB',photo:'z15',ends:['Cổng USB-C','Bo xử lý'],
   line:'Máy tính nhận bản ghi qua cáp USB. Hai ổ cắm có cùng hình dáng nên cần kiểm tra đúng cổng dữ liệu của bo.',
   spec:[['Tháng 11','UART/COM · 921600 bps'],['Nguồn hệ thống tháng 11','3,3–5,0 V DC'],['Tháng 12','Truyền qua USB']],
   pin:'BC-TN03 ghi dữ liệu đi qua UART/COM vì hai chân USB-OTG nội trùng GPIO 19 và 20. Báo cáo chưa chỉ rõ từng ổ trong ảnh.',
   check:'Khi thử trên nộm, tắt Wi-Fi và truyền dữ liệu qua USB. Tốc độ cổng tháng 12 chưa được ghi trong phụ lục.',page:9,source:'Hình 8 · Thử Wi-Fi',angle:[-.66,.79],
   from:['Ổ USB'],to:['Vỏ chắn nhiễu ESP32-S3']
  },
  pressure:{
   title:'Bo đo áp suất',short:'Áp suất',photo:'z24',ends:['Bo áp suất','ESP32-S3'],
   line:'Ở bản tháng 11, cảm biến nhận áp suất từ túi khí qua ống. HX710B đổi tín hiệu thành số rồi gửi về bo điều khiển.',
   spec:[['Cảm biến','MPS20N0040D'],['Bộ đọc','HX710B · 24 bit'],['Đường kính ống','4–6 mm']],
   pin:'DOUT đưa dữ liệu về GPIO 16. SCK nhận xung qua GPIO 17. VCC và GND là hai chân nguồn.',
   check:'Chỉ có trong cấu hình tháng 11. Báo cáo nêu tín hiệu tham chiếu chưa hiệu chuẩn với áp kế chuẩn.',page:7,source:'Bảng 3 · Kênh áp suất',angle:[.84,1.16],
   from:['Dây mô-đun áp suất',1],to:['Dây mô-đun áp suất',0]
  },
  alert:{
   title:'Còi và tín hiệu báo',short:'Còi báo',photo:'z08',ends:['Còi minh họa','Bo đọc'],
   line:'Còi phát âm thanh theo tín hiệu điều khiển. Linh kiện tròn màu đen trên mô hình được dùng để minh họa.',
   spec:[['Còi tháng 11','5 V · mặc định tắt'],['Điều khiển','PWM qua transistor']],
   pin:'GPIO 21 điều khiển còi. GPIO 47 để dự phòng cho mô-tơ rung, chưa phải linh kiện đã lắp.',
   check:'Ảnh chưa xác nhận linh kiện tròn là còi. Chưa có đường dây chi tiết để dựng chính xác vị trí đấu của còi tháng 12.',page:7,source:'Bảng 3 · Kênh báo',angle:[.61,.69],
   from:['Mặt còi'],to:['Mạch đọc']
  }
 };
 const keyFor=(i,j)=>i===6?['esp','esp','usb','tft','tft','idc','esp','pressure'][j]||'esp':
   i===5?['hx','hx','load','fsr','imu','idc','hx','alert'][j]||'hx':i===2?'load':i===3?'imu':'fsr';
 const link=(url,label)=>'<a href="'+url+'" target="_blank" rel="noopener">'+text(label)+' ↗</a>';
 const specs=list=>'<dl class="netSpecs">'+list.map(([k,v])=>'<div><dt>'+text(k)+'</dt><dd>'+text(v)+'</dd></div>').join('')+'</dl>';
 const summary=()=>specs(paths.esp.spec);
 const report='docs/bc-tn03.pdf#page=';
 // Show the two connected ends together and suppress unrelated harnesses.
 function visible(key,{rig,m,i,branch}){
   const name=m.name;
   // Supports stay on the plate / housing during disassembly. Include
   // them under the matching board when tracing an assembled circuit.
   const pcb=rig==='pcb'||!!m.userData.boardSupport;
   const reader=rig==='reader'||rig==='readerScrew'||!!m.userData.readerSupport,imu=rig==='imu';
   if(m.userData.sleeve&&key!=='tft')return false;
   const socket=branch===undefined;
   if(!socket){
     if(key==='esp')return /^Dây nhảy/.test(name);
     if(key==='idc')return branch===3;
     if(key==='tft')return branch===4;
     if(key==='pressure')return name==='Dây mô-đun áp suất';
     if(key==='hx')return name==='Dây nối bo HX711';
     return branch===({fsr:0,imu:1,load:2})[key]
   }
   if(key==='usb'||key==='esp')return pcb&&!/áp suất/.test(name);
   if(key==='tft')return pcb||rig==='lid';
   if(key==='idc')return reader||pcb||/^Khe cáp|^Miệng khe cáp/.test(name);
   if(key==='pressure')return pcb||i===6&&rig==='case'&&/áp suất|MPS20|HX710B|Giắc bốn|Chân tín hiệu|Chân cảm biến|Điểm bắt vít|Lỗ bắt vít|Linh kiện lọc|Chân IC/.test(name);
   if(key==='fsr')return reader||i===4;
   if(key==='load')return reader||i===2&&!/Screw/.test(rig);
   if(key==='imu')return reader||imu;
   return reader;
 }
 // Sample the centre of the first or last ring of the actual curved wire.
 function anchors(key,pieces,T,n){
   const cfg=paths[key];
   const matches=([name,,segments])=>pieces.filter(p=>p.m.name===name&&(!segments||p.m.geometry.parameters.tubularSegments===segments));
   const first=matches(cfg.from),last=matches(cfg.to);
   function center(list,end,reverse){
     const v=new T.Vector3(),q=v.clone();
     const chosen=n<0?list:[list[reverse?list.length-1-n:n]];
     for(const p of chosen){
       const m=p.m;
       if(end===undefined){v.add(m.position);continue}
       const g=m.geometry,{radialSegments:r,tubularSegments:k}=g.parameters;
       for(let j=0;j<r;j++)v.add(q.fromBufferAttribute(g.attributes.position,end?k*(r+1)+j:j).multiplyScalar(1/r));
       v.add(m.position)
     }
     return v.multiplyScalar(1/chosen.length)
   }
   if(!first.length||!last.length)return null;
   return {a:center(first,cfg.from[1],false),b:center(last,cfg.to[1],cfg.reverse),ends:key==='hx'&&jumperColors[n]?cfg.ends.map(label=>label+' · '+jumperColors[n]):cfg.ends,angle:cfg.angle};
 }
 function strand(key,p,n,counts){
   if(n<0||p.branch===undefined)return true;
   if(p.m.name==='Băng cách điện màu hổ phách')return false;
   if(p.m.geometry.type!=='TubeGeometry')return true;
   const {name,geometry}=p.m;
   if(name==='Bó dây bọc đen')return true;
   const k=name+geometry.parameters.tubularSegments;
   const j=counts[k]||0;counts[k]=j+1;
   if(key==='esp'&&name!=='Dây nhảy đến giắc cáp')return false;
   return (name==='Dây phía sau TFT'?6-j:j)===n
 }
 function panel(key,wire=-1,end=0){
   const cfg=paths[key],photo=photos[ph(cfg.photo)];
   const opts=Object.entries(paths).filter(([k])=>k!=='pressure'||nov);
   const links=link(report+6,'Thiết kế · tr. 6')+link(report+7,'Bảng 3 và Hình 5 · Sơ đồ GPIO')+
    (key==='pressure'||key==='alert'?'':link('docs/bao-cao.pdf#page='+cfg.page,cfg.source))+
    (key==='esp'?link(espPDF,'Tài liệu Espressif'):key==='tft'?link(report+9,'Phần mềm · tr. 9'):'');
   const chips=[['Cả đường dây',0],[cfg.ends[0],1],[cfg.ends[1],2]];
   if(cfg.from.length===1)chips[0][0]='Toàn cảnh';
   const colors=viewer?.cores?.(cfg.from)||[];
   const label=i=>key==='hx'?jumperColors[i]:i+1;
   const rows=['esp','tft'].includes(key)?'<div class="netRows" role="group" aria-label="Hai hàng chân ESP32-S3">'+
     [['esp','Giắc cáp ↔ ESP32'],['tft','ESP32 ↔ Màn TFT']].map(([k,name])=>'<button data-circuit="'+k+'" aria-pressed="'+(key===k)+'">'+name+'</button>').join('')+'</div>':'';
   return '<section class="traceSheet"><div class="traceTop"><button data-do="backfull">'+icon('ArrowLeft')+' Mô hình</button><strong>Soi mạch</strong></div>'+
    '<label class="netSelect">Chọn mạch hoặc tín hiệu<select aria-label="Chọn mạch hoặc tín hiệu" data-net>'+opts.map(([k,p])=>'<option value="'+k+'" '+(key===k?'selected':'')+'>'+p.title+'</option>').join('')+'</select></label>'+
    '<div class="netContent">'+rows+
    '<div class="netEnds">'+chips.map(([name,i])=>'<button data-end="'+i+'" aria-pressed="'+(i===end)+'">'+name+'</button>').join('')+'</div>'+
    (colors.length>1?'<div class="coreBar"><span>'+(key==='idc'?'Lõi cáp':'Soi dây')+'</span><button data-core="-1" aria-pressed="'+(wire<0)+'">Tất cả</button>'+colors.map((color,i)=>'<button data-core="'+i+'" style="--lead:'+color+'" aria-label="Dây ' +label(i)+' trong mô hình" title="Dây ' +label(i)+'" aria-pressed="'+(wire===i)+'">' +label(i)+'</button>').join('')+'</div>':'')+
    (colors.length>1?'<small class="netHint">'+(key==='hx'?'Chọn một màu để theo dõi dây từ A đến B. Màu dây chỉ dùng cho mô hình.':'Số trên nút là thứ tự dây minh họa, không phải số chân GPIO.')+'</small>':'')+
    '<p>'+text(cfg.line)+'</p>'+specs(cfg.spec)+
    '<div class="pinout"><b>Chân tín hiệu · Bảng 3, tháng 11</b>'+text(cfg.pin)+'</div>'+
    '<div class="netProof"><button data-photo="'+ph(cfg.photo)+'" aria-label="Xem ảnh gốc"><img src="assets/photos/'+cfg.photo+'.webp" alt="'+text(photo.title)+'"><span>Ảnh thật ↗</span></button><div>'+text(cfg.check)+'</div></div>'+
    '<div class="netSources">'+links+'</div><p class="netFoot">Màu, thứ tự dây và vị trí chân trong hình dùng để minh họa. Chưa có sơ đồ từng chân của bản tháng 12.</p>'+
    '</div></section>';
 }
 let current='',wire=-1,end=0;
 function open(key){
   if(!Object.hasOwn(paths,key)||key==='pressure'&&!nov)return;
   current=key;end=0;wire=-1;
   if(!viewer?.trace){
     modal('Soi mạch',panel(key),'netFlat');return
   }
   if(!stage.classList.contains('tracing'))isolate(6);
   stage.classList.add('tracing');
   const box=stage.querySelector('.isopart');
   box.innerHTML=panel(key);box.scrollTop=0;
   viewer.trace(key,end,wire)
 }
 function pick(name){
   const key=/áp suất|HX710/.test(name)?'pressure':/TFT|Bó dây bọc đen/.test(name)?'tft':/Dây nhảy|ESP32-S3/.test(name)?'esp':
     /USB/.test(name)?'usb':/còi|Còi|Lỗ thoát âm/.test(name)?'alert':/FSR/.test(name)?'fsr':/quán tính/.test(name)?'imu':name==='Dây tín hiệu'?'load':/[Cc]áp dẹt|IDC|Mạch nối cáp/.test(name)?'idc':/HX711|Mạch đọc|Bo chuyển đổi/.test(name)?'hx':null;
   if(!key||key==='pressure'&&!nov)return false;
   open(key);return true
 }
 document.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.circuit)return open(b.dataset.circuit);
   if(!b.closest('.traceSheet'))return;
   if(b.hasAttribute('data-core'))wire=Number(b.dataset.core);
   else if(b.hasAttribute('data-end'))end=Number(b.dataset.end);
   else return;
   const attr=b.hasAttribute('data-core')?'core':'end';
   b.closest('.traceSheet').querySelectorAll('[data-'+attr+']').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
   viewer?.trace?.(current,end,wire);
 });
 document.addEventListener('change',e=>{if(e.target.matches('[data-net]'))open(e.target.value)});
 function linked(){
   const u=new URL(location.href),key=u.searchParams.get('mach');
   if(!key||!Object.hasOwn(paths,key))return;
   if(key==='pressure'&&!nov){pickVersion(true);render(false)}
   open(key);u.searchParams.delete('mach');history.replaceState(history.state,'',u)
 }
 return {visible,anchors,open,keyFor,summary,strand,linked,pick,paths}
})();
