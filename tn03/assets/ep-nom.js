// One six-second clock drives the manikin, hands, food and force display.
// Only the peaks are observations from Table 6. Never feed this clock into Live.
(()=>{
 'use strict';
 const duration=6,peakAt=2.62,releaseAt=3.39;
 const eased=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
 const amount=t=>eased((t-1.42)/(peakAt-1.42));
 const rows=['R03','R10'].map(id=>window.SAMPLE_TN03.rows.find(r=>r.id===id));
 const format=n=>n.toFixed(2).replace('.',',');
 function reading(index,t){
  // Table 6 only supplies the paired readings at the peak of the sum.
  // Keep that sample on screen on release; do not invent unloading samples.
  const r=rows[index],peak=t>=peakAt,u=peak?1:amount(t);
  return {id:r.id,total:r.total*u,f1:r.f1*u,f2:r.f2*u,e:peak?r.e:null,peak,held:t>=releaseAt}
 }
 window.M1PressGuide=function M1PressGuide(T,models,selected=()=>0){
  const move=window.makeM1Lesson(T,models);
  return time=>{
   const index=selected();
   models.pressReading=reading(index,time);
   // Match the two six-second segments of the narrated lesson frame for frame.
   // At exactly six seconds keep the last frame of the selected cycle.
   return move((index?17:11)+Math.min(time,duration-.001))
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
   <canvas tabindex="0" aria-label="Nộm và M1. Kéo để xoay, dùng phím cộng và trừ để thu phóng. Phím cách để phát hoặc dừng." aria-keyshortcuts="Space"></canvas>
   <video hidden playsinline muted preload="metadata" aria-label="Cảnh dựng trên nộm. Dị vật màu tím di chuyển theo kịch bản, độc lập với lực đo."></video>
   <div class="epTools">${tool('focus','Góc nhìn ban đầu','Focus')}${tool('zoom','Phóng to','ZoomIn')}${tool('out','Thu nhỏ','ZoomOut')}</div>
   <button class="epOrbit" data-ep="orbit" hidden>${icon('Orbit')} Xoay 3D</button>
   <p class="epError" hidden>Chưa tải được mô phỏng. <a href="media/ep-nom.mp4">Mở đoạn phim</a></p>
  </div>
  <div class="epSection"></div>
  <div class="epPanel">
   <div class="epHeading"><strong>Ép nộm</strong>${tool('reset','Làm lại','RotateCcw')}${tool('full','Đổi kích thước','Expand')}${tool('back','Về mô hình M1','X')}</div>
   <div class="epRows" role="group" aria-label="Chọn nhịp thử trên nộm"><button data-ep-row="0">R03</button><button data-ep-row="1">R10</button></div>
   <div class="epGauges" role="group" aria-label="Tổng lực và lực trên hai gối tại cùng một thời điểm">
    <div class="epTotal"><span>Tổng mô phỏng</span><strong></strong></div>
    <div class="epLeft"><span>Trái</span><b></b><i><i></i></i></div>
    <div class="epRight"><span>Phải</span><b></b><i><i></i></i></div>
   </div>
   <div class="epTransport"><button type="button" data-ep="go"></button><input type="range" min="0" max="${duration}" step=".01" value="0" aria-label="Tua cảnh ép nộm và minh họa dị vật ra khỏi miệng"></div>
   <div class="epCaption"><div class="epStatus" role="status"></div>
    <p class="epFine">Số chạy nội suy từ đỉnh đo trên nộm người lớn (<a href="docs/bao-cao.pdf#page=11" target="_blank" rel="noopener">Bảng 6</a>). Cảnh dị vật bật ra chỉ minh họa, không chỉ định lực ép. <a href="docs/giai-phau-m1.html#atlas15" target="_blank" rel="noopener">15 mốc giải phẫu</a></p>
   </div>
  </div>`;
  stage.classList.add('epActive');
  stage.append(root);
  entry.setAttribute('aria-pressed','true');
  const other=[...stage.querySelectorAll('.modes [data-do]')];
  other.forEach(b=>b.setAttribute("aria-pressed","false"));
  const q=s=>root.querySelector(s),op=id=>q('[data-ep="'+id+'"]'),cv=q('canvas'),film=q('video'),slider=q('input'),go=op('go');
  const airway=window.makeM1Airway?.(q('.epSection'));
  if(!airway)q('.epSection').textContent='Chưa tải được mặt cắt minh họa.';
  const error=q('.epError'),controls=[...root.querySelectorAll('[data-ep-row]')];
  let index=0,t=0,playing=false,raf=0,last=0,v=null,disposed=false,serial=0;
  const tell=(sel,word)=>{const e=q(sel);if(e.textContent!==word)e.textContent=word};
  const display=time=>{
   t=Math.max(0,Math.min(duration,Number.isFinite(time)?time:0));
   slider.value=t;
   airway?.seek(t);
   const r=reading(index,t);
   const phase=t===0?'M1 trên nộm':t<1.42?'Đặt tay':t<2.25?'Ép tấm M1':
    t<releaseAt?'Dị vật ra khỏi miệng':t<4.55?'Nhả tay':r.id+(r.e<0?' · Lệch trái':' · Lệch phải');
   tell('.epStatus',phase);
   // The readout latches the observed peak after the hands let go.
   const label=r.peak?(r.held?'Giữ đỉnh ':'Đỉnh ')+r.id:'Tổng mô phỏng';
   const spoken=phase+' · '+format(t)+' giây · '+label+' '+format(r.total)+' N';
   if(slider.getAttribute('aria-valuetext')!==spoken)slider.setAttribute('aria-valuetext',spoken);
   tell('.epTotal span',label);
   tell('.epTotal strong',format(r.total)+' N');
   for(const [s,n] of [['.epLeft',r.f1],['.epRight',r.f2]]){
    tell(s+' b',format(n)+' N');
    // R10's printed channels and total differ by 0.01 N after rounding.
    q(s+' i i').style.width=100*n/(rows[index].f1+rows[index].f2)+'%';
   }
   // Only the explicit focus button restores the default camera. In particular,
   // neither a seek nor changing samples may clear the user's orbit and zoom.
   if(v)v.pose(t);
   else if(!playing&&Math.abs(film.currentTime-t)>.004)film.currentTime=t;
  };
  function button(){
   const label=playing?'Tạm dừng':t>=duration?'Ép lại':t>0?'Tiếp tục':'Nhấn ép';
   if(label!==go.textContent)go.innerHTML=icon(playing?'Pause':t>=duration?'RotateCcw':t?'Play':'Hand')+label;
   go.setAttribute('aria-label',label)
  }
  function pause(){
   serial++;playing=false;cancelAnimationFrame(raf);film.pause();button()
  }
  function finish(){
   if(disposed||!playing)return;
   display(duration);pause()
  }
  function tick(now){
   if(disposed||!playing)return;
   const next=v?t+Math.max(0,Math.min((now-last)/1000,.12)):film.currentTime;
   if(next>=duration||(!v&&film.ended)){finish();return}
   display(next);
   last=now;raf=requestAnimationFrame(tick)
  }
  function run(){
   if(playing){pause();return}
   if(t>=duration)display(0);
   const request=++serial;
   const valid=()=>playing&&!disposed&&request===serial;
   const begin=()=>{if(valid()){last=performance.now();raf=requestAnimationFrame(tick)}};
   playing=true;error.hidden=true;button();
   if(v){begin();return}
   if(film.error){film.load();film.currentTime=t}
   const result=film.play();
   if(result)result.then(begin).catch(()=>{if(valid()){pause();error.hidden=false}});
   else begin()
  }
  function loadFilm(){
   const src='media/ep-nom'+(index?'-r10':'')+'.mp4?v=mouthsync';
   if(film.getAttribute('src')===src&&!film.error)return;
   error.querySelector('a').href=src;error.hidden=true;
   film.muted=true;film.src=src;
  }
  function useMovie(allow3D=false){
   pause();cv.hidden=q('.epTools').hidden=true;
   film.hidden=false;op('orbit').hidden=!allow3D;loadFilm();
   display(t);button()
  }
  function make3D(){
   pause();cv.hidden=q('.epTools').hidden=false;
   op('orbit').hidden=film.hidden=error.hidden=true;
   try{
    v=window.makeM1UsageViewer(cv,(T,m)=>window.M1PressGuide(T,m,()=>index));
    display(t);
   }catch(e){v?.close();v=null;useMovie()}
  }
  function choose(n){
   pause();index=n;
   controls.forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)));
   if(!v)loadFilm();
   display(0);button()
  }
  function exit(next){
   if(disposed)return;
   disposed=true;active=null;pause();v?.close();v=null;
   film.onerror=film.onended=film.onloadedmetadata=null;film.removeAttribute('src');film.load();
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
  cv.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey)return;
   if(e.key===' '){
    e.preventDefault();e.stopPropagation();if(!e.repeat)run()
   }else if(e.key.startsWith('Arrow')||e.key==='+'||e.key==='-')pause()
  });
  cv.addEventListener('webglcontextlost',()=>{
   if(disposed||!v)return;
   const prev=v;v=null;prev.close();useMovie()
  });
  slider.onpointerdown=pause;
  slider.onkeydown=e=>{
   if(e.key===' '&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
    e.preventDefault();e.stopPropagation();if(!e.repeat)run()
   }
  };
  slider.oninput=()=>{pause();display(+slider.value);button()};
  film.onloadedmetadata=()=>{
   if(!disposed&&!v&&Math.abs(film.currentTime-t)>.004)film.currentTime=t
  };
  film.onerror=()=>{if(!disposed&&!v){error.hidden=false;pause()}};
  film.onended=()=>{if(!v&&film.ended)finish()};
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
  url.searchParams.delete('epnom');if(url.protocol!=='file:')history.replaceState(history.state,'',url);
  enter()
 }
})();
