// The two films share a player but keep distinct descriptions and sources.
const mediaM1=[
 {id:'m1-3d',title:'M1 từ nguyên mẫu đến kết quả',format:'Phim thuyết minh',time:'01:59',desc:'Từ 01:27 đến 01:39 là ảnh gá máy trong Phụ lục IIIa (Hình 2) và hai ảnh thao tác trong BC-TN03 (Hình 8a, 8b). Cảnh chốt M5 theo tài liệu tháng 11. Các cụm còn lại minh họa bản tháng 12. Màu quy ước giúp phân biệt các cụm. Trình tự ráp dựa trên ảnh và tài liệu của nhóm, chỉ dùng để minh họa.',steps:[[0,'Máy thật'],[12,'Mô hình M1'],[19,'Tách lớp'],[27,'Đế và đai'],[32,'Ngàm'],[37,'Chốt M5 · tháng 11'],[49,'Hai gối đo'],[55,'Tấm ép'],[60,'Vùng chạm'],[65,'Mạch đọc'],[70,'Hộp điều khiển'],[76,'Ráp lại'],[87,'Gá lên nộm'],[93,'Thử trên nộm'],[99,'R03 và R10'],[111,'Kết luận']]},
 {id:'nguyen-mau',title:'Nhìn gần nguyên mẫu M1',format:'Quay thực tế',time:'00:17',desc:'Video ngày 02/12/2026 ghi lại hộp điều khiển, cáp dẹt và cụm ép trước khi gá lên nộm. Bản web giữ nguyên khung hình và thời lượng, đã bỏ âm thanh hiện trường.',steps:[[0,'Màn hình'],[3,'Bo điều khiển'],[7,'Cáp và đai'],[11,'Tấm ép'],[15,'Toàn cảnh']]}
];
function watchM1(id,start=0){
 const f=mediaM1[id],src='media/'+f.id;
 modal(f.title,'<video id="filmPlayer" aria-label="'+f.title+'" src="'+src+'.mp4?v=wires5" poster="'+src+'.jpg?v=wires5" preload="metadata" playsinline controls '+(id?'muted':'')+'>'+(id?'':'<track label="Tiếng Việt" kind="subtitles" src="media/m1-3d.vtt?v=wires5" srclang="vi">')+'</video>'+
 '<div class="chapters">'+f.steps.map(([s,t])=>'<button data-seek="'+s+'"><small>'+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+'</small>'+t+'</button>').join('')+'</div>'+
 '<p class="filmCaption">'+f.desc+'</p><div class="row filmFoot"><small>'+(id?'Tư liệu TN03 · 02/12/2026':'<a href="media/loi-thuyet-minh.txt?v=wires5" download>Toàn văn lời đọc</a> · Giọng đọc tổng hợp bằng Piper · <a href="https://huggingface.co/rhasspy/piper-voices/blob/main/vi/vi_VN/vais1000/medium/MODEL_CARD" rel="noopener" target="_blank">VAIS 1000</a> · <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener" target="_blank">CC BY 4.0</a>')+'</small><a href="'+src+'.mp4?v=wires5" download class="link">'+icon('Download')+' Tải MP4</a></div>','wide cinema');
 const v=$('#filmPlayer'),chips=$$('.chapters button');
 v.ontimeupdate=()=>chips.forEach((b,i)=>{const active=v.currentTime>=f.steps[i][0]&&v.currentTime<(f.steps[i+1]?.[0]??Infinity);b.classList.toggle('current',active);b.setAttribute('aria-current',String(active))});
 const jump=enableFilmSeeking(v,start);
 for(const b of chips)b.onclick=()=>jump(+b.dataset.seek);
 dialog.addEventListener('close',()=>{v.pause();v.removeAttribute('src');v.load()},{once:true});
}
function manikinPanel(){
 const photo=(file,caption)=>'<button data-photo="'+ph(file)+'" class="nomPhoto"><img alt="'+caption+'" src="assets/photos/'+file+'.webp"><span>'+caption+icon('ZoomIn')+'</span></button>';
 return '<section id="nomM1" class="panel nomPanel" aria-labelledby="nomTitle">'+
 '<div class="nomHead"><div><div class="eyebrow">ẢNH THỰC NGHIỆM</div><h2 id="nomTitle">M1 trên nộm</h2></div><button class="btn" data-mount>'+icon('Box')+'Xoay nộm 3D</button><button class="btn blue" data-film="0" data-start="87">'+icon('Play')+'Xem từ 01:27</button></div>'+
 '<div class="nomGrid"><div>'+photo('setup','Gá cụm ép bằng dây đai và nối hộp hiển thị')+
 '<a href="docs/bao-cao.pdf#page=4" target="_blank" rel="noopener">Phụ lục IIIa · Hình 2 ↗</a></div>'+
 '<div><div class="nomPair">'+photo('hinh-8a','8a · Dải xanh')+photo('hinh-8b','8b · Dải đỏ')+'</div>'+
 '<a href="docs/bc-tn03.pdf#page=11" target="_blank" rel="noopener">BC-TN03 · Hình 8a và 8b · 26/11/2026 ↗</a></div></div>'+
 '<p>Chọn ảnh để phóng to. Hai ảnh thao tác cho thấy phản hồi trên màn hình trong lần thử tháng 11. Bảng 17 nhịp ép dùng dữ liệu đo tháng 12.</p></section>'
}
function projectClips(){
 return '<div class="clipGrid">'+mediaM1.map((f,i)=>'<button class="clip" data-film="'+i+'"><div class="clipPic"><img src="media/'+f.id+'.jpg?v=wires5" alt=""><span>'+icon('Play')+'</span></div><div class="clipLabel"><small>'+f.format+' &nbsp; · &nbsp; '+f.time+'</small><h3>'+f.title+'</h3></div>'+icon('ArrowUpRight')+'</button>').join('')+'</div>'
}
function fileLinks(){
 return '<div class="recordGrid">'+[['bc-tn03','Đề tài gốc','Tháng 11 · 13 trang'],['bao-cao','Báo cáo kết quả','IIIa · Tháng 12 · 15 trang'],['poster','Poster dự án','Tổng quan và số đo'],['poster-in','Poster in','Ba tấm'],['thuyet-trinh','Bài thuyết trình','14 trang trình chiếu']].map(([file,name,desc])=>'<a class="record" href="docs/'+file+'.pdf" target="_blank" rel="noopener">'+icon('FileText')+'<div><b>'+name+'</b><small>'+desc+' · PDF</small></div>'+icon('ArrowUpRight')+'</a>').join('')+'</div>';
}
function project(){
 const D=SAMPLE_TN03;
 return projectClips()+manikinPanel()+researchPath()+studyEntry()+
 '<section class="question"><div><div class="eyebrow">CÂU HỎI NGHIÊN CỨU</div><h2>Khi tổng lực gần bằng nhau, lực có thể dồn về hai phía khác nhau không?</h2><p>Khi thực hành sơ cứu hóc dị vật, nút trên nộm bật ra chỉ cho biết kết quả cuối cùng. Nhóm đặt hai cảm biến dưới một tấm ép để thấy tải dồn về bên nào trong từng nhịp.</p><a class="link" href="#nhat-ky">Xem quá trình thử và sửa '+icon('ArrowRight')+'</a></div><button data-photo="0"><img src="assets/photos/setup.webp" alt="Hệ thống M1 lắp trên nộm"><span>'+icon('Expand')+' M1 trên nộm</span></button></section>'+
 designStory()+'<section class="method"><div class="eyebrow">THÁNG 12/2026 · CÁCH ĐO</div><h2>Từ hai gối đo đến vị trí hợp lực</h2><div class="buildSteps">'+[
 ['z03','Chọn cơ cấu','Cảm biến màng đơn dễ bão hòa. Thanh trượt bị kẹt khi lực xiên. Nhóm chuyển sang hai gối đo song song, mỗi gối cách tâm 13 mm.'],
 ['z07','Gá lên nộm','Dây đai giữ đế mica 140 × 140 mm. Tấm ép 120 × 120 mm nằm trên hai gối. Hai tấm đều dày 5 mm. Hai vùng chạm ở bụng và ba vùng ở lưng ghi trình tự tiếp xúc.'],
 ['z14','Ghi tín hiệu','Sau khi gá, nhóm trừ bì khi không tải. Mạch đọc đưa hai kênh về ESP32-S3. Nhóm chọn USB sau thử nghiệm bật và tắt Wi-Fi trên bo.'],
 ['z18','Đọc kết quả','Tại thời điểm tổng lực đạt đỉnh, lấy đồng thời lực trái F₁ và lực phải F₂. So sánh hai giá trị này để xác định phía chịu tải lớn hơn.']
 ].map(([img,name,desc],i)=>'<article><button data-photo="'+ph(img)+'"><img loading="lazy" src="assets/photos/'+img+'.webp" alt="'+name+'">'+icon('Expand')+'</button><h3><em>0'+(i+1)+'</em> '+name+'</h3><p>'+desc+'</p></article>').join('')+'</div>'+
 '<div class="mechanics"><b>F = F₁ + F₂</b><b>eₓ = 13 × (F₂ − F₁) / F</b><span>Với tấm gần cân bằng, eₓ tính bằng mm. Dấu âm chỉ phía trái, dấu dương chỉ phía phải.</span><a class="link" href="docs/phuong-phap.html">Phương pháp '+icon('ArrowUpRight')+'</a></div></section>'+
 '<section class="projectResults"><div><div class="eyebrow">THỰC NGHIỆM &nbsp; / &nbsp; 21.12.2026</div><h2>Chênh 4,94 N, lệch về hai phía</h2><p>Trong 17 nhịp trên nộm, R03 và R10 có tổng lực gần nhau. Vị trí hợp lực quy đổi của chúng cách nhau <b>11,45 mm</b>. Chỉ nhìn tổng lực sẽ bỏ qua sự khác biệt này.</p><button class="link forceJump" data-load-link>So lực trên 3D</button><a class="link" href="#du-lieu">Đối chiếu 17 nhịp '+icon('ArrowRight')+'</a></div><div class="peakCompare">'+
 [D.rows[2],D.rows[9]].map(r=>'<div><div class="row"><b>'+r.id+' &nbsp; '+fmt(r.total)+' N</b><strong>'+signed(r.e)+' mm</strong></div><div class="ratio"><i style="width:'+100*(1-r.share)+'%"></i></div><div class="row"><span>Trái '+fmt(r.f1)+' N</span><span>Phải '+fmt(r.f2)+' N</span></div></div>').join('')+'</div></section>'+
 '<section class="projectLimits"><h3>Điều nhóm đã kiểm tra và việc còn phải làm</h3><p>Trong hai pha liên tiếp, mỗi pha 5 giây, kênh phải có 48 lần sụt dưới −0,9 N khi bật Wi-Fi và 0 lần khi tắt lại. Nhóm cần lặp phép đối chứng, hiệu chuẩn riêng hai kênh bằng tải chuẩn và ổn định đầu nối cảm biến quán tính.</p><p>Nhóm đã thử thời gian xử lý một cây quyết định trên bo. Chưa có bộ nhãn độc lập để xác nhận độ chính xác phân loại AI hoặc hiệu quả học tập. Thử nghiệm chỉ áp dụng cho nộm.</p><div class="actions"><a class="link" href="#tai-lieu">Đọc tài liệu và nguồn '+icon('ArrowRight')+'</a><button class="link" data-do="gallery">'+icon('Images')+'Xem '+photos.length+' ảnh thực tế</button></div></section>'+nextSteps()+fileLinks();
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-film]');if(b)watchM1(+b.dataset.film,Number(b.dataset.start)||0)});
const novemberParts=[
 ['Đế mica và dây đai','145 × 145 × 5 mm','Bản gia công dùng đế mica 5 mm. Hai cụm nối qua cáp để phần gắn bụng nhẹ hơn. Đai giữ thiết bị trên nộm.','z13','§3.1.1, Bảng 2'],
 ['Ngàm lá và bu lông','PETG 1,4 mm · M5 × 35 mm','Hai lá uốn định hướng lực. Bốn bu lông và ống chặn PETG dài 14,5 mm giới hạn hành trình. Khe theo báo cáo từ 1 đến 1,5 mm.','z03','§3.1.1, Hình 4'],
 ['Hai dầm đo tải','2 × 50 kg · một kênh HX711','Hai dầm nối song song để đọc tổng lực. Cấu hình này chưa cung cấp F₁ và F₂ độc lập. Vị trí dầm trong bản dựng được ước lượng.','z04','§3.2.1'],
 ['Tấm ép mica','120 × 120 × 5 mm','Tấm ép truyền lực xuống cơ cấu đo. Cảm biến quán tính MPU6050 được bố trí phía dưới để theo dõi chuyển động.','z07','§3.1.1–3.1.2'],
 ['Hai màng FSR 402','Khoang chữ L · 90°','Hai màng đặt vuông góc, nhận lực qua hai đĩa tỳ đường kính 12 mm. Phương án này dùng tỷ số hai tín hiệu để ước lượng hướng đẩy. Chưa kiểm chuẩn góc.','z02','§3.1.1, Hình 4'],
 ['Mạch đọc và cáp','HX711 · 80 mẫu/giây danh định','Đường cáp giữa hai cụm dài 1 m theo báo cáo. Mô hình rút ngắn cáp để nhìn rõ cả hai đầu. Nhóm hạ tốc độ I²C còn 100 kHz để giảm nhiễu.','z14','Bảng 2–3'],
 ['Hộp SideDock 05','109 × 72 × 34 mm · TFT 3,5 inch','Bo 50 × 70 mm mang ESP32-S3-N16R8. Hệ thống còn có cảm biến áp suất tham chiếu MPS20N0040D với HX710B. Vị trí mô-đun đỏ chỉ để minh họa.','z15','§3.1.2, Hình 7']
];
function designStory(){
 return '<section class="method origin"><div class="eyebrow">TỪ Ý TƯỞNG ĐẾN NGUYÊN MẪU</div><h2>Vì sao máy được tách thành hai cụm?</h2>'+
 '<p>Đề tài gốc tháng 11/2026 mang tên “Nghiên cứu, thiết kế thiết bị hỗ trợ rèn luyện và đánh giá kỹ năng ép bụng sơ cứu dị vật đường thở trên mô hình nộm”. Khi đặt cả mạch và màn hình cạnh tấm ép, cụm bụng quá dày. Nhóm đưa phần điều khiển ra hộp riêng và nối lại bằng cáp. Các mốc thiết kế dưới đây theo Bảng 2 của BC-TN03. Nhật ký ghi nhận thử thanh trượt từ tháng 4.</p>'+
 '<div class="milestones">'+[
 ['03–04/2026','Một màng FSR','Tín hiệu bão hòa khi ép mạnh và bị trôi nền. Nhóm chuyển sang đo tải bằng dầm kim loại.'],
 ['05/2026','Một dầm trượt','Khi đẩy xiên, cơ cấu trượt dễ kẹt. Nhóm chọn hai dầm song song và lá uốn dẫn hướng.'],
 ['06–09/2026','Tích hợp một khối','Bản thiết kế dùng đế 140 × 140 × 6 mm và lá uốn 0,8 mm. Nhóm quyết định tách hộp để giảm độ dày cụm bụng.'],
 ['26/11/2026','Hai cụm rời','Đế gia công 145 × 145 × 5 mm, lá PETG 1,4 mm. Nhóm sửa dây FSR, đổi chân đặt lại màn hình và giảm tốc độ I²C.']
 ].map(([t,h,p])=>'<div><time>'+t+'</time><h3>'+h+'</h3><p>'+p+'</p></div>').join('')+'</div>'+
 '<div class="fieldPics">'+['hinh-2','hinh-8a','hinh-8b'].map(src=>'<button class="fieldPic" data-photo="'+ph(src)+'"><img loading="lazy" src="assets/photos/'+src+'.webp" alt=""><span>'+PHOTOS_TN03[ph(src)].title+' '+icon('Expand')+'</span></button>').join('')+'</div>'+
 '<p class="fine">Ảnh từ Hình 2 và Hình 8, BC-TN03. Hình 8a ghi 160,9 N và dải xanh. Giá trị này thấp hơn ngưỡng mặc định nêu tại mục 3.2.3. Chưa xác minh cấu hình lúc chụp. Hình chỉ minh họa phản hồi của máy trên nộm.</p>'+
 '<div class="actions"><a href="docs/bc-tn03.pdf" target="_blank" rel="noopener" class="link">'+icon('FileText')+'Báo cáo gốc · 13 trang</a><a class="link" href="#cau-tao">So sánh hai bản 3D '+icon('ArrowRight')+'</a></div></section>'+
 '<section class="edition panel"><h3>Thay đổi cách đo từ tháng 11 sang tháng 12</h3><div class="tablewrap"><table><thead><tr><th>Hạng mục</th><th>BC-TN03 · 11/2026</th><th>Phụ lục IIIa · 12/2026</th></tr></thead><tbody>'+
 [['Đế đã mô tả','145 × 145 × 5 mm','140 × 140 × 5 mm'],['Phản lực','Hai dầm chung một kênh HX711','Bảng 6 ghi riêng F₁ và F₂'],['Tiếp xúc','Hai màng FSR đặt vuông góc','Hai vùng bụng và ba vùng lưng'],['Thông tin có thể đọc','Tổng lực và trạng thái hiển thị','Tổng lực và độ lệch trái, phải tại đỉnh']].map(row=>'<tr>'+row.map(cell=>'<td>'+cell+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><p>Hai báo cáo mô tả hai cấu hình. Hồ sơ chưa đủ để xác định chính xác thời điểm thay đế hay cách tách kênh. Phim 3D và phép tính độ lệch bên dưới theo bản tháng 12. Với máy chỉ xuất tổng lực, không thể suy ngược hai lực trái và phải.</p></section>';
}
function nextSteps(){
 return '<section class="method"><div class="eyebrow">ĐỊNH HƯỚNG ỨNG DỤNG</div><h2>Từ buổi trình diễn đến bàn giao thiết bị</h2><p>BC-TN03 ước tính <b>780.000 đồng</b> cho linh kiện bản tháng 11, gồm 330.000 đồng cho cụm cơ khí và cảm biến, 450.000 đồng cho điều khiển và hiển thị. Dự toán này chưa xác định giá bán.</p>'+
 '<div class="milestones roadmap">'+[
 ['01','Trình diễn trên nộm','Cho người xem xoay và tháo mô hình. Sau đó kết nối máy bằng USB hoặc phát lại loạt 17 nhịp có ghi nguồn.'],
 ['02','Thử tại nơi sử dụng','Thống nhất nhu cầu với cơ sở đào tạo. Kiểm tra tải chuẩn, độ lặp, độ bền dây đai, tình trạng đầu nối và chất lượng dữ liệu.'],
 ['03','Xác nhận cấu hình và giá','Sau thử nghiệm, chốt phiên bản phần cứng. Tính thêm công lắp, kiểm định, vận chuyển và bảo hành trước khi lập báo giá.'],
 ['04','Bàn giao và hỗ trợ','Nếu được chấp thuận, lập biên bản nghiệm thu, hướng dẫn dùng trên nộm, lưu bản ghi, tiếp nhận phản hồi và bảo trì.']
 ].map(([n,t,d])=>'<div><time>'+n+'</time><h3>'+t+'</h3><p>'+d+'</p></div>').join('')+'</div><p class="fine">Đây là lộ trình đề xuất. Hồ sơ hiện có chưa xác nhận mở bán, đơn hàng hay doanh thu.</p></section>';
}
