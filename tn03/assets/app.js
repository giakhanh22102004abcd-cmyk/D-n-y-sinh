'use strict';
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const text=escapeHTML;
const icon=(k)=>'<svg class="icon" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+ICONS[k]+'</svg>';
$$('[data-i]').forEach(n=>n.innerHTML=icon(n.dataset.i));

const photos=PHOTOS_TN03, dialog=$('#popup'), view=$('#view'), stage=$('#stage');
const fmt=(n,k=2)=>Number(n).toLocaleString('vi-VN',{minimumFractionDigits:k,maximumFractionDigits:k}).replace('-','−');
const signed=n=>(n>0?'+':'')+fmt(n);
const dir=e=>e<0?'lệch trái':e>0?'lệch phải':'ở tâm';
const pct=(a,n)=>fmt(100*a/n,1)+'%';
const ph=(file)=>photos.findIndex(x=>x.file===file+'.webp'||x.file===file+'.jpeg');
const sections=['tong-quan','cau-tao','du-lieu','nhat-ky','tien-do','tai-lieu','theo-doi','phong-video'];
const forms=['Công văn đề nghị mượn nộm','Biên bản bàn giao tài sản','Giấy xác nhận thử nghiệm tại bệnh viện','Phiếu xác nhận cơ quan nghiên cứu tại trường (Mẫu IVc)','Phiếu xác nhận cơ quan nghiên cứu tại bệnh viện (Mẫu IVc)','Phiếu đánh giá chuyên môn của bác sĩ và giảng viên y khoa','Phiếu đánh giá trải nghiệm của người học'];
let nov=false;const decemberParts=[
 ['Đế mica và dây đai','140 × 140 × 5 mm','Tấm đế làm điểm tựa cho hai gối đo. Dây đai đi qua các khe trên đế để giữ cụm ép ở vùng bụng mà không cần khoan vào nộm.','z13', 'Hình 2, 3'],
 ['Ngàm và bu lông','4 ngàm in 3D · 4 bu lông','Bốn ngàm in 3D giữ tấm ép song song với đế. Bu lông giới hạn hành trình. Khi tháo và gá lại, cần kiểm tra xem giá trị nền có thay đổi hay không.','z03','Hình 3'],
 ['Hai gối đo lực','Cách nhau 26 mm · 50 kg mỗi cảm biến','Mỗi gối nằm cách tâm 13 mm. Mạch đọc phản lực F₁ ở bên trái và F₂ ở bên phải. 50 kg là tải danh định của từng cảm biến. Hai kênh vẫn cần hiệu chuẩn riêng bằng quả cân chuẩn.','z04','Hình 3, 5'],
 ['Tấm ép mica','120 × 120 × 5 mm','Tấm cứng truyền tải xuống hai cảm biến. Khi hệ gần cân bằng, chênh lệch giữa hai phản lực cho biết hợp lực lệch về phía nào.','z07','Hình 2, 3, 5'],
 ['Cảm biến tiếp xúc','2 vùng bụng · 3 vùng lưng','Hai đầu cảm biến màng (FSR) trên cụm ép ghi nhận tiếp xúc ở bụng. Chọn “Sau lưng” trên nộm 3D để xem ba cảm biến còn lại. Tín hiệu cho biết vùng chạm, chưa cho phép so sánh độ mạnh giữa các vùng.','z02','Hình 3, 10'],
 ['Mạch đọc và cáp dẹt','Đường tín hiệu đến hộp điều khiển','Dây từ cụm đo đi về mạch đọc. Cáp dẹt nối với hộp điều khiển qua bo trung gian. Đầu cắm lỏng có thể làm gián đoạn dữ liệu. Theo mục D5, cờ co_mau_moi cho biết khi nào HX711 có số đọc mới.','z08','Hình 3'],
 ['Hộp điều khiển ngoài','ESP32-S3 · Màn hình · USB','Hộp nằm ngoài cụm ép. Vị trí và kích thước trong mô hình được minh họa theo ảnh. Vi điều khiển ESP32-S3 nhận dữ liệu và chuyển bản ghi sang máy tính qua USB. Trong lần thử đối chứng, thử tắt Wi-Fi trên bo để hạn chế xung âm ở kênh 2.','z18','Hình 3, 4, 7']
];
let parts=decemberParts;
let viewer,route,photo=0,photoBack=null,isopart=-1,data=SAMPLE_TN03,source='',graph='total',focusRow=null,chosen=data.pair.slice(),loading=false;
let appState={done:{},forms:{},entries:[]},storage='tn03-workspace-v1',timer;
function notify(s){const m=$('#message');m.hidden=false;m.textContent=s;clearTimeout(timer);timer=setTimeout(()=>m.hidden=true,5200)}
function validateState(o){
 if(!o||!Array.isArray(o.entries)||!o.done||!o.forms||o.entries.length>1000)throw Error();
 let clean={done:{},forms:{},entries:[]};
 for(const k of ['done','forms'])for(const [id,stamp] of Object.entries(o[k])){
   if(!/^\d{1,3}$/.test(id)||!Number.isFinite(Date.parse(stamp)))throw Error();
   clean[k][id]=new Date(stamp).toISOString()
 }
 for(const e of o.entries){
   if(!/^\d{4}-\d\d-\d\d$/.test(e.date)||typeof e.title!=='string'||typeof e.body!=='string'||!e.title.trim()||e.title.length>100||e.body.length>2400)throw Error();
   clean.entries.push({title:e.title,date:e.date,body:e.body})
 }
 return clean
}
try{let raw=localStorage.getItem(storage);if(raw)appState=validateState(JSON.parse(raw))}catch{notify('Không đọc được dữ liệu đã lưu. Bạn có thể nhập bản sao JSON.')}
function save(){try{localStorage.setItem(storage,JSON.stringify(appState))}catch{notify('Trình duyệt chặn lưu cục bộ. Hãy xuất bản sao JSON trước khi đóng trang.')}}
function modal(title,body,cls=''){
 dialog.className=cls;dialog.innerHTML='<div class="modalbar row"><h3 id="dtitle">'+text(title)+'</h3><button data-do="close" aria-label="Đóng">'+icon('X')+'</button></div>'+body;
 dialog.setAttribute('aria-labelledby','dtitle');if(!dialog.open)dialog.showModal();dialog.scrollTop=0
}
function showPart(i){
 const [title,spec,desc,src,cite]=parts[i];
 modal('Hồ sơ bộ phận','<div data-part-current="'+i+'">'+M1Inspect.panel(i,false)+'</div>','wide factPopup')
}
window.showPart=showPart;
const componentNames=['Đế và đai','Ngàm','Gối đo','Tấm ép','FSR','Mạch đọc','Hộp điều khiển'];
const shades=['#85d9ff','#72a7ff','#ffcc38','#bcf0ff','#ff5965','#55e67c','#60e9ea'];
$('.partRail').innerHTML=componentNames.map((n,i)=>'<button data-isolate="'+i+'" style="--tone:'+shades[i]+'"><i>0'+(i+1)+'</i>'+n+'</button>').join('');
function sourcesFor(i){
  const links={4:[2],5:[7],6:[4]};
  return (links[i]||[]).map(j=>REFS_TN03[j]).filter(Boolean).map(ref=>'<a class="partRef" href="'+ref.url+'" target="_blank" rel="noopener">'+ref.title+' '+icon('ArrowUpRight')+'</a>').join('');
}

function gallery(idx,back=null){
 photo=(idx+photos.length)%photos.length;photoBack=back;
 const p=photos[photo];
 modal('Ảnh thực tế · '+(photo+1)+' / '+photos.length,'<div class="photoframe"><img src="assets/photos/'+p.file+'" alt="'+p.title+'"></div><div class="gallerytext"><button data-do="prev" aria-label="Ảnh trước">'+icon('ChevronLeft')+'</button><div><h3>'+p.title+'</h3><p>'+p.note+'</p></div><button data-do="next" aria-label="Ảnh sau">'+icon('ChevronRight')+'</button></div><div class="row"><button class="link" '+(back===null?'data-do="close"':'data-part="'+back+'"')+'>'+icon('ArrowLeft')+'Quay lại</button>'+(p.source?'<a href="'+p.source+'" class="link" target="_blank" rel="noopener">Chú thích gốc ↗</a>':'')+'<a class="link" href="assets/photos/'+p.file+'" download>'+icon('Download')+'Tải ảnh</a></div>','wide')
}
function title(h,desc='',extra=''){
 return '<div class="head"><div><h2>'+h+'</h2>'+(desc?'<p>'+desc+'</p>':'')+'</div>'+extra+'</div>';
}
function button(name,label,ic,cl='small'){return '<button class="'+cl+'" data-do="'+name+'">'+icon(ic)+label+'</button>'}
function caption(){return '<span class="meta">'+icon('CalendarDays')+data.pressDate+'</span>'}
function sourceTag(){return source?'<div class="status"><span>'+icon('FileSpreadsheet')+' Đang xem '+text(source)+' trên máy này</span>'+button('sample','Về bản gốc','RotateCcw')+'</div>':''}
function kpi(name,label,number,unit,detail){
 return '<article class="kpi"><div class="meta">'+icon(name)+label+'</div><strong>'+number+' <small>'+unit+'</small></strong><p>'+detail+'</p></article>'
}
function chartCards(){
 const D=data,n=D.rows.length;
 let all=[['Lệch trái',D.left,'#2361ef'],['Lệch phải',D.right,'#13b4a4'],['Ở tâm',D.center,'#9badc7']];
 let offset=0,segments=all.map(([,count,col])=>{const len=count/n*100,start=offset;offset+=len;
 return count?'<circle cx="80" cy="80" r="65" fill="none" stroke="'+col+'" stroke-width="19" pathLength="100" stroke-dasharray="'+(len-(count===n?0:.6))+' 100" stroke-dashoffset="'+(-start)+'" transform="rotate(-90 80 80)"/>':''}).join('');
 return '<div class="figs"><article class="panel graph"><div class="row"><h3>Lực ép theo từng nhịp</h3><select id="measure" aria-label="Đại lượng biểu diễn">'+[['total','Tổng lực'],['channels','Hai gối đo'],['e','Độ lệch']].map(([v,t])=>'<option value="'+v+'" '+(v===graph?'selected':'')+'>'+t+'</option>').join('')+'</select></div><div id="legend"></div><div id="plot"></div></article>'+
 '<article class="panel direction"><h3>Hướng lệch của hợp lực</h3><p>Tại đỉnh lực của mỗi nhịp</p><div class="distribution"><div class="ring"><svg viewBox="0 0 160 160" aria-hidden="true">'+segments+'</svg><span><b>'+n+'</b>nhịp</span></div><div class="directions">'+all.filter(([,c],i)=>c||i<2).map(([l,c,color])=>'<div><span><i class="dot" style="background:'+color+'"></i>'+l+'</span><b>'+c+' nhịp</b><small>'+pct(c,n)+'</small></div>').join('')+'</div></div></article></div>';
}
function metrics(){
 const D=data,N=D.rows.length,top=D.rows.reduce((a,b)=>a.total>=b.total?a:b);
 return '<div class="kpis panel">'+kpi('Activity','Lực trung bình',fmt(D.avg),'N','Trên '+N+' nhịp đo')+kpi('Gauge','Lực lớn nhất',fmt(top.total),'N','Tại nhịp '+top.id)+kpi('ScanLine','Tiếp xúc bụng',D.touch+'/'+N,'nhịp','Ghi nhận ở đỉnh lực')+kpi('TriangleAlert','Cảnh báo khi nhả',D.warn?D.warn.id:'Không có','',D.warn?'Gối phải ghi '+fmt(D.warn.v)+' N':'Trong loạt đo này')+'</div>';
}
function plot(){
 const el=$('#plot');if(!el)return;
 const rows=data.rows,n=rows.length,W=el.clientWidth;if(!W)return;
 const H=W<450?198:208,left=37,right=14,top=14,bottom=27,area=H-bottom-top;
 const channels=graph==='channels',off=graph==='e',u=off?'mm':'N';
 const series=channels?[['f1','Gối trái','#2461ed'],['f2','Gối phải','#09a996']]:[[graph,off?'Độ lệch':'Tổng lực','#2461ed']];
 const vals=series.flatMap(([k])=>rows.map(r=>r[k]));
 const low=Math.min(...vals,0),high=Math.max(...vals,0),raw=(high-low||1)/5;
 const scale=10**Math.floor(Math.log10(raw)),step=[1,2,2.5,3,4,5,6,8,10].map(x=>x*scale).find(x=>x>=raw);
 const min=Math.floor(low/step)*step,max=Math.max(min+step,Math.ceil(high/step)*step);
 const x=i=>left+i*(W-left-right)/(n-1),y=value=>top+area*(max-value)/(max-min);
 const labels=series.map(([,l,c])=>'<span><i style="background:'+c+'" class="dot"></i>'+l+' ('+u+')</span>');
 if(graph==='total')labels.push('<span><i class="dash"></i>Trung bình '+fmt(data.avg)+' N</span>');
 $('#legend').innerHTML=labels.join('');
 let svg='<svg width="100%" height="'+H+'" viewBox="0 0 '+W+' '+H+'" role="group" aria-label="Biểu đồ theo nhịp"><defs><linearGradient id="wash" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2875ff" stop-opacity=".19"/><stop offset="1" stop-color="#2875ff" stop-opacity=".01"/></linearGradient></defs>';
 for(let t=0;t<=Math.round((max-min)/step);t++){
  const v=min+step*t,Y=y(v);
  svg+='<path d="M'+left+' '+Y+'H'+(W-right)+'" stroke="'+(v===0?'#b4c2d8':'#dfe6ee')+'" stroke-dasharray="'+(v===0?'0':'4 4')+'"/><text x="'+(left-9)+'" y="'+(Y+4)+'" text-anchor="end">'+(+v.toFixed(3)).toLocaleString('vi-VN')+'</text>';
 }
 if(graph==='total')svg+='<path d="M'+left+' '+y(data.avg)+'H'+(W-right)+'" stroke="#93a2b9" stroke-width="1.4" stroke-dasharray="6 5"/>';
 for(const [key,,col] of series){
  const path=rows.map((v,i)=>(i?'L':'M')+x(i)+' '+y(v[key])).join(' ');
  if(graph==='total')svg+='<path d="'+path+'V'+y(min)+'H'+x(0)+'Z" fill="url(#wash)"/>';
  svg+='<path d="'+path+'" stroke="'+col+'" stroke-width="2.6" stroke-linejoin="round" fill="none"/>';
  rows.forEach((r,i)=>svg+='<circle cx="'+x(i)+'" cy="'+y(r[key])+'" r="4" fill="'+col+'" stroke="white" stroke-width="1.7"/>')
 }
 const spacing=Math.ceil(34/(x(1)-x(0)));
 rows.forEach((r,i)=>{
   if((i%spacing===0&&n-i>spacing)||i===n-1)svg+='<text x="'+x(i)+'" y="'+(H-4)+'" text-anchor="middle">'+r.id+'</text>';
   svg+='<rect data-point="'+i+'" tabindex="0" role="button" aria-label="'+r.id+', '+fmt(r.total)+' N, '+signed(r.e)+' mm" x="'+Math.max(0,x(i)-(x(1)-left)/2)+'" width="'+(x(1)-left)+'" y="0" height="'+H+'" fill="transparent"/>'
 });
 el.innerHTML=svg+'</svg><div id="tooltip" hidden></div>';
 function show(i){const tip=$('#tooltip'),d=rows[i];tip.hidden=false;tip.style.left=Math.max(0,Math.min(W-178,x(i)-89))+'px';tip.innerHTML='<b>'+d.id+' · '+fmt(d.total)+' N</b><br>Trái '+fmt(d.f1)+' N<br>Phải '+fmt(d.f2)+' N<br>Độ lệch '+signed(d.e)+' mm'}
 $$('[data-point]').forEach(a=>{const idx=+a.dataset.point;
  a.onmouseenter=a.onfocus=a.onclick=()=>show(idx);
  a.onkeydown=e=>{if(e.key==='Enter')show(idx);if(e.key==='Escape')$('#tooltip').hidden=true};
  a.onblur=()=>$('#tooltip').hidden=true
 });
 el.onmouseleave=()=>$('#tooltip').hidden=true;
}
const observed=new ResizeObserver(()=>plot());
function overview(){
 const D=data;
 return sourceTag()+title('Kết quả thực nghiệm','','<div class="actions">'+caption()+'<a href="#du-lieu" class="link">Xem chi tiết '+icon('ArrowRight')+'</a></div>')+chartCards()+metrics()+
 '<section class="panel insight"><div><div class="eyebrow">CÂU HỎI NGHIÊN CỨU</div><h2>Hai nhịp có tổng lực gần nhau liệu có dồn lực về cùng một bên?</h2><p>'+D.pair[0].id+' '+dir(D.pair[0].e)+', '+D.pair[1].id+' '+dir(D.pair[1].e)+'. Tổng lực chênh '+fmt(D.dF)+' N. Trên tấm ép, hai vị trí hợp lực cách nhau '+fmt(D.dE)+' mm.</p><a class="link" href="#du-lieu">So sánh các nhịp '+icon('ArrowRight')+'</a></div><button data-photo="0"><img src="assets/photos/setup.webp" alt="Mô-đun gắn trên nộm, xem ảnh đầy đủ"></button></section>'+scope();
}
function scope(){return '<p class="scope">'+icon('Info')+'<span>Thử nghiệm trên nộm. Hai kênh lực còn chờ hiệu chuẩn. Không dùng số đo để xác định mức lực an toàn cho người thật.</span></p>'}
function hardware(){
 return title('Bảy cụm của M1 qua ảnh thật','Chọn ảnh để xem chức năng và thông số. Dùng “Xem riêng 3D” để so với ảnh gốc.',nov?'':'<a href="assets/M1.glb?v=m1nam" class="small" download>'+icon('Download')+'Tải 3D · GLB</a>')+
 '<div class="photos">'+parts.map(([name,spec,,file],id)=>'<button class="panel photo" data-part="'+id+'"><img src="assets/photos/'+file+'.webp" alt="'+name+'"><span><b>'+name+'</b><small>'+spec+'</small></span></button>').join('')+
 '<button class="panel photo" data-do="gallery"><img src="assets/photos/z01.webp" alt="Toàn bộ thiết bị"><span><b>Toàn bộ '+photos.length+' ảnh</b><small>Cụm ép, nộm và hộp điều khiển</small></span></button></div>'+
 '<details class="panel budgetInfo"><summary>'+icon('Table2')+' Chi phí mua hàng và dự toán</summary>'+M1Inspect.table()+'</details>'+
 (nov?'<article class="panel explainer"><h3>Cấu hình ngày 26/11/2026</h3><p>Hai dầm 50 kg dùng chung một kênh HX711. Tấm đế 145 × 145 × 5 mm và tấm ép 120 × 120 × 5 mm giữ cơ cấu. Bản dựng rút ngắn cáp 1 m. Khoảng cách hai dầm chưa có số đo riêng trong báo cáo gốc. Khoảng hở, lỗ và vị trí mạch chỉ minh họa, không dùng bản dựng để gia công.</p><a class="link" href="docs/bc-tn03.pdf" target="_blank" rel="noopener">Đối chiếu báo cáo gốc '+icon('ArrowUpRight')+'</a></article>':
 '<article class="panel explainer"><h3>Đường đi của một số đo</h3><p>Tấm ép truyền lực xuống hai gối cách tâm 13 mm. Mạch đọc đưa tín hiệu về ESP32-S3. M1 ghi theo chu kỳ thiết kế 5 ms, tương ứng 200 dòng mỗi giây. '+sourcesFor(5)+' hỗ trợ 10 hoặc 80 số đọc mới mỗi giây tùy cấu hình. Cờ <code>co_mau_moi</code> trong mục D5 giúp phân biệt bản tin mới với số đọc lặp.</p><p>MPU-6050 có gia tốc kế và con quay hồi chuyển, mỗi loại ba trục. Theo báo cáo, đầu nối tại cụm bụng còn chập chờn nên chưa thể dùng góc để chấm điểm. <a class="link" target="_blank" rel="noopener" href="'+REFS_TN03[3].url+'">Xem thông số InvenSense '+icon('ArrowUpRight')+'</a></p></article>'+
 '<article class="panel explainer"><h3>Kích thước nào có thể kiểm tra?</h3><p><a href="docs/thiet-bi.html">15 ảnh chú thích</a> · <a href="docs/thiet-bi.html#kich-thuoc">Kích thước tấm và 26 chi tiết in 3D</a></p><p>Mô hình dùng kích thước hai tấm mica và khoảng cách hai gối theo Phụ lục IIIa. Hình dáng ngàm, vị trí lỗ, dây dẫn, mạch và khoảng hở được dựng ước lệ từ ảnh. Khi tách lớp, khoảng cách theo chiều cao được tăng để nhìn rõ các chi tiết.</p><p>Đây là mô hình thuyết minh. Cần đo lại và có bản vẽ dung sai trước khi gia công. Chế độ Toàn bộ hiển thị thêm hộp điều khiển và đường cáp ước lệ. Tệp GLB tải về có bảy nhóm, gồm cả hộp điều khiển. Màu chú thích và khoảng cách khi tháo chỉ giúp nhận diện các cụm.</p></article>');
}
function compare(){
 const [a,b]=chosen,dF=Math.abs(a.total-b.total),dE=Math.abs(a.e-b.e);
 $('#compare').innerHTML='<div class="twocol">'+[a,b].map((r,i)=>'<div class="pick"><div class="row"><select aria-label="Nhịp thứ '+(i+1)+'" data-pick="'+i+'">'+data.rows.map(v=>'<option '+(r.id===v.id?'selected ':'')+(chosen[1-i].id===v.id?'disabled':'')+'>'+v.id+'</option>').join('')+'</select><b>'+fmt(r.total)+' N</b></div><div class="track"><span style="width:'+Math.min(100,100*r.share)+'%"></span></div><div class="row"><span>Trái '+fmt(r.f1)+' N</span><span>Phải '+fmt(r.f2)+' N</span></div><p>Gối phải chịu '+pct(r.share,1)+' tải. Hợp lực '+dir(r.e)+' ('+signed(r.e)+' mm).</p></div>').join('')+'</div><p class="result">Chênh tổng lực <b>'+fmt(dF)+' N</b> · Khoảng cách giữa hai vị trí hợp lực <b>'+fmt(dE)+' mm</b>. '+(a.e*b.e<0?'Hai nhịp lệch về hai phía.':a.e*b.e>0?'Hai nhịp lệch cùng phía.':a.e===b.e?'Cả hai hợp lực ở tâm.':'Một nhịp có hợp lực ở tâm.')+'</p>';
}
const reportRows=[["21/12/2026", "Nhịp ép trên nộm", "17", "nhịp"], ["21/12/2026", "Cảnh báo MPU_FAULT", "17", "nhịp"], ["21/12/2026 R03", "F1", "19.48", "N"], ["21/12/2026 R03", "F2", "45.14", "N"], ["21/12/2026 R03", "Tổng lực", "64.62", "N"], ["21/12/2026 R03", "Độ lệch ngang", "5.16", "mm"], ["21/12/2026 R10", "F1", "51.62", "N"], ["21/12/2026 R10", "F2", "17.95", "N"], ["21/12/2026 R10", "Tổng lực", "69.56", "N"], ["21/12/2026 R10", "Độ lệch ngang", "-6.29", "mm"], ["R03 và R10", "Chênh lệch tổng lực", "4.94", "N"], ["R03 và R10", "Khoảng cách giữa hai vị trí hợp lực", "11.45", "mm"], ["Rà soát 19/12/2026", "Số nhịp cũ", "268", "nhịp"], ["Rà soát 19/12/2026", "Giá trị góc đứng yên", "266", "nhịp"], ["Rà soát 19/12/2026", "Vùng chạm được kiểm tra", "5", "vùng"], ["Wi-Fi 21/12/2026", "Thời gian mỗi lần thử xấp xỉ", "5", "s"], ["Wi-Fi 21/12/2026", "Ngưỡng F2", "-0.9", "N"], ["Wi-Fi 21/12/2026", "Dưới ngưỡng khi bật", "48", "mẫu"], ["Wi-Fi 21/12/2026", "Dưới ngưỡng sau khi tắt", "0", "mẫu"], ["Thiết kế M1", "Cạnh đế vuông", "140", "mm"], ["Thiết kế M1", "Cạnh tấm ép vuông", "120", "mm"], ["Thiết kế M1", "Độ dày mỗi tấm", "5", "mm"], ["Thiết kế M1", "Ngàm", "4", "cái"], ["Thiết kế M1", "Đai", "2", "cái"], ["Thiết kế M1", "Cảm biến lực", "2", "cái"], ["Thiết kế M1", "Khoảng cách hai tâm", "26", "mm"], ["Thiết kế M1", "Khoảng cách mỗi cảm biến tới tâm tấm", "13", "mm"], ["Thiết kế M1", "Tiếp xúc bụng", "2", "điểm"], ["Thiết kế M1", "Tiếp xúc lưng", "3", "điểm"], ["Tư liệu", "Ảnh thiết bị", "15", "ảnh"], ["Tư liệu", "Ảnh đơn hàng", "15", "ảnh"], ["Tư liệu", "Đơn mua hàng", "23", "đơn"], ["Tư liệu", "Tổng tiền mua hàng", "1569362", "VND"]];
function reportFigures(){
 const groups=[...new Set(reportRows.map(r=>r[0]))];
 return `<details class="panel explainer" id="reportFigures" open>
 <summary>Số liệu trong báo cáo <span>${reportRows.length} chỉ tiêu</span></summary>
 <div class="rfTools">
 <label><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg><input type="search" id="rfSearch" aria-label="Tìm chỉ tiêu" placeholder="Tìm lực, R03, Wi-Fi…" autocomplete="off"></label>
 <select id="rfGroup" aria-label="Lọc theo nhóm"><option value="">Tất cả nhóm</option>${groups.map(g=>'<option>'+text(g)+'</option>').join('')}</select>
 <button type="button" id="rfReset">Xóa lọc</button></div>
 <div class="rfMeta"><span role="status" id="rfCount"></span><button type="button" id="rfExport">${icon('Download')} Tải kết quả</button>
 <a download href="data/TN03_So_lieu_trong_bao_cao.csv">CSV gốc</a></div>
 <div class="rfScroll" tabindex="0" role="region" aria-label="Bảng chỉ tiêu có thể cuộn">
 <table aria-label="Số liệu trong báo cáo TN03"><thead><tr><th>Nhóm</th><th>Chỉ tiêu</th><th>Giá trị</th><th>Đơn vị</th></tr></thead><tbody></tbody></table>
 <div id="rfEmpty" hidden>Không tìm thấy chỉ tiêu. Thử từ khóa khác hoặc xóa lọc.</div></div>
 <div class="rfNotes"><p><b>MPU_FAULT · 17/17 nhịp</b> Ngày 21/12/2026, cả 17 nhịp đều có cảnh báo. Không dùng góc đo từ MPU để kết luận tư thế.</p>
 <p><b>R10 · Bảng 6</b> Tổng lực trong báo cáo là 69,56 N. Hai giá trị hiển thị 51,62 N và 17,95 N cộng lại là 69,57 N, chênh 0,01 N.</p></div>
 </details>`;
}
function mountReport(){
 const root=$('#reportFigures'),q=$('#rfSearch'),group=$('#rfGroup'),save=$('#rfExport');
 const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[,\.](?=\d)/g,'').replace(/[^a-z0-9]/g,'');
 const index=reportRows.map(r=>r.map(fold));
 let visible=[];
 function filter(){
  const words=q.value.split(/\s+/).map(fold).filter(Boolean);
  visible=reportRows.filter((row,i)=>(!group.value||group.value===row[0])&&words.every(w=>index[i].some(v=>v.includes(w))));
  root.querySelector('tbody').innerHTML=visible.map(([g,k,v,u])=>
    '<tr><td>'+text(g)+'</td><td>'+text(k)+'</td><td>'+Number(v).toLocaleString('vi-VN')+'</td><td>'+text(u)+'</td></tr>').join('');
  root.querySelector('.rfScroll').scrollTop=0;
  $('#rfCount').textContent=visible.length+' / '+reportRows.length+' chỉ tiêu';
  $('#rfEmpty').hidden=visible.length>0;
  save.disabled=!visible.length;
  $('#rfReset').disabled=!q.value&&!group.value;
 }
 q.oninput=group.onchange=filter;
 $('#rfReset').onclick=()=>{group.value=q.value='';filter();q.focus()};
 save.onclick=()=>{
  const csv=[['Nhóm','Chỉ tiêu','Giá trị','Đơn vị'],...visible].map(r=>r.map(v=>'"'+v.replaceAll('"','""')+'"').join(',')).join('\r\n');
  download('TN03-'+visible.length+'-chi-tieu.csv','\uFEFF'+csv+'\r\n','text/csv;charset=utf-8');
 };
 filter();
}
const duoButton='<button type="button" class="btn" data-duo aria-haspopup="dialog">'+icon('Activity')+'So sánh lực 3D</button>';
function results(){
 let d=data,n=d.rows.length,s=d.stats;
 return sourceTag()+title('Dữ liệu thực nghiệm','Loạt đo trên nộm ngày '+d.pressDate+' · '+n+' nhịp được ghi','<div class="actions">'+duoButton+button('import','Nhập Excel','Upload')+button('csv','Xuất CSV','Download')+'</div>')+reportFigures()+chartCards()+metrics()+
 '<article class="panel explainer"><h3>So sánh hai nhịp tại đỉnh lực</h3><div id="compare"></div><p>Với '+n+' nhịp có '+s.pairs+' cặp khác nhau. Có '+s.near+' cặp chênh tổng lực không quá '+Number(d.x.limit).toLocaleString('vi-VN')+' N, trong đó '+s.opp+' cặp lệch trái dấu. Các cặp có thể dùng chung một nhịp. Đây là thống kê mô tả với ngưỡng chọn sau đo.</p></article>'+
 '<article class="panel explainer"><div class="row"><h3>Số đo từng nhịp</h3>'+caption()+'</div><div class="tablewrap"><table><thead><tr><th>Nhịp</th><th>F₁ trái (N)</th><th>F₂ phải (N)</th><th>Tổng (N)</th><th>eₓ (mm)</th><th>Hướng</th><th>Chạm bụng</th></tr></thead><tbody>'+
 d.rows.map(r=>'<tr '+(r.id===d.warn?.id?'class="flag"':'')+'><td>'+r.id+(r.id===d.warn?.id?' *':'')+'</td><td>'+fmt(r.f1)+'</td><td>'+fmt(r.f2)+'</td><td><b>'+fmt(r.total)+'</b></td><td>'+signed(r.e)+'</td><td>'+dir(r.e)+'</td><td>'+(r.contact?'Có':'Không')+'</td></tr>').join('')+'</tbody></table></div>'+
 (d.warn?'<p>* Lúc nhả tay ở '+d.warn.id+', kênh phải ghi '+fmt(d.warn.v)+' N. Bảng giữ giá trị tại đỉnh để đối chiếu.</p>':'')+
 '<details><summary>Cách tính và giới hạn</summary><p>F = F₁ + F₂. Khi tấm ép gần cân bằng, eₓ = '+d.arm.toLocaleString('vi-VN')+' × (F₂ − F₁) / F. Giá trị âm chỉ bên trái, dương chỉ bên phải. Đây là vị trí hợp lực quy đổi, chưa xác định vị trí bàn tay. Dữ liệu gốc trong Bảng 6 được làm tròn từng cột nên tổng có thể chênh 0,01 N. Khi sửa lực, công cụ tính lại tổng từ hai kênh.</p></details></article>'+
 '<section class="twocol more"><article class="panel"><h3>Đối chứng Wi-Fi</h3><p>'+d.wifiDate+' · Số lần F₂ xuống dưới '+fmt(d.threshold,3)+' N trong mỗi pha '+d.duration.toLocaleString('vi-VN')+' giây khi không tải.</p>'+
 d.wi.map((v,i)=>'<div class="barwi"><span>'+['Tắt','Tắt, trừ bì','Bật','Tắt lại'][i]+'</span><div><i style="width:'+v/Math.max(1,...d.wi)*100+'%"></i></div><b>'+v+'</b></div>').join('')+
 '<p>Độ lệch chuẩn khi bật là '+fmt(d.x.sdOn,3)+' N và khi tắt lại là '+fmt(d.x.sdOff,3)+' N. Cần thử lặp để xác định nguyên nhân.</p></article><article class="panel"><h3>Giới hạn của phép thử AI</h3><strong class="big">'+d.latency.toLocaleString('vi-VN')+' µs</strong><p>Thời gian xử lý trung vị của cây quyết định mẫu trên ESP32-S3 sau '+fmt(d.tests,0)+' lượt chạy. Con số này chỉ mô tả tốc độ xử lý trên mạch.</p><p>Cảnh báo hiện do quy tắc phần mềm tạo ra. Độ chính xác phân loại và hiệu quả học tập cần được đánh giá riêng.</p></article></section>'+scope()
}
const when=s=>new Date(s).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',dateStyle:'short',timeStyle:'short'});
function historyPage(){
 let lines=HISTORY_TN03.map((m,i)=>'<article><time>'+m.date+'</time><div><h3>'+m.title+'</h3><p>'+m.text+'</p>'+(m.date==='22/12/2026'?'<a class="link" href="docs/tien-do-22-12.pdf">Báo cáo tiến độ ↗</a> · <a class="link" href="docs/chi-phi.html">Tra đơn hàng ↗</a>':i===4?'<button class="link" data-photo="0">Xem ảnh lắp thử '+icon('ArrowUpRight')+'</button>':'')+'</div></article>').join('');
 let notes=appState.entries.map((o,i)=>'<article><time>'+o.date.split('-').reverse().join('/')+'</time><div><h3>'+text(o.title)+'</h3><p style="white-space:pre-wrap">'+text(o.body)+'</p><button data-edit="'+i+'" class="link">Chỉnh sửa</button></div></article>').join('');
 return title('Hành trình nghiên cứu','Từ câu hỏi đầu tiên ngày 10/03 đến hồ sơ ngày 22/12/2026.','<a class="btn blue" href="docs/cap-nhat.html">Xem ảnh và minh chứng '+icon('ArrowRight')+'</a>')+
 '<div class="panel timeline">'+lines+'</div><details class="beginMore" '+(notes?'open':'')+'><summary>Ghi nhật ký trên máy này</summary>'+title('Ghi chép cá nhân','Ghi chép lưu trong trình duyệt này. Nhật ký nghiên cứu cần người hướng dẫn xác nhận định kỳ theo <a href="docs/the-le.html#khai-bao">Điều 14 và quy định chuyển tiếp</a>. Không nhập tên, thông tin cá nhân hay dữ liệu sức khỏe của người tham gia.',backupButtons())+(notes?button('add','Ghi nhật ký','Plus','btn blue'):'')+
 (notes?'<div class="panel timeline">'+notes+'</div>':'<button class="panel empty" data-do="add">'+icon('NotebookPen')+'Ghi lại thử nghiệm tiếp theo</button>')+'</details>'
}
function editNote(i){
 let o=appState.entries[i]||{title:'',date:new Date(Date.now()+7*3600000).toISOString().slice(0,10),body:''};
 modal('Ghi nhật ký','<form id="logform"><label>Ngày thực hiện<input type="date" name="date" value="'+o.date+'" required></label><label>Tiêu đề<input name="title" maxlength="100" required value="'+text(o.title)+'"></label><label>Cách làm, kết quả và việc tiếp theo<textarea rows="6" name="body" required maxlength="2400">'+text(o.body)+'</textarea></label><div class="row">'+(i>=0?button('remove','Xóa ghi chép','Trash2'):'<span></span>')+'<button type="submit" class="btn blue">Lưu ghi chép</button></div></form>');
 const frm=$('#logform');if(i>=0)frm.querySelector('[data-do=remove]').type='button';
 frm.onsubmit=e=>{e.preventDefault();const item=Object.fromEntries(new FormData(frm));if(!item.title.trim()||!item.body.trim()){frm.elements.title.focus();return}
 if(i>=0)appState.entries[i]=item;else appState.entries.push(item);
 appState.entries.sort((a,b)=>b.date.localeCompare(a.date));save();dialog.close();render(false);notify('Đã cập nhật nhật ký trên máy này.')};
 if(i>=0)$('[data-do=remove]').onclick=e=>{if(confirm('Xóa ghi chép này trên máy?')){appState.entries.splice(i,1);save();dialog.close();render(false)}}
}
function backupButtons(){return '<div class="actions">'+button('export','Sao lưu','Download')+button('restore','Khôi phục','History')+'</div>'}
function checklist(k,items){
 let last='';
 return items.map(({title,deadline},i)=>{
    const date=deadline!==last?'<h3>'+text(deadline)+'</h3>':'';
    last=deadline;const stamp=appState[k][i];
    return date+'<label class="task"><input type="checkbox" data-group="'+k+'" data-id="'+i+'" '+(stamp?'checked':'')+'><span>'+text(title)+'</span><small>'+(stamp?'Đã xác nhận · '+when(stamp):k==='forms'?'Chờ xác minh':'Chưa đánh dấu')+'</small></label>'
 }).join('')
}
function progress(){
 const tasks=(data.tasks?.length?data.tasks:SAMPLE_TN03.tasks).map(item=>{
   // Preserve workbook rows and saved check indices while clarifying the internal display deadlines.
   const label={
    'Chốt số liệu và hoàn thiện poster':'Đối chiếu poster với số liệu đã chốt trong thời gian nghiên cứu',
    'Hoàn thiện sản phẩm và mô hình':'Chuẩn bị nguyên mẫu và mô hình để trưng bày',
    'Gửi hồ sơ cho Sở trước hạn':'Đơn vị dự thi gửi hồ sơ cho Sở trước hạn',
    'Dự thi cấp tỉnh':'Dự kiến kết thúc kỳ thi cấp tỉnh'
   };
   return Object.hasOwn(label,item.title)?{...item,title:label[item.title]}:item;
 });
 const done=tasks.filter((_,i)=>appState.done[i]).length,total=tasks.length;
 const formItems=forms.map((title,i)=>({title:'0'+(i+1)+' · '+title,deadline:''}));
 return sourceTag()+title('Từ nghiên cứu đến dự thi','Nhật ký từ 10/03/2026. Lịch thi cấp tỉnh từ 08 đến 10/01/2027 theo Công văn 5455.','<a class="small" href="docs/cap-nhat.html">Hành trình qua ảnh '+icon('ArrowRight')+'</a>')+
 '<div class="pastStrip"><a href="#nhat-ky"><b>Tháng 3–4</b>Thử hai cách đo</a><a href="#nhat-ky"><b>Tháng 5–10</b>Thiết kế khung và mạch</a><a href="docs/bc-tn03.pdf"><b>Tháng 11</b>Lắp máy lên nộm</a><a href="#du-lieu"><b>21/12/2026</b>Ghi 17 nhịp ép</a></div>'+
 '<section class="projectCheck panel"><div class="eyebrow">HỒ SƠ CẤP TỈNH &nbsp; / &nbsp; CÔNG VĂN 5455</div><h2>Nộp trước 17 giờ ngày 24/12/2026</h2><div class="actions" style="margin:0 0 16px"><a class="btn blue" href="docs/the-le.html#ho-so">Kiểm tra hồ sơ</a><a class="small" href="docs/the-le.html#tieu-chi">20 tiêu chí chấm</a><a class="small" href="docs/the-le.html#khai-bao">Khai báo AI và hỗ trợ</a></div><p>Đơn vị dự thi nộp trên hệ thống của Sở. Cần xác nhận ngày duyệt, ngày kết thúc nghiên cứu và chữ ký. Lưu riêng biên nhận sau khi gửi. <a href="docs/the-le.html">Xem lịch, thể lệ và văn bản gốc ↗</a></p></section><section class="projectCheck panel"><div class="eyebrow">MINH CHỨNG NGÀY 22/12/2026</div><h2>Kết quả và việc còn thiếu</h2><div class="actions" style="margin:0 0 18px"><a class="small blue" href="docs/tien-do-22-12.pdf" target="_blank" rel="noopener">Báo cáo tiến độ · 3 trang</a><a class="small" href="docs/bang-kiem.pdf" target="_blank" rel="noopener">Kế hoạch nội bộ · 17 việc</a><a class="link" href="docs/bang-kiem.pdf" download>Tải bản kế hoạch</a></div><div class="projectStates"><div><h3>Đã có bản để xem</h3><p><a href="docs/bao-cao.pdf" target="_blank" rel="noopener">Báo cáo IIIa</a>, <a href="docs/minh-chung.html">bảng minh chứng</a>, <a href="docs/poster-in.pdf" target="_blank" rel="noopener">bộ in ba tấm</a>, <a href="docs/poster.pdf">poster điện tử 4 trang</a>, <a href="#thuyet-trinh">14 slide</a>, <a href="luyen-tap.html">36 câu phản biện</a> và <a href="#hoi-dap">trợ lý hỏi đáp</a>.</p></div><div><h3>Kết quả trên nộm</h3><p>M1 đã ghi <a href="#du-lieu">17 nhịp qua USB</a>. Cả 17 nhịp đều có cảnh báo cảm biến góc. Chưa dùng góc nghiêng hoặc độ lún để đánh giá thao tác.</p></div><div><h3>Cần trường đối chiếu</h3><p>Đối chiếu <a href="docs/chi-phi.html#can-bo-sung">10 khoản thiếu chứng từ</a> với <a href="docs/thiet-bi.html">ảnh thiết bị</a>. <a href="docs/the-le.html#tom-tat">Rà bản IIIb</a> vì số người tham gia trong bản cũ mâu thuẫn với IIIa. Không tính 17 nhịp thành 17 người.</p></div></div></section>'+
 '<details class="beginMore"><summary>Phần phát triển thêm và việc cần kiểm chứng</summary><article class="panel tasks"><h3>Kiểm tra máy trên web</h3><p>Trạm kiểm tra đã chạy thử tình huống mất kết nối với dữ liệu mô phỏng. Khi dùng M1 thật, cần <a href="docs/ket-noi-m1.pdf">đối chiếu cổng và hai kênh đo</a>. Vùng tô trên 3D chỉ gợi ý nơi kiểm tra. Nếu mất tín hiệu USB, web chưa thể kết luận dây nào đứt hay bo nào hỏng.</p><h3>Hiệu chuẩn và đánh giá</h3><p>Kiểm tra đầu nối cảm biến góc và đặt tải đã biết lên hai gối đo. Dự án đã thử chạy một cây quyết định trên bo. Để đánh giá độ chính xác, cần thêm các lượt tập do người chấm độc lập đánh giá. <a href="docs/tien-do-22-12.pdf#page=3">Xem báo cáo trang 3</a>.</p><h3>Phương án Gen2</h3><p>Dự toán điện tử là 943.000 đ. Hồ sơ chưa ghi nhận đơn mua riêng cho Gen2. <a href="docs/chi-phi.html#gen2">Xem căn cứ chi phí</a>.</p></article></details>'+
 '<details class="beginMore" '+(done?'open':'')+'><summary>Kế hoạch nội bộ và giấy tờ theo hoạt động</summary>'+backupButtons()+'<article class="panel tasks"><div class="row"><h3>'+done+' / '+total+' việc đã đánh dấu</h3><b>'+Math.round(100*done/total)+'%</b></div><progress max="'+total+'" value="'+done+'"></progress><p>Các mốc Excel dùng để phân công nội bộ. Chỉ dùng số liệu đến ngày kết thúc nghiên cứu đã được xác nhận. Tháng 1 dành cho trưng bày và tổng duyệt. <a href="docs/the-le.html#doi-chieu">Xem mốc chốt dữ liệu.</a> Thời điểm xác nhận ghi theo giờ Việt Nam. Trạng thái và nhật ký cá nhân lưu trên trình duyệt này. Bản sao JSON lưu nhật ký và kế hoạch nội bộ. Tải bảng kiểm cấp tỉnh riêng ở mục Thể lệ.</p>'+checklist('done',tasks)+'</article>'+
 title('Giấy tờ theo hoạt động thực tế','Bảy mục dưới đây thuộc kế hoạch cũ. Chỉ kiểm tra khi có hoạt động tương ứng. Mẫu cần nộp xem tại bảng kiểm hồ sơ cấp tỉnh.')+
 '<article class="panel tasks">'+checklist('forms',formItems)+'<p>Chỉ đánh dấu giấy tờ đã xem bản gốc. Trang lưu dấu tự kiểm trên máy. Lưu riêng bản có chữ ký và xác nhận nộp hồ sơ của Sở.</p></article></details>'
}
// Reuse the same film index, player and chapters as the project and slide deck.
function videoRoom(){
 return `<section class="videoRoom" aria-labelledby="videoTitle">
  <div class="flowHead"><h1 id="videoTitle">Phòng video</h1><button data-do="gallery">${icon('Images')} Ảnh thực tế</button></div>
  <div class="filmFeature">
    ${filmCover(0)}
    <div class="keyTimes">
      <h2>Quy trình từ đầu đến cuối</h2>
      <p>Chọn một mốc để xem từ cảnh đó.</p>
      ${[[0,'Ý tưởng và nguyên mẫu'],[10,'Bảy cụm thiết bị'],[45,'Nối dây và lắp ráp'],[64,'Gắn M1 lên nộm'],[76,'Số đo và kết luận'],[88,'Lời cảm ơn']].map(([t,label])=>'<button data-film="0" data-start="'+t+'"><span>'+filmClock(t)+'</span>'+label+icon('Play')+'</button>').join('')}
    </div>
  </div>
  <div class="flowHead"><h2>Thực hành và giải phẫu</h2><button data-nom-view="studio">Nộm 3D ${icon('ArrowRight')}</button></div>
  ${projectClips(guideFilms.slice(1))}
  <div class="roomLinks"><button data-use-m1>${icon('Orbit')} Thực hành từng bước</button><button data-use-m1="throat">${icon('Layers')} 15 mốc giải phẫu</button><a href="docs/huong-dan.html#phan-6">Phụ đề và nguồn ${icon('ArrowUpRight')}</a></div>
 </section>`;
}
function docs(){
 // Resource links and the worked example always refer to the original record,
 // even after a visitor imports a different workbook into the chart viewer.
 const original=SAMPLE_TN03.rows,r=original.find(row=>row.id==='R03');
 const item=(name,tag,attrs,isLink=false,download=false)=>{
   const el=isLink?'a':'button';
   return '<'+el+' class="libRow" '+attrs+'><span>'+text(name)+'</span><small>'+text(tag)+'</small>'+icon(download?'Download':isLink?'ArrowUpRight':'ChevronRight')+'</'+el+'>';
 };
 const link=(name,tag,href,download=false,tags='')=>item(name,tag,'data-find="'+text(tags)+'" href="'+text(href)+'" '+(download?'download':href.startsWith('#')?'':'target="_blank" rel="noopener"'),true,download);
 const movie=i=>{
   const film=mediaM1[i];
   const tags=['video phim',film.format,film.time.replace(/^0/,''),film.desc,...film.steps.map(x=>x[1])].join(' ');
   return item(film.title,film.time,'data-film="'+i+'" data-find="'+text(tags)+'"');
 };
 const group=(symbol,name,body,tags='')=>'<details class="libGroup" data-find="'+tags+'"><summary>'+icon(symbol)+'<span>'+name+'</span>'+icon('ChevronDown')+'</summary><div class="libList">'+body+'</div></details>';
 const refs=(title,ids,info='')=>'<details class="libRefs"><summary>'+title+icon('ChevronDown')+'</summary>'+
   (info?'<p>'+info+'</p>':'')+ids.map(i=>{
    const ref=REFS_TN03[i];
    return '<a data-find="nguồn tham khảo '+text(ref.kind)+'" href="'+text(ref.url)+'" target="_blank" rel="noopener"><span><b>'+text(ref.title)+'</b><small>'+text(ref.note)+'</small></span>'+icon('ArrowUpRight')+'</a>';
   }).join('')+'</details>';
 const menus=[
   group('FileText','Thể lệ và hồ sơ dự thi',
     link('Tiến độ và bảng kiểm dự thi','Trên web','#tien-do')+
     link('Bảng kiểm hồ sơ cấp tỉnh','16 mục','docs/the-le.html#ho-so',false,'hạn nộp phụ lục 24/12 17 giờ')+
     link('Đối chiếu báo cáo và tóm tắt','IIIa · IIIb','docs/the-le.html#tom-tat',false,'17 người học P1 P2 P3')+
     link('Khai báo AI và hỗ trợ','Nhật ký · V · VI','docs/the-le.html#khai-bao',false,'trí tuệ nhân tạo công nghệ số')+
     link('Ẩn danh và phiên bản poster','Trình bày','docs/the-le.html#an-danh')+
     link('Tiêu chí chấm dự án kỹ thuật','20 tiêu chí','docs/the-le.html#tieu-chi',false,'ban giám khảo chấm điểm')+
     link('Văn bản và bảng tra cứu','6 tài liệu','docs/the-le.html#van-ban',false,'quy định quyết định 3195 công văn 5455 kế hoạch 1562 thông tư 84')),
   group('FileText','Hồ sơ bổ sung ngày 22/12/2026',
     link('Báo cáo tiến độ','3 trang PDF','docs/tien-do-22-12.pdf')+
     link('Ảnh và kích thước M1','Xem trên web','docs/thiet-bi.html',false,'A01 A02 A03 A04 A05 A06 A07 A08 A09 A10 A11 A12 A13 A14 A15 STL hộp màn hình tấm đế')+
     link('Ảnh thiết bị có chú thích','15 ảnh · PDF','docs/anh-thiet-bi.pdf')+
     link('Lắp ráp và kích thước','6 ảnh · 26 mẫu','docs/lap-rap.pdf')+
     link('Chi phí và chứng từ','23 đơn','docs/chi-phi.html',false,'đơn hàng tiền mua dự toán 1569362 1.569.362 '+Array.from({length:23},(_,i)=>'D'+String(i+1).padStart(2,'0')).join(' '))+
     link('Ảnh đơn hàng','15 ảnh · PDF','docs/don-hang.pdf')+
     link('Chi tiết chi phí','Excel','data/chi-phi.xlsx',true)),
   group('Images','Xem thiết bị và cách hoạt động',
     item('Ảnh thực tế của M1',photos.length+' ảnh','data-do="gallery"')+
     link('Phòng video','3 phim','#phong-video')+
     link('Giải phẫu vùng họng','Theo cảnh','docs/giai-phau-m1.html',false,'dây thanh nuốt ho đường thở dị vật')+
     link('Đế đỡ hai bo mạch','8 góc nhìn','docs/de-do-mach.html',false,'ốc vít chân trụ đệm dây mạch đọc ESP32-S3')+
     guideFilms.map(movie).join('')+link('Ép nộm và xem lực','3D','?epnom=1#cau-tao',false,'nhấn ép so sánh lực R03 R10')+item('Thực hành có lời đọc','3D','data-press')+
     '<p>Cảnh có bác sĩ là minh họa. M1 chỉ dùng để thử trên nộm.</p>'),
   group('ChartColumn','Kiểm tra '+original.length+' nhịp ép',
     link('Bảng 6 trong báo cáo','Tr. 11','docs/bao-cao.pdf#page=11')+
     link('Đọc biểu đồ và so sánh hai nhịp','Trên web','#du-lieu')+
     link('Cách tính lực và độ lệch','Giải thích','docs/phuong-phap.html')+
     link('Đối chiếu từng kết quả với nguồn','Minh chứng','docs/minh-chung.html')+
     link('Số liệu trong báo cáo · 33 chỉ tiêu','CSV','data/TN03_So_lieu_trong_bao_cao.csv',true)+
     link('Tải bảng số đo từng nhịp','CSV','data/bang-6.csv',true)+
     link('Tải bảng tính của dự án','Excel','data/TN03.xlsx',true)+
     '<p>Mỗi dòng trong Bảng 6 ghi lại lúc lực ép đạt đỉnh. Cần hiệu chuẩn từng cảm biến trước khi đánh giá độ chính xác.</p>','dữ liệu số liệu thực nghiệm r03 r10'),
   group('BookOpen','Đọc báo cáo và quá trình nghiên cứu',
     link('Báo cáo kết quả tháng 12 · Phụ lục IIIa','PDF','docs/bao-cao.pdf')+
     link('Đề tài gốc tháng 11 · BC-TN03','PDF','docs/bc-tn03.pdf')+
     link('Từ ý tưởng đến lần thử trên nộm','Nhật ký','docs/hanh-trinh.html')+
     link('Từ thử cảm biến đến hồ sơ 22/12','Hành trình','docs/cap-nhat.html')),
   group('Box','Khám phá mô hình và kết nối máy',
     link('Xem từng bộ phận của M1','3D','#cau-tao')+
     item('Xoay nộm đã gắn máy','3D','data-mount')+
     item('Ba điểm chạm sau lưng · A08','3D','data-mount="lung"')+
     item('15 mốc giải phẫu','3D','data-use-m1="throat"')+
     item('Gắn dụng cụ M1 lên nộm','3D','data-nom-view="gan"')+
     link('Tải mô hình M1 và hộp điều khiển','GLB','assets/M1.glb?v=m1nam',true)+
     link('Kết nối máy qua USB','PDF','docs/ket-noi-m1.pdf')+
     link('Kiểm tra lỗi và nguồn điện','Đọc trên web','docs/kiem-tra-loi.html')+
     link('Hướng dẫn dự án','Đọc trên web','docs/huong-dan.html')+
     link('Hướng dẫn M1','Word','docs/huong-dan.docx',true),'cấu tạo lắp ráp'),
   group('Monitor','Chuẩn bị thuyết trình',
     item('Trình chiếu trên web','14 trang','data-talk="start"')+
     link('Bài thuyết trình','PDF','docs/thuyet-trinh.pdf')+
     link('Poster điện tử','PDF · 4 trang','docs/poster.pdf')+
     link('Poster dự thảo có nguồn hình','PDF · 4 trang','docs/poster-doi-chieu.pdf')+
     link('Poster ba tấm để in','PDF','docs/poster-in.pdf')+
     link('Luyện trả lời phản biện','36 câu','luyen-tap.html'),'slide trình chiếu'),
   group('FileText','Tra cứu tài liệu tham khảo',
     link('Danh mục nguồn của dự án','Đọc trên web','docs/tai-lieu-tham-khao.html')+
     refs('Hướng dẫn sơ cứu và nghiên cứu',[0,1,2])+
     refs('Thông số linh kiện từ nhà sản xuất',[3,4,7])+
     refs('Thư viện lập trình tham khảo',[5,6],'Đây là gợi ý cho thử nghiệm tiếp theo. Chưa có xác nhận M1 sử dụng các thư viện này.'))
 ];
 const bars=[['Trái',r.f1],['Phải',r.f2]].map(([side,n])=>
   '<div class="libBar"><span>'+side+'</span><i aria-hidden="true"><i style="width:'+100*n/r.total+'%"></i></i><b>'+fmt(n)+' N</b></div>').join('');
 return '<section class="m1Library" aria-labelledby="libTitle">'+
  '<div class="libraryHeading"><h1 id="libTitle">Tài liệu dự án</h1><a href="docs/huong-dan.html">'+icon('BookOpen')+' Hướng dẫn xem M1</a></div>'+
  '<div class="libRead"><div class="libMenu"><h2>Tìm trong tài liệu</h2>'+
  '<div class="libSearch"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.5"/><path d="M16 16l5 5"/></svg>'+
  '<input data-doc-search type="search" aria-label="Tìm trong tài liệu" placeholder="Tìm báo cáo, phim, linh kiện…" autocomplete="off" spellcheck="false">'+
  '<button hidden data-doc-clear aria-label="Xóa tìm kiếm">'+icon('X')+'</button></div>'+
  '<div class="libFeedback"><span role="status" aria-live="polite"></span><button data-doc-clear hidden>Xóa tìm kiếm</button></div>'+
  '<div class="libGroups">'+menus.join('')+'</div></div>'+
  '<aside class="libExample" aria-labelledby="libEx"><div class="libKicker">Ví dụ từ Bảng 6</div><h2 id="libEx">Nhịp ép thứ 3</h2>'+
  '<p>Trong '+original.length+' nhịp ép thử trên nộm, bảng ghi mã <b>R03</b> cho nhịp thứ 3.</p>'+
  '<div class="libGauge">'+bars+'</div>'+
  '<p><b>Bên phải chịu lực nhiều hơn.</b> Tổng lực lúc này là '+fmt(r.total)+' N. Chữ N là ký hiệu của niutơn, đơn vị đo lực.</p>'+
  '<a class="libSource" href="docs/bao-cao.pdf#page=11" target="_blank" rel="noopener">Xem Bảng 6 gốc · Trang 11 '+icon('ArrowUpRight')+'</a>'+
  '<button class="libAsk" data-ask>'+icon('CircleHelp')+'Hỏi thêm về M1</button></aside></div></section>';
}
// Search only the current library. Keep the reader's open sections across searches.
function searchDocs(input){
 const menu=input.closest('.libMenu'), list=menu.querySelector('.libGroups');
 const fold=str=>str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
 const query=fold(input.value), words=query.split(' ');
 const hits=[],phrases=[];
 for(const el of list.querySelectorAll('details')){
   if(!query){
     if('beforeSearch' in el.dataset) el.open=el.dataset.beforeSearch==='yes';
     delete el.dataset.beforeSearch;
   }else{
     if(!('beforeSearch' in el.dataset))el.dataset.beforeSearch=el.open?'yes':'no';
     el.open=true;
   }
 }
 for(const row of list.querySelectorAll('a,button')){
   if(query){
     const group=row.closest('.libGroup'), ref=row.closest('.libRefs');
     const terms=[group.dataset.find,group.querySelector('summary').textContent,ref?.querySelector('summary').textContent,
       row.dataset.find,...Array.from(row.querySelectorAll('span,small,b'),part=>part.textContent)].filter(Boolean).map(fold);
     // Keep short Vietnamese phrases together. Accept both MPU-6050 and MPU6050.
     const tokens=terms.join(' ').split(' ');
     if(terms.some(t=>(' '+t).includes(' '+query)))phrases.push(row);
     if(words.every((word,i)=>tokens.some(t=>i===words.length-1?t.startsWith(word):t===word)||
       (/\d/.test(word)&&terms.some(t=>t.replace(/ /g,'').includes(word)))))hits.push(row);
   }else row.hidden=false;
 }
 const matches=words.length>1&&phrases.length?phrases:hits, count=matches.length;
 if(query) for(const row of list.querySelectorAll('a,button'))row.hidden=!matches.includes(row);
 for(const el of list.querySelectorAll('details')) el.hidden=!el.querySelector('a:not([hidden]),button:not([hidden])');
 list.hidden=!!query&&!count;
 menu.querySelector('.libSearch button').hidden=!input.value;
 menu.querySelector('.libFeedback button').hidden=!list.hidden;
 menu.querySelector('[role=status]').textContent=!query?'':count?count+' kết quả':'Không tìm thấy tài liệu phù hợp.';
}
document.addEventListener('input',e=>{
 if(e.target.matches('[data-doc-search]'))searchDocs(e.target);
});
document.addEventListener('click',e=>{
 const clear=e.target.closest('[data-doc-clear]');
 if(!clear)return;
 const input=clear.closest('.libMenu').querySelector('[data-doc-search]');
 input.value='';
 searchDocs(input);
 input.focus();
});
function toStation(){
 if(route==='theo-doi')return;
 history.pushState(null,'','#theo-doi');render();
}
document.addEventListener('click',e=>{
 if(route==='tong-quan'&&e.target.closest('[data-live=usb],[data-live=show]'))toStation();
},true);
function pickVersion(value){
 nov=value;parts=nov?novemberParts:decemberParts;viewer?.revise?.(nov);
}
function render(reset=true){
 window.M1Workbench?.leave();
 window.closeM1Practice?.();
 window.M1FaultPanel?.close(false);
 const index=Math.max(0,sections.indexOf(location.hash.slice(1)));route=sections[index];
 $$('#nav a').forEach(a=>{a.classList.toggle('active',a.hash==='#'+route);if(a.hash==='#'+route)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(nov&&index!==1)pickVersion(false);
 document.body.classList.toggle('inspecting',index===1);
 document.body.classList.toggle('m1Start',index===0);
 document.body.dataset.section=route;
 M1Inspect.rail();
 const hero=$('#hero');hero.hidden=index>1&&index!==6;
 if(index<2||index===6){
   const intro=$('.intro');if(!intro.dataset.home)intro.dataset.home=intro.innerHTML;
   intro.innerHTML=index===0?`
     <div class="eyebrow"><span></span> TN03 &nbsp; / &nbsp; VẬT LÝ KỸ THUẬT</div>
     <h1>Đo lực ép bụng<br>trên nộm với <em>M1</em></h1>
     <p>Khi tập sơ cứu hóc dị vật, lực ép dồn về bên nào? Hai cảm biến dưới tấm ép đo riêng lực bên trái và bên phải.</p>
     <div class="actions"><button class="btn blue" data-film="0">${icon('Play')} Xem tổng quan <span>1:40</span></button><button class="btn" data-epnom>${icon('Hand')} Ép nộm 3D</button></div>
     <div class="firstLinks"><button data-walk-start>${icon('Compass')} Khám phá M1</button><button data-review-m1="0">Cơ học và giải phẫu</button><button data-nom-view="lung">${icon('ScanLine')} Gắn sau lưng</button><button data-use-m1="throat" data-neck-3d>${icon('Layers')} Giải phẫu họng</button><button data-fault>${icon('Focus')} Kiểm tra máy</button></div>`:index===6?intro.dataset.home:'<div class="eyebrow"><span></span> PHỤ LỤC IIIa <b>/</b> MỤC 2.2</div><h1>Cấu tạo cụm ép <em>M1</em></h1><p>Chọn tên cụm trên mô hình để xoay riêng từng bộ phận và đối chiếu với ảnh thật. Kéo thanh trượt để dừng ở bất kỳ bước nào.</p><div class="actions">'+button('gallery','Ảnh trên nộm','Images','btn blue')+'<a class="btn" href="assets/M1.glb?v=m1nam" download>'+icon('Download')+'Tải GLB</a></div>';
   if(index===1){
     intro.querySelector('h1').innerHTML=nov?'Cụm ép và <em>SideDock 05</em>':'Cấu tạo mô-đun <em>M1</em>';
     intro.querySelector('.eyebrow').innerHTML=nov?'<span></span>BC-TN03 <b>/</b> MỤC 3.1':'<span></span>PHỤ LỤC IIIa <b>/</b> MỤC 2.2';
     const f=nov?'Bản gốc dùng hai dầm chung một kênh, đế 145 mm. Màu, khoảng cách dầm và vị trí dây dùng để minh họa.':'Chọn một cụm để xem gần. Kéo để xoay, chụm hai ngón để thu phóng.';
     intro.querySelector('.actions').insertAdjacentHTML('beforebegin','<div class="editionPicker"><button data-rev="nov" aria-pressed="'+nov+'">Gốc · 11/2026</button><button data-rev="dec" aria-pressed="'+(!nov)+'">M1 · 12/2026</button></div><p class="revCaption">'+f+'</p>');
     const actions=intro.querySelector('.actions');
     actions.insertAdjacentHTML('afterbegin','<button data-costs class="btn">'+icon('Table2')+'Dự toán</button>');
     if(nov)actions.querySelector('a').outerHTML='<a href="docs/bc-tn03.pdf" class="btn" target="_blank" rel="noopener">'+icon('FileText')+'Bản gốc</a>';
     M1Workbench.build(intro,actions,nov,viewer);
     if(!nov)intro.querySelector('.mbBar').insertAdjacentHTML('afterbegin','<button data-review-m1="0">'+icon('Layers')+'Cơ học và giải phẫu</button>');
     if(!nov)intro.querySelector('.mbBar').insertAdjacentHTML('afterbegin',duoButton);
   }
   if(viewer&&reset){
     const args=new URLSearchParams(location.search);
     const demo=index===1&&args.get('tach')==='1';
     viewer.toggle('reset');
     viewer.toggle(index===1&&!demo?'explode':'home');
     if(index===1&&args.get('luc')==='1')viewer.toggle('loads');
     else if(index===1&&args.get('day')==='idc')viewer.toggle('idc');
     else if(demo)viewer.toggle('open');
     else if(index===1&&args.get('day')==='6')viewer.toggle('allWires');
     else if(index===1&&args.get('day')==='1')viewer.toggle('tray');
   }
 }
 observed.disconnect();view.innerHTML=[project,hardware,results,historyPage,progress,docs,Live.panel,videoRoom][index]();
 if(index===1)view.insertAdjacentHTML('afterbegin',manikinPanel());
 if(index===2){compare();mountReport()}
 Live.mounted(index===6?0:1);
 if($('#plot'))observed.observe($('#plot'));
 if(reset)window.scrollTo(0,0);
 if(index===1 && reset && new URLSearchParams(location.search).get('nom')==='1'){
   requestAnimationFrame(()=>document.getElementById('nomM1')?.scrollIntoView({block:'start'}));
   const next=new URL(location.href);next.searchParams.delete('nom');history.replaceState(history.state,'',next);
 }
 menu(false);
 if(index===1)window.M1Workbench?.arrive();
}
function menu(open){$('#nav').classList.toggle('visible',open);$('.mobile').setAttribute('aria-expanded',String(open))}
function download(filename,body,type){
 const url=URL.createObjectURL(new Blob([body],{type}));let link=document.createElement('a');link.download=filename;link.href=url;link.click();setTimeout(()=>URL.revokeObjectURL(url),15000)
}
function isolate(i){
 window.closeM1Practice?.();
 if(!viewer?.isolate)return;
 dialog.close();
 if(i>=0&&!stage.classList.contains('large'))full();
 isopart=i;stage.classList.toggle('solo',i>=0);
 $('.isopart').hidden=i<0;$('.modes').hidden=i>=0;
 if(i>=0){
   $('.isopart').innerHTML=M1Inspect.panel(i,true);
   $('.isopart').scrollTop=0
 }
 if(i<0)$('.isopart').replaceChildren();
 viewer.isolate(i);viewer.resize()
}
function full(){
 if(isopart>=0)isolate(-1);let f=stage.classList.toggle('large');const b=$('[data-do=full]');b.innerHTML=icon(f?'Shrink':'Expand');b.title=f?'Thu gọn':'Mở rộng mô hình';b.setAttribute('aria-label',b.title);b.focus({preventScroll:true});viewer?.resize?.()
}
const cmds={
 full,backfull:()=>isolate(-1),menu:()=>menu(!$('#nav').classList.contains('visible')),close:()=>dialog.close(),gallery:()=>gallery(0),prev:()=>gallery(photo-1,photoBack),next:()=>gallery(photo+1,photoBack),
 add:()=>editNote(-1),
 import:()=>modal('Nhập dữ liệu từ Excel','<p>Chọn tệp TN03.xlsx của bộ poster. Trang đọc số đo từ Poster, các tham số từ Thuyet_trinh cùng tên công việc và hạn trong Tiến độ.</p><p>Dữ liệu được xử lý trên thiết bị, chỉ dùng trong phiên này. Sau khi sửa và lưu Excel, hãy chọn lại tệp để xem số mới. Trạng thái công việc do bạn đánh dấu riêng.</p><div class="actions">'+button('browse','Chọn tệp Excel','FileSpreadsheet','btn blue')+'<a class="link" href="data/TN03.xlsx" download>Tải Excel mẫu '+icon('Download')+'</a></div>'),
 browse:()=>$('#excel').click(),
 sample:()=>{$('#message').hidden=true;data=SAMPLE_TN03;source='';chosen=data.pair.slice();render()},
 csv:()=>download('TN03-'+data.pressDate.replaceAll('/','-')+'.csv','\uFEFF'+['Nhịp;Gối trái (N);Gối phải (N);Tổng lực (N);Độ lệch (mm);Chạm bụng;Lực phải khi nhả có cảnh báo (N)',...data.rows.map(r=>[r.id,...[r.f1,r.f2,r.total,r.e].map(n=>n.toFixed(2).replace('.',',')),r.contact,r.id===data.warn?.id?String(data.warn.v).replace('.',','):''].join(';'))].join('\r\n'),'text/csv;charset=utf-8'),
 export:()=>download('TN03-nhat-ky-tien-do.json',JSON.stringify(appState,null,2),'application/json'),
 restore:()=>$('#backup').click(),
 shortcuts:()=>modal('Phím tắt','<p><b>S</b> · Mở 14 slide. Dùng <b>← →</b> để chuyển slide và <b>N</b> để đọc lời nói.</p><p><b>P</b> · Trình chiếu khi đang ở trang Theo dõi. <b>R</b> · Xoay hoặc dừng mô hình 3D.</p><p><b>Alt + H</b> · Về trang chủ. <b>8</b> · Phòng video.</p><p><b>1 – 7</b> · Dự án, theo dõi, cấu tạo, thực nghiệm, hành trình, tiến độ và tài liệu.</p><p><b>Ctrl + K</b> · Tìm trên toàn trang.</p><p><b>E</b> · Nhập Excel. <b>G</b> · Xem bộ ảnh.</p><p><b>T</b> · Lắp ráp hoặc tách lớp. <b>F</b> · Mở rộng mô hình. <b>X</b> · Nhìn xuyên tấm ép.</p><p>Chọn vùng 3D rồi dùng phím mũi tên để xoay, <b>+</b> và <b>−</b> để thu phóng, <b>0</b> để đặt lại góc nhìn.</p><p>Sau khi phóng to, giữ <b>Shift</b> và kéo hoặc dùng hai ngón để dịch mô hình.</p><p>Dùng <b>← →</b> để chuyển ảnh, <b>Esc</b> để đóng. Nhấn <b>?</b> để xem lại danh sách này.</p>')
};
document.addEventListener('click',e=>{
 const t=e.target.closest('button,a');if(!t)return;
 if(t.closest('nav'))menu(false);
 if(t.dataset.rev){
   pickVersion(t.dataset.rev==='nov');render(false);return
 }
 if(t.hasAttribute('data-load-link')){if(viewer?.isolate){window.scrollTo({top:0,behavior:'smooth'});if($('[data-do=loads]').getAttribute('aria-pressed')!=='true')viewer.toggle('loads')}else location.hash='du-lieu';return}
 if(t.dataset.isolate!==undefined)return isolate(+t.dataset.isolate);
 if(t.dataset.part!==undefined)return showPart(+t.dataset.part);
 if(t.dataset.photo!==undefined)return gallery(+t.dataset.photo,t.dataset.back===undefined?null:+t.dataset.back);
 if(t.dataset.edit!==undefined)return editNote(+t.dataset.edit);
 const c=t.dataset.do;if(!c)return;
 if(c==='angles'&&window.M1Workbench?.choose())return;
 if(['whole','spin','closed','open','detach','reset','plus','minus','pan','motion','angles','labels','loads','ghost'].includes(c))viewer?.toggle(c);else cmds[c]?.()
});
document.addEventListener('change',async e=>{
 const el=e.target;
 if(el.id==='measure'){graph=el.value;plot()}
 if(el.dataset.pick!==undefined){chosen[+el.dataset.pick]=data.rows.find(r=>r.id===el.value);compare()}
 if(el.dataset.group){
   const k=el.dataset.group,i=el.dataset.id;
   if(el.checked)appState[k][i]=new Date().toISOString();else delete appState[k][i];save();
   render(false);$('[data-group="'+k+'"][data-id="'+i+'"]').focus({preventScroll:true})
 }
 if(!['backup','excel'].includes(el.id))return;
 const file=el.files[0];el.value='';if(!file||loading)return;
 loading=true;
 try{
  if(el.id==='backup'){
    if(file.size>6e6)throw Error();
    const copy=validateState(JSON.parse(await file.text()));
    if(confirm('Thay thế nhật ký, tiến độ và trạng thái hồ sơ trên máy bằng bản sao đã chọn?')){appState=copy;save();render(false)}
  }else{
    if(file.size>8e6||!file.name.toLowerCase().endsWith('.xlsx'))throw Error('Hãy chọn đúng bảng TN03 định dạng .xlsx dưới 8 MB.');
    const d=await readTN03(await file.arrayBuffer());data=d;source=file.name;chosen=d.pair.slice();dialog.close();
    if(!['du-lieu','tien-do'].includes(route))location.hash='du-lieu';else render();
    notify('Đã đọc '+d.rows.length+' nhịp. '+d.warnings.join(' '));
  }
 }catch(err){modal('Không thể đọc tệp','<p>'+text(el.id==='backup'?'Chọn bản sao JSON do ứng dụng xuất.':err.message||'Hãy dùng tệp Excel TN03.')+'</p><p>Dữ liệu trước đó vẫn được giữ nguyên.</p>')}
 finally{loading=false}
});
dialog.addEventListener('click',e=>{if(e.target===dialog){let r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.isComposing||e.keyCode===229||e.ctrlKey||e.metaKey||
    e.target.closest?.('input,select,textarea,[contenteditable]:not([contenteditable="false"]),[role="textbox"]'))return;
 if(e.altKey){
   if(e.repeat||e.shiftKey||(e.code!=='KeyH'&&e.key?.toLowerCase()!=='h')||
      document.querySelector('dialog[open],[role="dialog"][aria-modal="true"]:not([hidden]),#stage.large,body.beam'))return;
   e.preventDefault();
   const home=$('header .brand');
   if(location.hash===home.hash){menu(false);window.scrollTo(0,0)}
   else home.click();
   home.focus({preventScroll:true});
   return
 }
 if(document.querySelector('dialog[open]')&&!dialog.open)return;
 if(dialog.open){if(dialog.querySelector('.photoframe')){if(e.key==='ArrowLeft')cmds.prev();if(e.key==='ArrowRight')cmds.next()}return}
 const k=e.key.toLowerCase();
 if(window.M1FaultPanel?.visible()){if(k==='escape')M1FaultPanel.close();return}
 if(document.body.classList.contains('beam')){if(k==='escape'||k==='p'){if(stage.classList.contains('large'))full();else Live.exit()} if(k==='r')viewer?.toggle('spin');if(k==='t'&&isopart<0)viewer?.toggle('open');return}
 if(k==='p'&&['tong-quan','theo-doi'].includes(route)&&!stage.classList.contains('large')){toStation();Live.present();return}
 if(k==='b'&&!$('#hero').hidden){M1Inspect.costs();return}
 if(k==='x'&&!$('#hero').hidden)viewer?.toggle('ghost');
 if(k==='r'&&!$('#hero').hidden)viewer?.toggle('spin');
 if(e.key==='Escape'){menu(false);if(stage.classList.contains('large'))full()}
 if(!$('#hero').hidden){if(k==='f')full();if(k==='t'&&isopart<0)viewer.toggle('open')}
 if(k==='g')cmds.gallery();if(k==='?')cmds.shortcuts();if(stage.classList.contains('large'))return;
 if(k==='e')cmds.import();if(/^[1-8]$/.test(k))location.hash=['tong-quan','theo-doi','cau-tao','du-lieu','nhat-ky','tien-do','tai-lieu','phong-video'][+k-1]
});
window.addEventListener('hashchange',()=>{if(dialog.open&&dialog.classList.contains('cinema')&&mediaM1.some(f=>f.route===location.hash))return;if(dialog.open)dialog.close();if(stage.classList.contains('large'))full();render()});
window.M1Workbench?.attach(stage);
try{viewer=initViewer()}catch(error){
  console.warn('WebGL không sẵn sàng',error);
  stage.classList.add('flatMode');$('#webgl').hidden=true;$('#rendered').hidden=false;$('.tools').hidden=true;$('.hint').hidden=true;$('#markers').hidden=true;$('.sceneBar').hidden=true;
  document.querySelector('[data-do=whole]').hidden=true;$('#rendered').src='assets/m1-0.webp';
  viewer={toggle(v){if(v==='open'||v==='closed'){
    $('#rendered').src='assets/m1-'+Number(v==='open')+'.webp';
    $$('.modes button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.do===v)))
  }}};
}
render();

M1Detail.linked();
if(route==='cau-tao')M1Circuits.linked();
