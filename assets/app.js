'use strict';
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const text=escapeHTML;
const icon=(k)=>'<svg class="icon" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+ICONS[k]+'</svg>';
$$('[data-i]').forEach(n=>n.innerHTML=icon(n.dataset.i));
const github='https://github.com/giakhanh22102004abcd-cmyk/D-n-y-sinh';
const photos=PHOTOS_TN03, dialog=$('#popup'), view=$('#view'), stage=$('#stage');
const fmt=(n,k=2)=>Number(n).toLocaleString('vi-VN',{minimumFractionDigits:k,maximumFractionDigits:k}).replace('-','−');
const signed=n=>(n>0?'+':'')+fmt(n);
const dir=e=>e<0?'lệch trái':e>0?'lệch phải':'ở tâm';
const pct=(a,n)=>fmt(100*a/n,1)+'%';
const ph=(file)=>photos.findIndex(x=>x.file===file+'.webp');
const sections=['tong-quan','cau-tao','du-lieu','nhat-ky','tien-do','tai-lieu'];
const forms=['Công văn đề nghị mượn nộm','Biên bản bàn giao tài sản','Giấy xác nhận thử nghiệm tại bệnh viện','Phiếu xác nhận cơ quan nghiên cứu tại trường (Mẫu IVc)','Phiếu xác nhận cơ quan nghiên cứu tại bệnh viện (Mẫu IVc)','Phiếu đánh giá chuyên môn của bác sĩ và giảng viên y khoa','Phiếu đánh giá trải nghiệm của người học'];
const parts=[
 ['Đế mica và dây đai','140 × 140 × 5 mm','Tấm đế làm điểm tựa cho hai gối đo. Dây đai đi qua các khe trên đế để giữ cụm ép ở vùng bụng mà không cần khoan vào nộm.','z13', 'Hình 2, 3a'],
 ['Ngàm và bu lông','4 ngàm in 3D · 4 bu lông','Bốn ngàm giữ tấm ép song song với đế. Bu lông giới hạn hành trình. Khi tháo và gá lại, cần kiểm tra xem giá trị nền có thay đổi hay không.','z03','Hình 3a, 3b'],
 ['Hai gối đo lực','Cách nhau 26 mm · 50 kg mỗi cảm biến','Mỗi gối nằm cách tâm 13 mm. Mạch đọc phản lực F₁ ở bên trái và F₂ ở bên phải. 50 kg là tải danh định của từng cảm biến, không phải mức lực mục tiêu của bài tập.','z04','Hình 3, 5'],
 ['Tấm ép mica','120 × 120 × 5 mm','Tấm cứng truyền tải xuống hai cảm biến. Khi hệ gần cân bằng, chênh lệch giữa hai phản lực cho biết hợp lực lệch về phía nào.','z07','Hình 2, 3a, 5'],
 ['Cảm biến tiếp xúc','2 vùng bụng · 3 vùng lưng','Hai đầu cảm biến màng (FSR) trên cụm ép ghi nhận tiếp xúc ở bụng. Ba đầu còn lại đặt trên lưng nộm, ngoài cụm 3D. Tín hiệu cho biết vùng chạm, chưa cho phép so sánh độ mạnh giữa các vùng.','z02','Hình 3, 10'],
 ['Mạch đọc và cáp dẹt','Đường tín hiệu đến hộp điều khiển','Dây từ cụm đo đi về mạch đọc. Cáp dẹt nối với hộp điều khiển qua bo trung gian. Đầu cắm lỏng có thể làm gián đoạn dữ liệu. Màu dây trên mô hình chỉ để phân biệt các đường đi.','z08','Hình 3b, 3d'],
 ['Hộp điều khiển ngoài','ESP32-S3 · Màn hình · USB','Hộp nằm ngoài cụm ép. Vi điều khiển ESP32-S3 nhận dữ liệu và chuyển bản ghi sang máy tính qua USB. Hệ thống còn dùng MPU-6050 để theo dõi chuyển động.','z18','Hình 3e, 4, 7a']
];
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
 modal(title,'<div class="partmodal"><img src="assets/photos/'+src+'.webp" alt="'+title+'"><section><h3>'+spec+'</h3><p>'+desc+'</p><p class="fine">Phụ lục IIIa · Mục 2.2 · '+cite+'</p><button class="small" data-photo="'+ph(src)+'" data-back="'+i+'">'+icon('Images')+'Xem bộ ảnh</button>'+(i<6&&viewer?.isolate?'<button class="small blue" data-isolate="'+i+'">'+icon('Box')+'Xem riêng 3D</button>':'')+'</section></div>','wide')
}
window.showPart=showPart;
function gallery(idx,back=null){
 photo=(idx+photos.length)%photos.length;photoBack=back;
 const p=photos[photo];
 modal('Ảnh thực tế · '+(photo+1)+' / '+photos.length,'<div class="photoframe"><img src="assets/photos/'+p.file+'" alt="'+p.title+'"></div><div class="gallerytext"><button data-do="prev" aria-label="Ảnh trước">'+icon('ChevronLeft')+'</button><div><h3>'+p.title+'</h3><p>'+p.note+'</p></div><button data-do="next" aria-label="Ảnh sau">'+icon('ChevronRight')+'</button></div><div class="row"><button class="link" '+(back===null?'data-do="close"':'data-part="'+back+'"')+'>'+icon('ArrowLeft')+'Quay lại</button><a class="link" href="assets/photos/'+p.file+'" download>'+icon('Download')+'Tải ảnh</a></div>','wide')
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
 return title('Từng bộ phận của M1','Chọn bộ phận để xem ảnh gốc và đối chiếu với mục 2.2 của báo cáo.','<a href="assets/M1.glb" class="small" download>'+icon('Download')+'Tải 3D · GLB</a>')+
 '<div class="photos">'+parts.map(([name,spec,,file],id)=>'<button class="panel photo" data-part="'+id+'"><img src="assets/photos/'+file+'.webp" alt="'+name+'"><span><b>'+name+'</b><small>'+spec+'</small></span></button>').join('')+
 '<button class="panel photo" data-do="gallery"><img src="assets/photos/z01.webp" alt="Toàn bộ thiết bị"><span><b>Toàn bộ '+photos.length+' ảnh</b><small>Cụm ép, nộm và hộp điều khiển</small></span></button></div>'+
 '<article class="panel explainer"><h3>Kích thước nào có thể kiểm tra?</h3><p>Mô hình dùng kích thước hai tấm mica và khoảng cách hai gối theo Phụ lục IIIa. Hình dáng ngàm, vị trí lỗ, dây dẫn, mạch và khoảng hở được dựng ước lệ từ ảnh. Khi tách lớp, khoảng cách theo chiều cao được tăng để nhìn rõ các chi tiết.</p><p>Đây là mô hình thuyết minh. Cần đo lại và có bản vẽ dung sai trước khi gia công. Mô hình chỉ thể hiện cụm ép, các thiết bị bên ngoài có trong bộ ảnh.</p></article>';
}
function compare(){
 const [a,b]=chosen,dF=Math.abs(a.total-b.total),dE=Math.abs(a.e-b.e);
 $('#compare').innerHTML='<div class="twocol">'+[a,b].map((r,i)=>'<div class="pick"><div class="row"><select aria-label="Nhịp thứ '+(i+1)+'" data-pick="'+i+'">'+data.rows.map(v=>'<option '+(r.id===v.id?'selected ':'')+(chosen[1-i].id===v.id?'disabled':'')+'>'+v.id+'</option>').join('')+'</select><b>'+fmt(r.total)+' N</b></div><div class="track"><span style="width:'+Math.min(100,100*r.share)+'%"></span></div><div class="row"><span>Trái '+fmt(r.f1)+' N</span><span>Phải '+fmt(r.f2)+' N</span></div><p>Gối phải chịu '+pct(r.share,1)+' tải. Hợp lực '+dir(r.e)+' ('+signed(r.e)+' mm).</p></div>').join('')+'</div><p class="result">Chênh tổng lực <b>'+fmt(dF)+' N</b> · Khoảng cách giữa hai vị trí hợp lực <b>'+fmt(dE)+' mm</b>. '+(a.e*b.e<0?'Hai nhịp lệch về hai phía.':a.e*b.e>0?'Hai nhịp lệch cùng phía.':a.e===b.e?'Cả hai hợp lực ở tâm.':'Một nhịp có hợp lực ở tâm.')+'</p>';
}
function results(){
 let d=data,n=d.rows.length,s=d.stats;
 return sourceTag()+title('Dữ liệu thực nghiệm','Loạt đo trên nộm ngày '+d.pressDate+' · '+n+' nhịp hợp lệ',button('csv','Xuất CSV','Download'))+chartCards()+metrics()+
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
 let lines=HISTORY_TN03.map((m,i)=>'<article><time>'+m.date+'</time><div><h3>'+m.title+'</h3><p>'+m.text+'</p>'+(i===4?'<button class="link" data-photo="0">Xem ảnh lắp thử '+icon('ArrowUpRight')+'</button>':'')+'</div></article>').join('');
 let notes=appState.entries.map((o,i)=>'<article><time>'+o.date.split('-').reverse().join('/')+'</time><div><h3>'+text(o.title)+'</h3><p style="white-space:pre-wrap">'+text(o.body)+'</p><button data-edit="'+i+'" class="link">Chỉnh sửa</button></div></article>').join('');
 return title('Nhật ký nghiên cứu','Từ ý tưởng đến loạt đo trên nộm · Phụ lục V và IIIa',button('add','Ghi nhật ký','Plus','btn blue'))+
 '<div class="panel timeline">'+lines+'</div>'+title('Ghi chép cá nhân','Lưu trên trình duyệt này. Tránh ghi thông tin nhận dạng người tham gia.',backupButtons())+
 (notes?'<div class="panel timeline">'+notes+'</div>':'<button class="panel empty" data-do="add">'+icon('NotebookPen')+'Ghi lại thử nghiệm tiếp theo</button>')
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
 const tasks=data.tasks?.length?data.tasks:SAMPLE_TN03.tasks;
 const done=tasks.filter((_,i)=>appState.done[i]).length,total=tasks.length;
 const formItems=forms.map((title,i)=>({title:'0'+(i+1)+' · '+title,deadline:''}));
 return sourceTag()+title('Tiến độ dự thi cấp tỉnh','Theo kế hoạch từ 24/12/2026 đến 10/01/2027.',backupButtons())+
 '<article class="panel tasks"><div class="row"><h3>'+done+' / '+total+' việc đã đánh dấu</h3><b>'+Math.round(100*done/total)+'%</b></div><progress max="'+total+'" value="'+done+'"></progress><p>Đánh dấu khi hoàn thành. Thời điểm xác nhận ghi theo giờ Việt Nam. Trạng thái và nhật ký cá nhân lưu trên trình duyệt này. Bản sao JSON chứa cả hai phần.</p>'+checklist('done',tasks)+'</article>'+
 title('Hồ sơ cần đối chiếu','Danh mục dựa vào tên tệp trong ảnh trao đổi. Chỉ đánh dấu sau khi đã kiểm tra bản gốc và chữ ký.')+
 '<article class="panel tasks">'+checklist('forms',formItems)+'<p>Trang chỉ lưu dấu xác nhận cá nhân. Lưu riêng bản có chữ ký và xác nhận nộp hồ sơ của Sở.</p></article>'
}
function docs(){
 return title('Tài liệu dự án','Dữ liệu gốc, mô hình và công cụ dùng khi trình bày.')+
 '<div class="resources">'+[['data/TN03.xlsx','FileSpreadsheet','Bảng Excel gốc','Mẫu gồm 4 trang tính · XLSX'],['assets/M1.glb','Box','Mô hình cụm ép M1','Sáu nhóm chi tiết · GLB'],['luyen-tap.html','CircleHelp','Luyện phản biện','36 câu hỏi theo báo cáo gốc'],[github+'/blob/main/docs/hanh-trinh.md','History','Hành trình nghiên cứu','15 bản ghi · GitHub'],[github+'/blob/main/docs/phuong-phap.md','BookOpen','Phương pháp và kết quả','Bảng đo và mã kiểm tra · GitHub'],[github+'/blob/main/docs/tai-lieu-tham-khao.md','FileText','Thư mục tham khảo','13 nguồn · GitHub']].map(([href,ic,t,d],i)=>'<a class="panel resource" href="'+href+'" '+(i<2?'download':'target="_blank" rel="noopener"')+'>'+icon(ic)+'<span><b>'+t+'</b><small>'+d+'</small></span>'+icon(i<2?'Download':'ArrowUpRight')+'</a>').join('')+'</div><p class="fine">Liên kết GitHub yêu cầu quyền vào kho riêng tư. Các tệp Markdown cũng có trong thư mục docs của bản tải về.</p>'+
 title('Nguồn tham khảo chọn lọc','Các kho mã là gợi ý cho thử nghiệm tiếp theo. Chưa có căn cứ xác nhận M1 dùng các thư viện này.')+
 '<article class="panel references">'+REFS_TN03.map((ref,i)=>'<a class="ref" href="'+text(ref.url)+'" target="_blank" rel="noopener"><small>0'+(i+1)+' · '+text(ref.kind)+'</small><div><b>'+text(ref.title)+'</b><p>'+text(ref.note)+'</p></div>'+icon('ArrowUpRight')+'</a>').join('')+'</article>'
}
function render(reset=true){
 const index=Math.max(0,sections.indexOf(location.hash.slice(1)));route=sections[index];
 $$('nav a').forEach((a,i)=>{a.classList.toggle('active',index===i);if(i===index)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 const hero=$('#hero');hero.hidden=index>1;
 if(index<2){
   const intro=$('.intro');if(!intro.dataset.home)intro.dataset.home=intro.innerHTML;
   intro.innerHTML=index===0?intro.dataset.home:'<div class="eyebrow"><span></span> PHỤ LỤC IIIa <b>/</b> MỤC 2.2</div><h1>Cấu tạo cụm ép <em>M1</em></h1><p>Chọn các điểm trên mô hình để xem ảnh và chức năng từng bộ phận. Dùng chế độ tách lớp để quan sát các gối đo dưới tấm ép.</p><div class="actions">'+button('gallery','Ảnh thực tế','Images','btn blue')+'<a class="btn" href="assets/M1.glb" download>'+icon('Download')+'Tải GLB</a></div>';
   if(viewer&&reset){viewer.toggle('reset');viewer.toggle(index?'open':'closed')}
 }
 observed.disconnect();view.innerHTML=[overview,hardware,results,historyPage,progress,docs][index]();
 if(index===2)compare();
 if($('#plot'))observed.observe($('#plot'));
 if(reset)window.scrollTo(0,0);
 menu(false);
}
function menu(open){$('#nav').classList.toggle('visible',open);$('.mobile').setAttribute('aria-expanded',String(open))}
function download(filename,body,type){
 const url=URL.createObjectURL(new Blob([body],{type}));let link=document.createElement('a');link.download=filename;link.href=url;link.click();setTimeout(()=>URL.revokeObjectURL(url),15000)
}
function isolate(i){
 if(!viewer?.isolate)return;
 dialog.close();
 if(i>=0&&!stage.classList.contains('large'))full();
 isopart=i;viewer.isolate(i);
 $('.isopart').hidden=i<0;$('.modes').hidden=i>=0;
 if(i>=0){
   $('.isopart').innerHTML='<div class="row"><button aria-label="Bộ phận trước" data-isolate="'+((i+5)%6)+'">'+icon('ChevronLeft')+'</button><b>'+parts[i][0]+'</b><button aria-label="Bộ phận tiếp" data-isolate="'+((i+1)%6)+'">'+icon('ChevronRight')+'</button></div><small>'+parts[i][1]+'</small><div class="actions">'+button('backfull','Cả cụm ép','Layers')+'<button class="small" data-part="'+i+'">'+icon('Images')+'Đối chiếu ảnh</button></div>';
 }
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
 shortcuts:()=>modal('Phím tắt','<p><b>1 – 6</b> · Chuyển trang theo thứ tự trên thanh điều hướng.</p><p><b>E</b> · Nhập Excel. <b>G</b> · Xem bộ ảnh.</p><p><b>T</b> · Lắp ráp hoặc tách lớp. <b>F</b> · Mở rộng mô hình.</p><p>Chọn vùng 3D rồi dùng phím mũi tên để xoay, <b>+</b> và <b>−</b> để thu phóng, <b>0</b> để đặt lại góc nhìn.</p><p>Dùng <b>← →</b> để chuyển ảnh, <b>Esc</b> để đóng. Nhấn <b>?</b> để xem lại danh sách này.</p>')
};
document.addEventListener('click',e=>{
 const t=e.target.closest('button,a');if(!t)return;
 if(t.closest('nav'))menu(false);
 if(t.dataset.isolate!==undefined)return isolate(+t.dataset.isolate);
 if(t.dataset.part!==undefined)return showPart(+t.dataset.part);
 if(t.dataset.photo!==undefined)return gallery(+t.dataset.photo,t.dataset.back===undefined?null:+t.dataset.back);
 if(t.dataset.edit!==undefined)return editNote(+t.dataset.edit);
 const c=t.dataset.do;if(!c)return;
 if(['closed','open','reset','plus','minus'].includes(c))viewer?.toggle(c);else cmds[c]?.()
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
    if(!['tong-quan','du-lieu','tien-do'].includes(route))location.hash='du-lieu';else render();
    notify('Đã đọc '+d.rows.length+' nhịp. '+d.warnings.join(' '));
  }
 }catch(err){modal('Không thể đọc tệp','<p>'+text(el.id==='backup'?'Chọn bản sao JSON do ứng dụng xuất.':err.message||'Hãy dùng tệp Excel TN03.')+'</p><p>Dữ liệu trước đó vẫn được giữ nguyên.</p>')}
 finally{loading=false}
});
dialog.addEventListener('click',e=>{if(e.target===dialog){let r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
 if(dialog.open){if(dialog.querySelector('.photoframe')){if(e.key==='ArrowLeft')cmds.prev();if(e.key==='ArrowRight')cmds.next()}return}
 const k=e.key.toLowerCase();
 if(e.key==='Escape'){menu(false);if(stage.classList.contains('large'))full()}
 if(!$('#hero').hidden){if(k==='f')full();if(k==='t'&&isopart<0)viewer.toggle($('[data-do=open]').getAttribute('aria-pressed')==='true'?'closed':'open')}
 if(k==='g')cmds.gallery();if(k==='?')cmds.shortcuts();if(stage.classList.contains('large'))return;
 if(k==='e')cmds.import();if(/^[1-6]$/.test(k))location.hash=sections[+k-1]
});
window.addEventListener('hashchange',()=>{if(dialog.open)dialog.close();if(stage.classList.contains('large'))full();render()});
try{viewer=initViewer()}catch(error){
  console.warn('WebGL không sẵn sàng',error);
  $('#webgl').hidden=true;$('#rendered').hidden=false;$('.tools').hidden=true;$('.hint').hidden=true;$('#markers').hidden=true;
  viewer={toggle(v){if(v==='open'||v==='closed'){
    $('#rendered').src='assets/m1-'+Number(v==='open')+'.webp';
    $$('.modes button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.do===v)))
  }}};
}
render();
