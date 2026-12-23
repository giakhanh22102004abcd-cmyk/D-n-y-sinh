// One clock controls hands, mounted M1, the LCD and the sagittal view.
// Only the peaks are observations from Table 6. Never feed this clock into Live.
(()=>{
 'use strict';
 const duration=7,pressTimes=[[0,28.35],[.75,29.12],[2.15,29.90],[3.45,30.48],[5.52,31.69],[7,33.26]];
 function clock(t){
  const i=pressTimes.findIndex(k=>k[0]>=t);
  if(i<=0)return pressTimes[i===0?0:pressTimes.length-1][1];
  const [a,b]=pressTimes[i-1], [c,d]=pressTimes[i];
  return b+(d-b)*(t-a)/(c-a)
 }
 const eased=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
 const amount=t=>eased((clock(t)-29.12)/.78);
 const rows=['R03','R10'].map(id=>window.SAMPLE_TN03.rows.find(r=>r.id===id));
 const format=n=>n.toFixed(2).replace('.',',');
 function reading(index,t){
  const r=rows[index],u=amount(t);
  return {id:r.id,total:r.total*u,f1:r.f1*u,f2:r.f2*u,e:r.e,peak:u===1}
 }
 window.M1PressGuide=function M1PressGuide(T,models,selected=()=>0){
  const move=window.makeM1Lesson(T,models);
  models.practiceCutaway(true);
  return time=>{
   const at=clock(time);
   models.pressReading=reading(selected(),time);
   const state=move(at);
   // Keep the plate visible throughout contact before following the plug.
   const k=eased((at-29.86)/.58);
   const approach=eased((at-28.35)/.85);
   const near=[-.57-.27*approach,.19+.04*approach,18,134-128*approach,-42+90*approach,870-467*approach];
   state.camera=state.camera.map((v,i)=>near[i]+(v-near[i])*k);
   return state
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
   <div class="epTransport"><button type="button" data-ep="go"></button><input type="range" min="0" max="7" step=".01" value="0" aria-label="Tua cảnh ép nộm"></div>
   <p class="epFine">Số thay đổi là minh họa. Đỉnh từ <a href="docs/bao-cao.pdf#page=11" target="_blank" rel="noopener">Bảng 6</a>. Nút xốp minh họa dị vật. <a href="docs/giai-phau-m1.html#atlas15" target="_blank" rel="noopener">Xem 15 mốc</a></p>
  </div>`;
  stage.classList.add('epActive');
  stage.append(root);
  entry.setAttribute('aria-pressed','true');
  const other=[...stage.querySelectorAll('.modes [data-do]')];
  other.forEach(b=>b.setAttribute("aria-pressed","false"));
  const q=s=>root.querySelector(s),op=id=>q('[data-ep="'+id+'"]'),cv=q('canvas'),film=q('video'),slider=q('input'),go=op('go');
  const controls=[...root.querySelectorAll('[data-ep-row]')];
  let index=0,t=0,playing=false,raf=0,last=0,v=null,disposed=false,serial=0;
  const tell=(sel,word)=>{const e=q(sel);if(e.textContent!==word)e.textContent=word};
  const display=(time,reset=false)=>{
   t=Math.max(0,Math.min(duration,time));
   slider.value=t;
   const r=reading(index,t);
   const phase=t===0?'M1 trên nộm':t<.75?'Đặt tay':t<2.45?'Ép tấm M1':t<3.45?'Giải phẫu họng':t<5.52?'Nút xốp qua họng':'Nút xốp ra khỏi miệng';
   tell('.epStatus',phase);
   tell('.epTotal span',r.peak?'Đỉnh '+r.id:'Tổng lực');
   tell('.epTotal strong',format(r.total)+' N');
   for(const [s,n] of [['.epLeft',r.f1],['.epRight',r.f2]]){
    tell(s+' b',format(n)+' N');
    q(s+' i i').style.width=100*n/rows[index].total+'%';
   }
   if(v)v.pose(t,reset);
   else if(!playing&&Math.abs(film.currentTime-t)>.005)film.currentTime=t;
  };
  function button(){
   const label=playing?'Tạm dừng':t>=duration?'Ép lại':t>0?'Tiếp tục':'Nhấn ép';
   if(label!==go.textContent)go.innerHTML=icon(playing?'Pause':t>=duration?'RotateCcw':t?'Play':'Hand')+label;
   go.setAttribute('aria-label',label)
  }
  function pause(){
   serial++;playing=false;cancelAnimationFrame(raf);film.pause();button()
  }
  function tick(now){
   if(disposed||!playing)return;
   const next=v?t+Math.min((now-last)/1000,.12):film.currentTime;
   last=now;display(next);
   if(t>=duration||!v&&film.ended){display(duration);pause();return}
   raf=requestAnimationFrame(tick)
  }
  function run(){
   if(playing){pause();return}
   if(t>=duration)display(0,true);
   const request=++serial;
   const begin=()=>{if(!playing||disposed||request!==serial)return;last=performance.now();raf=requestAnimationFrame(tick)};
   playing=true;button();
   if(v){display(t,true);begin()}
   else{
    const start=film.play();
    if(start)start.then(begin).catch(()=>{if(!disposed&&playing&&request===serial){pause();if(film.error)q('.epError').hidden=false}});
    else begin()
   }
  }
  function loadFilm(){
   const src='media/ep-nom'+(index?'-r10':'')+'.mp4?v=hong15';
   if(film.getAttribute('src')===src)return;
   q('.epError a').href=src;q('.epError').hidden=true;
   film.muted=true;film.src=src;
  }
  function useMovie(allow3D=false){
   pause();cv.hidden=q('.epTools').hidden=true;
   film.hidden=false;op('orbit').hidden=!allow3D;loadFilm();
   display(t);button()
  }
  function make3D(){
   pause();cv.hidden=q('.epTools').hidden=false;
   op('orbit').hidden=film.hidden=q('.epError').hidden=true;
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
   film.removeAttribute('src');film.load();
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
  film.onerror=()=>{if(!disposed&&!v){q('.epError').hidden=false;pause()}};
  film.onended=()=>{if(!disposed&&!v&&playing){display(duration);pause()}};
  document.addEventListener('visibilitychange',pause);
  // A software renderer struggles to keep a cutaway synced to a short press.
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
