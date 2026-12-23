// The evidence below is tied to the archived IIIa report, even after an Excel import.
(() => {
  const steps = [
    {
      label: 'Cách làm', photo: 'z04', caption: 'Hai gối đo dưới tấm ép',
      title: 'Vì sao phải đọc hai gối cùng lúc?',
      text: 'Mỗi gối có thể đạt lực lớn nhất ở một thời điểm khác nhau. Tìm lúc tổng lực đạt đỉnh rồi đọc cả hai gối tại chính thời điểm đó.',
      more: 'Cách xác định phía chịu lực',
      detail: 'Sau khi gá lên nộm, trừ bì khi chưa ép. Hai gối cách tâm 13 mm về mỗi phía. Khi tấm ép gần cân bằng, gối nào chịu tải lớn hơn thì hợp lực lệch về phía đó. Lúc gần nhả hết lực, nhiễu nhỏ cũng có thể làm vị trí tính được dao động mạnh.',
      page: 6, ref: 'Hình 5', href: '#cau-tao', action: 'Tách lớp mô hình 3D'
    },
    {
      label: 'Lỗi đã gặp', photo: 'z15', caption: 'Bo điều khiển ESP32-S3',
      title: 'Chưa ép, vì sao kênh phải báo lực âm?',
      text: 'Khi bật Wi-Fi trên bo, kênh phải sụt dưới −0,9 N <b>48 lần trong 5 giây</b>. Trong 5 giây kế tiếp, sau khi tắt Wi-Fi, hệ thống ghi nhận <b>0 lần</b>.',
      more: 'Điều phép thử chưa giải thích được',
      detail: 'Phép thử gồm bốn pha liên tiếp khi không tải. Ở hai pha trên, độ lệch chuẩn giảm từ 0,527 N xuống 0,236 N. Khi tắt Wi-Fi, cả ba lần trừ bì đều thành công. M1 chuyển sang truyền qua USB, nhưng cần lặp thử nghiệm và đổi thứ tự bật, tắt để kiểm tra nguyên nhân.',
      page: 9, ref: 'Hình 8', href: '#theo-doi', action: 'Mở trang theo dõi USB'
    },
    {
      label: 'Kết quả', photo: 'z02', caption: 'Mặt nhận lực của cụm ép',
      title: 'Gối phải chịu bao nhiêu phần tải?',
      text: 'Ở nhịp R03, gối phải chịu <b>69,9%</b> tổng lực. Sang R10, tỉ lệ này chỉ còn <b>25,8%</b> dù tổng lực tăng 4,94 N.',
      more: 'Đối chiếu với cả 17 nhịp trên nộm',
      detail: 'Tại đỉnh, lực bên phải là 45,14 N trên tổng 64,62 N ở R03 và 17,95 N trên tổng 69,56 N ở R10. Trong 26 cặp nhịp chênh nhau tối đa 5 N, có 8 cặp lệch về hai phía. Các cặp dùng chung nhịp. Hai kênh còn chờ hiệu chuẩn riêng nên chưa thể kết luận người tập đặt tay sai.',
      page: 12, ref: 'Hình 13a', href: '#du-lieu', action: 'So sánh các nhịp'
    }
  ];
  let active = 0;
  window.researchPath = function researchPath() {
    return `<section class="researchPath panel" aria-label="Thử nghiệm trên nộm ngày 21 tháng 12 năm 2026">
      <div class="pathNav" role="tablist" aria-label="Từ cách đo đến kết quả">
        ${steps.map((s,i)=>`<button type="button" id="rpTab${i}" role="tab" aria-controls="rpPane${i}" aria-selected="${i===active}" tabindex="${i===active?0:-1}">${s.label}</button>`).join('')}
      </div>
      ${steps.map((s,i)=>`<div class="pathPane" role="tabpanel" id="rpPane${i}" aria-labelledby="rpTab${i}"${active===i?'':' hidden'}>
        <button type="button" class="pathPhoto" data-photo="${ph(s.photo)}" aria-label="Phóng to ảnh ${s.caption.toLowerCase()}">
          <img src="assets/photos/${s.photo}.webp" alt="${s.caption}" loading="lazy">
          <span>${icon('Expand')}${s.caption}</span>
        </button>
        <div class="pathCopy">
          <div class="eyebrow">THỬ TRÊN NỘM · 21.12.2026</div>
          <h2>${s.title}</h2><p>${s.text}</p>
          <details><summary>${s.more}${icon('ChevronDown')}</summary>
            <p>${s.detail}</p>
            ${i===2?'<a class="link" href="docs/bao-cao.pdf#page=11" target="_blank" rel="noopener">Bảng 6 · Số đo từng nhịp '+icon('ArrowUpRight')+'</a>':''}
          </details>
          <div class="pathLinks">
            <a href="${s.href}" class="link">${s.action}${icon('ArrowRight')}</a>
            <a href="docs/bao-cao.pdf#page=${s.page}" target="_blank" rel="noopener" class="link">IIIa · ${s.ref} · PDF ${icon('ArrowUpRight')}</a>
          </div>
        </div>
      </div>`).join('')}
    </section>`;
  };
  function choose(button,offset) {
    const section=button.closest('.researchPath');
    const tabs=[...section.querySelectorAll('[role="tab"]')];
    active=(tabs.indexOf(button)+offset+tabs.length)%tabs.length;
    tabs.forEach((tab,i)=>{
      tab.setAttribute('aria-selected',String(i===active));
      tab.tabIndex=i===active?0:-1;
      section.querySelector('#'+tab.getAttribute('aria-controls')).hidden=i!==active;
    });
    tabs[active].focus({preventScroll:true});
  }
  document.addEventListener('click',e=>{
    const tab=e.target.closest('.researchPath [role="tab"]');
    if(tab)choose(tab,0);
  });
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const tab=e.target.closest('.researchPath [role="tab"]');
    if(!tab)return;
    const jump={ArrowLeft:-1,ArrowRight:1,Home:-active,End:steps.length-1-active}[e.key];
    if(typeof jump!=='number')return;
    e.preventDefault();
    choose(tab,jump);
  });
})();

// December module. The movie shows the physical assembly, not an isolated view of the part.
// The edit adds a 3 s title before the 17 s of original footage.
const studyParts = [
 {photos:['z05','z13','z01'],time:17.4,cue:'Dây đai dưới cụm ép',ask:'Khi siết lại đai, cần kiểm tra gì trước khi ép?',answers:['Màu dây tín hiệu','Số đọc khi bỏ tải'],ok:1,why:'Đai có thể làm thay đổi tải ban đầu. Gá xong, nhấc tay khỏi tấm và kiểm tra điểm không trước mỗi lượt đo.'},
 {photos:['z03','z05','z07'],time:14.5,cue:'Cụm gá nhìn từ trên',ask:'Chi tiết nào giới hạn hành trình của tấm ép?',answers:['Bu lông chặn','Dây đai'],ok:0,why:'Ngàm giữ hai tấm song song. Bu lông giới hạn hành trình. Kích thước M5 × 35 mm được ghi cho bản tháng 11.'},
 {photos:['z04','z03','z07'],time:14.5,cue:'Vị trí cụm đo trong máy',ask:'R03 có lực trái 19,48 N và phải 45,14 N. Hợp lực lệch về đâu?',answers:['Sang trái','Sang phải'],ok:1,why:'Ở đỉnh R03, gối phải chịu 69,9% tổng lực. Với hai gối cách tâm 13 mm, độ lệch quy đổi là +5,16 mm. Cần hiệu chuẩn riêng trước khi đánh giá độ chính xác.'},
 {photos:['z07','z02','z03'],time:14.5,cue:'Tấm ép trên cụm bụng',ask:'Tại đỉnh tổng lực, cần cộng hai số đọc nào?',answers:['Hai số cùng thời điểm','Đỉnh riêng của từng gối'],ok:0,why:'Tấm ép truyền tải xuống cả hai gối. Mỗi gối có thể đạt đỉnh ở một thời điểm khác nên phải dùng hai giá trị cùng thời điểm.'},
 {photos:['z02','z07','z06'],time:14.5,cue:'Vùng cảm biến trên tấm ép',ask:'Màng FSR trên mặt tấm giúp nhận biết điều gì?',answers:['Vùng có tiếp xúc','Tổng lực chính xác theo N'],ok:0,why:'Hai vùng bụng và ba vùng lưng ghi nhận tiếp xúc. Chọn “Sau lưng” trong mô hình nộm để xem ba màng còn lại. Tổng lực trên tấm được tính từ hai gối đo.'},
 {photos:['z08','z14','z09','z10'],time:11.8,cue:'Từ cáp dẹt đến mạch đọc',ask:'Gần 200 dòng ghi mỗi giây có nghĩa là mỗi kênh đo mới 200 lần mỗi giây?',answers:['Có','Chưa đủ căn cứ'],ok:1,why:'Tốc độ ghi bản tin và tốc độ chuyển đổi của cảm biến có thể khác nhau. Kiểm tra cờ co_mau_moi trong dữ liệu D5 để đếm số mẫu mới.'},
 {photos:['z15','z18','z12','z23'],time:3,cue:'Màn hình và bo ESP32-S3',ask:'Vì sao ưu tiên USB khi trình diễn?',answers:['Hạn chế nhiễu quan sát được','Tăng tải danh định'],ok:0,why:'Trong hai pha 5 giây không tải, số lần kênh phải dưới −0,9 N giảm từ 48 xuống 0 sau khi tắt Wi-Fi. Phép thử cần được lặp lại để kiểm tra nguyên nhân.'}
];
function studyEntry(){
 return '<section class="studyEntry panel"><div class="eyebrow">TỰ HỌC &nbsp; / &nbsp; M1 THÁNG 12</div><h2>Đối chiếu với máy thật</h2><p>Chọn một cụm để xoay mô hình, xem ảnh gốc và tìm chi tiết đó trong phim. Mỗi cụm có một câu hỏi tự kiểm tra.</p><div class="studyGrid">'+studyParts.map((v,i)=>'<button data-study="'+i+'"><img src="assets/photos/'+v.photos[0]+'.webp" loading="lazy" alt=""><span>'+componentNames[i]+'</span></button>').join('')+'</div></section>'
}
// Local file:// browsers often refuse .vtt requests. The same cues ship with the page.
function filmTrack(id,below=false){
 // The news clip already has captions printed in the picture.
 return location.protocol==='file:'?'':'<track kind="captions" label="Tiếng Việt" srclang="vi" src="media/'+id+'.vtt?v=m1credits"'+(id==='m1-bantin'||below?'':' default')+'>';
}
function lessonView(i,k){
 const s=studyParts[i];
 if(k<0)return '<video controls preload="metadata" playsinline poster="media/nguyen-mau.jpg?v=m1nam" src="media/nguyen-mau.mp4?v=m1nam#t='+s.time+'" aria-label="'+s.cue+'">'+filmTrack('nguyen-mau')+'</video>'+
   '<div class="studyNote"><b>'+s.cue+'</b><br>Cảnh quay ngày 02/12/2026 có thuyết minh. Xem ảnh cận cảnh để nhận ra các chi tiết bên trong.'+
   '<div class="studyLinks"><a href="media/nguyen-mau.txt?v=m1nam" download>Lời đọc</a><a href="media/nguyen-mau.vtt?v=m1credits" download>Phụ đề VTT</a></div></div>';
 const j=ph(s.photos[k]),f=photos[j];
 return '<button class="studyPhoto" data-photo="'+j+'" aria-label="Phóng to ảnh '+text(f.title)+'"><img src="assets/photos/'+f.file+'" alt="'+text(f.title)+'">'+icon('Expand')+'</button><div class="studyNote"><b>'+text(f.title)+'</b><br>'+text(f.note)+'</div>';
}
function lessonPanel(i){
 const s=studyParts[i];
 return '<div data-study-box="'+i+'"><div class="studySwitch">'+s.photos.map((v,k)=>'<button data-evidence="'+k+'" aria-pressed="'+(!k)+'">Ảnh '+(k+1)+'</button>').join('')+'<button data-evidence="-1" aria-pressed="false">'+icon('Play')+'Phim thật</button></div><div class="studyView">'+lessonView(i,0)+'</div><div class="studyTest"><b>'+s.ask+'</b><div>'+s.answers.map((v,k)=>'<button data-ans="'+k+'">'+v+'</button>').join('')+'</div><div role="status"></div></div></div>';
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-study')){
   if(viewer?.isolate){isolate(+b.dataset.study);$('#webgl').focus({preventScroll:true})}
   else showPart(+b.dataset.study);
   return
 }
 const box=b.closest('[data-study-box]');if(!box)return;
 const i=+box.dataset.studyBox,s=studyParts[i];
 if(b.hasAttribute('data-evidence')){
   box.querySelectorAll('[data-evidence]').forEach(btn=>btn.setAttribute('aria-pressed',String(b===btn)));
   const area=box.querySelector('.studyView');
   area.innerHTML=lessonView(i,+b.dataset.evidence);
   const v=area.querySelector('video');
   if(v)enableFilmSeeking(v,s.time,e.isTrusted);
 }
 if(b.hasAttribute('data-ans')){
   const ok=+b.dataset.ans===s.ok;
   box.querySelectorAll('[data-ans]').forEach(btn=>{btn.classList.toggle('answerRight',btn===b&&ok);btn.classList.toggle('answerRetry',btn===b&&!ok)});
   box.querySelector('[role=status]').textContent=(ok?'Đúng. ':'Xem lại một chút. ')+s.why;
 }
});

// Basic offline HTTP servers can return the entire file without supporting byte ranges.
// In that case a local media URL keeps chapter jumps and timed comparisons usable.
function enableFilmSeeking(v,initial=0,playNow=false){
 if(location.protocol==='file:'&&window.VTTCue){
   const id=v.src.split('/').pop().split('.')[0],track=v.addTextTrack('captions','Tiếng Việt','vi');
   for(const [start,end,line] of filmSpeech[id]||[])track.addCue(new VTTCue(start,end,line));
   track.mode=id==='m1-bantin'?'disabled':'showing';
 }
 const raw=v.src.split('#')[0],abort=new AbortController();
 let goal=initial,local='',loading=false,check,requested=playNow;
 const valid=()=>v.isConnected&&v.hasAttribute('src')&&!abort.signal.aborted;
 const observer=new MutationObserver(()=>{
   if(valid())return;
   v.pause();
   clearTimeout(check);observer.disconnect();abort.abort();
   if(local)URL.revokeObjectURL(local);
 });
 observer.observe(document.body,{childList:true,subtree:true});
 observer.observe(v,{attributes:true,attributeFilter:['src']});
 const host=v.closest('dialog');
 host?.addEventListener('close',()=>{
   if(!host.open&&v.isConnected&&v.hasAttribute('src')){v.pause();v.removeAttribute('src');v.load()}
 },{signal:abort.signal});
 const canSeek=()=>v.seekable.length&&v.seekable.end(v.seekable.length-1)>=Math.min(v.duration-.1,goal+.01);
 function play(){
   if(!valid()||loading)return;
   if(Math.abs(v.currentTime-goal)>.05)v.currentTime=goal;
   v.play().catch(()=>{}); // A deep link may require a tap to allow sound.
 }
 async function fallback(){
   if(!valid()||loading||local||location.protocol==='file:')return;
   loading=true;v.pause();
   try{
     const r=await fetch(raw,{signal:abort.signal,cache:'reload'});
     if(!r.ok)throw Error();
     const data=await r.blob();
     if(!valid())return;
     local=URL.createObjectURL(data);
     v.addEventListener('loadedmetadata',()=>{loading=false;play()},{once:true});
     v.src=local;v.load();
   }catch{loading=false;play()}
 }
 function seek(at){
   goal=at;clearTimeout(check);
   if(!valid()||loading||v.readyState<1)return;
   if(!local&&location.protocol!=='file:'&&!canSeek()&&(goal>0||v.currentTime>.25)){fallback();return}
   play();
   if(!local&&goal>0)check=setTimeout(()=>{
     if(valid()&&!loading&&!v.seeking&&v.currentTime<goal-.5&&!canSeek())fallback()
   },430);
 }
 // A direct link only opens the player. The user can press Play or select a chapter.
 if(v.readyState<1){
   v.addEventListener('loadedmetadata',()=>{if(requested)seek(goal)},{once:true});
   if(playNow)v.play().catch(()=>{});
 }else if(playNow)seek(goal);
 return at=>{requested=true;seek(at)};
}
