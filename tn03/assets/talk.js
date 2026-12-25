/* TN03 · Presenter tools. Static slide images follow the archived December report. */
(() => {
 'use strict';
 const deck=$('#slides'),back=$('#resumeDeck'),slides=window.DECK;
 const pad=n=>String(n).padStart(2,'0'),act=(id,ic,name,tip=name)=>'<button data-talk="'+id+'" title="'+tip+'" aria-label="'+tip+'">'+icon(ic)+'<span>'+name+'</span></button>';
 const keywords=['hợp lực','gối đo lực','hai gối','cảm biến màng','mô-đun cảm biến M1','tổng lực','phản lực','độ lệch','Wi-Fi','USB','AI','cây quyết định','chưa đo trực tiếp','độ nhạy','kiểm chứng','R03','R09','R10','14 nhịp lệch trái','3 nhịp lệch phải','17 nhịp','4,94 niutơn','11,45 milimét','một microgiây','48 lần','không tải','lực dồn','trên nộm'];
 const highlight=v=>text(v).replace(new RegExp('('+keywords.join('|')+')','gi'),'<strong>$1</strong>');
 const notesExtra=['Đặt câu hỏi, rồi dừng một nhịp. Nút “Nuốt 3D” mở mặt cắt. Dùng phím 1–3 để chọn mốc.','Tách lớp để chỉ hai gối dưới tấm ép.','Chỉ chiều dương về phía gối phải.','Nếu không có máy, nói “Em xin dùng ảnh để chỉ vị trí đo” rồi mở phim thật.','Chọn “So sánh 3D” để đặt R03 và R10 cạnh nhau. Hai mũi tên dùng chung tỉ lệ.','Chọn “Cả loạt” để chỉ R09. Chú ý đỉnh và pha nhả là hai thời điểm khác nhau.','Phân biệt số lần sụt tín hiệu với số nhịp ép.','Tốc độ xử lý chưa đánh giá được độ chính xác.','Nêu phép thử tiếp theo cho từng câu hỏi.','Khi sang slide 11, đồng hồ tự dừng. Bốn slide cuối dành cho phản biện.'];
 let now=0,cues=false,spent=0,start=null,interval=null,fullscreenHere=false,down;
 const coreLength=10;
 const tools=[
  ['swallow','Activity','Nuốt 3D','Dừng ở ba mốc'],
  ['rear','ScanLine','Gắn sau lưng','Ba màng và dây qua vai'],
  ['press','Hand','Ép trên nộm','Xem nhịp ép và nhả'],
  ['pair','Boxes','So sánh 3D','R03 và R10'],
  ['place','MoveHorizontal','Đặt lực','Thử một hoặc hai điểm'],
  ['series','ChartColumn','Cả loạt','17 đỉnh và cờ R09'],
  ['news','Play','Phim tổng quan','01:40'],
  ['bio','Activity','Phim giải phẫu','01:35'],
  ['actual','Camera','Phim thật','00:24'],
  ['split','Layers','Tách lớp','Cụm ép tháng 12'],
  ['bolt','Focus','Bu lông M5','Thiết kế tháng 11'],
  ['force','Activity','Lực 3D','Chọn một nhịp'],
  ['usb','Monitor','Trạm đo USB','Dữ liệu trên thiết bị'],
  ['scope','BookOpen','Giới hạn','Sơ cứu và AI'],
  ['gain','ChartNoAxesCombined','Độ nhạy','Sai lệch giả định']
 ];
 const featured=['swallow','rear','place','press','pair','series','usb','scope','gain','pair','pair','series','place','scope'];
 const reference=['phamvi','nhip','datluc','nhip','cap','loat','loat','phamvi','saiso','cap','cap','loat','saiso','phamvi'];
 const toolButtons=tools.map(([key,pict,title,help])=>'<button type="button" data-talk="'+key+'">'+icon(pict)+'<span>'+title+'<small>'+help+'</small></span></button>').join('');
 let returnAction=null,laserOn=false;
 const mic='<svg class="icon" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.9" stroke-linecap="round"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M9 22h6"/></svg>';
 deck.innerHTML='<div class="podium"><div class="talkHead"><b class="mark">TN03</b><select id="choosePage" aria-label="Chọn slide">'+slides.map((s,i)=>'<option value="'+i+'">'+pad(i+1)+' · '+text(s.title)+'</option>').join('')+'</select>'+
 '<div id="talkTimer"><button data-talk="time" title="Bấm giờ cho bài 5 phút" aria-label="Bắt đầu tính giờ">'+icon('Play')+'<b id="talkElapsed">00:00</b></button>'+act('clear','RotateCcw','','Đặt lại đồng hồ')+'</div>'+
 '<button id="talkMic" data-talk="mic" aria-pressed="false" title="Thử mức âm thanh tại máy. Không ghi âm hoặc phát ra loa.">'+mic+'<span id="micLabel">Thử mic</span><meter aria-label="Mức âm thanh" id="micLevel" min="0" max="100" value="0"></meter></button>'+
 act('notes','NotebookPen','Lời nói','Lời thuyết trình (N)')+act('clean','Eye','','Chỉ hiện slide (H)')+act('screen','Expand','','Toàn màn hình (F)')+act('close','X','','Đóng bài thuyết trình')+'</div>'+
 '<div class="talkMain"><div id="slidePane"><button id="cleanBack" hidden data-talk="clean" aria-label="Hiện thanh công cụ (H)" title="Hiện thanh công cụ (H)">'+icon('Menu')+'</button><img id="slidePic" alt="" draggable="false"><i id="talkSpot" hidden aria-hidden="true"></i><div id="micInfo" role="status" hidden></div></div>'+
 '<aside id="notesPanel" hidden><div class="noteTop"><b id="sectionType"></b>'+act('notes','X','','Ẩn lời nói')+'</div><h2 id="talkTitle"></h2><p id="words"></p><p id="speakerHint"></p><small>Lời nói hiển thị trên màn hình này. Bấm N để ẩn khi chiếu.</small></aside></div>'+
 '<div class="talkFoot"><div id="pageTools">'+act('prev','ChevronLeft','','Slide trước')+'<span id="talkPhase"></span><b id="which" aria-live="polite"></b>'+act('next','ChevronRight','','Slide tiếp theo')+'</div>'+
 '<div id="demoTools">'+act('pick','Activity','Minh họa')+act('evidence','ChartColumn','Kiểm chứng')+act('laser','MousePointer2','Chỉ hình','Bật hoặc tắt chấm chỉ hình (L)')+act('tools','Menu','Công cụ','Chọn phim hoặc mô hình (M)')+'</div></div>'+
 '<div id="talkProgress"></div></div><section id="lectureTools" aria-label="Minh họa và phản biện" hidden>'+
 '<div class="talkGroup"><b>Minh họa và phản biện</b>'+act('hideTools','X','','Đóng công cụ')+'</div>'+
 '<div class="talkOptions">'+toolButtons+'</div><div class="talkResources"><a href="luyen-tap.html" target="_blank" rel="noopener">'+icon('CircleHelp')+'36 câu hỏi</a>'+
 '<a href="docs/kiem-chung-m1.pdf" target="_blank" rel="noopener">'+icon('FileText')+'Phiếu A4</a>'+
 '<a href="docs/bao-cao.pdf#page=11" target="_blank" rel="noopener">'+icon('BookOpen')+'Bảng 6</a></div>'+
 '<p>← → chuyển trang · N lời nói · H ẩn thanh công cụ · L chỉ hình · M chọn minh họa · Esc trở lại</p></section>';
 const get=id=>deck.querySelector('[data-talk="'+id+'"]'), img=$('#slidePic'), choose=$('#choosePage');
 const tray=$('#lectureTools'),shortcut=get('pick'),pointer=$('#talkSpot');
 const help=get('tools');
 help.setAttribute('aria-controls','lectureTools');help.setAttribute('aria-expanded','false');
 function toggleTray(on){
   tray.hidden=!on;help.setAttribute('aria-expanded',String(on));
   if(on){
    laser(false);
    tray.scrollTop=0;
    (tray.querySelector('[data-talk="'+featured[now]+'"]')||tray.querySelector('button')).focus({preventScroll:true})
   }else if(tray.contains(document.activeElement))help.focus({preventScroll:true})
 }
 function laser(on){
   laserOn=on;get('laser').setAttribute('aria-pressed',String(on));
   if(on)toggleTray(false);
   $('#slidePane').classList.toggle('pointing',on);
   pointer.hidden=!on;
   pointer.style.left=pointer.style.top='50%';
   if(on)img.focus({preventScroll:true})
 }
 function placeDot(x,y){
   if(!laserOn)return;
   const box=img.getBoundingClientRect();
   // The displayed image is letterboxed. Clamp the dot to the slide itself.
   const scale=img.naturalWidth?Math.min(box.width/img.naturalWidth,box.height/img.naturalHeight):0;
   const dx=scale?(box.width-img.naturalWidth*scale)/2:0,dy=scale?(box.height-img.naturalHeight*scale)/2:0;
   pointer.style.left=Math.max(dx,Math.min(box.width-dx,x-box.left))+'px';
   pointer.style.top=Math.max(dy,Math.min(box.height-dy,y-box.top))+'px'
 }
 img.addEventListener('pointermove',e=>{if(laserOn&&(e.pointerType==='mouse'||down))placeDot(e.clientX,e.clientY)});
 img.tabIndex=0;img.setAttribute('aria-label','Trang trình chiếu. Dùng mũi tên để chuyển trang, phím L để chỉ trên hình.');
 deck.addEventListener('pointerdown',e=>{
  if(!tray.hidden&&!tray.contains(e.target)&&!help.contains(e.target))toggleTray(false)
 });
 function featuredButton(){
   const [,glyph,title]=tools.find(x=>x[0]===featured[now]);
   shortcut.innerHTML=icon(glyph)+'<span>'+title+'</span>';
   shortcut.title='Minh họa cho slide '+(now+1)+' · '+title;
   shortcut.setAttribute('aria-label',shortcut.title);
   $('#talkPhase').textContent=now<coreLength?'Bài thi':'Phản biện';
   deck.classList.toggle('questions',now>=coreLength);
   for(const btn of tray.querySelectorAll('button[data-talk]'))btn.classList.toggle('recommended',btn.dataset.talk===featured[now]);
   if(laserOn)pointer.style.left=pointer.style.top='50%'
 }
 // Other viewers already handle their own close/reopen events. Resume only
 // when the shared dialog has actually closed, not during a viewer swap.
 function returnAfterDialog(){
   if(!dialog.open){show();return}
   const onClose=()=>{
    if(dialog.open)return;
    dialog.removeEventListener('close',onClose);returnAction=null;
    if(!back.hidden)show()
   };
   returnAction=()=>dialog.removeEventListener('close',onClose);
   dialog.addEventListener('close',onClose)
 }
 function showScene(id){
   const btn=document.createElement('button');
   btn.type='button';btn.hidden=true;
   if(id==='swallow'){btn.dataset.useM1='throat';btn.dataset.neckSwallow=''}
   else if(id==='pair')btn.dataset.pairView='';
   else btn.dataset.nomView=id==='rear'?'lung':'press';
   deck.after(btn);
   try{btn.click()}finally{btn.remove()}
 }
 const panel=$('#notesPanel');
 function display(n){
   if(now<coreLength&&n>=coreLength&&start!==null)setTime(false);
   now=Math.max(0,Math.min(slides.length-1,n));
   const s=slides[now];featuredButton();
   img.setAttribute('aria-label','Slide '+(now+1)+' · '+s.title+'. Phím L để chỉ hình.');
   choose.value=String(now);img.alt=s.title;img.src='slides/'+s.img;
   $('#which').textContent=pad(now+1)+' / '+slides.length;get('prev').disabled=now===0;get('next').disabled=now===slides.length-1;
   $('#talkProgress').style.width=((now<coreLength?(now+1)/coreLength:(now+1-coreLength)/(slides.length-coreLength))*100)+'%';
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
   m1SectionHash('#'+where);render()
 }
 function openBolt(){
   goTo('cau-tao');
   if(!nov){pickVersion(true);render(false)}
   if(!viewer?.viewBolt)return modal('Chốt M5 · Hình 4a','<img style="width:100%;max-height:50vh;object-fit:contain" src="assets/m5.jpeg" alt="Chốt M5"><p>Bu lông M5 × 35 mm và ống chặn PETG dài 14,5 mm. Cần WebGL để xoay mô hình.</p><button class="small blue" data-bolt="movie">Xem phim tách chốt</button>');
   isolate(1);viewer.viewBolt();
   $('.isopart').innerHTML='<div class="boltTop">BC-TN03 &nbsp; / &nbsp; 11.2026</div><h3>Chốt giới hạn hành trình</h3><small>M5 × 35 mm &nbsp; · &nbsp; Inox 304 &nbsp; · &nbsp; 4 vị trí</small>'+
    '<div class="actions boltControls"><button data-bolt="split" class="small">'+icon('Layers')+'Tách chốt</button><button class="small" data-bolt="movie">'+icon('Play')+'Phim · 00:19</button><button class="small" data-do="backfull">'+icon('Boxes')+'Về cụm ép</button></div>'+
    '<button class="matchPhoto" data-bolt="pic"><img src="assets/m5.jpeg" style="object-fit:contain;background:#101c30" alt="Bu lông và ống chặn giữa hai tấm, Hình 4a"><span>'+icon('Expand')+' Hình 4a</span></button>'+
    '<p>Ống chặn PETG dài <b>14,5 mm</b> lồng ngoài bu lông. Khe hở <b>1–1,5 mm</b> giới hạn quãng đường tấm ép có thể dịch chuyển.</p>'+
    '<small>Minh họa một góc với khe 1,25 mm. Ren và vòng đệm được dựng ước lệ. Mục 3.1.1 ghi vòng đệm M4 cùng bu lông M5. Cần đối chiếu lại trước khi gia công.</small>'+
    '<a class="partRef" href="docs/bc-tn03.pdf#page=5" target="_blank" rel="noopener">Báo cáo gốc · Mục 3.1.1 '+icon('ExternalLink')+'</a>';
   $('.isopart').scrollTop=0
 }
 function show(){
   if(deck.open)return;
   returnAction?.();returnAction=null;
   if(dialog.open)dialog.close();if(stage.classList.contains('large'))full();
   if(document.body.classList.contains('beam'))Live.exit();
   back.hidden=true;display(now);setNotes(cues);deck.showModal();menu(false);clock();
   deck.focus({preventScroll:true})
 }
 function clean(v){
   const on=v===undefined?!deck.classList.contains('clean'):v;
   deck.classList.toggle('clean',on);$('#cleanBack').hidden=!on;
   if(on){toggleTray(false);TalkMic.stop();setNotes(false);img.focus({preventScroll:true})}
 }
 function finish(){
   toggleTray(false);laser(false);clean(false);
   setNotes(false);
   TalkMic.stop();setTime(false);deck.close();back.hidden=true;
   if(location.hash==='#thuyet-trinh')m1SectionHash('#tong-quan',true);
   if(fullscreenHere&&document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{});
   fullscreenHere=false;
 }
 function demo(id,playNow){
   toggleTray(false);laser(false);TalkMic.stop();deck.close();
   back.innerHTML=icon('ArrowLeft')+'Slide '+pad(now+1);back.hidden=false;
   const section={evidence:reference[now],place:'datluc',series:'loat',gain:'saiso',scope:'phamvi'}[id];
   if(section){window.openM1Review?.(section);return returnAfterDialog()}
   if(['swallow','rear','press','pair'].includes(id)){
     showScene(id);return returnAfterDialog()
   }
   if(id==='actual'||id==='news'||id==='bio'){
     watchM1(id==='bio'?4:id==='actual'?1:0,0,playNow);return returnAfterDialog()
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
 const commands={tools:()=>toggleTray(tray.hidden),hideTools:()=>toggleTray(false),laser:()=>laser(!laserOn),clean:()=>clean(),start:show,close:finish,next:()=>display(now+1),prev:()=>display(now-1),notes:()=>{clean(false);setNotes(!cues)},mic:()=>TalkMic.toggle(),screen,time:()=>setTime(start===null),clear:()=>{setTime(false);spent=0;clock()}};
 document.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.bolt==='open')return openBolt();
   if(b.dataset.bolt==='movie')return watchM1(2,0,e.isTrusted);
   if(b.dataset.bolt==='split'){
     const out=viewer.splitBolt();b.innerHTML=icon(out?'Box':'Layers')+(out?'Ráp chốt':'Tách chốt');return
   }
   if(b.dataset.bolt==='pic')return modal('Hình 4a · BC-TN03','<img style="margin:auto;max-height:63dvh;width:100%;object-fit:contain" src="assets/m5.jpeg" alt="Chốt giữa tấm ép và đế mica"><p>Ảnh nguyên mẫu trong báo cáo tháng 11, mục 3.1.1.</p>');
   const id=b.dataset.talk;
   if(id==='pick')return demo(featured[now],e.isTrusted);
   if(id){if(commands[id])commands[id]();else if(id==='evidence'||tools.some(v=>v[0]===id))demo(id,e.isTrusted)}
 });
 deck.addEventListener('cancel',e=>{e.preventDefault();if(!tray.hidden)toggleTray(false);else if(laserOn)laser(false);else if(deck.classList.contains('clean'))clean(false);else finish()});
 choose.onchange=()=>{display(+choose.value);choose.blur();deck.focus()};
 document.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
   const k=e.key.toLowerCase();
   if(!deck.open){
     if(k==='s'&&!document.querySelector('dialog[open]')){e.preventDefault();show()}
     if(k==='t'&&stage.classList.contains('boltMode')&&!dialog.open)$('[data-bolt=split]').click();
     return
   }
   if(k==='m'){
    e.preventDefault();if(deck.classList.contains('clean'))clean(false);commands.tools();return
   }
   if(!tray.hidden)return;
   if(k===' '&&e.target.closest?.('button,a'))return;
   const fn={l:commands.laser,arrowright:commands.next,pagedown:commands.next,arrowleft:commands.prev,pageup:commands.prev,home:()=>display(0),end:()=>display(slides.length-1),n:commands.notes,f:screen,h:commands.clean,' ':commands.next}[k];
   if(fn){e.preventDefault();fn()}
 });
 img.onpointerdown=e=>{
   if(!e.isPrimary&&e.isPrimary!==undefined)return;
   down=[e.clientX,e.clientY];
   if(laserOn){placeDot(e.clientX,e.clientY);img.setPointerCapture(e.pointerId)}
 };
 img.onpointerup=e=>{
   if(laserOn){down=null;return}
   if(!down)return;
   const x=e.clientX-down[0],y=e.clientY-down[1];down=null;
   if(Math.abs(x)>46&&Math.abs(x)>Math.abs(y))display(now+(x<0?1:-1));
   else if(deck.classList.contains('clean')&&Math.abs(x)<10&&Math.abs(y)<10)display(now+(e.clientX<innerWidth*.33?-1:1));
 };
 img.onpointercancel=()=>down=null;
 function openRoute(){
   if(location.hash==='#thuyet-trinh'){
    const n=Number(new URL(location.href).searchParams.get('slide'));
    if(Number.isInteger(n)&&n>=1&&n<=slides.length)now=n-1;
    show()
   }else if(deck.open)finish()
 }
 window.addEventListener('hashchange',openRoute);openRoute()
})();
