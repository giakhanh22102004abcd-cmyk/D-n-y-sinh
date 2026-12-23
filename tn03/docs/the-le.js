'use strict';
(()=>{
const sections = [
 ['Đơn vị dự thi và nhà trường',[
  ['registration','Quyết định cử dự án · Phụ lục I','Kiểm tra đơn vị, đăng ký, số tác giả, một lĩnh vực và quyết định lựa chọn.'],
  ['school','Xác nhận học tập và rèn luyện','Đối chiếu lớp, kỳ xét, mức Khá trở lên cho cả hai kết quả và chữ ký của người đứng đầu.'],
  ['selection','Thuyết minh lựa chọn · II, IIa hoặc IIb','Chọn mẫu đúng cấp. Ghi quy trình đăng ký, phê duyệt và lựa chọn có minh chứng.'],
  ['approval','Kế hoạch nghiên cứu đã được duyệt','Tìm bản có ngày phê duyệt và người hướng dẫn. Kiểm tra khoảng nghiên cứu, ngày kết thúc và việc hỗ trợ.']
 ]],
 ['Báo cáo và bảo vệ người tham gia',[
  ['report','Kết quả thực hiện · IIIa','Đối chiếu từng số liệu, trích nguồn, định dạng và ẩn danh. Soát lại mã chân trang theo mẫu.','bao-cao.pdf'],
  ['summary','Tóm tắt · IIIb','Giải quyết mâu thuẫn về P1–P3 trước khi duyệt. Dùng tối đa 300 chữ, chỉ nêu kết quả có căn cứ.','#tom-tat'],
  ['commitment','Tờ khai, phê duyệt và cam kết · IV','Kiểm tra tờ khai học sinh, phiếu phê duyệt và cam kết của học sinh cùng người hướng dẫn.'],
  ['safety','Phân loại an toàn · IV','Trường rà từng phép thử theo ba mức tại Điều 4.4 của Quy chế. Kiểm tra hồ sơ đánh giá rủi ro và mốc 30/09/2026.'],
  ['expert','Ý kiến chuyên môn về rủi ro · IV','Nếu thuộc mức cần phê duyệt, kiểm tra ý kiến bằng văn bản của người có chuyên môn ngoài người hướng dẫn trước khi thử. Xem Điều 12.1đ.','quy-dinh/quy-dinh-3195.pdf#page=6',true],
  ['agency','Xác nhận của cơ quan nghiên cứu · IV','Rà địa điểm thực tế và xác nhận của cơ quan nghiên cứu nếu có.',null,true],
  ['consent','Đồng ý tham gia và cung cấp thông tin · IV','Nếu có dữ liệu người tham gia, đối chiếu phiếu đồng ý bằng văn bản, thời điểm áp dụng và quyền sử dụng. Giữ riêng bản có danh tính.',null,true]
 ]],
 ['Minh chứng, trình bày và nộp',[
  ['log','Nhật ký và dữ liệu gốc · V','Đối chiếu ngày duyệt với điều khoản chuyển tiếp, xác nhận hằng tháng, các tệp gốc và phần việc của từng người.','#khai-bao'],
  ['ai','Khai báo công nghệ số và AI · VI','Kiểm tra công cụ, phạm vi, mức độ, câu lệnh có thật và xác nhận của người hướng dẫn theo diện áp dụng.','#khai-bao'],
  ['poster','Poster điện tử và trưng bày · VII','Đối chiếu bản 4 trang với mẫu gốc, kiểm tra trích nguồn và ẩn danh. Thử xếp vật phẩm trong không gian một bàn, hai ghế.','#an-danh'],
  ['privacy','Tách riêng hồ sơ có danh tính','Rà ảnh, liên kết và thuộc tính tệp. Chỉ chuyển dữ liệu cần thiết cho bên có thẩm quyền.'],
  ['submit','Nộp trên hệ thống · VIII và IX','Đơn vị kiểm tra hướng dẫn, tài khoản và tệp tải lên. Hoàn thành trước 17 giờ ngày 24/12/2026. Lưu xác nhận từ hệ thống.','quy-dinh/cv-5455.pdf#page=1']
 ]]
];
const rubric = [
 ['Vấn đề nghiên cứu',[
  ['Mục tiêu và đóng góp','Vì sao chỉ nhìn nút bật ra hoặc tổng lực là chưa đủ? Đối chiếu yêu cầu với người dạy sơ cứu.','bao-cao.pdf#page=3'],
  ['Ràng buộc kỹ thuật','Gá bên ngoài, không khoan nộm. Chỉ rõ giới hạn cơ khí và phạm vi sử dụng.','thiet-bi.html']
 ]],
 ['Thiết kế và phương pháp',[
  ['So sánh phương án','Đối chiếu cảm biến màng, thanh trượt và hai gối. Nêu giới hạn dữ liệu ở hai lần thử đầu.','hanh-trinh.html'],
  ['Cách triển khai','Giải thích vì sao cần lực hai bên tại cùng thời điểm tổng lực đạt đỉnh.','phuong-phap.html'],
  ['Nguyên mẫu','Chỉ đường truyền lực và tín hiệu trên nguyên mẫu có thật. Phân biệt hai phiên bản.','anh-thiet-bi.pdf']
 ]],
 ['Chế tạo và kiểm tra',[
  ['Đúng thiết kế','So kích thước bản vẽ với ảnh và số đo trên máy. Không coi bản vẽ là kết quả đo.','thiet-bi.html#kich-thuoc'],
  ['Điều kiện kiểm tra','Có thử nền, Wi-Fi, tiếp xúc và 17 nhịp trên nộm. Còn thiếu hiệu chuẩn bằng tải chuẩn.','phuong-phap.html'],
  ['Mức hoàn thiện','Chỉ rõ phần đã lắp được và lỗi cảm biến góc cần kiểm tra đầu nối.','tien-do-22-12.pdf#page=3'],
  ['Dữ liệu và minh chứng','Giữ R09 cùng cảnh báo sau đỉnh. Đối chiếu nhật ký, tệp nguồn và xác nhận từng tháng.','minh-chung.html']
 ]],
 ['Sáng tạo và tác động tiềm năng',[
  ['Điểm mới của ý tưởng','So sánh trong phạm vi giải pháp đã tra cứu. Không khẳng định mới tuyệt đối.','bao-cao.pdf#page=7'],
  ['Sáng tạo khi thực hiện','Giải thích lựa chọn hai gối đo và giữ cờ chất lượng từng nhịp.','bao-cao.pdf#page=11'],
  ['Đóng góp kỹ thuật','Dùng R03 và R10 để giải thích giá trị bổ sung của phép đo hai phía.','bao-cao.pdf#page=12'],
  ['Kinh tế và xã hội','Có thể tận dụng nộm sẵn có. Chi phí 23 đơn gồm dụng cụ và vật tư dư, chưa tính được giá một bộ.','chi-phi.html']
 ]],
 ['Trình bày và phỏng vấn',[
  ['Bố cục poster','In thử, kiểm tra cỡ chữ, thứ tự đọc và chú thích.','poster-doi-chieu.pdf'],
  ['Minh chứng trên poster','Truy ngược từng ảnh và đồ thị về nguồn. Phân biệt hình dựng với ảnh máy.','poster.pdf'],
  ['Trả lời phỏng vấn','Tự trả lời ngắn gọn, chỉ nguồn số liệu, nêu rõ điều chưa biết.','../luyen-tap.html'],
  ['Cơ sở kỹ thuật','Giải thích cân bằng mômen, cánh tay đòn 13 mm và dấu của độ lệch.','phuong-phap.html'],
  ['Ý nghĩa và giới hạn','Độ lệch là vị trí hợp lực ước tính. Chưa suy ra điểm đặt tay hay mức lực an toàn trên người.','minh-chung.html'],
  ['Tính độc lập và tác động','Đối chiếu phần tự làm với nhật ký, đóng góp bên ngoài và công cụ AI.','#khai-bao'],
  ['Bước tiếp theo và đóng góp','Nêu cách kiểm chuẩn từng kênh và kiểm tra lại cảm biến. Tách dự kiến Gen2 khỏi kết quả M1.','chi-phi.html#gen2']
 ]]
];
const $=selector=>document.querySelector(selector);
function add(parent,tag,text){
 const e=document.createElement(tag);
 if(text)e.textContent=text;
 parent.append(e);
 return e;
}
const key='tn03:dossier:2026-12:v1',rows=[];
let saved={};
const notice=()=>{$('#local').textContent='Trình duyệt không lưu được trạng thái. Tải bảng kiểm trước khi rời trang.'};
try{saved=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{notice()}
const choices={'':'Chưa kiểm',todo:'Cần bổ sung',ok:'Đã đối chiếu',skip:'Không áp dụng'};
for(const [i,[title,items]] of sections.entries()){
 const d=add($('#checks'),'details'),s=add(d,'summary');
 d.open=i===0;
 add(s,'span',title);
 const number=add(s,'small');
 for(const [id,name,hint,link,canSkip] of items){
  const row=add(d,'div');row.className='check';
  const blurb=add(row,'div'),label=add(blurb,'label',name);
  const select=add(row,'select');select.id='task-'+id;label.htmlFor=select.id;select.dataset.check=id;
  const explain=add(blurb,'p',hint);explain.id='why-'+id;select.setAttribute('aria-describedby',explain.id);
  if(link){explain.append(' ');add(explain,'a','Xem căn cứ').href=link}
  for(const [value,t] of Object.entries(choices)){
   if(value==='skip'&&!canSkip)continue;
   const o=add(select,'option',t);o.value=value;o.selected=saved[id]===value;
  }
  rows.push({id,title,name,hint,select,row,number,d});
  select.addEventListener('change',()=>{
    try{localStorage.setItem(key,JSON.stringify(Object.fromEntries(rows.map(r=>[r.id,r.select.value]))))}catch{notice()}
    update()
  })
 }
}
const filter=$('#pending');
function update(){
 let ok=0,skip=0;
 for(const r of rows){
  const v=r.select.value;
  if(v==='ok')ok++;
  if(v==='skip')skip++;
  r.row.dataset.state=v;
  r.row.hidden=filter.checked&&(v==='ok'||v==='skip');
 }
 for(const d of $('#checks').children){
  const group=rows.filter(r=>r.d===d),left=group.filter(r=>!['ok','skip'].includes(r.select.value)).length;
  d.hidden=filter.checked&&!left;
  group[0].number.textContent=left?'Còn '+left:'Đã xem';
 }
 $('#counts').textContent=ok+' đã đối chiếu · '+(rows.length-ok-skip)+' còn lại'+(skip?' · '+skip+' không áp dụng':'');
 $('progress').max=rows.length;$('progress').value=ok+skip;
}
filter.onchange=()=>{update();if(filter.checked)for(const d of $('#checks').children)d.open=true};
$('.checkbar').hidden=false;
update();
$('#export').onclick=()=>{
 const data=[['Nhóm việc','Mục','Nội dung','Tình trạng tự kiểm'],...rows.map(r=>[r.title,r.name,r.hint,choices[r.select.value]])];
 const csv=data.map(r=>r.map(s=>'"'+s.replaceAll('"','""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));
 a.download='TN03-tu-kiem-ho-so.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
};
let n=0;
for(const [title,items] of rubric){
 const d=add($('#criteria'),'details'),s=add(d,'summary');
 add(s,'span',title);add(s,'small',items.length*5+' điểm');
 for(const [name,hint,url] of items){
  const box=add(d,'div');box.className='criterion';
  add(box,'small',String(++n).padStart(2,'0'));
  const body=add(box,'div');add(body,'b',name);add(body,'p',hint);
  add(body,'a','Đối chiếu →').href=url;
 }
}
function openTarget(){
 if(location.hash==='#tom-tat'){
   const info=$('#tom-tat');info.open=true;
   info.scrollIntoView?.({block:'start'});
 }
}
window.addEventListener('hashchange',openTarget);openTarget();
$('#print').onclick=()=>window.print();
let open;
window.addEventListener('beforeprint',()=>{
 if(open)return;
 open=Array.from(document.querySelectorAll('details:not([open])'));
 for(const d of open)d.open=true;
 for(const r of rows)r.row.setAttribute('data-print',choices[r.select.value]);
});
window.addEventListener('afterprint',()=>{for(const d of open||[])d.open=false;open=null});
document.addEventListener('keydown',e=>{
 if(e.altKey&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&e.key.toLowerCase()==='h'&&!e.target.closest?.('select,input,textarea,[contenteditable]')){
  e.preventDefault();location.assign('../index.html#tong-quan')
 }
});
})();
