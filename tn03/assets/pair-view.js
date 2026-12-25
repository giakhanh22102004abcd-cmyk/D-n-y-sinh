/* A synchronized view of two measured peaks, not a synthetic force trace.
   The two projections share the same model, camera, colour key and scale. */
(()=>{
 'use strict';
 const source=window.SAMPLE_TN03,rows=source.rows,arm=source.arm;
 const maxLoad=Math.max(...rows.flatMap(r=>[r.f1,r.f2]));
 const threshold=source.x.limit;
 const pairKey=(a,b)=>[a,b].sort().join('-');
 const first=source.pair.map(r=>r.id);
 const pairs=rows.flatMap((a,i)=>rows.slice(i+1)
  .filter(b=>a.e*b.e<0&&Math.abs(Math.round(a.total*100)-Math.round(b.total*100))<=threshold*100)
  .map(b=>pairKey(a.id,b.id)));
 const initial=pairs.indexOf(pairKey(...first));
 if(initial>0)pairs.unshift(...pairs.splice(initial,1));
 const find=id=>rows.find(r=>r.id===id);
 const clamp=(x,m,M)=>Math.max(m,Math.min(x,M));
 const offset=v=>v?(v<0?'Trái ':'Phải ')+fmt(Math.abs(v))+' mm':'Ở tâm';
 const makeButton=(op,label,glyph,short='')=>'<button type="button" data-pv="'+op+'" aria-label="'+label+'" title="'+label+'">'+icon(glyph)+(short?'<span>'+short+'</span>':'')+'</button>';

 function markup(){
  return '<section class="pv" aria-label="Hai nhịp tại đỉnh lực đo trên nộm">'+
   '<div class="pvTools"><div class="pvToolsGroup" role="group" aria-label="Góc nhìn chung">'+
    makeButton('face','Nhìn chính diện','Focus','Mặt trước')+makeButton('iso','Nhìn chếch từ trên','Box','Góc xiên')+
    makeButton('plate','Hiện hoặc ẩn đế và ngàm của cụm ép','Layers','Đế và ngàm')+'</div>'+
    '<span class="pvHelp">Kéo một bên để xoay cả hai</span>'+
    '<div class="pvToolsGroup">'+makeButton('out','Thu nhỏ','ZoomOut')+makeButton('in','Phóng to','ZoomIn')+makeButton('reset','Khôi phục góc nhìn','RotateCcw')+'</div></div>'+
   '<div class="pvColumns">'+[0,1].map(i=>'<article class="pvColumn">'+
     '<div class="pvTop"><label><span>Nhịp '+(i+1)+'</span><select aria-label="Chọn nhịp '+(i+1)+' trong Bảng 6"></select></label><strong></strong></div>'+
     '<div class="pvPort"><div class="pvStatic" hidden><svg viewBox="0 0 160 116" role="img" aria-label="Sơ đồ hai mũi tên lực trên gối đo">'+
       '<path fill="#6d99bd" d="M16 100h128v5H16zM40 88h24v12H40zM96 88h24v12H96z"/>'+
       '<path fill="#ffc066" data-arrow="0"/><path fill="#54efd6" data-arrow="1"/></svg></div></div>'+
     '<div class="pvForces"><span>F₁ trái<b></b></span><span>F₂ phải<b></b></span></div>'+
     '<div class="pvAxis" aria-hidden="true"><i></i></div><div class="pvOffset"><span>Hợp lực</span><b></b></div></article>').join('')+
     '<canvas class="pvCanvas" tabindex="0" aria-label="Hai gối đo 3D. Kéo hoặc dùng phím mũi tên để xoay đồng thời. Dùng phím cộng và trừ để thu phóng, phím 0 để đặt lại."></canvas></div>'+
   '<div class="pvBottom"><div class="pvSummary" role="status"></div>'+
   '<div class="pvPairs">'+makeButton('prev','Cặp trước','ChevronLeft')+'<button type="button" data-pv="next" title="Chuyển đến cặp lệch trái dấu tiếp theo"><span></span>'+icon('ChevronRight')+'</button></div></div>'+
   '<div class="pvWarn" hidden></div><div class="pvHint">Hai mũi tên dùng chung tỉ lệ lực. Dấu ◆ cho biết vị trí hợp lực quy đổi giữa hai gối, cách tâm mỗi bên 13 mm. Trái và phải theo trục của M1.</div>'+
   '<details class="pvRead"><summary>Cách đọc và giới hạn số liệu</summary><p>Mỗi cột dùng hai giá trị F₁ và F₂ tại cùng thời điểm tổng lực đạt đỉnh. Độ lệch được tính theo eₓ = 13 × (F₂ − F₁) / (F₁ + F₂) mm. Số đo hiển thị theo bảng gốc, có thể chênh 0,01 N khi cộng các giá trị đã làm tròn.</p>'+
   '<p>Trong '+rows.length+' nhịp có '+pairs.length+' cặp lệch trái dấu và chênh tổng lực không quá '+fmt(threshold,0)+' N. Ngưỡng này được chọn sau đo để mô tả số liệu. Một nhịp có thể thuộc nhiều cặp.</p>'+
   '<p>Chỉ hiển thị gối đo và các bộ phận được chọn để dễ nhìn. Hai cảm biến còn cần hiệu chuẩn. Độ lệch không xác định vị trí bàn tay hay dị vật.</p></details>'+
   '<div class="pvFoot"><a href="docs/bao-cao.pdf#page=11" target="_blank" rel="noopener">Bảng 6 · Trang 11 '+icon('ArrowUpRight')+'</a><span>Đo trên nộm. Không dùng để chọn mức lực trên người.</span></div></section>'
 }

 function model3D(T,canvas){
  const ren=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  let scene,hardware,env;
  function dispose(){
   const materials=new Set(),geometry=new Set();
   for(const root of [scene,hardware])root?.traverse(o=>{
    if(o.geometry)geometry.add(o.geometry);
    for(const mat of [].concat(o.material||[]))materials.add(mat)
   });
   for(const g of geometry)g.dispose();
   for(const m of materials){m.map?.dispose();m.dispose()}
   env?.dispose();ren.dispose();ren.forceContextLoss?.()
  }
  try{
   scene=new T.Scene();hardware=window.makeM1(T);
   const camera=new T.OrthographicCamera(-60,60,60,-60,1,1300);
   ren.outputColorSpace=T.SRGBColorSpace;ren.toneMapping=T.ACESFilmicToneMapping;
   ren.toneMappingExposure=1.18;
   const room=new T.RoomEnvironment(),gen=new T.PMREMGenerator(ren);
   try{env=gen.fromScene(room,.035);scene.environment=env.texture}
   finally{room.dispose?.();gen.dispose()}
   const light=(c,p,x,y,z)=>{const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l)};
   scene.add(new T.HemisphereLight(0xe5f5ff,0x6a80aa,1.0));
   light(0xfff2dd,2.6,-60,120,80);light(0x88e4ff,2.4,50,18,-60);
   const [base,stops,beams]=hardware.children;
   for(const m of base.children)if(/đai|khóa|lẫy|lưỡi|khoen/i.test(m.name)||Math.abs(m.position.z)>75)m.visible=false;
   const bolts=beams.children.filter(m=>/Vít|Đáy hốc/.test(m.name));
   // Only remove selected groups from the root, retaining hidden resources
   // for disposal and never changing transforms on the main instrument.
   scene.add(base,stops,beams);
   const arrows=[0xffad45,0x2ef4d4].map((color,i)=>{
    const mat=new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.44,metalness:.2,roughness:.3});
    const root=new T.Group(),shaft=new T.Mesh(new T.CylinderGeometry(1.9,1.9,1,24),mat);
    const tip=new T.Mesh(new T.CylinderGeometry(0,5.2,1,36),mat);
    const ring=new T.Mesh(new T.TorusGeometry(6.3,.48,8,48),new T.MeshBasicMaterial({color}));
    root.position.set(i?arm:-arm,28.2,26.5);
    tip.rotation.z=Math.PI;ring.rotation.x=Math.PI/2;
    root.add(shaft,tip,ring);scene.add(root);
    return value=>{
     const length=value*.84,h=Math.min(length*.62,10);
     tip.position.y=h/2;tip.scale.y=h;shaft.scale.y=length-h;shaft.position.y=(length+h)/2
    }
   });
   let oldWidth,oldHeight,oldDpr;
   // All four force arrows share the same units, even after swapping a row.
   const v=new T.Vector3(),up=new T.Vector3(),right=new T.Vector3(),dir=new T.Vector3(),target=new T.Vector3();
   function paint(poses,data,yaw,pitch,zoom,plate){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h||!poses[0].w||!poses[0].h)return;
    const ratio=Math.min(2,Math.max(1,window.devicePixelRatio||1),Math.sqrt(1750000/(w*h)));
    if(w!==oldWidth||h!==oldHeight||ratio!==oldDpr){
     ren.setDrawingBufferSize(w,h,ratio);oldWidth=w;oldHeight=h;oldDpr=ratio
    }
    base.visible=stops.visible=plate;
    for(const bolt of bolts)bolt.visible=plate&&bolt.position.z<0;
    dir.set(Math.cos(pitch)*Math.sin(yaw),Math.sin(pitch),Math.cos(pitch)*Math.cos(yaw));
    right.set(Math.cos(yaw),0,-Math.sin(yaw));up.crossVectors(dir,right);
    let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
    function include(x,y,z){
     v.set(x,y,z);
     const a=v.dot(right),b=v.dot(up);
     minX=Math.min(minX,a);maxX=Math.max(maxX,a);minY=Math.min(minY,b);maxY=Math.max(maxY,b)
    }
    for(const sign of [-1,1])for(const d of [-1,1]){
     for(const y of [0,35])include(sign*22,y,d*39);
     if(plate)for(const y of [-7,42])include(sign*70,y,d*70);
     include(sign*19,28.2+maxLoad*.84,26.5+d*6)
    }
    const scale=.89*zoom*Math.min(...poses.flatMap(p=>[p.w/(maxX-minX),p.h/(maxY-minY)]));
    target.copy(right).multiplyScalar((maxX+minX)/2).addScaledVector(up,(maxY+minY)/2);
    camera.position.copy(target).addScaledVector(dir,500);camera.lookAt(target);
    ren.setScissorTest(false);ren.clear();ren.setScissorTest(true);
    poses.forEach(({x,y,w,h},i)=>{
     const row=data[i];arrows[0](row.f1);arrows[1](row.f2);
     camera.top=h/(2*scale);camera.right=w/(2*scale);
     camera.bottom=-camera.top;camera.left=-camera.right;camera.updateProjectionMatrix();
     ren.setViewport(x,y,w,h);ren.setScissor(x,y,w,h);ren.render(scene,camera)
    });
    ren.setScissorTest(false)
   }
   return {paint,dispose}
  }catch(error){dispose();throw error}
 }

 function open(ids,review){
  if(dialog.open&&dialog.classList.contains('pairDialog'))return;
  if(!find(ids?.[0])||!find(ids?.[1])||ids[0]===ids[1])ids=first.slice();
  modal('So sánh lực trên hai gối đo',markup(),'pairDialog');
  const root=dialog.querySelector('.pv'),q=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)];
  const selects=all('select'),columns=all('.pvColumn'),ports=all('.pvPort'),cv=q('canvas');
  const op=key=>q('[data-pv="'+key+'"]');
  let data,model,raf=0,closed=false,plate=false,yaw=.34,pitch=.28,zoom=1,drag=null;
  const cycle=review?.cycle||pairs;
  if(review){
   q('.pvHint').prepend(review.label+' ');
   op('next').title='Chuyển đến cặp tiếp theo trong bộ lọc';
  }
  let cursor,areas;
  const options=rows.map(r=>'<option value="'+r.id+'">'+r.id+'</option>').join('');
  for(const select of selects)select.innerHTML=options;
  const resize=new ResizeObserver(()=>{areas=null;schedule()});
  const observer=new MutationObserver(()=>{if(!root.isConnected)close()});
  function close(){
   if(closed)return;
   closed=true;cancelAnimationFrame(raf);resize.disconnect();observer.disconnect();
   dialog.removeEventListener('close',close);cv.removeEventListener('webglcontextlost',fallback);
   model?.dispose();model=null;cv.width=cv.height=1
  }
  function fallback(){
   if(closed||cv.hidden)return;
   cv.removeEventListener('webglcontextlost',fallback);
   cv.hidden=true;model?.dispose();model=null;
   for(const el of all('.pvStatic'))el.hidden=false;
   for(const el of all('.pvToolsGroup'))el.hidden=true;
   root.classList.add('pvFlat');
   q('.pvHelp').textContent='Sơ đồ lực · Thiết bị đang dùng chế độ 2D'
  }
  function schedule(){
   if(closed||!model||raf)return;
   raf=requestAnimationFrame(()=>{
    raf=0;if(closed||!model||!root.isConnected)return;
    if(!areas){
     const r=cv.getBoundingClientRect();
     areas=ports.map(p=>{const b=p.getBoundingClientRect();return {
      x:Math.round(b.left-r.left),y:Math.round(r.bottom-b.bottom),w:Math.round(b.width),h:Math.round(b.height)
     }})
    }
    try{model.paint(areas,data,yaw,pitch,zoom,plate)}catch(_){fallback()}
   })
  }
  function sync(){
   for(const [id,active] of [['plate',plate],['face',yaw===0&&pitch===.08],['iso',yaw===.34&&pitch===.28]])
    op(id).setAttribute('aria-pressed',String(active));
   op('in').disabled=zoom>=2.1;op('out').disabled=zoom<=.72;
   schedule()
  }
  function render(){
   data=ids.map(find);cursor=cycle.indexOf(pairKey(...ids));
   const [a,b]=data;
   columns.forEach((col,i)=>{
    const r=data[i],other=data[1-i];
    for(const option of selects[i].options)option.disabled=option.value===other.id;
    selects[i].value=r.id;
    col.querySelector('strong').textContent=fmt(r.total)+' N';
    col.querySelector('.pvOffset b').textContent=offset(r.e);
    col.querySelector('.pvAxis i').style.left=clamp(50+r.e*50/arm,0,100)+'%';
    col.querySelectorAll('.pvForces b').forEach((el,j)=>{
     const value=j?r.f2:r.f1,x=j?108:52,top=88-.84*value;
     el.textContent=fmt(value)+' N';
     col.querySelector('[data-arrow="'+j+'"]').setAttribute('d','M'+(x-3)+' '+top+'h6V79h4L'+x+' 88l-7 -9h4Z')
    })
   });
   const message=a.e*b.e<0?'Lệch về hai phía':a.e*b.e>0?'Lệch cùng phía':'Có nhịp ở tâm';
   q('.pvSummary').innerHTML='<b>'+message+'</b><span>Chênh tổng lực <strong>'+fmt(Math.abs(a.total-b.total))+' N</strong> · Hai vị trí hợp lực cách nhau <strong>'+fmt(Math.abs(a.e-b.e))+' mm</strong></span>';
   if(review&&cursor>=0)review.select(cycle[cursor]);
   const next=op('next');
   next.querySelector('span').textContent=review?
    (cursor<0?'Về các cặp đã lọc':'Cặp đã lọc '+(cursor+1)+' / '+cycle.length):
    (cursor<0?'Xem '+pairs.length+' cặp trái dấu':'Cặp trái dấu '+(cursor+1)+' / '+pairs.length);
   next.disabled=op('prev').disabled=cycle.length===1&&cursor>=0;
   if(review)q('.pvHint').firstChild.nodeValue=(cursor<0?'Cặp đang xem nằm ngoài bộ lọc. ':'')+review.label+' ';
   const note=q('.pvWarn');
   note.hidden=!ids.includes(source.warn?.id);
   note.textContent=note.hidden?'':source.warn.id+' có cảnh báo ở gối phải khi nhả lực ('+fmt(source.warn.v)+' N). Hình trên dùng số đo tại đỉnh lực.';
   areas=null;sync()
  }
  function adjust(dx,dy){yaw+=dx;pitch=clamp(pitch+dy,-.18,1.14);sync()}
  function command(key){
   if(key==='next'||key==='prev'){
    const n=key==='next'?1:-1;
    ids=cycle[cursor<0?(n>0?0:cycle.length-1):(cursor+n+cycle.length)%cycle.length].split('-');
    render();return
   }
   if(key==='plate')plate=!plate;
   if(key==='face'){yaw=0;pitch=.08}
   if(key==='iso'||key==='reset'){yaw=.34;pitch=.28}
   if(key==='reset'){plate=false;zoom=1}
   if(key==='in'||key==='out')zoom=clamp(zoom*(key==='in'?1.21:1/1.21),.72,2.1);
   sync()
  }
  root.addEventListener('change',e=>{
   const i=selects.indexOf(e.target);
   if(i<0)return;
   if(find(e.target.value)&&ids[1-i]!==e.target.value)ids[i]=e.target.value;
   render()
  });
  root.addEventListener('click',e=>{const b=e.target.closest('[data-pv]');if(b)command(b.dataset.pv)});
  cv.addEventListener('pointerdown',e=>{
   if(e.button!==0||drag)return;
   cv.focus({preventScroll:true});cv.setPointerCapture(e.pointerId);
   drag={id:e.pointerId,x:e.clientX,y:e.clientY}
  });
  cv.addEventListener('pointermove',e=>{
   if(drag?.id!==e.pointerId)return;
   adjust((drag.x-e.clientX)*.01,(e.clientY-drag.y)*.008);drag.x=e.clientX;drag.y=e.clientY
  });
  for(const type of ['pointercancel','pointerup','lostpointercapture'])cv.addEventListener(type,e=>{if(e.pointerId===drag?.id)drag=null});
  cv.addEventListener('keydown',e=>{
   if(e.ctrlKey||e.metaKey||e.altKey)return;
   const delta={ArrowLeft:[-.14,0],ArrowRight:[.14,0],ArrowDown:[0,-.12],ArrowUp:[0,.12]}[e.key];
   const key={'+':'in','=':'in','-':'out','0':'reset'}[e.key];
   if(!delta&&!key)return;
   e.preventDefault();e.stopPropagation();if(key)command(key);else adjust(...delta)
  });
  dialog.addEventListener('close',close);observer.observe(dialog,{childList:true});
  cv.addEventListener('webglcontextlost',fallback);
  render();
  try{
   if(!window.THREE||stage.classList.contains('flatMode'))return fallback();
   model=model3D(window.THREE,cv);resize.observe(cv);for(const el of ports)resize.observe(el);schedule()
  }catch(_){fallback()}
 }
 document.addEventListener('click',e=>{
  const entry=e.target.closest('[data-pair-view]');if(!entry)return;
  const sourceType=entry.dataset.pairView;
  if(stage.classList.contains('epActive'))stage.querySelector('[data-ep=back]')?.click();
  let ids=first.slice();
  if(/^R\d{2}-R\d{2}$/.test(sourceType))ids=sourceType.split('-');
  if(sourceType==='table'&&data===source)ids=chosen.map(r=>r.id);
  if(sourceType==='active'){
   const id=rows[+document.getElementById('peakId').value]?.id;
   if(id)ids=[id,id===first[1]?first[0]:first[1]]
  }
  const review=entry.hasAttribute('data-rv-compare')&&window.getM1ReviewPairs?.();
  open(ids,review);
  if(review){
   const btn=document.createElement('button');
   btn.type='button';btn.dataset.review='back';btn.innerHTML=icon('ChevronLeft')+' Kiểm chứng';
   dialog.querySelector('.pvFoot').prepend(btn);
   dialog.querySelector('.modalbar button').focus({preventScroll:true})
  }
 });
 const url=new URL(location.href);
 if(url.searchParams.get('cap')&&!dialog.open){
  const ids=url.searchParams.get('cap').toUpperCase().split('-');
  url.searchParams.delete('cap');
  if(url.protocol!=='file:')history.replaceState(history.state,'',url);
  open(ids)
 }
})();
