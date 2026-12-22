/* TN03 · Presenter tools. Static slide images follow the archived December report. */
(() => {
 'use strict';
 const deck=$('#slides'),back=$('#resumeDeck'),slides=window.DECK;
 const pad=n=>String(n).padStart(2,'0'),act=(id,ic,name,tip=name)=>'<button data-talk="'+id+'" title="'+tip+'" aria-label="'+tip+'">'+icon(ic)+'<span>'+name+'</span></button>';
 const keywords=['hợp lực','gối đo lực','hai gối','cảm biến màng','mô-đun cảm biến M1','tổng lực','phản lực','độ lệch','Wi-Fi','USB','AI','cây quyết định','chưa đo trực tiếp','độ nhạy','kiểm chứng','R03','R09','R10','14 nhịp lệch trái','3 nhịp lệch phải','17 nhịp','4,94 niutơn','11,45 milimét','một microgiây','48 lần','không tải','lực dồn','trên nộm'];
 const highlight=v=>text(v).replace(new RegExp('('+keywords.join('|')+')','gi'),'<strong>$1</strong>');
 const notesExtra=['Đặt câu hỏi, rồi dừng một nhịp.','Tách lớp để chỉ hai gối dưới tấm ép.','Chỉ chiều dương về phía gối phải.','Nếu không có máy, nói “Em xin dùng ảnh để chỉ vị trí đo” rồi mở phim thật.','Mở Lực 3D, chọn lần lượt R03 và R10.','17 nhịp liên tiếp thuộc cùng một loạt.','Phân biệt số lần sụt tín hiệu với số nhịp ép.','Tốc độ xử lý chưa đánh giá được độ chính xác.','Nêu phép thử tiếp theo cho từng câu hỏi.','Dừng đồng hồ. Bốn slide tiếp theo dành cho phản biện.'];
 let now=0,cues=false,spent=0,start=null,interval=null,fullscreenHere=false,down;
 const instruments=[['news','Play','Bản tin'],['film','Play','Phim 3D'],['actual','Camera','Phim thật'],['split','Layers','Tách lớp'],['bolt','Focus','Bu lông M5'],['force','Activity','Lực 3D'],['usb','Monitor','Trạm đo USB']];
 const mic='<svg class="icon" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.9" stroke-linecap="round"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M9 22h6"/></svg>';
 deck.innerHTML='<div class="podium"><div class="talkHead"><b class="mark">TN03</b><select id="choosePage" aria-label="Chọn slide">'+slides.map((s,i)=>'<option value="'+i+'">'+pad(i+1)+' · '+text(s.title)+'</option>').join('')+'</select>'+
 '<div id="talkTimer"><button data-talk="time" title="Bấm giờ cho bài 5 phút" aria-label="Bắt đầu tính giờ">'+icon('Play')+'<b id="talkElapsed">00:00</b></button>'+act('clear','RotateCcw','','Đặt lại đồng hồ')+'</div>'+
 '<button id="talkMic" data-talk="mic" aria-pressed="false" title="Thử mức âm thanh tại máy. Không ghi âm hoặc phát ra loa.">'+mic+'<span id="micLabel">Thử mic</span><meter aria-label="Mức âm thanh" id="micLevel" min="0" max="100" value="0"></meter></button>'+
 act('notes','NotebookPen','Lời nói','Lời thuyết trình (N)')+act('clean','Eye','','Chỉ hiện slide (H)')+act('screen','Expand','','Toàn màn hình (F)')+act('close','X','','Đóng bài thuyết trình')+'</div>'+
 '<div class="talkMain"><div id="slidePane"><button id="cleanBack" hidden data-talk="clean" aria-label="Hiện thanh công cụ (H)" title="Hiện thanh công cụ (H)">'+icon('Menu')+'</button><img id="slidePic" alt="" draggable="false"><div id="micInfo" role="status" hidden></div></div>'+
 '<aside id="notesPanel" hidden><div class="noteTop"><b id="sectionType"></b>'+act('notes','X','','Ẩn lời nói')+'</div><h2 id="talkTitle"></h2><p id="words"></p><p id="speakerHint"></p><small>Lời nói hiển thị trên màn hình này. Bấm N để ẩn khi chiếu.</small></aside></div>'+
 '<div class="talkFoot"><div id="pageTools">'+act('prev','ChevronLeft','','Slide trước')+'<b id="which" aria-live="polite"></b>'+act('next','ChevronRight','','Slide tiếp theo')+'</div><div id="demoTools">'+instruments.map(a=>act(...a)).join('')+
 '<a href="luyen-tap.html" target="_blank" rel="noopener">'+icon('CircleHelp')+'36 câu hỏi</a></div></div><div id="talkProgress"></div></div>';
 const get=id=>deck.querySelector('[data-talk="'+id+'"]'), img=$('#slidePic'), choose=$('#choosePage');
 const panel=$('#notesPanel');
 function display(n){
   now=Math.max(0,Math.min(slides.length-1,n));
   const s=slides[now];
   choose.value=String(now);img.alt=s.title;img.src='slides/'+s.img;
   $('#which').textContent=pad(now+1)+' / '+slides.length;get('prev').disabled=now===0;get('next').disabled=now===slides.length-1;
   $('#talkProgress').style.width=((now+1)*100/slides.length)+'%';
   $('#sectionType').textContent=now<10?'BÀI THI  ·  5 PHÚT':'PHẢN BIỆN  ·  '+pad(now-9);
   $('#talkTitle').textContent=s.title;$('#words').innerHTML=highlight(s.notes);
   $('#speakerHint').textContent=notesExtra[now]||'Mở slide này khi giám khảo hỏi về nội dung trên.';
   panel.scrollTop=0;
   if(slides[now+1])new Image().src='slides/'+slides[now+1].img;
 }
 function setNotes(v){
   cues=v;panel.hidden=!v;get('notes').setAttribute('aria-pressed',String(v));
 }
 function clock(){
   const sec=Math.floor((spent+(start===null?0:performance.now()-start))/1000);
   $('#talkElapsed').textContent=pad(Math.floor(sec/60))+':'+pad(sec%60);
   $('#talkTimer').classList.toggle('expired',sec>=300);
 }
 function setTime(playing){
   if(start!==null)spent+=performance.now()-start;
   start=playing?performance.now():null;
   clearInterval(interval);interval=playing?setInterval(clock,250):null;
   const b=get('time');b.querySelector('svg').outerHTML=icon(playing?'Pause':'Play');
   b.setAttribute('aria-label',playing?'Tạm dừng đồng hồ':'Bắt đầu tính giờ');b.setAttribute('aria-pressed',String(playing));
   clock()
 }
 function goTo(where){
   if(dialog.open)dialog.close();
   if(stage.classList.contains('large'))full();
   if(document.body.classList.contains('beam'))Live.exit();
   history.pushState(null,'','#'+where);render()
 }
 function boltFilm(){
   modal('Chốt giới hạn hành trình · 11/2026','<video id="filmPlayer" src="media/chot.mp4" poster="media/chot.jpg" controls autoplay muted playsinline loop aria-label="Minh họa tách và ráp chốt M5"></video>'+
     '<p class="filmCaption">Mô phỏng một trong bốn chốt ở Hình 4a của BC-TN03. Khoảng cách tách được phóng đại để thấy từng chi tiết. Phim không có âm thanh.</p>'+
     '<div class="row filmFoot"><a href="docs/bc-tn03.pdf#page=6" class="link" target="_blank" rel="noopener">Hình 4a · Báo cáo gốc '+icon('ExternalLink')+'</a><a class="link" href="media/chot.mp4" download>Tải MP4 '+icon('Download')+'</a></div>','wide cinema');
   const movie=$('#filmPlayer');
   dialog.addEventListener('close',()=>{movie.pause();movie.removeAttribute('src');movie.load()},{once:true});
 }
 function openBolt(){
   goTo('cau-tao');
   if(!nov){pickVersion(true);render(false)}
   if(!viewer?.viewBolt)return modal('Chốt M5 · Hình 4a','<img style="width:100%;max-height:50vh;object-fit:contain" src="assets/m5.jpeg" alt="Chốt M5"><p>Bu lông M5 × 35 mm và ống chặn PETG dài 14,5 mm. Cần WebGL để xoay mô hình.</p><button class="small blue" data-bolt="movie">Xem phim tách chốt</button>');
   isolate(1);viewer.viewBolt();
   $('.isopart').innerHTML='<div class="boltTop">BC-TN03 &nbsp; / &nbsp; 11.2026</div><h3>Chốt giới hạn hành trình</h3><small>M5 × 35 mm &nbsp; · &nbsp; Inox 304 &nbsp; · &nbsp; 4 vị trí</small>'+
    '<div class="actions boltControls"><button data-bolt="split" class="small">'+icon('Layers')+'Tách chốt</button><button class="small" data-bolt="movie">'+icon('Play')+'Phim</button><button class="small" data-do="backfull">'+icon('Boxes')+'Về cụm ép</button></div>'+
    '<button class="matchPhoto" data-bolt="pic"><img src="assets/m5.jpeg" style="object-fit:contain;background:#101c30" alt="Bu lông và ống chặn giữa hai tấm, Hình 4a"><span>'+icon('Expand')+' Hình 4a</span></button>'+
    '<p>Ống chặn PETG dài <b>14,5 mm</b> lồng ngoài bu lông. Khe hở <b>1–1,5 mm</b> giới hạn quãng đường tấm ép có thể dịch chuyển.</p>'+
    '<small>Minh họa một góc với khe 1,25 mm. Ren và vòng đệm được dựng ước lệ. Mục 3.1.1 ghi vòng đệm M4 cùng bu lông M5. Cần đối chiếu lại trước khi gia công.</small>'+
    '<a class="partRef" href="docs/bc-tn03.pdf#page=5" target="_blank" rel="noopener">Báo cáo gốc · Mục 3.1.1 '+icon('ExternalLink')+'</a>';
   $('.isopart').scrollTop=0
 }
 function show(){
   if(deck.open)return;
   if(dialog.open)dialog.close();if(stage.classList.contains('large'))full();
   if(document.body.classList.contains('beam'))Live.exit();
   back.hidden=true;display(now);setNotes(cues);deck.showModal();menu(false);clock();
   deck.focus({preventScroll:true})
 }
 function clean(v){
   const on=v===undefined?!deck.classList.contains('clean'):v;
   deck.classList.toggle('clean',on);$('#cleanBack').hidden=!on;
   if(on){TalkMic.stop();setNotes(false)}
 }
 function finish(){
   clean(false);
   TalkMic.stop();setTime(false);deck.close();back.hidden=true;
   if(location.hash==='#thuyet-trinh')history.replaceState(null,'','#tong-quan');
   if(fullscreenHere&&document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{});
   fullscreenHere=false;
 }
 function demo(id){
   TalkMic.stop();deck.close();
   back.innerHTML=icon('ArrowLeft')+'Slide '+pad(now+1);back.hidden=false;
   if(id==='film'||id==='actual'||id==='news'){
     watchM1(id==='actual'?1:id==='news'?0:2);dialog.addEventListener('close',()=>{if(!back.hidden)show()},{once:true});return
   }
   if(id==='bolt')return openBolt();
   if(id==='usb'){goTo('theo-doi');Live.present();return}
   if(id==='force'&&!viewer?.isolate){goTo('du-lieu');return}
   goTo('cau-tao');if(nov){pickVersion(false);render(false)}
   viewer.toggle('home');full();viewer.toggle(id==='force'?'loads':'open')
 }
 function screen(){
   if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
   else if(document.fullscreenEnabled)document.documentElement.requestFullscreen().then(()=>{fullscreenHere=true}).catch(()=>{})
 }
 function screenIcon(){
   const b=get('screen');b.innerHTML=icon(document.fullscreenElement?'Shrink':'Expand');
   b.title=document.fullscreenElement?'Thu nhỏ (F)':'Toàn màn hình (F)';b.setAttribute('aria-label',b.title)
 }
 get('screen').hidden=!document.fullscreenEnabled;
 document.addEventListener('fullscreenchange',screenIcon);
 const commands={clean:()=>clean(),start:show,close:finish,next:()=>display(now+1),prev:()=>display(now-1),notes:()=>{clean(false);setNotes(!cues)},mic:()=>TalkMic.toggle(),screen,time:()=>setTime(start===null),clear:()=>{setTime(false);spent=0;clock()}};
 document.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.bolt==='open')return openBolt();
   if(b.dataset.bolt==='movie')return boltFilm();
   if(b.dataset.bolt==='split'){
     const out=viewer.splitBolt();b.innerHTML=icon(out?'Box':'Layers')+(out?'Ráp chốt':'Tách chốt');return
   }
   if(b.dataset.bolt==='pic')return modal('Hình 4a · BC-TN03','<img style="margin:auto;max-height:63dvh;width:100%;object-fit:contain" src="assets/m5.jpeg" alt="Chốt giữa tấm ép và đế mica"><p>Ảnh nguyên mẫu trong báo cáo tháng 11, mục 3.1.1.</p>');
   const id=b.dataset.talk;
   if(id){if(commands[id])commands[id]();else if(instruments.some(v=>v[0]===id))demo(id)}
 });
 deck.addEventListener('cancel',e=>{e.preventDefault();if(deck.classList.contains('clean'))clean(false);else finish()});
 choose.onchange=()=>{display(+choose.value);choose.blur();deck.focus()};
 document.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
   const k=e.key.toLowerCase();
   if(!deck.open){
     if(k==='s'&&!document.querySelector('dialog[open]')){e.preventDefault();show()}
     if(k==='t'&&stage.classList.contains('boltMode')&&!dialog.open)$('[data-bolt=split]').click();
     return
   }
   const fn={arrowright:commands.next,pagedown:commands.next,arrowleft:commands.prev,pageup:commands.prev,home:()=>display(0),end:()=>display(slides.length-1),n:commands.notes,f:screen,h:commands.clean,' ':commands.next}[k];
   if(fn){e.preventDefault();fn()}
 });
 img.onpointerdown=e=>{down=[e.clientX,e.clientY]};
 img.onpointerup=e=>{
   if(!down)return;
   const x=e.clientX-down[0],y=e.clientY-down[1];down=null;
   if(Math.abs(x)>46&&Math.abs(x)>Math.abs(y))display(now+(x<0?1:-1));
   else if(deck.classList.contains('clean')&&Math.abs(x)<10&&Math.abs(y)<10)display(now+(e.clientX<innerWidth*.33?-1:1));
 };
 img.onpointercancel=()=>down=null;
 function openRoute(){if(location.hash==='#thuyet-trinh')show();else if(deck.open)finish()}
 window.addEventListener('hashchange',openRoute);openRoute()
})();
