// M1 on the training manikin. Reuse the 41-second lesson's rig and LCD.
// Film time, hand movement and the separate foam animation are illustrative.
(()=>{
 'use strict';
 const film=3,slug='hoc-di-vat',duration=19;
 const steps=[
  [0,2.97,'Gắn M1 lên nộm','Gá M1','Hai đai giữ M1 trên bụng nộm. Tấm ép ở phía trước, mạch đọc ở cạnh phải của đế.'],
  [3.5,3.78,'Vị trí hai tay','Đặt tay','Người tập đứng sau nộm, đặt tay vào tấm ép của M1.'],
  [5.30,6.02,'Ép lên tấm mica','Ép','Tấm mica truyền lực xuống hai gối đo. Mũi tên minh họa chiều ép và nhả.'],
  [7.65,9.55,'Màn hình M1','Số đo','Ở đỉnh nhịp thứ ba, gối phải chịu lực lớn hơn gấp đôi gối trái.'],
  [11.4,12.35,'Cổ và nút xốp','Nút xốp','Nút xốp màu cam đi từ cửa vào thanh quản qua họng ra miệng nộm. Màu xanh chỉ đường thở. Cảnh minh họa độc lập với nhịp R03.']
 ];
 const fmt=t=>'0:'+String(Math.floor(t)).padStart(2,'0');
 const N=v=>v.toFixed(2).replace('.',',')+' N';
 const row=window.SAMPLE_TN03.rows.find(r=>r.id==='R03');
 const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 function guide(T,model){
  const lesson=window.makeM1Lesson(T,model);
  return t=>{
   if(t<3.5){
    const u=ease(t/3.5);
    return {...lesson(8.1),camera:[-.75+.58*u,.22+.05*u,7,129-121*u,-23+74*u,967-669*u]}
   }
   if(t<7.65){
    const u=ease((t-3.5)/3.9),z=ease((t-3.8)/1.74);
    return {...lesson(11.33+(t-3.5)*.907),camera:[-.48-u*.54,.16+.20*u,0,139-134*z,-58+116*z,937-653*z-28*u]}
   }
   if(t<11.4){
    const u=ease((t-7.65)/3.75);
    return {...lesson(14.61),camera:[-.26+.31*u,.79+.2*u,132,-78,262,220-77*ease((t-7.65)/1.6)-5*u]}
   }
   return lesson(28+(25+91*Math.min(1,(t-11.4)/3.6))*5.95/119);
  };
 }
 function open(trigger){
  if(dialog.open&&dialog.classList.contains('pressModal'))return;
  if(typeof viewer!=='undefined')viewer?.spin?.(false);
  const mode=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const keys=steps.map(([,time,title,short],i)=>'<button type="button" aria-label="Dừng ở cảnh '+title+'"><b>0'+(i+1)+'</b><span>'+title+'</span><span>'+short+'</span><small>'+fmt(time)+'</small></button>').join('');
  const btn=(id,symbol,title,label='')=>'<button type="button" data-press-op="'+id+'" title="'+title+'" aria-label="'+title+'">'+icon(symbol)+label+'</button>';
  const video='<button class="rxFilm" data-film="3">'+icon('Play')+' Xem phim · 0:19</button>';
  modal('M1 trên nộm tập sơ cứu',
   '<div class="rx"><div class="rxView"><strong>3D · Kéo để xoay M1</strong>'+btn('voice','Volume2','Bật lời đọc')+'</div>'+
   '<div class="rxStage"><canvas tabindex="0" aria-label="M1 trên nộm. Kéo hoặc dùng phím mũi tên để xoay."></canvas>'+
   '<div class="rxTools">'+btn('in','ZoomIn','Phóng to')+btn('out','ZoomOut','Thu nhỏ')+btn('camera','Focus','Về góc nhìn của phim')+'</div>'+
   '<div class="pressFoam" hidden>Minh họa riêng · Nút xốp</div><div class="pressThanks" hidden><small>DỰ ÁN TN03</small><strong>Cảm ơn bạn đã theo dõi.</strong><span>Thử xoay máy hoặc xem lại từng bước.</span><b><img alt="GK" src="assets/logo-GK.svg" width="30" height="30">Đặng Gia Khánh · Hỗ trợ kỹ thuật</b></div></div>'+
   '<div class="rxPlaybar">'+btn('play','Play','Phát')+btn('restart','RotateCcw','Phát lại từ đầu')+'<input type="range" min="0" max="19" step=".01" aria-label="Tua mô phỏng M1" value="0"><span class="rxTime"></span></div>'+
   '<div class="rxAside"><strong>Chọn cảnh để dừng hình</strong><div class="rxKey">'+keys+'</div>'+
   '<p class="rxCaption" aria-live="polite"></p><div class="pressData" hidden><b>R03 · '+N(row.total)+'</b><div><span>Trái '+N(row.f1)+'</span><span>Phải '+N(row.f2)+'</span></div></div></div>'+
   '<div class="rxEnd"><p>Chỉ dùng M1 trên nộm. <a href="assets/photos/setup.webp" target="_blank" rel="noopener">Ảnh gá thử ↗</a> · <a href="docs/bao-cao.pdf#page=11" target="_blank" rel="noopener">Bảng 6, trang 11 ↗</a></p>'+video+'</div></div>','rxModal pressModal');
  const root=dialog.querySelector('.rx'),q=s=>root.querySelector(s),by=id=>q('[data-press-op="'+id+'"]');
  const cv=q('canvas'),range=q('input'),chips=[...q('.rxKey').children],voice=new Audio('media/hoc-di-vat.mp3?v=m1nam');
  let v,playing=false,t=0,step=-1,frame=0,last=0,dead=false,serial=0;
  let speaking=Boolean(trigger?.isTrusted&&trigger.target.closest('[data-press]')?.dataset.quiet!=='true');
  const observe=new MutationObserver(()=>{if(!root.isConnected)close()});
  function close(){
   if(dead)return;
   dead=true;serial++;cancelAnimationFrame(frame);observe.disconnect();
   dialog.removeEventListener('close',onClose);document.removeEventListener('visibilitychange',visibility);
   cv.removeEventListener('webglcontextlost',fallback);
   voice.onerror=voice.onended=null;voice.pause();voice.removeAttribute('src');voice.load();v?.close();
  }
  function onClose(){if(!dialog.open||!root.isConnected)close()}
  function visibility(){if(document.hidden)play(false)}
  function fallback(){
   if(dead)return;
   close();
   root.innerHTML='<div class="rxFallback"><p>Máy này chưa hiển thị được cảnh 3D. Xem lại các góc máy trong phim M1.</p>'+video+'</div>'
  }
  try{v=window.makeM1UsageViewer(cv,guide)}catch(e){console.warn(e);fallback();return}
  dialog.addEventListener('close',onClose);document.addEventListener('visibilitychange',visibility);
  observe.observe(dialog,{childList:true});cv.addEventListener('webglcontextlost',fallback);
  function draw(time,reset=false){
   t=Math.min(duration,Math.max(0,time));
   const i=t>=15?5:steps.filter(([s])=>s<=t).length-1;
   const change=step!==i;
   if(change){
    step=i;
    chips.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    q('.rxCaption').textContent=i===5?'M1 ghi lực và vùng chạm. Số đo trên nộm không xác nhận việc đẩy dị vật.':steps[i][4];
    q('.pressData').hidden=i!==3;
    q('.pressFoam').hidden=i!==4;
    q('.pressThanks').hidden=i!==5;
    q('.rxTools').hidden=i===5;
    cv.tabIndex=i===5?-1:0;
   }
   if(i!==5)v.pose(t,reset||change);
   range.value=t;
   q('.rxTime').textContent=fmt(t)+' / 0:19';
  }
  function label(){
   const button=by('voice'),label=speaking?'Tắt lời đọc':'Bật lời đọc';
   button.textContent=label;button.title=label;button.setAttribute('aria-label',label);button.setAttribute('aria-pressed',String(speaking))
  }
  function silent(){if(dead)return;speaking=false;label();voice.pause();last=performance.now()}
  function play(active){
   if(dead)return;
   cancelAnimationFrame(frame);const ticket=++serial;playing=active;voice.pause();
   if(active){
    if(t>=duration)draw(0,true);
    last=performance.now();
    if(speaking){
     voice.currentTime=t;voice.play().catch(()=>{if(ticket===serial)silent()});
    }
    frame=requestAnimationFrame(loop);
   }
   const button=by('play');
   button.innerHTML=icon(playing?'Pause':t===duration?'RotateCcw':'Play');
   button.title=playing?'Tạm dừng':t===duration?'Xem lại':'Phát';
   button.setAttribute('aria-label',button.title)
  }
  function loop(now){
   if(!playing||dead)return;
   if(now-last>31){
    draw(speaking?voice.currentTime:t+(now-last)/1000);
    last=now;if(t>=duration){play(false);return}
   }
   frame=requestAnimationFrame(loop);
  }
  voice.onerror=silent;voice.onended=()=>{if(playing&&speaking){draw(duration);play(false)}};
  function seek(s){draw(s,true);play(false)}
  range.oninput=()=>seek(+range.value);
  chips.forEach((b,i)=>b.onclick=()=>seek(steps[i][1]));
  by('play').onclick=()=>play(!playing);
  by('restart').onclick=()=>{draw(0,true);play(true)};
  by('voice').onclick=()=>{speaking=!speaking;label();play(speaking||playing)};
  by('camera').onclick=()=>draw(t,true);
  by('in').onclick=()=>v.zoom(.80);by('out').onclick=()=>v.zoom(1.25);
  q('[data-film]').onclick=close;
  label();draw(0,true);play(!mode);
 }
 document.addEventListener('click',e=>{if(e.target.closest('[data-press]')){e.preventDefault();open(e)}});
 const url=new URL(location.href);
 if(url.searchParams.get('use')==='press'){
  url.searchParams.delete('use');history.replaceState(null,'',url);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>open(),{once:true});else open()
 }
})();
