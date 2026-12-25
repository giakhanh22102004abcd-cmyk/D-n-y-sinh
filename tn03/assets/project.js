// Keep the physical prototype at index 1 for the presentation's “Phim thật” button.
const mediaM1=[
 {id:'m1-bantin',route:'#ban-tin',title:'Lực dồn về bên nào?',format:'Tổng quan',time:'01:40',
  desc:'M1 ghi lực lên hai gối khi luyện tập sơ cứu hóc dị vật trên nộm. Vị trí hợp lực là giá trị ước tính từ hai kênh đo. Thử nghiệm này chưa xác định mức lực an toàn trên người.',
  source:'<a href="docs/bao-cao.pdf#page=11" target="_blank" rel="noopener">Bảng 6 · 17 nhịp ↗</a>',
  steps:[[0.0, "Dự án TN03 · Bộ đo M1"], [6.0, "Câu hỏi nghiên cứu"], [10.0, "01  Đế và đai"], [15.0, "02  Ngàm"], [20.0, "03  Gối đo"], [25.0, "04  Tấm ép"], [30.0, "05  FSR"], [35.0, "06  Mạch đọc"], [40.0, "07  Hộp điều khiển"], [45.0, "Dây từ hai gối đo"], [48.0, "Dây cảm biến chạm"], [51.0, "Cáp dẹt qua bo nối"], [54.0, "Dây lên màn hình"], [57.0, "Lắp lại M1"], [64.0, "Gá M1 lên nộm"], [65.5, "Gắn ba cảm biến sau lưng"], [69.0, "Ảnh lắp thử"], [71.0, "So sánh R03 và R10"], [76.0, "Nhịp R03 · Lệch phải"], [79.0, "Nhịp R10 · Lệch trái"], [80.25, "Giới hạn phép đo"], [82.5, "Khám phá M1"], [88, "Lời cảm ơn"]]},
 {id:'nguyen-mau',route:'#phim-that',title:'Nhìn gần nguyên mẫu M1',format:'Quay thực tế',time:'00:24',
  desc:'Cảnh quay ngày 02/12/2026 cho thấy hộp điều khiển, cáp dẹt và cụm ép trước khi gá lên nộm. Lời thuyết minh tiếng Việt được bổ sung sau khi quay.',
  source:'<a href="docs/bao-cao.pdf#page=4" target="_blank" rel="noopener">Đối chiếu ảnh thật ↗</a>',
  steps:[[0, "Bên trong M1 có gì?"], [3, "Hộp điều khiển"], [7.12, "Dây màn hình"], [9.45, "Dải cáp dẹt"], [11.84, "Mạch đọc"], [14.57, "Hai màng cảm biến"], [17.45, "Dây đai"], [20, "Tổng kết và cảm ơn"]]},
 {id:'chot',route:'#chot-m5',title:'Chốt giới hạn hành trình',format:'Bu lông M5',time:'00:19',
  desc:'Mô hình minh họa một trong bốn chốt của bản tháng 11/2026. Khoảng cách khi tách được phóng đại để thấy bu lông M5 × 35 mm và ống chặn PETG dài 14,5 mm.',
  source:'<a href="docs/bc-tn03.pdf#page=6" target="_blank" rel="noopener">Hình 4a · BC-TN03 ↗</a>',
  steps:[[0, "Điều gì giữ tấm ép?"], [3, "Cấu tạo chốt"], [6.16, "Bu lông M5"], [9.27, "Ống chặn PETG"], [12.11, "Giới hạn hành trình"], [15, "Tổng kết và cảm ơn"]]},
 {route:'#hoc-di-vat',redirect:5},
 {id:'giai-phau-m1',route:'#giai-phau-m1',title:'Cơ chế thở, nuốt và ho',format:'Giải phẫu 3D',time:'01:35',
  desc:'Theo dõi khối thức ăn màu tím khi nuốt và khi hóc. Từ 01:12, xem đồng thời nhịp ép trên nộm và đường đi của dị vật tím trên mặt cắt. M1 không đo áp suất đường thở hay phát hiện dị vật.',
  source:'<a href="?epnom=1#cau-tao">Ép nộm và xem lực</a><button type="button" class="link" data-use-m1="throat">15 mốc giải phẫu</button><a href="docs/giai-phau-m1.html" target="_blank" rel="noopener">Xem chậm từng khung hình</a><a href="docs/de-do-mach.html" target="_blank" rel="noopener">Xem đế đỡ hai bo</a><a href="docs/bao-cao.pdf#page=11" target="_blank" rel="noopener">Bảng 6</a>',
  steps:[[0, "Lời chào"], [7.0, "Cơ chế thở, nuốt và ho"], [12.0, "Đường khí đi vào"], [17.6, "Thở ra"], [21.2, "Lưỡi và viên thức ăn"], [26.9, "Khẩu cái mềm"], [30.3, "Đường thở tạm khép"], [32.8, "Thanh quản nâng lên"], [34.0, "Nắp thanh môn gập xuống"], [35.65, "Qua hầu thanh quản"], [37.54, "Đường vào thực quản"], [40.45, "Thở lại sau nuốt"], [43.8, "Dị vật chặn đường thở"], [49.0, "Tắc hoàn toàn"], [53.1, "Tắc một phần"], [56.7, "Tăng áp suất khi ho"], [61.05, "Đường thở mở khi ho"], [65.0, "M1 trên nộm"], [69.3, "Hai gối đo"], [72.8, "R03 · Lệch phải"], [75.8, "R10 · Lệch trái"], [79.65, "Giới hạn của M1"], [83, "Lời cảm ơn"]]},
 {id:'quy-trinh',route:'#quy-trinh',title:'Gắn máy, trừ bì và đo lực',format:'Thực hành 3D',time:'01:00',
  desc:'Từ giây 9,1, xem ba cảm biến sau lưng và dây dẫn lên vai. Lực tại đỉnh của R03 và R10 lấy từ Bảng 6. Khi tay ép M1, nhìn mặt cắt bên cạnh để theo dõi dị vật tím đi qua hầu và ra khỏi miệng. Chuyển động này là minh họa. M1 chỉ đo lực và vùng chạm. Từ 00:42, xem ví dụ thiếu dữ liệu gối phải khi kết nối USB.',
  source:'<button class="link" data-use-m1>Thực hành từng bước</button><a href="media/gan-sau-lung.mp4?v=lung46" target="_blank" rel="noopener">Cận cảnh lưng nộm · 13,5 giây</a><a href="docs/bao-cao.pdf#page=11" target="_blank" rel="noopener">Bảng 6 ↗</a>',
  steps:[[0, "Lời chào"], [6.3, "Gá máy"], [9.1, "Gắn ba cảm biến sau lưng"], [12.0, "Kết nối và trừ bì"], [18.0, "Nhịp R03"], [24.0, "Nhịp R10"], [30.0, "Kết quả"], [35.0, "So sánh R03 và R10"], [42.0, "Kiểm tra dữ liệu USB"], [48, "Lời cảm ơn"]]}
];
// Legacy film indices and permalinks remain valid in the study and presentation tools.
const guideFilms=[0,5,4];
const filmClock=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0');
// The MP4 is the default. A second encoding of the same soundtrack can be
// selected without reloading the picture, losing the chapter or playing twice.
function filmSound(video,voiceURL){
 const mute=dialog.querySelector('.filmMute'),recover=$('#filmRecover'),status=$('#filmSoundStatus');
 const voice=$('#filmVoice');
 const abort=new AbortController(),on=(target,event,fn)=>target.addEventListener(event,fn,{signal:abort.signal});
 let backup=false,blocked=false,automatic=true,disposed=false;
 const silent=()=>!video.volume||(backup?voice.muted:video.muted);
 function render(){
   const quiet=silent();
   mute.setAttribute('aria-pressed',String(quiet));
   mute.textContent=quiet?'Bật tiếng':'Tắt tiếng';
   recover.setAttribute('aria-pressed',String(backup));
   recover.textContent=backup?'Dùng tiếng gốc':'Khôi phục tiếng';
 }
 function announce(message){
   status.textContent=message;
   status.hidden=!message;
 }
 function original(message=''){
   if(disposed||!backup)return;
   const quiet=voice.muted;
   backup=false;
   voice.pause();
   voice.removeAttribute('src');
   voice.load();
   video.muted=quiet;
   announce(message);
   render()
 }
 function failed(){
   original('Chưa phát được bản MP3. Đã trở lại tiếng gốc. Bạn có thể mở riêng bản MP3 bên dưới.')
 }
 function align(){
   if(!backup||!voice.readyState||voice.seeking)return;
   if(Math.abs(voice.currentTime-video.currentTime)>.16)voice.currentTime=video.currentTime
 }
 function follow(){
   if(!backup||disposed||!video.isConnected)return;
   if(video.paused||video.error||video.ended||video.seeking||blocked){voice.pause();return}
   align();
   if(voice.paused&&!voice.ended)voice.play().catch(err=>{
     if(err.name!=='AbortError'&&backup&&voice.paused)failed()
   })
 }
 function useVoice(manual){
   if(disposed||backup||!video.isConnected)return;
   automatic=false;
   backup=true;
   video.muted=true;
   if(!video.volume)video.volume=1;
   voice.muted=false;
   voice.volume=video.volume;
   voice.src=voiceURL;
   voice.playbackRate=video.playbackRate;
   if(video.ended)video.currentTime=0;
   voice.currentTime=video.currentTime;
   render();
   announce('Đang dùng tiếng MP3. Nếu vẫn chưa nghe được, hãy kiểm tra âm thanh của thẻ trình duyệt và loa đang chọn.');
   if(manual&&video.paused)video.play().catch(err=>{
     if(err.name!=='AbortError'&&backup){voice.pause();announce('Nhấn phát trên phim để tiếp tục với tiếng MP3.')}
   });
   follow()
 }
 on(recover,'click',()=>backup?original():useVoice(true));
 on(dialog.querySelector('[data-voice-link]'),'click',()=>{video.pause();voice.pause()});
 on(mute,'click',()=>{
   const track=backup?voice:video;
   const quiet=silent();
   if(!video.volume)video.volume=1;
   track.muted=!quiet;
   if(backup){voice.volume=video.volume;follow()}
   render()
 });
 on(video,'volumechange',()=>{
   // Unmuting via the browser's own speaker control selects the original mix.
   if(backup&&!video.muted){voice.muted=false;original();return}
   if(backup)voice.volume=video.volume;
   render()
 });
 const speed=()=>{if(backup)voice.playbackRate=video.playbackRate};
 on(video,'ratechange',speed);
 on(voice,'loadedmetadata',()=>{speed();align()});
 on(voice,'error',()=>{if(voice.error||voice.hasAttribute('src'))failed()});
 on(voice,'playing',align);
 on(video,'waiting',()=>{blocked=true;if(backup)voice.pause()});
 on(video,'playing',()=>{blocked=false;follow()});
 for(const event of ['pause','ended','seeking','emptied','error'])on(video,event,()=>{if(backup)voice.pause()});
 on(video,'seeked',()=>{align();follow()});
 on(video,'timeupdate',()=>{
   if(backup){if(!blocked&&!video.seeking)align();return}
   // Only switch automatically with explicit evidence of an absent audio track.
   if(!automatic||silent()||video.paused||video.seeking||video.readyState<3||video.currentTime<=1)return;
   const tracks=video.audioTracks;
   const noTrack=typeof tracks?.getTrackById==='function'&&tracks.length===0;
   const bytes=video.webkitAudioDecodedByteCount;
   if(!(bytes>0)&&(noTrack||bytes===0&&!video.canPlayType('audio/mp4; codecs="mp4a.40.2"')))
     useVoice(false)
 });
 function dispose(){
   if(disposed)return;
   disposed=true;
   abort.abort();
   observer.disconnect();
   if(backup){backup=false;voice.pause();voice.removeAttribute('src');voice.load()}
 }
 const observer=new MutationObserver(()=>{if(!video.isConnected||!video.hasAttribute('src'))dispose()});
 observer.observe(dialog,{childList:true,subtree:true});
 observer.observe(video,{attributes:true,attributeFilter:['src']});
 render();
 return {silent,dispose,speed}
}
function watchM1(id,start=0,playNow=false){
 id=mediaM1[id]?.redirect??id;
 const f=mediaM1[id];if(!f)return;
 document.querySelectorAll('.studyView video').forEach(v=>v.pause());
 const src='media/'+f.id, key='?v=lung46', voiceURL='media/thuyet-minh/'+f.id+'.mp3'+key;
 const previous=document.getElementById('filmPlayer');
 if(previous){previous.pause();previous.removeAttribute('src');previous.load()}
 const initial=Number.isFinite(start)?Math.max(0,start):0;
 const tabs=(guideFilms.includes(id)?guideFilms:[id]).map(t=>'<button data-film="'+t+'" aria-pressed="'+(t===id)+'"><b>'+mediaM1[t].format+'</b> '+mediaM1[t].time+'</button>').join('');
 const chapters=f.steps.map(([s,t])=>'<button data-seek="'+s+'"><small>'+filmClock(s)+'</small><span>'+t+'</span></button>').join('');
 const captionsBase=src;
 const resources=(f.source||'')+'<a data-voice-link href="'+voiceURL+'" target="_blank" rel="noopener">Nghe riêng MP3 ↗</a>'+'<a href="'+captionsBase+'.txt'+key+'" download>Lời đọc</a><a href="'+captionsBase+'.vtt'+key+'" download>Phụ đề VTT</a><a href="media/voice-credit.txt?v=nap45" target="_blank" rel="noopener">Thông tin giọng đọc</a>';
 modal(f.title,'<div class="filmTabs" role="group" aria-label="Chọn phim">'+tabs+'</div>'+
 '<div class="filmTheater"><div class="filmStage"><div class="filmViewport"><video id="filmPlayer" aria-label="'+f.title+'" src="'+src+'.mp4'+key+'" poster="'+src+'.jpg'+key+'" preload="metadata" playsinline controls>'+filmTrack(f.id,true)+'</video>'+
 '<div class="filmContinue" hidden><span>DỰ ÁN TN03 · M1</span><strong>Trân trọng cảm ơn Ban giám khảo<br>và các bạn!</strong><div><button type="button" '+(id===3?'data-press>Thử ép với M1 3D':'data-use-m1>Thử trên nộm 3D')+'</button><button type="button" data-replay>Phát lại phim</button></div></div>'+'</div>'+
 '<div class="filmUnder"><b id="filmScene"></b><button type="button" id="filmRecover" aria-pressed="false">Khôi phục tiếng</button><button type="button" class="filmMute" aria-pressed="false">Tắt tiếng</button><label>Tốc độ <select id="filmRate" aria-label="Tốc độ phát"><option value="0.25">0,25×</option><option value="0.5">0,5×</option><option value="0.75">0,75×</option><option value="0.9">0,9×</option><option selected value="1">1×</option><option value="1.25">1,25×</option><option value="1.5">1,5×</option></select></label></div><audio hidden id="filmVoice" preload="none"></audio><p hidden id="filmSoundStatus" role="status"></p><div class="spokenLine '+(id?'shortSpeech':'')+'" aria-label="Lời thuyết minh"></div></div>'+
 '<section class="filmIndex"><h4>Chọn cảnh '+(id===4?'<button type="button" class="filmAtlas" data-use-m1="throat">Mặt cắt</button>':'')+'<small>'+f.steps.length+' cảnh</small></h4><div class="chapters" aria-label="Các cảnh phim">'+chapters+'</div></section></div>'+
 '<p class="filmCaption">'+f.desc+' <a href="docs/the-le.html#khai-bao">Nguồn dựng phim và hỗ trợ ↗</a></p><div class="row filmFoot"><small>'+resources+'</small><a href="'+src+'.mp4'+key+'" download class="link">'+icon('Download')+' Tải MP4</a></div>','wide cinema');
 const v=$('#filmPlayer'),chips=$$('.cinema .chapters button'),list=$('.cinema .chapters'),label=$('#filmScene'),rate=$('#filmRate');
 const finish=dialog.querySelector('.filmContinue');
 const chosenTab=dialog.querySelector('.filmTabs [aria-pressed="true"]');
 if(chosenTab&&chosenTab.parentNode.scrollWidth>chosenTab.parentNode.clientWidth){
  chosenTab.parentNode.scrollLeft=chosenTab.offsetLeft-chosenTab.parentNode.offsetLeft-12;
 }
 const sound=filmSound(v,voiceURL);
 const speech=dialog.querySelector('.spokenLine'), cues=filmSpeech[f.id]||[];
 let active=-1, lastLine='';
 const sync=t=>{
   if(speech){
     const now=cues.find(([a,b])=>t>=a&&t<b);
     const line=now?.[2]||'';
     if(line!==lastLine){speech.textContent=line;lastLine=line}
   }
   let k=0;while(k+1<f.steps.length&&f.steps[k+1][0]<=t+.001)k++;
   if(k===active)return;active=k;
   chips.forEach((b,i)=>{b.classList.toggle('current',i===k);b.setAttribute('aria-current',String(i===k))});
   label.textContent=f.steps[k][1];
   const el=chips[k],a=el.getBoundingClientRect(),r=list.getBoundingClientRect();
   if(a.left<r.left||a.right>r.right)list.scrollLeft+=a.left-r.left-(r.width-a.width)/2;
   if(a.top<r.top||a.bottom>r.bottom)list.scrollTop+=a.top-r.top-(r.height-a.height)/2;
 };
 sync(initial);
 v.ontimeupdate=()=>sync(v.currentTime);
 v.onseeked=()=>sync(v.currentTime);
 v.onerror=()=>{if(v.isConnected&&v.hasAttribute('src'))label.textContent='Không thể phát. Hãy thử tải MP4.'};
 rate.onchange=()=>{v.playbackRate=Number(rate.value);sound.speed()};
 const jump=enableFilmSeeking(v,initial,playNow);
 if(finish){
   const hide=()=>{finish.hidden=true};
   v.addEventListener('ended',()=>{finish.hidden=false});
   dialog.querySelectorAll('.filmFoot [data-press]').forEach(el=>el.onclick=()=>{el.dataset.quiet=String(sound.silent());stop();if(location.hash===f.route)history.replaceState(null,'','#tong-quan')});
   v.addEventListener('play',hide);v.addEventListener('seeking',hide);
   finish.querySelector('[data-replay]').onclick=()=>{hide();jump(0);v.play().catch(()=>{})};
   finish.querySelector('[data-use-m1],[data-press]').onclick=event=>{
     event.currentTarget.dataset.quiet=String(sound.silent());
     stop();
     if(location.hash===f.route)history.replaceState(null,'','#tong-quan');
   };
 }
 const captions=()=>{speech.hidden=Array.from(v.textTracks).some(t=>t.mode==='showing')};
 v.textTracks.addEventListener('change',captions);
 captions();
 for(const b of chips)b.onclick=()=>{sync(+b.dataset.seek);jump(+b.dataset.seek)};
 if(mediaM1.some(x=>x.route===location.hash))history.replaceState(null,'',f.route);
 const stop=()=>{movieWatch.disconnect();sound.dispose();if(v.hasAttribute('src')){v.pause();v.removeAttribute('src');v.load()}};
 const movieWatch=new MutationObserver(()=>{
   if(!v.isConnected){dialog.removeEventListener('close',onFilmClosed);stop()}
 });
 movieWatch.observe(dialog,{childList:true});
 dialog.querySelector('[data-do="close"]').addEventListener('click',stop,{once:true});
 // A slow 3D redraw can delay a previous modal's close event past a new play request.
 function onFilmClosed(){
   if(dialog.open&&v.isConnected)return;
   dialog.removeEventListener('close',onFilmClosed);
   stop();
   if(!dialog.open&&location.hash===f.route)history.replaceState(null,'','#tong-quan');
 }
 dialog.addEventListener('close',onFilmClosed);
}
function openM1FilmRoute(){
 // Preserve existing bookmarks and QR links, without adding a browser history entry.
 if(location.hash==='#phim-m1')history.replaceState(history.state,'',mediaM1[0].route);
 const i=mediaM1.findIndex(f=>f.route===location.hash);
 if(i!==-1){
   const rear=new URLSearchParams(location.search).get('canh')==='sau-lung';
   const at=rear?mediaM1[i].steps.find(([s,t])=>t==='Gắn ba cảm biến sau lưng')?.[0]:0;
   watchM1(i,at||0)
 }
}
window.addEventListener('DOMContentLoaded',()=>{
 openM1FilmRoute();
 window.addEventListener('hashchange',openM1FilmRoute);
},{once:true});
function manikinPanel(){
 const photo=(file,caption)=>'<button data-photo="'+ph(file)+'" class="nomPhoto"><img alt="'+caption+'" src="assets/photos/'+file+'.webp"><span>'+caption+icon('ZoomIn')+'</span></button>';
 return '<section id="nomM1" class="panel nomPanel" aria-labelledby="nomTitle">'+
 '<div class="nomHead"><div><div class="eyebrow">ẢNH THỰC NGHIỆM</div><h2 id="nomTitle">M1 trên nộm</h2></div><button class="btn blue" data-nom-view="studio">'+icon('Orbit')+'Nộm 3D</button><button class="btn" data-nom-view="gan">'+icon('Layers')+'Gắn M1</button><button class="btn" data-mount>'+icon('Box')+'Đối chiếu ảnh</button><button class="btn" data-film="0" data-start="69">'+icon('Play')+'Ảnh thật · 01:09</button><button class="btn" data-use-m1>Học cách dùng M1</button></div>'+
 '<div class="nomExplore"><button data-mount="lung"><img loading="lazy" src="media/3d/m1-lung.webp" alt=""><span><b>Ba điểm chạm sau lưng</b><small>Ảnh A08 và tín hiệu từng vùng</small></span>'+icon('ArrowRight')+'</button>'+
 '<button data-use-m1="throat"><img loading="lazy" src="media/3d/m1-giai-phau.webp?v=nap45" alt=""><span><b>Giải phẫu vùng họng</b><small>15 mốc giải phẫu và 6 cảnh phim</small></span>'+icon('ArrowRight')+'</button></div>'+
 '<div class="nomGrid"><div>'+photo('setup','Gá cụm ép bằng dây đai và nối hộp hiển thị')+
 '<a href="docs/bao-cao.pdf#page=4" target="_blank" rel="noopener">Phụ lục IIIa · Hình 2 ↗</a></div>'+
 '<div><div class="nomPair">'+photo('hinh-8a','8a · Dải xanh')+photo('hinh-8b','8b · Dải đỏ')+'</div>'+
 '<a href="docs/bc-tn03.pdf#page=11" target="_blank" rel="noopener">BC-TN03 · Hình 8a và 8b · 26/11/2026 ↗</a></div></div>'+
 '<p>Chọn ảnh để phóng to. Hai ảnh thao tác cho thấy phản hồi trên màn hình trong lần thử tháng 11. Bảng 17 nhịp ép dùng dữ liệu đo tháng 12.</p></section>'
}
function filmCover(id){
 const f=mediaM1[id];
 const [still,title]={
   0:['assets/whole-dec.webp','Từ cấu tạo đến kết quả đo'],
   5:['media/3d/gan-va-do.webp','Gắn máy, trừ bì và đo lực'],
   4:['media/hau-mieng.webp','Cơ chế thở, nuốt và ho']
 }[id];
 return `<button class="flowCover movie${id}" data-film="${id}" aria-label="Phát ${title} · ${f.time}">
   <span class="coverArt"><img src="${still}?v=nap45" alt=""><span class="goMovie">${icon('Play')}</span><time>${f.time}</time></span>
   <span class="coverCopy"><small>${f.format}</small><strong>${title}</strong></span>
 </button>`;
}
function projectClips(ids=guideFilms){
 return '<div class="overviewFilms">'+ids.map(filmCover).join('')+'</div>'
}
function fileLinks(){
 return '<div class="recordGrid">'+[['bc-tn03','Đề tài gốc','Tháng 11 · 13 trang'],['bao-cao','Báo cáo kết quả','IIIa · Tháng 12 · 15 trang'],['poster','Poster dự án','Tổng quan và số đo'],['poster-in','Poster in','Ba tấm'],['thuyet-trinh','Bài thuyết trình','14 trang trình chiếu']].map(([file,name,desc])=>'<a class="record" href="docs/'+file+'.pdf" target="_blank" rel="noopener">'+icon('FileText')+'<div><b>'+name+'</b><small>'+desc+' · PDF</small></div>'+icon('ArrowUpRight')+'</a>').join('')+'</div>';
}
function project(){
 const D=SAMPLE_TN03;
 return `<section class="sceneRoutes" aria-label="Mô phỏng 3D">
  <button data-nom-view="lung"><span><img src="media/3d/m1-lung.webp" alt=""></span><span><b>Gắn sau lưng</b><small>Ba cảm biến và dây qua vai</small></span>${icon('ChevronRight')}</button>
  <button data-use-m1="throat" data-neck-swallow><span><img src="media/3d/m1-giai-phau.webp" alt=""></span><span><b>Quan sát khi nuốt</b><small>Tua chậm trên mặt cắt 3D</small></span>${icon('ChevronRight')}</button>
  <button data-pair-view><span><img src="assets/force-pair.webp?v=studio49" alt=""></span><span><b>So sánh lực 3D</b><small>Xoay hai nhịp cùng lúc</small></span>${icon('ChevronRight')}</button>
 </section><section class="flowShelf" aria-label="Video dự án"><div class="flowHead"><h2>Video dự án</h2><a href="#phong-video">Chọn cảnh ${icon('ArrowRight')}</a></div>${projectClips()}</section>`+
 '<div class="guideLinks"><a href="docs/huong-dan.html">'+icon('BookOpen')+' Hướng dẫn</a><button data-use-m1="throat" data-neck-3d>'+icon('Layers')+' 15 mốc giải phẫu</button><button data-review="datluc">'+icon('Hand')+' Thử đặt lực</button><button data-fault>'+icon('Focus')+' Kiểm tra máy</button><button data-do="gallery">'+icon('Images')+' Ảnh thực tế</button><a href="docs/the-le.html">'+icon('FileText')+' Hồ sơ dự thi</a></div>'+
  '<section class="projectResults"><div><div class="eyebrow">THỰC NGHIỆM &nbsp; / &nbsp; 21.12.2026</div><h2>Hai nhịp ép, hai hướng lệch</h2><p>Nhịp R03 dồn lực sang phải, nhịp R10 dồn lực sang trái. Tổng lực chênh 4,94 N, còn hai vị trí hợp lực ước tính cách nhau <b>11,45 mm</b>.</p><button class="link forceJump" data-pair-view>So sánh R03 và R10 trên 3D</button><a class="link" href="#du-lieu">Đối chiếu 17 nhịp '+icon('ArrowRight')+'</a></div><div class="peakCompare">'+
 [D.rows[2],D.rows[9]].map(r=>'<div><div class="row"><b>'+r.id+' &nbsp; '+fmt(r.total)+' N</b><strong>'+signed(r.e)+' mm</strong></div><div class="ratio"><i style="width:'+100*(1-r.share)+'%"></i></div><div class="row"><span>Trái '+fmt(r.f1)+' N</span><span>Phải '+fmt(r.f2)+' N</span></div></div>').join('')+'</div></section>'+
 '<p class="readScope"><a href="docs/bao-cao.pdf#page=11">Bảng 6 · Trang 11, Phụ lục IIIa ↗</a> Dữ liệu đo trên nộm. Hai cảm biến còn cần hiệu chuẩn. Số liệu này chưa xác định được mức lực an toàn cho người.</p>'+
 '<details class="beginMore"><summary>Minh chứng và hồ sơ dự thi</summary><section class="method"><h3>Từ số đo đến báo cáo</h3><p>Đọc <a href="docs/bao-cao.pdf#page=11">Bảng 6</a> để kiểm tra 17 nhịp trên nộm. Xem <a href="docs/minh-chung.html">nguồn số liệu</a> và <a href="docs/poster-doi-chieu.pdf">poster dự thảo 4 trang</a> để đối chiếu hình ảnh, kết quả và giới hạn đo.</p><div class="actions"><a class="small blue" href="docs/the-le.html">Thể lệ và hồ sơ</a><a class="small" href="docs/the-le.html#tieu-chi">20 tiêu chí chấm</a><a class="small" href="docs/the-le.html#khai-bao">Khai báo AI và hỗ trợ</a></div></section></details>'+
 '<details class="beginMore"><summary>Ảnh lắp trên nộm và từng bộ phận</summary>'+manikinPanel()+studyEntry()+'</details>'+
 '<details class="beginMore"><summary>Hai gối đo hoạt động thế nào?</summary>'+
 designStory()+'<section class="method"><div class="eyebrow">THÁNG 12/2026 · CÁCH ĐO</div><h2>Từ hai gối đo đến vị trí hợp lực</h2><div class="buildSteps">'+[
 ['z03','Chọn cơ cấu','Cảm biến màng đơn dễ bão hòa. Thanh trượt bị kẹt khi lực xiên. Thiết kế chuyển sang hai gối đo song song, mỗi gối cách tâm 13 mm.'],
 ['z07','Gá lên nộm','Dây đai giữ đế mica trên nộm. Phiếu cắt ghi đế 140 × 140 mm và tấm ép 120 × 120 mm, cùng dày 5 mm. Hai vùng chạm ở bụng và ba vùng ở lưng ghi trình tự tiếp xúc.'],
 ['z14','Ghi tín hiệu','Sau khi gá, trừ bì khi không tải. Mạch đọc đưa hai kênh về ESP32-S3. Dự án chọn USB sau thử nghiệm bật và tắt Wi-Fi trên bo.'],
 ['z18','Đọc kết quả','Tại thời điểm tổng lực đạt đỉnh, lấy đồng thời lực trái F₁ và lực phải F₂. So sánh hai giá trị này để xác định phía chịu tải lớn hơn.']
 ].map(([img,name,desc],i)=>'<article><button data-photo="'+ph(img)+'"><img loading="lazy" src="assets/photos/'+img+'.webp" alt="'+name+'">'+icon('Expand')+'</button><h3><em>0'+(i+1)+'</em> '+name+'</h3><p>'+desc+'</p></article>').join('')+'</div>'+
 '<div class="mechanics"><b>F = F₁ + F₂</b><b>eₓ = 13 × (F₂ − F₁) / F</b><span>Với tấm gần cân bằng, eₓ tính bằng mm. Dấu âm chỉ phía trái, dấu dương chỉ phía phải.</span><a class="link" href="docs/phuong-phap.html">Phương pháp '+icon('ArrowUpRight')+'</a></div></section>'+
 '</details>' +
 '<details class="beginMore"><summary>Cách đo, lỗi đã gặp và cách sửa</summary>'+researchPath()+'</details>'+
 '<details class="beginMore"><summary>Cách đọc số đo và giới hạn của kết quả</summary>'+medicalReading()+'<section class="projectLimits"><h3>Điều đã kiểm tra và việc còn phải làm</h3><p>Trong hai pha liên tiếp, mỗi pha 5 giây, kênh phải có 48 lần sụt dưới −0,9 N khi bật Wi-Fi và 0 lần khi tắt lại. Cần lặp phép đối chứng, hiệu chuẩn riêng hai kênh bằng tải chuẩn và ổn định đầu nối cảm biến quán tính.</p><p>Đã thử thời gian xử lý một cây quyết định trên bo. Chưa có bộ nhãn độc lập để xác nhận độ chính xác phân loại AI hoặc hiệu quả học tập. Thử nghiệm chỉ áp dụng cho nộm.</p><div class="actions"><a class="link" href="#tai-lieu">Đọc tài liệu và nguồn '+icon('ArrowRight')+'</a><button class="link" data-do="gallery">'+icon('Images')+'Xem '+photos.length+' ảnh thực tế</button></div></section></details><details class="beginMore"><summary>Chi phí, hướng phát triển và hồ sơ gốc</summary>'+nextSteps()+fileLinks()+'</details>';
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-film]');if(b)watchM1(+b.dataset.film,Number(b.dataset.start)||0,e.isTrusted)});
const novemberParts=[
 ['Đế mica và dây đai','145 × 145 × 5 mm','Bản gia công dùng đế mica 5 mm. Hai cụm nối qua cáp để phần gắn bụng nhẹ hơn. Đai giữ thiết bị trên nộm.','z13','§3.1.1, Bảng 2'],
 ['Ngàm lá và bu lông','PETG 1,4 mm · M5 × 35 mm','Hai lá uốn định hướng lực. Bốn bu lông và ống chặn PETG dài 14,5 mm giới hạn hành trình. Khe theo báo cáo từ 1 đến 1,5 mm.','z03','§3.1.1, Hình 4'],
 ['Hai dầm đo tải','2 × 50 kg · một kênh HX711','Hai dầm nối song song để đọc tổng lực. Cấu hình này chưa cung cấp F₁ và F₂ độc lập. Vị trí dầm trong bản dựng được ước lượng.','z04','§3.2.1'],
 ['Tấm ép mica','120 × 120 × 5 mm','Tấm ép truyền lực xuống cơ cấu đo. Cảm biến quán tính MPU6050 được bố trí phía dưới để theo dõi chuyển động.','z07','§3.1.1–3.1.2'],
 ['Hai màng FSR 402','Khoang chữ L · 90°','Hai màng đặt vuông góc, nhận lực qua hai đĩa tỳ đường kính 12 mm. Phương án này dùng tỷ số hai tín hiệu để ước lượng hướng đẩy. Chưa kiểm chuẩn góc.','z02','§3.1.1, Hình 4'],
 ['Mạch đọc và cáp','HX711 · 80 mẫu/giây danh định','Đường cáp giữa hai cụm dài 1 m theo báo cáo. Mô hình rút ngắn cáp để nhìn rõ cả hai đầu. Bản thử hạ tốc độ I²C còn 100 kHz để giảm nhiễu.','z14','Bảng 2–3'],
 ['Hộp SideDock 05','109 × 72 × 34 mm · TFT 3,5 inch','Bo 50 × 70 mm mang ESP32-S3-N16R8. Hệ thống còn có cảm biến áp suất tham chiếu MPS20N0040D với HX710B. Vị trí mô-đun đỏ chỉ để minh họa.','z15','§3.1.2, Hình 7']
];
function designStory(){
 return '<section class="method origin"><div class="eyebrow">TỪ Ý TƯỞNG ĐẾN NGUYÊN MẪU</div><h2>Vì sao máy được tách thành hai cụm?</h2>'+
 '<p>Đề tài gốc tháng 11/2026 mang tên “Nghiên cứu, thiết kế thiết bị hỗ trợ rèn luyện và đánh giá kỹ năng ép bụng sơ cứu dị vật đường thở trên mô hình nộm”. Khi đặt cả mạch và màn hình cạnh tấm ép, cụm bụng quá dày. Thiết kế đưa phần điều khiển ra hộp riêng và nối lại bằng cáp. Các mốc thiết kế dưới đây theo Bảng 2 của BC-TN03. Nhật ký ghi nhận thử thanh trượt từ tháng 4.</p>'+
 '<div class="milestones">'+[
 ['03–04/2026','Một màng FSR','Tín hiệu bão hòa khi ép mạnh và bị trôi nền. Thiết kế chuyển sang đo tải bằng dầm kim loại.'],
 ['05/2026','Một dầm trượt','Khi đẩy xiên, cơ cấu trượt dễ kẹt. Thiết kế dùng hai dầm song song và lá uốn dẫn hướng.'],
 ['06–09/2026','Tích hợp một khối','Bản thiết kế dùng đế 140 × 140 × 6 mm và lá uốn 0,8 mm. Phương án mới tách hộp để giảm độ dày cụm bụng.'],
 ['26/11/2026','Hai cụm rời','Đế gia công 145 × 145 × 5 mm, lá PETG 1,4 mm. Đã sửa dây FSR, đổi chân đặt lại màn hình và giảm tốc độ I²C.']
 ].map(([t,h,p])=>'<div><time>'+t+'</time><h3>'+h+'</h3><p>'+p+'</p></div>').join('')+'</div>'+
 '<div class="fieldPics">'+['hinh-2','hinh-8a','hinh-8b'].map(src=>'<button class="fieldPic" data-photo="'+ph(src)+'"><img loading="lazy" src="assets/photos/'+src+'.webp" alt=""><span>'+PHOTOS_TN03[ph(src)].title+' '+icon('Expand')+'</span></button>').join('')+'</div>'+
 '<p class="fine">Ảnh từ Hình 2 và Hình 8, BC-TN03. Hình 8a ghi 160,9 N và dải xanh. Giá trị này thấp hơn ngưỡng mặc định nêu tại mục 3.2.3. Chưa xác minh cấu hình lúc chụp. Hình chỉ minh họa phản hồi của máy trên nộm.</p>'+
 '<div class="actions"><a href="docs/bc-tn03.pdf" target="_blank" rel="noopener" class="link">'+icon('FileText')+'Báo cáo gốc · 13 trang</a><a class="link" href="#cau-tao">So sánh hai bản 3D '+icon('ArrowRight')+'</a></div></section>'+
 '<section class="edition panel"><h3>Thay đổi cách đo từ tháng 11 sang tháng 12</h3><div class="tablewrap"><table><thead><tr><th>Hạng mục</th><th>BC-TN03 · 11/2026</th><th>Phụ lục IIIa · 12/2026</th></tr></thead><tbody>'+
 [['Đế đã mô tả','145 × 145 × 5 mm','140 × 140 × 5 mm'],['Phản lực','Hai dầm chung một kênh HX711','Bảng 6 ghi riêng F₁ và F₂'],['Tiếp xúc','Hai màng FSR đặt vuông góc','Hai vùng bụng và ba vùng lưng'],['Thông tin có thể đọc','Tổng lực và trạng thái hiển thị','Tổng lực và độ lệch trái, phải tại đỉnh']].map(row=>'<tr>'+row.map(cell=>'<td>'+cell+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><p>Theo <a href="docs/lap-rap.pdf#page=2" target="_blank" rel="noopener">phiếu cắt ngày 19/11</a>, đế 140 mm là phương án được chọn. Cần đo đế đang lắp để xác nhận. Phim 3D và phép tính độ lệch bên dưới theo bản tháng 12. Với máy chỉ xuất tổng lực, không thể suy ngược hai lực trái và phải.</p></section>';
}
function nextSteps(){
 return '<section class="method"><div class="eyebrow">ĐỊNH HƯỚNG ỨNG DỤNG</div><h2>Từ buổi trình diễn đến bàn giao thiết bị</h2><p><a href="docs/bc-tn03.pdf#page=8" target="_blank" rel="noopener">Dự toán tháng 11</a> là <b>780.000 đồng</b> cho linh kiện, chưa gồm thân nộm.</p><p>Tổng tiền đã trả là <b>1.569.362 đồng</b> theo <a href="docs/chi-phi.html#don-hang">bảng kê 23 đơn</a>, gồm cả dụng cụ, vật tư mua theo gói và linh kiện có thể để dự phòng. Để tính giá một bộ M1, cần kiểm đếm phần đã lắp và <a href="docs/chi-phi.html#can-bo-sung">bổ sung các khoản còn thiếu</a>.</p>'+
 '<div class="milestones roadmap">'+[
 ['01','Trình diễn trên nộm','Cho người xem xoay và tháo mô hình. Sau đó kết nối máy bằng USB hoặc phát lại loạt 17 nhịp có ghi nguồn.'],
 ['02','Thử tại nơi sử dụng','Thống nhất nhu cầu với cơ sở đào tạo. Kiểm tra tải chuẩn, độ lặp, độ bền dây đai, tình trạng đầu nối và chất lượng dữ liệu.'],
 ['03','Xác nhận cấu hình và giá','Sau thử nghiệm, chốt phiên bản phần cứng. Tính thêm công lắp, kiểm định, vận chuyển và bảo hành trước khi lập báo giá.'],
 ['04','Bàn giao và hỗ trợ','Nếu được chấp thuận, lập biên bản nghiệm thu, hướng dẫn dùng trên nộm, lưu bản ghi, tiếp nhận phản hồi và bảo trì.']
 ].map(([n,t,d])=>'<div><time>'+n+'</time><h3>'+t+'</h3><p>'+d+'</p></div>').join('')+'</div><p class="fine">Đây là lộ trình đề xuất. Hồ sơ ghi nhận việc mua vật tư. Chưa có thông tin xác nhận mở bán M1 hay doanh thu.</p></section>';
}

function medicalReading(){
 return '<section class="readM1" aria-label="Cách đọc số đo trên nộm"><div class="readIntro"><div class="eyebrow">THỰC HÀNH SƠ CỨU</div><h2>Hai nhịp ép gần bằng lực, vì sao lại lệch khác bên?</h2><p>M1 ghi số đo ở cả hai gối tại thời điểm tổng lực đạt đỉnh. So sánh số đo bên trái và bên phải để biết bên nào chịu lực nhiều hơn.</p><a href="docs/bao-cao.pdf#page=11" target="_blank" rel="noopener">Xem 17 nhịp ở Bảng 6 ↗</a></div>'+
 '<div class="readMarks"><h3>Vị trí hợp lực ước tính</h3><div class="readAxis"><span>Trái</span><span>Tâm</span><span>Phải</span></div>'+
 [['R03','64,62 N','Phải','5,16',5.16,76],['R10','69,56 N','Trái','6,29',-6.29,79]].map(([r,v,side,d,x,ts])=>'<button data-film="0" data-start="'+ts+'" aria-label="Xem nhịp '+r+' trong bản tin"><b>'+icon('Play')+r+' · '+v+'</b><span>'+side+' '+d+' mm</span><i style="--pos:'+(50+x*50/13)+'%"></i></button>').join('')+'</div>'+
 '<p class="readLimit"><b>Giới hạn phép thử</b> M1 đo lực cơ học trên tấm ép của nộm. Hai kênh cần được hiệu chuẩn riêng. Dữ liệu này chưa cho biết áp suất trong đường thở hay mức lực an toàn cho người.</p></section>';
}
