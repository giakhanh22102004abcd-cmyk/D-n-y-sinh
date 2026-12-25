/* The studio pauses the lesson after fastening the belts, adds the rear
   close-up and resumes at the same instant. USB and the narrated film have
   their own clocks and do not receive any data from this illustration. */
(() => {
 'use strict';
 // R03 occupies [11, 17) in the guided lesson. Hold its last pose at the end.
 const pressStart=11,pressEnd=pressStart+6;
 const fastened=4.6,turn=1.4,rearDuration=5.2,extra=2*turn+rearDuration;
 const zones=['trên','giữa','dưới'];
 const clamp=u=>Math.max(0,Math.min(1,u));
 function ease(u){u=clamp(u);return u*u*(3-2*u)}
 // The A08 patches and the six conductors already form part of the fabric
 // model in torso.js. Slide these exact curved parts into place. Reveal the
 // leads from each terminal one ring at a time, never from the shoulder.
 function rearAssembly(bust){
  const groups=zones.map(zone=>bust.children.filter(m=>m.name.endsWith('lưng '+zone)).map(m=>{
   const wire=m.name.startsWith('Dây tín hiệu');
   return {m,wire,rest:m.position.clone()}
  }));
  const marks=groups.map(group=>group.find(({m})=>m.name.startsWith('Mặt chạm'))?.m);
  for(const m of marks)if(m)m.geometry.computeBoundingBox();
  let previous;
  return {marks,place(u){
   if(u===previous)return;
   previous=u;
   groups.forEach((group,i)=>{
    const local=u-i*.146,fit=ease((local-.05)/.27),lift=1-fit;
    const lead=ease((local-.32)/.21);
    for(const {m,wire,rest} of group){
     m.visible=wire?lead>0:fit>0;
     if(wire){
      const g=m.geometry,n=g.parameters.tubularSegments;
      g.setDrawRange(0,Math.floor(lead*n)*g.index.count/n)
     }else{
      m.position.copy(rest);
      m.position.y+=10*lift;m.position.z-=55*lift
     }
    }
   })
  }}
 }
 function rearCamera(u){
  const a=ease(u/.85);
  return [-Math.PI+.39*(1-a),.115-.066*a,10+6*a,88+49*a,-201-15*a,488-188*a]
 }
 function studioGuide(T,models,selected,reduced){
  const lesson=window.makeM1Lesson(T,models),rear=rearAssembly(models.bust);
  models.rearPads=rear.marks;
  return t=>{
   const id=selected();
   const mount=id==='gan',solo=id==='lung',offset=t-fastened;
   const elapsed=solo?t:offset-turn;
   const u=mount||solo?clamp(elapsed/rearDuration):1;
   const source=solo?fastened:mount?t-Math.max(0,Math.min(offset,extra)):t;
   const state=lesson(source);
   rear.place(u);
   if(solo||mount&&offset>=0&&offset<extra){
    const progress=Math.min(offset,extra-offset)/turn;
    const mix=solo?1:reduced?Number(progress>=.5):ease(progress);
    const target=rearCamera(u);
    state.camera=state.camera.map((v,i)=>v+(target[i]-v)*mix);
    state.camera[5]+=190*Math.sin(Math.PI*mix);
    state.shadow=120+Math.round(36*u)
   }
   return state
  }
 }
 const rearSteps=[[0,'Gắn miếng trên'],[.196,'Gắn miếng giữa'],[.342,'Gắn miếng dưới'],
  [.61,'Dẫn dây lên vai'],[.84,'Ba điểm chạm']].map(([u,text])=>[u*rearDuration,text]);
 const mountSteps=[[0,'Đặt đế lên bụng'],[2.3,'Luồn đai vai'],[3.3,'Cài đai bụng'],[fastened,'Xoay ra sau'],
  ...rearSteps.map(([s,text])=>[fastened+turn+s,text]),
  [fastened+turn+rearDuration,'Về mặt trước'],[fastened+extra,'Nối cáp'],[extra+8,'Trừ bì']];
 const modes = [
  {id:'all',title:'Toàn cảnh',icon:'Boxes',at:8.25,view:[-.51,.22,53,119,-5,967],
   photo:'media/3d/m1-tren-nom.webp',hint:'Kéo để xoay nộm'},
  {id:'gan',title:'Gắn M1',icon:'Layers',at:0,start:0,end:9.4+extra,steps:mountSteps,
   photo:'assets/photos/a05.jpeg',movie:'media/gan-m1.mp4?v=lung46'},
  {id:'press',title:'Ép bụng',icon:'Hand',at:pressStart,start:pressStart,end:pressEnd,
   photo:'media/3d/mo-phong-r03.webp?v=mouthsync'},
  {id:'lung',title:'Sau lưng',icon:'ScanLine',at:rearDuration,start:0,end:rearDuration,steps:rearSteps,
   photo:'media/3d/m1-lung.webp',movie:'media/gan-sau-lung.mp4?v=lung46'},
  {id:'lcd',title:'Hộp hiển thị',icon:'Monitor',at:16.9,view:[.33,.79,132,-93,247,186],
   photo:'assets/photos/a03.jpeg',hint:'Đỉnh lực R03 · Bảng 6'}
 ];
 const backLink='data-mount="lung"',throatLink='data-use-m1="throat"';
 const cameraAngles=[['Trước',0],['Phải',90],['Sau',180],['Trái',-90]];
 const action=(key,glyph,name,label='')=>'<button type="button" data-nv="'+key+'" aria-label="'+name+'" title="'+name+'">'+icon(glyph)+(label?'<span>'+label+'</span>':'')+'</button>';
 const button=mode=>'<button type="button" data-nv-mode="'+mode.id+'" aria-pressed="false">'+icon(mode.icon)+mode.title+'</button>';
 function markup(){
  return '<div class="nv" aria-label="Quan sát M1 trên nộm" role="group">'+
   '<div class="nvTop">'+action('spin','Orbit','Tự xoay 360°','Xoay 360°')+
   '<div class="nvAnglePicker">'+action('angles','Focus','Chọn góc nhìn','Góc nhìn')+
   '<div class="nvChoices" hidden>'+cameraAngles.map(([name,deg])=>'<button type="button" data-yaw="'+deg+'">'+name+'</button>').join('')+'</div></div>'+
   action('labels','Eye','Ẩn chú thích')+
   '<div class="nvDegrees">'+action('left','ChevronLeft','Xoay trái 15°')+'<span aria-label="Góc xoay">0°</span>'+action('right','ChevronRight','Xoay phải 15°')+'</div></div>'+
   '<div class="nvStage"><div class="nvModel"><canvas tabindex="0" aria-label="Mô hình nộm và M1. Kéo hoặc dùng phím mũi tên để xoay, phím cộng và trừ để thu phóng."></canvas>'+
   '<div class="nvLabels" aria-hidden="true">'+[0,1,2].map(()=>'<span hidden><i></i><b></b></span>').join('')+'</div>'+
   '<img class="nvStill" alt="" hidden><video class="nvFilm" controls playsinline preload="none" hidden></video>'+
   '<video class="nvPress" aria-label="Nhịp R03 trên nộm. Minh họa dị vật màu tím ra khỏi miệng khi ép bụng." muted playsinline preload="auto" hidden></video>'+
   '<a class="nvClipError" target="_blank" rel="noopener" hidden>Chưa phát được. Mở đoạn phim ↗</a></div><div class="nvCut" hidden></div></div>'+
   '<div class="nvTools">'+action('home','RotateCcw','Khôi phục góc nhìn')+action('in','ZoomIn','Phóng to')+action('out','ZoomOut','Thu nhỏ')+action('full','Expand','Toàn màn hình')+'</div>'+
   '<div class="nvControls">'+
   '<div class="nvRow">'+action('play','Play','Phát thao tác','Phát thao tác')+
   '<span class="nvPhase"></span><select class="nvStep" aria-label="Chọn bước lắp M1" title="Chọn bước lắp M1" hidden></select>'+
   '<input type="range" aria-label="Tua thao tác" min="0" max="1000" step="1" value="0"><span class="nvTime"></span>'+
   action('replay','RotateCcw','Phát lại từ đầu')+
   '<button type="button" class="nvMore" '+backLink+'>Xem số đo '+icon('ArrowUpRight')+'</button>'+
   '<button type="button" class="nvMore" '+throatLink+'>Giải phẫu họng '+icon('ArrowUpRight')+'</button></div>'+
   '<div class="nvModes" role="group" aria-label="Chọn cảnh">'+modes.map(button).join('')+'</div>'+
   '</div></div>'+
   '<div class="nvFooter"><span>Minh họa 3D trên nộm · M1 ghi lực và vùng chạm.</span><a href="media/gan-m1.mp4?v=lung46" target="_blank" rel="noopener">Phim gắn M1 · 00:10</a><a href="media/gan-sau-lung.mp4?v=lung46" target="_blank" rel="noopener">Cận cảnh sau lưng</a><a href="docs/thiet-bi.html" target="_blank" rel="noopener">Ảnh nguyên mẫu ↗</a><a href="docs/de-do-mach.html" target="_blank" rel="noopener">Xem đế đỡ</a><a href="docs/giai-phau-m1.html" target="_blank" rel="noopener">Cơ chế thở, nuốt và ho</a></div>'
 }
 function openStudio(initial){
  if(dialog.open&&dialog.querySelector('.nv'))return;
  if(typeof viewer!=='undefined')viewer?.spin?.(false);
  modal('M1 trên nộm · Khám phá 3D',markup(),'wide nvDialog');
  const root=dialog.querySelector('.nv'),get=s=>root.querySelector(s);
  const key=k=>get('[data-nv="'+k+'"]'),cv=get('canvas'),range=get('input');
  const phase=get('.nvPhase'),time=get('.nvTime'),choices=get('.nvChoices');
  const step=get('.nvStep'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const still=get('.nvStill'),film=get('.nvFilm'),layers=get('.nvLabels');
  const pressFilm=get('.nvPress'),error=get('.nvClipError');
  const cut=get('.nvCut'),airway=window.makeM1Airway?.(cut);
  const labels=Array.from(layers.children),angle=get('.nvDegrees span');
  const watch=new MutationObserver(()=>{if(!root.isConnected)dispose()});
  const events=new AbortController(),on=(el,name,fn)=>el.addEventListener(name,fn,{signal:events.signal});
  let model=null,mode,at=0,playing=false,spin=false,closed=false,raf=0,last=0,started=false;
  let custom=false,labelsOn=true;
  function pose(reset=false){
   model?.pose(mode.id==='press'?Math.min(at,pressEnd-.001):at,reset)
  }
  function syncPressFilm(){
   if(pressFilm.hidden)return;
   error.hidden=!pressFilm.error;
   const offset=at-pressStart;
   if(Math.abs(pressFilm.currentTime-offset)>.004)pressFilm.currentTime=offset;
   if(playing)pressFilm.play().catch(e=>{
    if(!closed&&!pressFilm.hidden&&playing&&e.name!=='AbortError')clipError()
   })
  }
  function clipError(){
   playing=false;error.hidden=false;refresh()
  }
  function pause(){
   playing=false;pressFilm.pause()
  }
  function rename(b,name,glyph){
   if(b.title===name)return;
   b.title=name;b.setAttribute('aria-label',name);
   b.innerHTML=icon(glyph)+(b.querySelector('span')?'<span>'+name+'</span>':'')
  }
  function refresh(){
   const mount=mode.id==='gan',press=mode.id==='press',rear=mode.id==='lung';
   const timed=mode.end&&(!!model||press);
   const span=timed?mode.end-mode.start:1,elapsed=timed?at-mode.start:0;
   range.hidden=time.hidden=key('replay').hidden=!timed;
   if(timed){
    range.value=String(Math.round(1000*elapsed/span));
    const stamp=n=>n.toFixed(1).replace('.',',');
    time.textContent=stamp(elapsed)+' / '+stamp(span)+' s';
    range.setAttribute('aria-valuetext',stamp(elapsed)+' trên '+stamp(span)+' giây');
   }
   // Use the same time as the mounted model (or its fallback recording).
   if(press)airway?.seek(elapsed);
   const end=timed&&at>=mode.end;
   const label=playing?'Tạm dừng':end?'Phát lại':started?'Tiếp tục':!model&&mode.movie?'Xem video':'Phát thao tác';
   rename(key('play'),label,playing?'Pause':end?'RotateCcw':'Play');
   key('play').hidden=mode.id==='lcd'||(!model&&!film.hidden);
   get('[data-mount]').hidden=!rear;
   get('[data-use-m1]').hidden=mode.id!=='all';
   if(mode.steps&&model){
    const next=mode.steps.findIndex(([s])=>s>at);
    step.selectedIndex=next<0?mode.steps.length-1:next-1
   }
   const note=press?(elapsed<1.42?'Đặt tay':elapsed<2.25?'Ép trên nộm':elapsed<3.9?'Dị vật ra khỏi miệng':elapsed<4.55?'Nhả tay':'R03 · Lệch phải'):mode.hint;
   phase.textContent=!model&&!press?(film.hidden?'Ảnh đối chiếu':'Video minh họa'):note||'';
   if(!model&&mount&&film.hidden){
    const name=at<3.3?'a05.jpeg':at<5?'a07.jpeg':at<8?'z14.webp':'a01.jpeg';
    if(!still.src.endsWith(name))still.src='assets/photos/'+name;
    still.alt='M1 gắn trên nộm thực hành'
   }
  }
  function project(cam,models){
   if(closed||!mode||!model)return;
   const degrees=(Math.round(model.angle()*180/Math.PI)%360+360)%360;
   if(angle.textContent!==degrees+'°')angle.textContent=degrees+'°';
   if(!labelsOn)return;
   const w=cv.clientWidth,h=cv.clientHeight,points=[],T=window.THREE;
   const add=(text,x,y,z,side=1)=>points.push([text,new T.Vector3(x,y,z),side]);
   const back=cam.position.z<-257&&Math.abs(cam.position.x)<(-cam.position.z-215)*1.22;
   if(back&&(mode.steps||mode.id==='all')){
    models.rearPads.forEach((pad,i)=>{
     if(!pad?.visible||pad.position.z<-3)return;
     const p=pad.geometry.boundingBox.getCenter(new T.Vector3());
     p.z-=.4;pad.localToWorld(p);
     const name=zones[i];
     points.push([name[0].toUpperCase()+name.slice(1),p,1])
    })
   }else if(mode.id==='lcd'){
    if(cam.position.z>215)add('Màn hình',168,-74,261)
   }else if(mode.id==='gan'&&at>=extra+5&&cam.position.z>40){
    if(at<extra+6.17)add('Mạch đọc',53,-2,25);
    else if(at<extra+8.15)add('Cáp dẹt',53,-142,100,-1);
    else add('Hộp hiển thị',168,-74,261)
   }else if(cam.position.z>40&&mode.id!=='lung'&&(!mode.steps||at<fastened||at>=fastened+extra)){
    const z=models.plate.position.z;
    add(mode.id==='press'?'Tấm ép':'Cụm ép',-54,models.plate.position.y+34,z+32,-1);
    if(mode.id==='all'||(mode.id==='gan'&&at>=2.3))add('Đai vai',71,141,14);
    if(mode.id==='all')add('Hộp hiển thị',168,-74,261)
   }
   // Keep labels in the canvas, away from its toolbar, and never stack
   // labels on each other when the projected anchors move together.
   const taken=[],gap=w<670?29:35;
   for(let i=0;i<labels.length;i++){
    const item=labels[i],entry=points[i];
    if(!entry){item.hidden=true;continue}
    const [name,p,dir]=entry;
    p.project(cam);
    const x=(p.x+1)*w/2,y=(1-p.y)*h/2;
    const b=item.lastChild;
    if(b.textContent!==name)b.textContent=name;
    item.hidden=false;
    const width=b.offsetWidth||name.length*8+22;
    const max=dir===1?w-x:x;
    const line=Math.min(114,w*.135,max-width-8);
    const left=dir===1?x:x-line-width,right=dir===1?x+line+width:x;
    const top=w<880&&h<260?48:20;
    item.hidden=Math.abs(p.z)>1||x<8||x>w-8||y<top||y>h-20||line<15||
     taken.some(r=>Math.abs(y-r.y)<gap&&left<r.right+8&&right>r.left-8);
    if(item.hidden)continue;
    taken.push({left,right,y});
    item.style.left=x+'px';item.style.top=y+'px';
    item.style.setProperty('--run',line+'px');
    item.classList.toggle('nvLeft',dir<0)
   }
  }
  function spinMode(value){
   spin=value;
   rename(key('spin'),spin?'Dừng xoay':'Xoay 360°',spin?'Pause':'Orbit');
   key('spin').setAttribute('aria-pressed',String(spin));
   if(spin)animate()
  }
  function animate(){
   if(raf||closed)return;
   last=performance.now();
   raf=requestAnimationFrame(frame)
  }
  function frame(now){
   raf=0;if(closed||!root.isConnected)return;
   const elapsed=Math.min(.16,Math.max(0,(now-last)/1000));
   if(elapsed>=.029){
    last=now;
    if(playing){
     if(model){
      at=Math.min(mode.end,at+elapsed);
      pose()
     }else at=pressFilm.ended?pressEnd:Math.min(pressEnd,pressStart+pressFilm.currentTime);
     if(at>=mode.end)pause();
     refresh()
    }
    if(spin)model.orbit(model.angle()+elapsed*.41)
   }
   if(playing||spin)raf=requestAnimationFrame(frame)
  }
  function restore(){
   custom=false;spinMode(false);
   pose(true);
   if(mode.view)model?.view(mode.view,true)
  }
  function select(id){
   pause();
   mode=modes.find(m=>m.id===id)||modes[0];
   step.hidden=!(mode.steps&&model);phase.hidden=!step.hidden;
   step.innerHTML=step.hidden?'':mode.steps.map(([value,name])=>'<option value="'+value+'">'+name+'</option>').join('');
   film.pause();film.hidden=true;
   playing=started=false;at=mode.at;
   root.querySelectorAll('[data-nv-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.nvMode===mode.id)));
   still.hidden=!!model||mode.id==='press';
   if(!still.hidden){still.src=mode.photo;still.alt=mode.title}
   cut.hidden=mode.id!=='press'||!airway;
   root.classList.toggle('nvPaired',!cut.hidden);
   pressFilm.hidden=!!model||mode.id!=='press';
   error.hidden=true;
   if(!pressFilm.hidden){
    if(!pressFilm.src)pressFilm.src='media/ep-nom.mp4?v=mouthsync';
    error.href=pressFilm.src;
    syncPressFilm()
   }
   restore();refresh();
   if(mode.id==='lung'&&model&&!reduced)play(true)
  }
  function play(restart=false){
   if(!mode.end)select('press');
   if(!model&&mode.movie){
    still.hidden=true;film.hidden=false;
    film.src=mode.movie;film.play().catch(()=>{});
    refresh();return
   }
   if(playing&&!restart){pause();refresh();return}
   if(restart||at>=mode.end){
    at=mode.start;
    if(mode.steps)custom=false;
   }
   if(mode.id==='press'||custom)pose();else restore();
   started=playing=true;syncPressFilm();refresh();animate()
  }
  function manual(){
   custom=true;spinMode(false)
  }
  function menu(value){
   choices.hidden=!value;key('angles').setAttribute('aria-expanded',String(value))
  }
  function fullLabel(){
   const active=document.fullscreenElement===root||dialog.classList.contains('nvWide');
   rename(key('full'),active?'Thu nhỏ cửa sổ':'Toàn màn hình',active?'Shrink':'Expand')
  }
  async function fullscreen(){
   if(document.fullscreenElement===root){await document.exitFullscreen();return}
   if(!dialog.classList.contains('nvWide')&&root.requestFullscreen){
    try{await root.requestFullscreen();return}catch{}
   }
   if(!closed){dialog.classList.toggle('nvWide');fullLabel()}
  }
  function dispose(){
   if(closed)return;closed=true;
   watch.disconnect();events.abort();cancelAnimationFrame(raf);
   if(document.fullscreenElement===root)document.exitFullscreen().catch(()=>{});
   for(const video of [film,pressFilm]){
    video.pause();video.removeAttribute('src');video.load()
   }
   model?.close();model=null
  }
  try{
   model=window.makeM1UsageViewer(cv,(T,models)=>studioGuide(T,models,()=>mode?.id,reduced),project)
  }catch(err){
   root.classList.add('nvFallback');cv.hidden=true;
   dialog.querySelector('.nvFooter span').textContent='3D không khả dụng. Xem ảnh và video thay thế.'
  }
  on(root,'click',e=>{
   const b=e.target.closest('button');
   const op=b?.dataset.nv;
   if(op!=='angles')menu(false);
   if(!b)return;
   if(b.dataset.nvMode)select(b.dataset.nvMode);
   if(b.hasAttribute('data-yaw')){manual();model.orbit(+b.dataset.yaw*Math.PI/180)}
   if(op==='angles')menu(choices.hidden);
   if(op==='home')restore();
   if(op==='play')play();
   if(op==='replay')play(true);
   if(op==='full')fullscreen();
   if(op==='labels'){
    labelsOn=!labelsOn;layers.hidden=!labelsOn;
    key('labels').setAttribute('aria-pressed',String(labelsOn));
    rename(b,labelsOn?'Ẩn chú thích':'Hiện chú thích','Eye');
    if(labelsOn&&model&&!spin&&!playing)model.redraw()
   }
   if(op==='spin'){custom=true;spinMode(!spin)}
   if(op==='left'||op==='right'){manual();model.orbit(model.angle()+(op==='left'?-1:1)*Math.PI/12)}
   if(op==='in'||op==='out'){manual();model.zoom(op==='in'?.82:1.22)}
  });
  on(range,'input',()=>{
   pause();started=true;at=mode.start+(mode.end-mode.start)*range.valueAsNumber/1000;
   syncPressFilm();
   if(mode.id==='press'||custom)pose();else restore();
   refresh()
  });
  on(step,'pointerdown',()=>{pause();refresh()});
  on(step,'change',()=>{
   pause();started=true;at=Number(step.value);restore();refresh();
   if(!reduced)play()
  });
  on(film,'error',()=>{
   if(film.hidden||!mode.movie)return;
   error.href=mode.movie;error.hidden=false
  });
  on(pressFilm,'error',()=>{
   if(!pressFilm.hidden)clipError()
  });
  on(dialog,'cancel',e=>{
   if(!choices.hidden){e.preventDefault();menu(false);key('angles').focus()}
   else if(dialog.classList.contains('nvWide')){e.preventDefault();dialog.classList.remove('nvWide');fullLabel()}
  });
  on(cv,'pointerdown',manual);on(cv,'wheel',manual);
  on(cv,'keydown',e=>{
   if(e.key===' '){e.preventDefault();play()}
   else if(e.key.startsWith('Arrow')||e.key==='+'||e.key==='-')manual()
  });
  on(document,'fullscreenchange',fullLabel);
  on(document,'visibilitychange',()=>{if(document.hidden){pause();film.pause();spinMode(false);refresh()}});
  on(dialog,'close',()=>{if(!dialog.open)dispose()});watch.observe(dialog,{childList:true});
  key('labels').setAttribute('aria-pressed','true');menu(false);
  select(initial)
 }
 document.addEventListener('click',e=>{
  const entry=e.target.closest('[data-nom-view]');
  if(entry){e.preventDefault();openStudio(entry.dataset.nomView)}
 });
 function route(){
  const url=new URL(location.href),id=url.searchParams.get('nom');
  if(!['studio','gan','lung'].includes(id))return;
  url.searchParams.delete('nom');history.replaceState(history.state,'',url);
  openStudio(id)
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',route,{once:true});
 else route()
})();
