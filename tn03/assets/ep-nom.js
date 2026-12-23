// Keep the six-second force sample independent from the subsequent anatomical illustration.
// Only the peaks are observations from Table 6. Never feed this clock into Live.
(()=>{
 'use strict';
 const pressEnd=6,airwayLength=4.5,duration=pressEnd+airwayLength;
 const eased=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
 const amount=t=>eased((t-1.42)/1.20);
 const rows=['R03','R10'].map(id=>window.SAMPLE_TN03.rows.find(r=>r.id===id));
 const format=n=>n.toFixed(2).replace('.',',');
 function reading(index,t){
  const r=rows[index],u=amount(t);
  return {id:r.id,total:r.total*u,f1:r.f1*u,f2:r.f2*u,e:r.e,peak:u===1}
 }
 window.M1PressGuide=function M1PressGuide(T,models,selected=()=>0){
  const move=window.makeM1Lesson(T,models);
  return time=>{
   const index=selected();
   models.pressReading=reading(index,time);
   // Match the two six-second segments of the narrated lesson frame for frame.
   // At exactly six seconds keep the last frame of the selected cycle.
   return move((index?17:11)+Math.min(time,pressEnd-.001))
  }
 };
 const stage=document.getElementById('stage'),entry=stage?.querySelector('[data-epnom]');
 if(!entry)return;
 let active=null;
 function enter(){
  if(active)return;
  if(isopart>=0)isolate(-1);
  viewer?.toggle('home');viewer?.spin?.(false);
  const root=document.createElement('section');
  root.className='epLab';root.setAttribute('aria-label','Ép nộm với M1');
  const tool=(id,label,image)=>'<button type="button" data-ep="'+id+'" aria-label="'+label+'" title="'+label+'">'+icon(image)+'</button>';
  root.innerHTML=`<div class="epFrame">
   <canvas tabindex="0" aria-label="Nộm và M1. Kéo để xoay, dùng phím cộng và trừ để phóng to, thu nhỏ."></canvas>
   <video hidden playsinline muted preload="metadata" aria-label="Mô phỏng M1 trên nộm"></video>
   <video class="epAirway" hidden playsinline muted preload="auto" aria-label="Mặt cắt dọc vùng họng. Khối thức ăn màu tím đi lên qua họng và ra khỏi miệng."></video>
   <div class="epStatus" role="status"></div>
   <div class="epTools">${tool('focus','Góc nhìn ban đầu','Focus')}${tool('zoom','Phóng to','ZoomIn')}${tool('out','Thu nhỏ','ZoomOut')}</div>
   <button class="epOrbit" data-ep="orbit" hidden>${icon('Orbit')} Xoay 3D</button>
   <p class="epError" hidden>Chưa tải được mô phỏng. <a href="media/ep-nom.mp4">Mở đoạn phim</a></p>
  </div>
  <div class="epPanel">
   <div class="epHeading"><strong>Ép nộm</strong>${tool('reset','Làm lại','RotateCcw')}${tool('full','Đổi kích thước','Expand')}${tool('back','Về mô hình M1','X')}</div>
   <div class="epRows" role="group" aria-label="Chọn nhịp mẫu"><button data-ep-row="0">R03</button><button data-ep-row="1">R10</button></div>
   <div class="epGauges" aria-label="Lực minh họa">
    <div class="epTotal"><span>Tổng lực</span><strong></strong></div>
    <div class="epLeft"><span>Trái</span><b></b><i><i></i></i></div>
    <div class="epRight"><span>Phải</span><b></b><i><i></i></i></div>
   </div>
   <div class="epTransport"><button type="button" data-ep="go"></button><input type="range" min="0" max="${duration}" step=".01" value="0" aria-label="Tua cảnh ép nộm và minh họa dị vật ra khỏi miệng"></div>
   <p class="epFine"><span>Đỉnh từ <a href="docs/bao-cao.pdf#page=11" target="_blank" rel="noopener">Bảng 6</a>. Số chạy và cảnh dị vật thoát ra là minh họa.</span><span hidden>M1 ghi lực và vùng chạm. Chuyển động của dị vật là minh họa.</span> <a href="docs/giai-phau-m1.html#atlas15" target="_blank" rel="noopener">15 mốc giải phẫu</a></p>
  </div>`;
  stage.classList.add('epActive');
  stage.append(root);
  entry.setAttribute('aria-pressed','true');
  const other=[...stage.querySelectorAll('.modes [data-do]')];
  other.forEach(b=>b.setAttribute("aria-pressed","false"));
  const q=s=>root.querySelector(s),op=id=>q('[data-ep="'+id+'"]'),cv=q('canvas'),film=q('video'),slider=q('input'),go=op('go');
  const airway=q('.epAirway'),frame=q('.epFrame'),note=q('.epFine'),error=q('.epError');
  airway.muted=true;
  airway.src='media/day-di-vat.mp4?v=m1credits';
  const controls=[...root.querySelectorAll('[data-ep-row]')];
  let index=0,t=0,playing=false,raf=0,last=0,v=null,disposed=false,serial=0,orbit=false;
  const clip=()=>t>=pressEnd?airway:v?null:film;
  // Keep the measured peaks on screen while the anatomical example runs.
  // Seeking across the boundary must pause both media elements and re-cue
  // the selected one. A WebGL press never starts its fallback movie.
  function showPhase(){
   const cut=t>=pressEnd;
   frame.classList.toggle('epCut',cut);
   cv.hidden=q('.epTools').hidden=cut||!v;
   film.hidden=cut||!!v;airway.hidden=!cut;
   op('orbit').hidden=cut||!orbit;
   note.firstElementChild.hidden=cut;note.querySelector('span+span').hidden=!cut;
   const current=clip();
   error.hidden=!current?.error;
   if(current)error.querySelector('a').href=current.src
  }
  function cue(video,at){
   if(video&&Math.abs(video.currentTime-at)>.004)video.currentTime=at
  }
  const tell=(sel,word)=>{const e=q(sel);if(e.textContent!==word)e.textContent=word};
  const display=(time,reset=false)=>{
   const wasCut=t>=pressEnd;
   t=Math.max(0,Math.min(duration,time));
   const cut=t>=pressEnd,elapsed=t-pressEnd;
   if(wasCut&&!cut)cue(airway,0);
   if(wasCut!==cut||reset)showPhase();
   slider.value=t;
   const r=reading(index,t);
   const phase=cut?(elapsed<1?'Dị vật ở cửa vào thanh quản':elapsed<2.35?'Dị vật đi lên qua họng':elapsed<3.32?'Dị vật đi qua ổ miệng':'Dị vật ra khỏi miệng'):
    t===0?'M1 trên nộm':t<1.42?'Đặt tay':t<2.62?'Ép tấm M1':t<3.39?'Đỉnh lực '+r.id:t<4.55?'Nhả tay':r.id+(r.e<0?' · Lệch trái':' · Lệch phải');
   tell('.epStatus',phase);
   const spoken=(cut?'Minh họa · ':'')+phase;
   if(slider.getAttribute('aria-valuetext')!==spoken)slider.setAttribute('aria-valuetext',spoken);
   tell('.epTotal span',r.peak?'Đỉnh '+r.id:'Tổng lực');
   tell('.epTotal strong',format(r.total)+' N');
   for(const [s,n] of [['.epLeft',r.f1],['.epRight',r.f2]]){
    tell(s+' b',format(n)+' N');
    q(s+' i i').style.width=100*n/rows[index].total+'%';
   }
   if(!cut&&v)v.pose(t,reset);
   if(!playing)cue(clip(),cut?elapsed:t);
  };
  function button(){
   const label=playing?'Tạm dừng':t>=duration?'Ép lại':t>0?'Tiếp tục':'Nhấn ép';
   if(label!==go.textContent)go.innerHTML=icon(playing?'Pause':t>=duration?'RotateCcw':t?'Play':'Hand')+label;
   go.setAttribute('aria-label',label)
  }
  function pause(){
   serial++;playing=false;cancelAnimationFrame(raf);film.pause();airway.pause();button()
  }
  function finish(){
   if(disposed||!playing||t<pressEnd)return;
   display(duration);pause()
  }
  function advance(){
   if(disposed||!playing||t>=pressEnd)return;
   cancelAnimationFrame(raf);film.pause();
   display(pressEnd);cue(airway,0);start()
  }
  function tick(now){
   if(disposed||!playing)return;
   if(t>=pressEnd){
    if(airway.ended||airway.currentTime>=airwayLength){finish();return}
    display(pressEnd+airway.currentTime)
   }else{
    const next=v?t+Math.min((now-last)/1000,.12):film.currentTime;
    if(next>=pressEnd||(!v&&film.ended)){advance();return}
    display(next)
   }
   last=now;raf=requestAnimationFrame(tick)
  }
  function start(){
   const request=++serial,current=clip();
   const valid=()=>playing&&!disposed&&request===serial;
   const begin=()=>{if(valid()){last=performance.now();raf=requestAnimationFrame(tick)}};
   playing=true;error.hidden=true;button();
   if(!current){begin();return}
   const result=current.play();
   if(result)result.then(begin).catch(()=>{if(valid()){pause();error.hidden=false}});
   else begin()
  }
  function run(){
   if(playing){pause();return}
   if(t>=duration)display(0,true);
   start()
  }
  function loadFilm(){
   const src='media/ep-nom'+(index?'-r10':'')+'.mp4?v=m1credits';
   if(film.getAttribute('src')===src)return;
   film.muted=true;film.src=src;
  }
  function useMovie(allow3D=false){
   pause();orbit=allow3D;loadFilm();
   display(t,true);button()
  }
  function make3D(){
   pause();orbit=false;
   try{
    v=window.makeM1UsageViewer(cv,(T,m)=>window.M1PressGuide(T,m,()=>index));
    display(t,true);
   }catch(e){v?.close();v=null;useMovie()}
  }
  function choose(n){
   pause();index=n;
   controls.forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)));
   if(!v)loadFilm();
   display(0,true);button()
  }
  function exit(next){
   if(disposed)return;
   disposed=true;active=null;pause();v?.close();v=null;
   for(const video of [film,airway]){
    video.onerror=video.onended=null;video.removeAttribute('src');video.load()
   }
   root.remove();entry.setAttribute('aria-pressed','false');
   stage.classList.remove('epActive');
   document.removeEventListener('visibilitychange',pause);
   if(!next){viewer?.toggle('whole');viewer?.resize?.();entry.focus({preventScroll:true})}
  }
  active={exit,pause};
  root.addEventListener('pointerdown',e=>e.stopPropagation());
  root.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.epRow!==undefined){choose(+b.dataset.epRow);return}
   switch(b.dataset.ep){
    case 'go':run();break;
    case 'reset':choose(index);break;
    case 'orbit':make3D();break;
    case 'focus':v?.pose(t,true);break;
    case 'zoom':case 'out':pause();v?.zoom(b.dataset.ep==='zoom'?.8:1.25);break;
    case 'full':full();b.innerHTML=icon(stage.classList.contains('large')?'Shrink':'Expand');b.focus({preventScroll:true});break;
    case 'back':exit();break;
   }
  });
  cv.addEventListener('pointerdown',pause);
  cv.addEventListener('wheel',e=>{pause();e.stopPropagation()},{passive:true});
  cv.addEventListener('keydown',pause);
  cv.addEventListener('webglcontextlost',()=>{if(!disposed){const prev=v;v=null;prev?.close();useMovie()}});
  slider.oninput=()=>{pause();display(+slider.value,true);button()};
  for(const video of [film,airway])video.onerror=()=>{
   if(!disposed&&clip()===video){error.hidden=false;pause()}
  };
  film.onended=()=>{if(!v&&film.ended)advance()};
  airway.onended=()=>{if(airway.ended)finish()};
  document.addEventListener('visibilitychange',pause);
  // A software renderer struggles to keep a short press synchronized with the readings.
  // Offer the same pre-rendered motion and keep free rotation available.
  let gl;
  try{gl=document.getElementById('webgl').getContext('webgl2')}catch{}
  const info=gl?.getExtension?.('WEBGL_debug_renderer_info');
  const soft=info&&/SwiftShader|llvmpipe|software/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
  if(stage.classList.contains('flatMode')||!window.THREE)useMovie();
  else if(soft)useMovie(true);
  else make3D();
  choose(0);
  if(!stage.classList.contains('large'))stage.scrollIntoView?.({block:'nearest'});
  go.focus({preventScroll:true})
 }
 window.closeM1Practice=()=>active?.exit(true);
 document.addEventListener('click',event=>{
  const b=event.target.closest('button,a');if(!b)return;
  if(b.hasAttribute('data-epnom')){
   event.preventDefault();if(active){if(b===entry)active.exit();else stage.scrollIntoView?.({block:'nearest'})}else enter();return
  }
  if(active&&b.closest('.modes')&&b.dataset.do)active.exit(true);
  if(active&&!b.closest('.epLab'))active.pause()
 },true);
 document.addEventListener('keydown',e=>{
  if(!active||dialog.open||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Escape'&&!stage.classList.contains('large')){e.preventDefault();active.exit()}
  else if(['x','t','r'].includes(e.key.toLowerCase())&&!e.target.closest('input'))active.exit()
 },true);
 const url=new URL(location.href);
 if(url.searchParams.get('epnom')==='1'&&['tong-quan','cau-tao'].includes(route)){
  url.searchParams.delete('epnom');history.replaceState(history.state,'',url);
  enter()
 }
})();
