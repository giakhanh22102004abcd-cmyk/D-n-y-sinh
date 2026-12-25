// Self-contained 15 s model viewer. Every time mark is a pose, not a measurement.
(()=>{
 'use strict';
 const frames=[
  [0,0,'Toàn cảnh','Bối cảnh','Người bị hóc đưa tay về phía cổ. Bác sĩ đứng sau để hỗ trợ.'],
  [4.45,9.10,'Ép bụng','Ép bụng','Minh họa riêng cho người lớn. Không áp dụng cảnh này cho trẻ em hay trẻ sơ sinh.'],
  [9.68,10.28,'Trong miệng','Dị vật','Góc quay chậm cho thấy mẩu thức ăn trong miệng.'],
  [10.57,11.35,'Dị vật bật ra','Bật ra','Mẩu thức ăn bật ra theo kịch bản. Kết quả thực tế có thể khác.'],
  [12.55,14.17,'Sau hỗ trợ','Sau đó','Sau khi được ép bụng, người bị hóc cần đi khám để kiểm tra tổn thương.']
 ];
 const limit=(v,min,max)=>Math.max(min,Math.min(max,v));
 const clock=t=>'0:'+String(Math.floor(t)).padStart(2,'0');
 const defaults=()=>({full:false,yaw:0,pitch:0,zoom:1});
 const button=(action,key,title,label='')=>'<button type="button" data-rx="'+action+'" title="'+title+'" aria-label="'+title+'">'+icon(key)+label+'</button>';
 const film='<button type="button" class="rxFilm" data-film="5">'+icon('Play')+'Gắn máy, trừ bì và đo lực · 01:00</button>';
 function open(){
  const keys=frames.map(([,t,label,short],i)=>'<button type="button" data-pose="'+t+'" aria-label="Dừng ở cảnh '+label+'"><b>0'+(i+1)+'</b><span>'+label+'</span><span>'+short+'</span><small>'+clock(t)+'</small></button>').join('');
  const prev=document.getElementById('filmPlayer');
  if(prev){prev.pause();prev.removeAttribute('src');prev.load()}
  const screen='<div class="rxStage"><canvas title="Kéo để xoay mô hình" tabindex="0" aria-label="Kéo để xoay mô hình hoặc dùng các phím mũi tên. Dùng phím cộng và trừ để thu phóng."></canvas><i class="rxRing" hidden aria-hidden="true"></i>'+
   '<div class="rxTools">'+button('zoomIn','ZoomIn','Phóng to')+button('zoomOut','ZoomOut','Thu nhỏ')+button('reset','Focus','Trở về góc máy tự động')+'</div></div>';
  const playbar='<div class="rxPlaybar">'+button('play','Play','Phát')+button('replay','RotateCcw','Phát lại từ đầu')+'<input type="range" min="0" max="15" step="0.01" value="0" aria-label="Thời gian mô phỏng"><span class="rxTime"></span></div>';
  modal('Hóc dị vật ở người lớn','<div class="rx">'+
   '<div class="rxView"><strong>Minh họa 3D · Người lớn</strong>'+button('full','Move3d','Xem toàn thân','Toàn thân')+'</div>'+
   screen+playbar+'<div class="rxAside"><strong>Chọn cảnh để dừng hình</strong><div class="rxKey" role="group" aria-label="Dừng hình từng cảnh">'+keys+'</div><p class="rxCaption" aria-live="polite"></p></div>'+
   '<div class="rxEnd"><p>M1 chỉ thử trên nộm. Cảnh này không dùng M1 và không trình bày đầy đủ quy trình sơ cứu. <a href="docs/tai-lieu-tham-khao.html#nguoi-lon" rel="noopener" target="_blank">Nguồn tham khảo ↗</a></p>'+film+'</div></div>','rxModal');
  const root=dialog.querySelector('.rx'),q=s=>root.querySelector(s),canvas=q('canvas'),ring=q('.rxRing'),bar=q('input'),play=q('[data-rx="play"]'),full=q('[data-rx="full"]'),list=[...root.querySelectorAll('[data-pose]')];
  let v,playing=false,dead=false,frame=0,last=0,t=0,index=-1,controls=defaults(),drag=null;
  const watch=new MutationObserver(()=>{if(!root.isConnected)close()});
  const resize=new ResizeObserver(queue);
  function close(){
   if(dead)return;dead=true;cancelAnimationFrame(frame);watch.disconnect();resize.disconnect();
   document.removeEventListener('visibilitychange',visibility);
   dialog.removeEventListener('close',onClose);canvas.removeEventListener('webglcontextlost',fallback);
   v?.close();v=null
  }
  function onClose(){if(!dialog.open||!root.isConnected)close()}
  function fallback(){
   if(dead)return;close();
   root.innerHTML='<div class="rxFallback"><p>Trình duyệt này chưa hiển thị được mô hình 3D. Xem phim M1 trên nộm có lời thuyết minh.</p>'+film+'</div>'
  }
  try{v=window.adultRescue(THREE,canvas)}catch(err){console.warn(err);fallback();return}
  watch.observe(dialog,{childList:true});dialog.addEventListener('close',onClose);
  resize.observe(canvas);canvas.addEventListener('webglcontextlost',fallback);
  function queue(){if(!frame&&!dead)frame=requestAnimationFrame(draw)}
  function draw(now){
   frame=0;if(dead||!root.isConnected||!dialog.open)return;
   if(playing){t=Math.min(15,t+Math.min(.16,(now-last)/1000));last=now;if(t===15)setPlaying(false)}
   const {point,visible}=v.render(t,controls);
   const focus=visible&&t>10.75&&t<12.15&&Math.abs(point.x)<1&&Math.abs(point.y)<1&&Math.abs(point.z)<1;
   ring.hidden=!focus;
   if(focus){
    const alpha=limit(Math.min((t-10.75)/.19,(12.15-t)/.32),0,1);
    const r=controls.full?12:limit(canvas.clientHeight*.067*controls.zoom*(1-.16*(t-11.2)),13,99);
    Object.assign(ring.style,{left:50*(1+point.x)+'%',top:50*(1-point.y)+'%',opacity:String(alpha),width:2*r+'px',transform:'translate(-50%,-50%) scale('+(1+.32*(1-alpha))+')'})
   }
   bar.value=t;q('.rxTime').textContent=clock(t)+' / 0:15';
   const j=frames.reduce((k,s,i)=>t>=s[0]?i:k,0);
   if(index!==j){index=j;list.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===j)));q('.rxCaption').textContent=frames[j][4]}
   full.setAttribute('aria-pressed',String(controls.full));
   full.title=controls.full?'Trở về góc máy tự động':'Xem toàn thân';
   full.setAttribute('aria-label',full.title);
   if(playing)queue()
  }
  function setPlaying(active){
   if(active&&t>=15){t=0;controls=defaults()}
   playing=active;last=performance.now();
   play.innerHTML=icon(active?'Pause':t===15?'RotateCcw':'Play');
   play.title=active?'Tạm dừng':t===15?'Xem lại':'Phát';
   play.setAttribute('aria-label',play.title);if(active)queue()
  }
  function visibility(){if(document.hidden&&playing)setPlaying(false)}
  document.addEventListener('visibilitychange',visibility);
  function seek(s){t=limit(s,0,15);setPlaying(false);queue()}
  function zoom(x){controls.zoom=limit(controls.zoom*x,.68,2.5);queue()}
  function turn(x,y){controls.yaw+=x;controls.pitch=limit(controls.pitch+y,-1.24,1.24);queue()}
  bar.oninput=()=>seek(+bar.value);
  root.onclick=e=>{
   const b=e.target.closest('button');if(!b||dead)return;
   if(b.hasAttribute('data-film')){close();return}
   if(b.hasAttribute('data-pose')){controls=defaults();seek(+b.dataset.pose);return}
   switch(b.dataset.rx){
    case 'play': setPlaying(!playing);break;
    case 'replay': t=0;controls=defaults();setPlaying(true);break;
    case 'reset': controls=defaults();queue();break;
    case 'full': controls={...defaults(),full:!controls.full};queue();break;
    case 'zoomIn': zoom(1.2);break;
    case 'zoomOut': zoom(1/1.2);break;
   }
  };
  root.onkeydown=e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.target===bar||dead)return;
   if(e.key===' '&&e.target===canvas)setPlaying(!playing);
   else if(e.key==='+'||e.key==='=')zoom(1.15);
   else if(e.key==='-')zoom(1/1.15);
   else if(e.key==='Home')seek(0);
   else if(e.key==='End')seek(15);
   else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    const d=e.key==='ArrowLeft'?-1:1;
    if(e.target===canvas&&!e.shiftKey)turn(d*.16,0);else seek(t+d*.25)
   }else if((e.key==='ArrowUp'||e.key==='ArrowDown')&&e.target===canvas)turn(0,e.key==='ArrowUp' ? .14:-.14);
   else return;
   e.preventDefault()
  };
  canvas.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0||dead)return;
   canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
   drag={id:e.pointerId,x:e.clientX,y:e.clientY}
  };
  canvas.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   turn((drag.x-e.clientX)*.009,(e.clientY-drag.y)*.007);
   drag.x=e.clientX;drag.y=e.clientY
  };
  canvas.onlostpointercapture=()=>{drag=null};
  canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(limit(-e.deltaY*.0017,-.26,.26)))},{passive:false});
  setPlaying(!matchMedia('(prefers-reduced-motion: reduce)').matches);queue()
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-rescue]');if(!b)return;e.preventDefault();open()
 });
 function route(){
  const u=new URL(location.href);
  if(u.searchParams.get('use')!=='adult')return;
  u.searchParams.delete('use');history.replaceState(history.state,'',u);open()
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',route,{once:true});else route()
})();
