// M1 stage. Millimetres in object space. Distances along the disassembly
// path are for viewing, not measurements or service clearances.
window.initViewer=function(){
 const el=document.querySelector('#scene'),canvas=document.querySelector('#webgl'),flat=document.querySelector('#rendered'),axis=document.querySelector('#markers');
 const T=window.THREE,stage=document.querySelector('#stage'),find=s=>stage.querySelector(s),key=k=>find('[data-do='+k+']');
 const slider=find('#separate'),bar=find('.scrub'),rail=find('.partRail'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let loadMode=false,xray=false,isNov=false;
 let isWhole=true,spinning=false,isolated=-1,ren,mode=0,move=0,yaw=.57,pitch=.57,zoom=1,w,h,frame=0,labels=true;
 let target=0,moving=false,clock=0,angle=0,tween=null,drag;
 // Offsets are in CSS pixels, so a drag follows the finger at any pixel ratio.
 const pan={x:0,y:0,on:false,cx:0,cy:0};
 const canPan=()=>Math.round(zoom*100)>100;
 function syncPan(reset=false){
   if(reset||!canPan()){pan.on=false;pan.x=pan.y=0}
   const button=key('pan');
   if(button){
     button.hidden=!canPan();
     button.setAttribute('aria-pressed',String(pan.on));
   }
   stage.classList.toggle('panning',pan.on);
 }
 function setZoom(value){
   const before=zoom;
   zoom=Math.max(.55,Math.min(4,value));
   if(Math.round(zoom*100)===100)zoom=1;
   pan.x*=zoom/before;pan.y*=zoom/before;
   syncPan();
 }
 function setStatus(){
   stage.classList.toggle('inPart',isolated>=0);
   key('whole').setAttribute('aria-pressed',String(!stage.classList.contains('epActive')&&isWhole&&!mode&&!loadMode));
   key('closed').setAttribute('aria-pressed',String(!isWhole&&!mode&&!loadMode));
   key('open').setAttribute('aria-pressed',String(!!mode));
   key('open').querySelector('span').textContent=mode&&(move>0||moving)?'Ráp lại':'Tách lớp';
 }
 function fallback(){
   stage.classList.add('flatMode');key('detach').hidden=true;key('loads').hidden=key('ghost').hidden=true;
   
   canvas.hidden=true;flat.hidden=false;flat.src='assets/'+(mode?'open':isWhole?'whole':'closed')+(isNov?'-nov':'-dec')+'.webp?v=wires5';
   find('.sceneBar').hidden=true;
   for(const v of ['plus','minus','reset'])key(v).hidden=true;
   setStatus();
 }
 try{ren=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})}
 catch{fallback();return {cameraView(){return false},revise(nov){isNov=nov;fallback()},toggle(v){if(v==='open')mode=1-mode;else if(v==='explode'){mode=1;isWhole=true}else if(['home','closed','whole'].includes(v)){mode=0;isWhole=v!=='closed'}fallback()}}}
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-110,110,110,-110,1,2000);
 // Keep the authored colours, including the individual wire cores. The studio
 // treatment belongs only to this viewer, not to the engineering model.
 function finishes(root){
   const seen=new Set();
   root.traverse(m=>{
     if(!m.isMesh)return;
     if(Array.isArray(m.material))m.receiveShadow=true; // bored acrylic sheets
     for(const mat of [m.material].flat()){
       if(!mat.isMeshStandardMaterial||seen.has(mat))continue;
       seen.add(mat);
       if(mat.transparent){
         // Reduce the veil across the clear faces, retain the polished rim.
         mat.envMapIntensity=mat.opacity<.4?.62:1.12;
         mat.roughness=mat.opacity<.4?.155:.215;
       }else if(mat.metalness>=.5){
         mat.envMapIntensity=1.15;
         if(!mat.vertexColors)mat.roughness=Math.max(.21,mat.roughness*.93);
       }else if(mat.emissive.getHex()===0&&mat.roughness<.7){
         mat.envMapIntensity=.76;
       }
     }
   });
 }
 let model=window.makeM1(T);model.add(window.makeController(T));window.enrichM1?.(T,model,false);
 let groups=model.children;const models=[model];
 finishes(model);scene.add(model);
 ren.outputColorSpace=T.SRGBColorSpace;
 ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.03;
 let environment,lost=false;
 function reflectors(){
   // Bake the soft boxes once. Their light strips move over bevels and
   // fastener threads as the camera orbits, without extra per-frame lights.
   const room=new T.RoomEnvironment(),pm=new T.PMREMGenerator(ren);
   function strip(color,power,x,y,z,width,height){
     const mat=new T.MeshBasicMaterial({color,side:T.DoubleSide});
     mat.color.multiplyScalar(power);
     const panel=new T.Mesh(new T.PlaneGeometry(width,height),mat);
     panel.position.set(x,y,z);panel.lookAt(0,0,0);room.add(panel)
   }
   strip(0xc7eaff,5,8,3,5,1.1,11);
   strip(0xfff0d8,4,-5,9,4,11,1.8);
   try{
     environment=pm.fromScene(room,.022);
     scene.environment=environment.texture;
   }finally{room.dispose();pm.dispose()}
 }
 reflectors();
 scene.add(new T.HemisphereLight(0xd8ecff,0x747991,.78));
 function light(color,power,x,y,z){
   const s=new T.DirectionalLight(color,power);s.position.set(x,y,z);scene.add(s);return s
 }
 const sun=light(0xfff1de,2.7,-150,228,132);
 const keyDir=sun.position.clone().normalize();
 scene.add(sun.target);
 light(0x74cdff,3.15,120,85,-145);light(0xffbd79,1.12,-110,25,-160);light(0x9abfff,1.12,38,-135,62);
 ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
 sun.castShadow=true;
 const shadowSize=Math.min(ren.capabilities.maxTextureSize,window.innerWidth<760?1024:1536);
 sun.shadow.mapSize.set(shadowSize,shadowSize);
 function fitShadows({centre,extent}){
   // Same light direction in every mode. Fit the frustum to the visible
   // hardware, from a single M5 screw to the far end of the cable rack.
   const s=sun.shadow,span=extent+5;
   sun.target.position.copy(centre);
   sun.position.copy(centre).addScaledVector(keyDir,span+6);
   Object.assign(s.camera,{left:-span,right:span,top:span,bottom:-span,near:1,far:2*span+12});
   s.camera.updateProjectionMatrix();
   s.bias=-.00022;s.normalBias=1.1*span/shadowSize;
 }
 const blur=document.createElement('canvas');blur.width=blur.height=192;const cx=blur.getContext('2d');
 const gr=cx.createRadialGradient(96,96,0,96,96,96);gr.addColorStop(0,'#000e');gr.addColorStop(.54,'#0008');gr.addColorStop(1,'#0000');cx.fillStyle=gr;cx.fillRect(0,0,192,192);
 const ground=new T.Mesh(new T.PlaneGeometry(390,254),new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(blur),depthWrite:false}));
 ground.rotation.x=-Math.PI/2;ground.renderOrder=-5;scene.add(ground);
 const contact=ground.clone();
 contact.scale.set(.48,.58,1);contact.position.set(157,-4.4,-25);
 contact.rotation.order='YXZ';contact.rotation.y=.39;scene.add(contact);
 const pins=[[0,-48,4,60],[1,-49,34,49],[2,-13,19,34],[3,-53,33,-33],[4,0,41,6],[5,55,18,10],[6,156,46,-69]].map(([i,x,y,z])=>{
    const b=document.createElement('button');b.className='beacon';b.setAttribute('aria-label','Xem riêng '+componentNames[i].toLowerCase());
    b.style.setProperty('--tone',shades[i]);b.style.setProperty('--delay',(-i*.3)+'s');
    b.innerHTML='<span>'+componentNames[i]+'</span>';b.dataset.isolate=i;axis.append(b);
    return {b,i,pos:new T.Vector3(x,y,z)}
 });
 // Fit from actual geometry, including the offsets of the lifted TFT and PCB.
 let pieces=[],routeWires,rack;
 const pace=window.M1Motion;
 let wireView=-1,unplug=0;
 const callouts=window.M1Callouts(T,axis,value=>{focusCables(value);sync();update()});
 let selectedDetail=-1,traceView=null;
 const traces=document.createElement('div');
 traces.className='tracePoints';traces.hidden=true;axis.append(traces);
 function cores([name,end,n]){
   if(end===undefined)return [];
   return pieces.filter(p=>p.m.name===name&&(!n||p.m.geometry.parameters.tubularSegments===n))
     .map(({m})=>'#'+m.material.color.getHex().toString(16).padStart(6,'0'));
 }
 function trace(key,end,wire){
   restoreDetail();
   // Draw in the existing stage so zoom, drag, keyboard and reset remain available.
   const cfg=window.M1Circuits,counts={};
   for(const p of pieces){
     const {m}=p;
     if(cfg.visible(key,p)&&cfg.strand(key,p,wire,counts))continue;
     masking.push({m,material:m.material,castShadow:m.castShadow,visible:m.visible,renderOrder:m.renderOrder});
     m.visible=false;
   }
   groups.forEach(g=>g.visible=true);
   const pair=cfg.anchors(key,pieces,T,wire);
   traceView={...pair,key,end,wire};
   traces.innerHTML=pair.ends.map((name,i)=>'<button type="button" data-socket="'+(i+1)+'">'+text(name)+'</button>').join('');
   traces.hidden=false;
   spinning=false;tween=null;frameBox=null;lastLayout='';reset();resize()
 }
 traces.addEventListener('click',ev=>{
   const b=ev.target.closest('[data-socket]');
   if(b)find('[data-end="'+b.dataset.socket+'"]')?.click()
 });
 function traceLabels(guard){
   const {end,a,b}=traceView;
   traces.hidden=spinning||!labels||!!drag?.moved;
   if(traces.hidden)return;
   const marks=[a,b].map(p=>p.clone().project(camera));
   const swap=marks[0].y<marks[1].y;
   for(const [i,btn] of [...traces.children].entries()){
     const x=(1+marks[i].x)*w/2,y=(1-marks[i].y)*h/2;
     btn.hidden=end>0&&end!==i+1||x<0||x>w-guard||y<0||y>h;
     if(btn.hidden)continue;
     const up=end?true:i===+swap;
     const cx=Math.max(btn.offsetWidth/2+3,Math.min(w-guard-btn.offsetWidth/2-3,x));
     const cy=up?17:h-17;
     btn.style.left=cx+'px';btn.style.top=cy+'px';
     const dx=x-cx,dy=y-cy;
     btn.style.setProperty('--angle',Math.atan2(dy,dx)+'rad');
     btn.style.setProperty('--length',Math.hypot(dx,dy)+'px');
   }
 }
 const rackSelect=document.createElement('select');
 rackSelect.id='wirePick';rackSelect.hidden=true;
 rackSelect.setAttribute('aria-label','Phóng to nhóm dây hoặc trở về máy');
 bar.insertBefore(rackSelect,slider);
 const note=document.createElement('div');note.className='rackNote';note.hidden=true;
 stage.append(note);
 function focusCables(value,adjust=true){
   wireView=value;rackSelect.value=String(value);
   camera.layers.set(value<0?0:value>=6?value+2:value+1);
   stage.classList.toggle('wireFocus',value>=0);
   stage.classList.toggle('groupFocus',value>=7);
   frameBox=null;lastLayout='';
   if(adjust){spinning=false;zoom=1;tween=null;yaw=value<0?.09:.065;pitch=value<0?.14:.105}
   if(value>=0){
     const pair=value===7?['Cụm ép','Chọn tên chi tiết để xem ảnh và cách lắp.']:
       value===8?['Hộp điều khiển và mạch đọc','Chọn một bo để xem thông số và đầu nối.']:
       value===6?['Dây mạch','Chọn tên từng bó dây để nhìn rõ hai đầu nối.']:rack.kinds[value].slice(1);
     note.innerHTML='<button type="button" aria-label="Về mô hình tách lớp">← Toàn cảnh</button><b>'+pair[0]+'</b><span>'+pair[1]+'</span>';
     if(value!==7)note.innerHTML+='<button type="button" data-circuit="'+(['fsr','imu','load','idc','tft','hx'][value]||'esp')+'">Soi mạch →</button>';
   }
   note.hidden=value<0;
 }
 note.addEventListener('click',e=>{if(e.target.closest('button:not([data-circuit])')){focusCables(-1);sync();update()}});
 rackSelect.addEventListener('change',()=>{focusCables(+rackSelect.value);sync();update()});
 key('detach').title='Tách riêng các dây khỏi giắc hoặc nối lại để theo dõi đường đi';
 scene.traverse(m=>{if(m.isLight)m.layers.enableAll()});
 
 function measureParts(){
   pieces=window.rigM1(model,isNov).map(({m,i,rig})=>{
   const g=groups[i];
   if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
   const a=m.geometry.boundingBox;m.updateMatrix();const corners=[];
   for(const x of [a.min.x,a.max.x])for(const y of [a.min.y,a.max.y])for(const z of [a.min.z,a.max.z])
    corners.push(new T.Vector3(x,y,z).applyMatrix4(m.matrix));
   return {g,i,m,rig,baseX:m.position.x,baseY:m.position.y,baseZ:m.position.z,angle:m.rotation.y,corners};
   });
   routeWires=window.linkM1Wires(T,pieces);
   rack=window.M1CableRack(T,pieces,scene);
   // Layers 1–6 and 8 belong to the leads. The remaining two shelves
   // contain only solid parts, projected from this same model.
   for(const p of pieces)if(p.branch===undefined)p.m.layers.enable(p.i<=4||p.rig==='imu'?9:10);
   rackSelect.innerHTML='<option value="-1">Soi từng dây</option><option value="6">Tất cả dây</option>'+rack.kinds.map(([name],i)=>'<option value="'+i+'">'+name+'</option>').join('');
 }
 measureParts();
 let bolt=null,boltMode=false,boltParts=[],boltLabels=[],boltStep=0,boltTarget=0;
 function leaveBolt(){
   boltMode=false;boltStep=boltTarget=0;
   if(bolt)bolt.visible=false;
   boltLabels.forEach(l=>l.tag.hidden=true);
   model.visible=true;stage.classList.remove('boltMode')
 }
 function viewBolt(){
   if(!bolt){
     bolt=window.makeBolt(T);finishes(bolt);scene.add(bolt);
     const names={nut:'Đai ốc',nutWasher:'Vòng đệm',plate:'Tấm ép',stopWasher:'Vòng chặn',sleeve:'Ống PETG',base:'Đế mica',bolt:'Bu lông M5'};
     const captured=new Set();
     for(const m of bolt.children){
       m.geometry.computeBoundingBox();const a=m.geometry.boundingBox,corners=[];m.updateMatrix();
       for(const x of [a.min.x,a.max.x])for(const y of [a.min.y,a.max.y])for(const z of [a.min.z,a.max.z])
         corners.push(new T.Vector3(x,y,z).applyMatrix4(m.matrix));
       boltParts.push({g:bolt,m,baseY:m.position.y,corners});
       const k=m.userData.kind;
       if(!captured.has(k)){
         captured.add(k);
         const tag=document.createElement('span');tag.className='boltTag';tag.textContent=names[k];tag.hidden=true;axis.append(tag);
         const center=new T.Vector3();for(const c of corners)center.add(c);center.multiplyScalar(.125);
         const west=['nut','plate','sleeve','bolt'].includes(k);tag.classList.toggle('west',west);
         boltLabels.push({tag,center,m,baseY:m.position.y,west})
       }
     }
   }
   boltMode=true;bolt.visible=true;model.visible=false;
   stage.classList.add('boltMode');pitch=.21;yaw=.55;zoom=1;tween=null;
   sync();resize();update()
 }
 function splitBolt(){
   if(!boltMode)return;
   boltTarget=1-boltTarget;if(reduced.matches)boltStep=boltTarget;
   toAngle(.48,.15,boltTarget?1.1:.48);zoom=1;spinning=false;sync();update();
   return boltTarget===1
 }
 function revise(nov) {
   clock=0;
   leaveBolt();
   if(!models[+nov]){
     const rig=window.makeM1(T,true);rig.add(window.makeController(T,true));window.enrichM1?.(T,rig,true);finishes(rig);models[1]=rig
   }
   clearLayers();rack.dispose();routeWires(window.m1Pose(1));lastLayout="";pieces.forEach(p=>{p.m.position.set(p.baseX,p.baseY,p.baseZ);p.m.rotation.y=p.angle;p.m.visible=true});isNov=nov;scene.remove(model);model=models[+nov];groups=model.children;scene.add(model);
   pins[2].pos.y=nov?13.25:19;pins[3].pos.y=nov?26.55:33;
   pins[1].pos.set(nov?-47:-49,nov?26:34,nov?42:49);
   pins[4].pos.y=nov?32:41;
   groups.forEach((g,i)=>g.visible=i!==6||isWhole);
   measureParts();sync();update()
 }

 // The analysis view reads Table 6 only. The monitor gets the same frame as the chart.
 const meter=find('#live3D'),origin=find('#liveOrigin'),values=Array.from(find('#liveForces').children);
 let stationMode=false,lastFrame=null,previousPaint='';
 const loadPanel=find('#loadPanel'),selector=find('#peakId'),rows=SAMPLE_TN03.rows;
 let current=2;
 selector.innerHTML=rows.map((r,i)=>'<option value="'+i+'">'+r.id+'</option>').join('');
 const arrowRoot=new T.Group();scene.add(arrowRoot);arrowRoot.visible=false;
 const arrows=[0xffad45,0x2ef4d4,0x9feaff].map((tint,i)=>{
   const root=new T.Group();root.position.set(i===2?0:i?13:-13,i===2?38:28.2,i===2?0:26.5);root.visible=false;arrowRoot.add(root);
   const mat=new T.MeshStandardMaterial({color:tint,metalness:.23,roughness:.31,emissive:tint,emissiveIntensity:.5});
   const shaft=new T.Mesh(new T.CylinderGeometry(2.35,2.35,1,30),mat);
   const tip=new T.Mesh(new T.CylinderGeometry(0,5.5,1,32),mat);tip.rotation.z=Math.PI;
   const disk=new T.Mesh(new T.TorusGeometry(7.2,.52,7,50),new T.MeshBasicMaterial({color:tint,side:T.DoubleSide}));
   disk.rotation.x=-Math.PI/2;root.add(shaft,tip,disk);
   return {root,shaft,tip,set(n){
     root.visible=n>0;if(!root.visible)return;
     const length=n*1.04,head=Math.min(length*.58,11.5);
     tip.scale.set(Math.min(1,head/7),head,Math.min(1,head/7));tip.position.y=head/2;
     shaft.scale.y=length-head;shaft.position.y=head+(length-head)/2
   }}
 });
 // Labels follow the actual load paths over the two receiving pads. Keep
 // the names on the instrument's own axes, including in a rear view.
 const forceMap=document.createElement('div');
 forceMap.className='forceMap';forceMap.hidden=true;
 forceMap.setAttribute('aria-hidden','true');
 forceMap.innerHTML='<svg width="100%" height="100%"></svg>';
 axis.append(forceMap);
 const leaders=forceMap.firstElementChild;
 const forceLabels=['F₁ · Gối trái','F₂ · Gối phải','Tổng lực'].map((name,i)=>{
   const tone=['#ffc46a','#59ffe0','#a3e7ff'][i];
   const tag=document.createElement('div');tag.className='loadTag';
   tag.style.setProperty('--path-color',tone);
   tag.innerHTML='<strong>'+name+'</strong><b></b><small></small>';forceMap.append(tag);
   const path=document.createElementNS('http://www.w3.org/2000/svg','path');
   path.setAttribute('stroke',tone);leaders.append(path);
   const end=document.createElementNS(path.namespaceURI,'circle');
   end.setAttribute('r','3');end.setAttribute('fill',tone);leaders.append(end);
   return {tag,path,end,point:new T.Vector3()}
 });
 const legend=find('.forceLegend');
 legend.insertAdjacentHTML('afterend','<div class="resultant"><span>F₁</span><div><i></i></div><span>F₂</span></div>');
 const ruler=find('.resultant');
 const choose=find('.measureMode');
 choose.querySelector('b').textContent='Bảng 6 · '+rows.length+' đỉnh';
 const loadGuide=document.createElement('span');
 loadGuide.className='loadGuide';forceMap.append(loadGuide);
 const explanation=document.createElement('div');explanation.className='loadReading';meter.append(explanation);
 function setForceLabels(row,mono,gain){
   forceMap.hidden=!row;
   if(!row)return;
   const sum=mono?row[0]:row[0]+row[1];
   forceMap.classList.toggle('singleLoad',!!mono);
   loadGuide.textContent=stationMode?'Chiều dài hai mũi tên cùng tỉ lệ với lực':'Hai mũi tên cùng tỉ lệ · ◇ Hợp lực quy đổi';
   if(mono)loadGuide.textContent='Một kênh · Chỉ đo tổng lực';
   forceLabels.forEach(({tag,path,end,point},i)=>{
     const show=mono?i===2:i!==2;
     tag.hidden=!show;path.style.display=end.style.display=show?'':'none';
     if(!show)return;
     const n=mono?sum:row[i];
     tag.querySelector('b').textContent=fmt(n)+' N';
     tag.querySelector('small').textContent=mono?'':fmt(n*100/sum,1)+'%';
     tag.style.setProperty('--share',mono?'0%':n*100/sum+'%');
     point.copy(arrows[i].root.position);
     point.y+=n*gain*1.04;
   })
 }
 // In a side view the pads project to one spot. Fan the two glyphs
 // along the pads only (z). Both measured x positions, the marker rings
 // and the arrow lengths stay fixed. The pads are 21 mm deep.
 function alignForceGlyphs(){
   const facing=Math.cos(yaw);
   const fan=Math.max(0,1-Math.abs(facing)/.61)*Math.sin(yaw)*(facing<0?-1:1);
   for(let i=0;i<2;i++){
     const d=(i?-1:1)*8.4*fan;
     arrows[i].shaft.position.z=arrows[i].tip.position.z=d;
     forceLabels[i].point.z=arrows[i].root.position.z+d;
   }
 }
 function projectForces(){
   if(forceMap.hidden)return;
   const compact=w<560,margin=compact?8:14;
   const mid=w/2-(compact?12:18),dx=Math.min(w*.263,Math.max(145,h*.53));
   const reverse=Math.cos(yaw)<0;
   const v=new T.Vector3();
   for(const [i,{tag,path,end,point}] of forceLabels.entries()){
     if(tag.hidden)continue;
     v.copy(point).project(camera);
     const x=(1+v.x)*w/2,y=(1-v.y)*h/2;
     const side=(i===2?-1:(i?1:-1)*(reverse?-1:1));
     const bw=tag.offsetWidth,bh=tag.offsetHeight;
     const left=Math.max(margin,Math.min(mid+dx*side-bw/2,w-bw-margin-(compact?8:45)));
     const up=compact||h<250;
     const top=stationMode&&compact&&!loadGuide.offsetHeight?6:up?Math.max(3,Math.min(32,h*.10)):Math.max(23,Math.min(h*.3,y-bh-26));
     tag.style.transform='translate('+Math.round(left)+'px,'+Math.round(top)+'px)';
     const on=x>0&&x<w&&y>0&&y<h;
     end.style.display=path.style.display=on?'':'none';
     if(!on)continue;
     const vertical=up||Math.abs(x-left-bw/2)<bw*.62;
     const sx=left+(vertical?bw*.5:side>0?0:bw),sy=top+(vertical?bh:bh*.58);
     path.setAttribute('d','M'+sx+','+sy+(vertical?'V'+(sy+Math.max(5,(y-sy)*.34)):'H'+(sx+(x-sx)*.55))+'L'+x+','+y);
     end.setAttribute('cx',x);end.setAttribute('cy',y);
   }
 }
 function offsetWords(e){
   return Math.abs(e)<.005?'Hợp lực ở tâm':'Lệch '+(e<0?'trái ':'phải ')+signed(e)+' mm';
 }
 let saved=[];
 const ghost=new T.MeshStandardMaterial({color:0x63c8fc,transparent:true,opacity:.075,roughness:.32,depthWrite:false});
 const shade=new T.MeshStandardMaterial({color:0x6c8db8,transparent:true,opacity:.24,roughness:.74,depthWrite:false});
 // Highlight a small part in place, or fit only its matching meshes. Never
 // edit the shared materials. Restore both visibility and shadow state on exit.
 const dimmed=new T.MeshBasicMaterial({color:0x75afcd,opacity:.078,transparent:true,depthWrite:false,side:T.DoubleSide});
 let masking=[],soloDetail=false,hiddenBase=[];
 function restoreDetail(){
   selectedDetail=-1;
   if(!masking.length)return;
   for(const {m,material,castShadow,visible,renderOrder} of masking){
     Object.assign(m,{material,castShadow,visible,renderOrder})
   }
   masking=[];soloDetail=false;frameBox=null
 }
 function detail(j,alone=false){
   restoreDetail();
   if(isolated<0||boltMode)return false;
   const list=isolated===5?groups[5].children.concat(groups[0].children.filter(m=>m.userData.readerSupport)):groups[isolated].children;
   const item=window.M1_DETAILS?.[isolated]?.[j];
   if(item){
     const re=new RegExp(item.match,'i');
     const keep=list.filter(m=>re.test(m.name)&&m.visible);
     if(!keep.length){update();return false}
     selectedDetail=j;soloDetail=alone;
     for(const m of list){
       if(keep.includes(m))continue;
       masking.push({m,material:m.material,castShadow:m.castShadow,visible:m.visible,renderOrder:m.renderOrder});
       if(alone)m.visible=false;
       else {m.material=dimmed;m.castShadow=false;m.renderOrder=-3}
     }
   }
   frameBox=null;zoom=1;spin(false);return true
 }
 function clearLayers(){
   magnifying=false;
   syncPan(true);
   traceView=null;stage.classList.remove('tracing');traces.hidden=true;
   if(wireView>=0)focusCables(-1,false);
   rack.restore();lastLayout='';
   restoreDetail();
   for(const m of hiddenBase)m.visible=true;
   hiddenBase=[];
   setForceLabels(null);stationMode=false;previousPaint='';meter.hidden=true;meter.dataset.state='idle';meter.dataset.count='0';
   stage.classList.remove('monitor3D');
   for(const a of arrows)a.set(0);
   for(const [m,mat,c] of saved){m.material=mat;m.castShadow=c}
   saved=[];xray=false;loadMode=false;loadPanel.hidden=true;
   arrowRoot.visible=false;stage.classList.remove('loads');
 }
 function fade(load){
   for(const {m,g} of pieces){
     const n=groups.indexOf(g);
     if(n===3||n===4||(load&&[1,5].includes(n))){
       saved.push([m,m.material,m.castShadow]);m.material=n===1||n===5?shade:ghost;m.castShadow=false
     }
   }
 }
 function loadPeak(i){
   current=+i;const r=rows[current];selector.value=String(current);
   arrows[0].set(r.f1);arrows[1].set(r.f2);
   for(const b of loadPanel.querySelectorAll('[data-r]'))b.setAttribute('aria-pressed',String(+b.dataset.r===current));
   setForceLabels([r.f1,r.f2],false,1);
   ruler.style.setProperty('--offset',(50+r.e/13*50)+'%');
   ruler.querySelector('i').textContent='Tâm';
   const report=find('#shiftTotal');
   report.innerHTML='<b>Tổng '+fmt(r.total)+' N</b> · '+offsetWords(r.e);
   report.title='Hợp lực quy đổi trên trục hai gối, cách tâm mỗi bên 13 mm. Không phải vị trí bàn tay.';
   find('#forceA').textContent='F₁  '+fmt(r.f1)+' N';find('#forceB').textContent='F₂  '+fmt(r.f2)+' N';
   update()
 }
 selector.onchange=()=>loadPeak(selector.value);
 for(const b of loadPanel.querySelectorAll('[data-r]'))b.onclick=()=>loadPeak(b.dataset.r);
 function livePaint(){
   if(!stationMode)return;
   const {r,mono,status,source}=lastFrame||{status:'waiting',source:'M1'};
   const t=r?(r.luc_N??(r.f1+r.f2)):0;
   const row=mono?[t]:[r?.f1??0,r?.f2??0];
   const ok=status==='active'&&r;
   const positive=ok&&t>=1&&row.every(a=>Number.isFinite(a)&&a>=0);
   const badge={stale:'Mất tín hiệu',stopped:'Đã dừng',waiting:'Chờ dữ liệu',paused:'Tạm dừng'}[status]||source;
   const chart=ok?(mono?['Tổng '+fmt(t)+' N','']:['F₁  '+fmt(row[0])+' N','F₂  '+fmt(row[1])+' N']):['',''];
   const tag=JSON.stringify([mono,status,badge,chart,!!positive]);
   if(tag===previousPaint)return;
   previousPaint=tag;meter.dataset.state=status;meter.dataset.single=String(!!mono);
   meter.dataset.count=positive?String(row.filter(x=>x>0).length):'0';
   origin.textContent=badge;origin.dataset.play=String(!!source&&source.startsWith('Phát lại'));
   for(let i=0;i<2;i++){values[i].textContent=chart[i];values[i].hidden=!chart[i]}
   // Both arrows share the same gain. Beyond the visible scale, reduce both proportionally.
   const gain=positive?Math.min(1,65/Math.max(1,...row)):0;
   arrows[0].set(positive&&!mono?row[0]*gain:0);
   arrows[1].set(positive&&!mono?row[1]*gain:0);
   arrows[2].set(positive&&mono?t*gain:0);
   setForceLabels(positive?row:null,mono,gain);
   const e=positive&&!mono?(r.e??13*(row[1]-row[0])/t):null;
   explanation.textContent=positive?(mono?'Chưa có số đo riêng từng gối':'Tổng '+fmt(t)+' N · '+offsetWords(e)):ok?'Chưa đủ lực để tính độ lệch':'';
   meter.classList.toggle('readout',!!positive);
   arrowRoot.visible=!!positive;update()
 }
 function station(force){
   if(isolated>=0||route!=='theo-doi')return;
   if(stationMode){if(force)return livePaint();clearLayers();isWhole=true;return explode(false,true)}
   clearLayers();stationMode=loadMode=true;mode=move=target=0;spinning=moving=isWhole=false;zoom=1;
   meter.hidden=false;stage.classList.add('monitor3D');
   fade(true);sync();livePaint();toAngle(.055,.245,.6)
 }
 function telemetry(payload,open){
   lastFrame=payload;
   if(open&&!stationMode)station(true);
   if(stationMode)livePaint()
 }
 function viewLoads(){
   if(route==='theo-doi')return station(false);
   if(isNov||isolated>=0||route==='theo-doi')return;
   if(loadMode){clearLayers();isWhole=true;return explode(false,true)}
   clearLayers();loadMode=true;mode=move=target=0;spinning=moving=isWhole=false;zoom=1;
   arrowRoot.visible=true;loadPanel.hidden=false;stage.classList.add('loads');
   fade(true);loadPeak(current);sync();toAngle(.055,.245,.8)
 }
 function through(){
   if(loadMode||isolated>=0)return;
   syncPan(true);
   if(xray){clearLayers()}
   else{rack.restore();lastLayout='';fade(false);xray=true}
   sync();update()
 }
 const clamp=n=>Math.max(0,Math.min(1,n)),ease=u=>{u=clamp(u);return u*u*(3-2*u)};
 const turnHud=document.createElement("div");
 turnHud.className="turnHud";turnHud.innerHTML='<button type="button" data-yaw="-1" aria-label="Xoay trái 30 độ" title="Xoay trái 30°">'+icon("ChevronLeft")+'</button><output>0°</output><button type="button" data-yaw="1" aria-label="Xoay phải 30 độ" title="Xoay phải 30°">'+icon("ChevronRight")+'</button>';
 stage.append(turnHud);
 turnHud.addEventListener('click',e=>{
   const b=e.target.closest('[data-yaw]');if(!b)return;
   spin(false);tween=null;yaw+=Number(b.dataset.yaw)*Math.PI/6;update()
 });
 const phaseText=find('#phaseText');
 let lastLayout='',frameBox;
 function layout(){
   const a=isolated<0&&!boltMode?move:0;
   // The final fifth of the slider pulls the exposed harness free. Reverse it
   // on assembly so the plugs are seated before closing the housing.
   const t=pace.pose(a);
   unplug=loadMode||!isWhole?0:clamp((a-pace.joint)/(1-pace.joint));
   ground.visible=isolated<0&&pitch>0&&!boltMode&&!traceView&&a<.09;
   ground.position.set(0,-13,0);ground.scale.x=.69;
   ground.material.opacity=.86*ease(pitch/.15)*(1-ease(a/.09));
   contact.visible=ground.visible&&isWhole;
   const key=[traceView?.key,traceView?.end,traceView?.wire,isNov,isWhole,isolated,a,boltMode,boltStep,loadMode,target,unplug,wireView,moving].join('/');
   if(key===lastLayout)return;
   lastLayout=key;frameBox=null;
   rack.restore();
   const pose=window.m1Pose(t,isWhole);
   pace.align(t,pose,isNov);
   if(unplug)pace.placeBoards(pose,a);
   groups[6].visible=Boolean(traceView)||(isolated<0?isWhole:isolated===6);

   pace.apply(pieces,pose,t,isNov);
   routeWires(pose);
   rack.spread(unplug,unplug?pace.cables(a):null);
   const free=unplug===1;
   const showPick=free&&!moving;
   rackSelect.hidden=!showPick;
   stage.classList.toggle('cableFree',showPick);
   const state=pace.controls(a,target,moving);
   stage.dataset.wires=free?'detached':unplug?(state.paused?'paused':'moving'):'connected';
   const cab=find('[data-do=detach]');
   cab.setAttribute('aria-pressed',String(free));
   cab.querySelector('span').textContent=state.connect?'Nối dây':'Tách dây';
   cab.hidden=boltMode||isolated>=0||loadMode;
   
   if(boltMode)pace.applyBolt(boltParts,boltStep);
   slider.value=Math.round(move*1000);
   const phase=pace.phase(a,target);
   const label=!a?'Đã ráp':free?'Đã tách dây':a===pace.joint&&!moving?'Dây đã nối':phase.label;
   const active=phase.group;
   stage.dataset.phase=boltMode?pace.boltPhase(boltStep,boltTarget).rig:!a?'assembled':free?'tray':phase.rig;
   if(phaseText.dataset.step!==String(active)||a>0&&a<1&&!rail.querySelector('.currentPart')){
     phaseText.dataset.step=active;
     const focus=active;
     phaseText.style.setProperty('--step-color',shades[focus]);
     for(const b of rail.querySelectorAll('[data-isolate]'))b.classList.toggle('currentPart',Number(b.dataset.isolate)===focus&&a>.00001&&a<.99999);
   }
   if(!a||a===1||a===pace.joint)rail.querySelector('.currentPart')?.classList.remove('currentPart');
   phaseText.textContent=label;
   phaseText.title=state.paused?state.title:label;
   slider.setAttribute('aria-valuetext',state.paused?label+' · '+state.title:label);
 }
 // Cache the swept envelope for detail views, lighting and depth. A full
 // device view also needs its actual footprint for the chosen bearing.
 function envelope(parts){
   if(frameBox&&frameBox.pitch===pitch)return frameBox;
   let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity,z0=Infinity,z1=-Infinity;
   function visit(fn){
     for(const p of parts){
       const {g,m}=p;
       if(!g.visible||!m.visible||!camera.layers.test(m.layers))continue;
       const dx=g.position.x+(boltMode?0:m.position.x-p.baseX),dy=g.position.y+m.position.y-p.baseY,dz=g.position.z+(boltMode?0:m.position.z-p.baseZ);
       for(const v of p.corners)fn(v.x+dx,v.y+dy,v.z+dz);
     }
     if(loadMode)for(const x of [-13,13])fn(x,110,26.5)
   }
   visit((x,y,z)=>{
     x0=Math.min(x0,x);x1=Math.max(x1,x);
     y0=Math.min(y0,y);y1=Math.max(y1,y);
     z0=Math.min(z0,z);z1=Math.max(z1,z);
   });
   if(!Number.isFinite(x0))return null;
   const centre=new T.Vector3((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
   const extent=.5*Math.hypot(x1-x0,y1-y0,z1-z0);
   const align=boltMode||(isolated===0&&!soloDetail)||(!isWhole&&isolated<0);
   const x=align?0:(x0+x1)/2,z=align?0:(z0+z1)/2;
   let radius=1,lo=Infinity,hi=-Infinity;
   const cos=Math.cos(pitch),sin=Math.abs(Math.sin(pitch));
   visit((u,y,v)=>{
     const r=Math.hypot(u-x,v-z);
     radius=Math.max(radius,r);lo=Math.min(lo,y*cos-r*sin);hi=Math.max(hi,y*cos+r*sin);
   });
   return frameBox={x,z,radius,lo,hi,pitch,centre,extent,visit};
 }
 // Project the measured local corners, including the current flexing leads.
 // This avoids sizing the top view for an imaginary full circle of wires.
 function footprint(bounds,azimuth){
   let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity;
   const sa=Math.sin(azimuth),ca=Math.cos(azimuth),sb=Math.sin(pitch),cb=Math.cos(pitch);
   bounds.visit((x,y,z)=>{
     const u=x*ca-z*sa,v=y*cb-(x*sa+z*ca)*sb;
     l=Math.min(l,u);r=Math.max(r,u);b=Math.min(b,v);t=Math.max(t,v)
   });
   return {l,r,b,t}
 }
 // Smoothly switch between width and height limits, staying inside both.
 // This is continuous even at the point where the longer dimension swaps.
 function fittedScale(width,height,spaceX,spaceY){
   return .957/Math.pow((width/spaceX)**14+(height/spaceY)**14,1/14)
 }
 let orbitMix=0,steadyScale=0;
 function orbitSize(bounds){
   if(bounds.orbit)return bounds.orbit;
   // Sample only on entering a fixed-pitch turntable pose. The small
   // angular allowance covers the space between two adjacent samples.
   let width=0,height=0;
   const n=24;
   for(let i=0;i<n;i++){
     const {l,r,b,t}=footprint(bounds,i*2*Math.PI/n);
     width=Math.max(width,r-l);height=Math.max(height,t-b)
   }
   const extra=2*bounds.radius*(1-Math.cos(Math.PI/n));
   return bounds.orbit={width:width+extra,height:height+extra*Math.abs(Math.sin(pitch))}
 }
 // A second, fixed view of an actual screw. Both cameras share the same
 // scene, including thread travel, occlusion and the machined witness mark.
 const macro=new T.OrthographicCamera(-1,1,1,-1,1,78);
 const automatic=document.createElement('div');
 automatic.className='fastenerView';automatic.hidden=true;axis.append(automatic);
 // The renderer's viewport and scissor APIs both take CSS pixels. Three
 // converts to drawing-buffer pixels, including fractional display scales.
 function inset(view,left,bottom,side){
   ren.setScissorTest(true);
   try{
     ren.setViewport(left,bottom,side,side);ren.setScissor(left,bottom,side,side);
     ren.setClearColor(0x10263d,1);
     ren.render(scene,view)
   }finally{
     ren.setClearColor(0,0);ren.setScissorTest(false);
     ren.setViewport(0,0,w,h);ren.setScissor(0,0,w,h)
   }
 }
 // Manual inspection shares the main scene, layers, light and cached
 // shadow map. The tiny camera sees the same rays at 3× the pixel density.
 const lensButton=key('loupe'),lensCamera=new T.OrthographicCamera();
 const normalLabel=canvas.getAttribute?.('aria-label');
 const lens=document.createElement('div');
 lens.className='m1Loupe';lens.hidden=true;lens.setAttribute('aria-hidden','true');
 lens.style.cssText='position:absolute;inset:0;pointer-events:none';
 lens.innerHTML='<svg class="loupeLead" width="100%" height="100%" style="position:absolute;inset:0" fill="none" stroke="#8af7e4"><path stroke-width="1" stroke-dasharray="4 3"/><circle r="11" stroke-width="1.6"/></svg><div class="loupePanel" style="position:absolute"><span class="loupeBadge">3×</span></div>';
 axis.append(lens);
 const panel=lens.querySelector('.loupePanel'),line=lens.querySelector('path'),ring=lens.querySelector('circle');
 let magnifying=false,aim=null,lensRight=true,lastTap=null;
 function lensAvailable(){
   return !!lensButton&&route==='cau-tao'&&!loadMode&&!boltMode&&!lost&&!stage.classList.contains('epActive')
 }
 function syncLens(){
   if(!lensButton)return;
   lensButton.hidden=!lensAvailable();
   if(lensButton.hidden||spinning||moving||pan.on)magnifying=false;
   lensButton.setAttribute('aria-pressed',String(magnifying));
   stage.classList.toggle('magnifying',magnifying);
   if(!magnifying){lens.hidden=true;aim=lastTap=null}
   const label=magnifying?
     'Kính lúp 3 lần. Di chuột hoặc kéo một ngón để soi. Chạm hai lần để chọn. Dùng phím mũi tên, giữ Shift để đi nhanh. Enter chọn chi tiết. Escape tắt kính.':normalLabel;
   if(label&&canvas.getAttribute?.('aria-label')!==label)canvas.setAttribute('aria-label',label)
 }
 function toggleLens(){
   if(!lensAvailable())return false;
   magnifying=!magnifying;
   if(magnifying){
     moving=spinning=pan.on=false;tween=null;clock=0;
     automatic.hidden=true;aim=null;
     canvas.focus({preventScroll:true})
   }
   sync();update();return magnifying
 }
 function aimAt({x,y}){
   if(!w||!h)return;
   aim={u:clamp(x/w),v:clamp(y/h)}
 }
 function initialAim(){
   // The centre of the separated model is often empty. Start on a real,
   // visible surface near the head unit or near the selected detail.
   const x=pan.cx*(isWhole&&isolated<0&&wireView<0&&!traceView ? .56:1);
   const y=pan.cy,pt=new T.Vector3();
   let best=Infinity;
   aimAt({x,y});
   for(const {m,g} of pieces){
     if(!g.visible||!m.visible||m.material===dimmed||!camera.layers.test(m.layers))continue;
     const pos=m.geometry.attributes.position;
     for(let j=0;j<pos.count;j+=Math.ceil(pos.count/6)){
       pt.fromBufferAttribute(pos,j).applyMatrix4(m.matrixWorld).project(camera);
       const px=(1+pt.x)*w/2,py=(1-pt.y)*h/2;
       if(px<8||px>w-8||py<8||py>h-8)continue;
       const cost=(x-px)**2+(y-py)**2;
       if(cost<best){best=cost;aimAt({x:px,y:py})}
     }
   }
 }
 function drawLens(guard){
   const room=w-guard,pad=w<490?7:11;
   const side=Math.floor(Math.min(258,w*.32,h*.54,(room-2*pad-40)/2));
   lens.hidden=!!pinch||side<42;
   if(lens.hidden)return;
   if(aim?.world){
     const p=aim.world.project(camera);
     aim=Math.abs(p.x)<=1&&Math.abs(p.y)<=1?{u:(1+p.x)/2,v:(1-p.y)/2}:null
   }
   if(!aim)initialAim();
   const x=aim.u*w,y=aim.v*h;
   if(x<room*.44)lensRight=true;
   if(x>room*.56)lensRight=false;
   const left=lensRight?room-pad-side:pad,bottom=h-pad-side;
   const ux=(camera.right-camera.left)/w,uy=(camera.top-camera.bottom)/h;
   const cx=camera.left+x*ux,cy=camera.top-y*uy,r=side/6;
   lensCamera.copy(camera,false);
   Object.assign(lensCamera,{left:cx-r*ux,right:cx+r*ux,top:cy+r*uy,bottom:cy-r*uy});
   lensCamera.updateProjectionMatrix();
   inset(lensCamera,left,bottom,side);
   Object.assign(panel.style,{left:left+'px',top:pad+'px',width:side+'px',height:side+'px'});
   const dx=left+side/2-x,dy=pad+side/2-y;
   const a=13/Math.hypot(dx,dy),b=1-(side/2+1)/Math.max(Math.abs(dx),Math.abs(dy));
   line.setAttribute('d',b>a?'M'+(x+a*dx)+' '+(y+a*dy)+' L'+(x+b*dx)+' '+(y+b*dy):'');
   ring.setAttribute('cx',x);ring.setAttribute('cy',y)
 }
 const seats={
   lowerScrew:['Vít lục giác chìm','Vít dưới đế',6,-2.1,-.28,-.74,.59],
   readerScrew:['Đầu vít mạch đọc','Vít mạch đọc',5.4,2.8,.52,.72,.48],
   upperScrew:['Vít lục giác chìm','Vít tấm ép',6,2.2,-.3,.72,.66],
   nut:['Đai ốc lục giác','Đai ốc và ren',9.8,5.3,-.46,.52,.83]
 };
 function showFastener(space){
   const rig=stage.dataset.phase,seat=seats[rig];
   automatic.hidden=true;
   if(!seat||isolated>=0||boltMode||loadMode||wireView>=0||w<710||h<228||xray||spinning)return;
   const [name,title,span,offset,dx,dy,dz]=seat;
   const part=pieces.find(p=>p.rig===rig&&p.m.name===name&&
     (rig==='readerScrew'?p.baseX>53:p.baseX<0)&&(rig==='lowerScrew'?p.baseZ<0&&p.baseZ>-26:p.baseZ>26));
   if(!part)return;
   const side=Math.floor(Math.min(216,w*.184,h*.48));
   if(space<side+31||Math.abs(part.m.position.y-part.baseY)>span*1.54)return;
   const left=18,bottom=Math.floor((h-side)/2)+8;
   const centre=new T.Vector3(part.baseX,part.baseY+offset,part.baseZ);
   macro.position.set(dx,dy,dz).setLength(39).add(centre);
   macro.lookAt(centre);
   macro.left=macro.bottom=-span;macro.right=macro.top=span;
   macro.updateProjectionMatrix();
   inset(macro,left,bottom,side);
   automatic.style.cssText='left:'+left+'px;bottom:'+bottom+'px;width:'+side+'px;height:'+side+'px';
   automatic.dataset.title=title;automatic.hidden=false
 }
 // A wide exploded set can have large gaps. Only constrain a pan if it
 // takes every visible part outside the inset viewport. Sample real
 // vertices: a diagonal cable's rectangular bounds can be mostly empty.
 function limitPan(parts,mid,top,scale,guard,dock){
   if(!canPan()||(!pan.x&&!pan.y))return;
   const limit=(x,max)=>Math.max(-max,Math.min(max,x));
   const bottom=h-(dock?50:0),right=w-guard;
   pan.x=limit(pan.x,right*.5*(zoom-1));
   pan.y=limit(pan.y,bottom*.5*(zoom-1));
   if(traceView?.end)return; // fitted to one socket, not the entire lead
   const pad=Math.min(42,right*.15,bottom*.15),v=new T.Vector3();
   let best=Infinity,adjustX=0,adjustY=0;
   for(const p of parts){
     const {g,m}=p;
     if(!g.visible||!m.visible||!camera.layers.test(m.layers))continue;
     m.updateMatrix();
     const a=m.geometry.attributes.position,step=Math.max(1,Math.ceil(a.count/16));
     for(let i=0;i<a.count;i+=step){
       v.fromBufferAttribute(a,i).applyMatrix4(m.matrix).add(g.position).applyMatrix4(camera.matrixWorldInverse);
       const x=(v.x-mid)*scale+w/2+pan.x,y=(top-v.y)*scale+h/2+pan.y;
       const sx=x<pad?pad-x:Math.min(0,right-pad-x);
       const sy=y<pad?pad-y:Math.min(0,bottom-pad-y);
       if(!sx&&!sy)return;
       const cost=sx*sx+sy*sy;
       if(cost<best){best=cost;adjustX=sx;adjustY=sy}
     }
   }
   pan.x+=adjustX;pan.y+=adjustY;
 }
 let shadowKey,shadowModel,shadowGhost,shadowDetail,shadowSolo;
 function draw(){
   if(!w||!h||lost)return;
   if(magnifying&&!lensAvailable())syncLens();
   notifyCamera();
   layout();
   const bearing=Math.round(yaw*180/Math.PI);const bearingText=((bearing%360+360)%360)+'°';
   if(turnHud.children[1].textContent!==bearingText)turnHud.children[1].textContent=bearingText;
   const bounds=envelope(boltMode?boltParts:pieces);
   if(!bounds){ren.clear();return}
   const {x,z,radius,lo,hi,centre,extent}=bounds;
   camera.position.set(Math.cos(pitch)*Math.sin(yaw),Math.sin(pitch),Math.cos(pitch)*Math.cos(yaw)).multiplyScalar(1000);
   camera.lookAt(0,0,0);camera.updateMatrixWorld();
   // Restrict depth to the current assembly. This keeps thin foil, board
   // traces and thread faces distinct even with a 16-bit depth buffer.
   const v=centre.clone().applyMatrix4(camera.matrixWorldInverse);
   camera.near=Math.max(1,-v.z-extent-12);camera.far=-v.z+extent+12;
   const dock=w<540&&h>Math.max(w*.80,256)&&stage.classList.contains('sliced')&&
     !boltMode&&!loadMode&&isolated<0;
   stage.classList.toggle('bottomTools',dock);
   if(dock)stage.style.setProperty('--tool-top',(el.offsetTop+h-37)+'px');
   const guard=dock?0:w<540?44:66;
   v.set(x,0,z).applyMatrix4(camera.matrixWorldInverse);
   const split=unplug===1&&wireView<0&&isolated<0;
   const columns=unplug>=.155&&wireView<0&&isolated<0&&Math.cos(yaw)>.95&&Math.abs(pitch)<.34;
   const annotate=!traceView&&labels&&!boltMode&&!loadMode&&(isolated>=0||wireView>=0);
   const singleWire=wireView>=0&&wireView<6;
   const margin=wireView>=6&&annotate?Math.min(152,w*.196):annotate?(singleWire?Math.min(76,w*.038):(w<520?74:Math.min(128,w*.204))+9):0;
   const wide=w>=810;
   const budget=w-guard-(dock?16:0)-2*margin;
   // Keep framing stable across the last frame of detaching the wires.
   const headroom=labels&&wireView<0&&isolated<0?Math.min(h*.19,49)*pace.column(move):0;
   let scale=zoom*Math.min(Math.max(52,budget)/(2*radius+(wireView>=0?12:0)),(h-headroom-(dock?50:0))*(annotate?.89:.975)/(hi-lo));
   let mid=v.x+guard*.5/scale,top=v.y+(lo+hi)/2+(headroom*.5-(dock?22:0))/scale;
   let leftSpace=(w-guard)*.5-radius*scale;
   if(!traceView&&!loadMode&&!boltMode&&isolated<0&&wireView<0){
     const {l,r,b,t}=footprint(bounds,yaw);
     const spaceX=Math.max(52,budget),spaceY=Math.max(52,h-headroom-(dock?50:0));
     let fit=fittedScale(r-l,t-b,spaceX,spaceY);
     if(orbitMix>0){
       if(spinning&&!moving&&!tween){
         const {width,height}=orbitSize(bounds);
         steadyScale=fittedScale(width,height,spaceX,spaceY)
       }
       // Ease back to the local fit when dragging or choosing another view.
       if(steadyScale)fit+=Math.min(0,steadyScale-fit)*ease(orbitMix)
     }
     scale=zoom*fit;
     mid=(l+r)/2+guard*.5/scale;
     top=(b+t)/2+(headroom*.5-(dock?22:0))/scale;
     leftSpace=(w-guard-(r-l)*scale)*.5
   }else if(traceView){
     const {a,b,end}=traceView;
     if(end){
       const c=(end===1?a:b).clone().applyMatrix4(camera.matrixWorldInverse);
       scale=zoom*Math.min(w-guard,h-38)/(traceView.wire>=0?21:39);
       mid=c.x+guard*.5/scale;top=c.y;
     }else{
       // Fit the local route. Keep space above and below for only the two leads.
       scale=zoom*Math.min((w-guard-18)/(2*radius),Math.max(60,h-93)/(hi-lo));
       mid=v.x+guard*.5/scale;
     }
   }
   // Translate the orthographic projection itself, not the canvas. Ray
   // picking, projected forces, label anchors and circuit ends stay aligned.
   pan.cx=(w-guard)*.5;pan.cy=h*.5+(traceView?.end?0:headroom*.5-(dock?22:0));
   limitPan(boltMode?boltParts:pieces,mid,top,scale,guard,dock);
   mid-=pan.x/scale;top+=pan.y/scale;
   const screenBoxes=groups.map(()=>[Infinity,-Infinity,Infinity,-Infinity]);
   if(!magnifying&&!split&&wireView<0&&!boltMode&&labels&&!spinning&&!moving&&!drag?.moved&&!loadMode&&isolated<0&&zoom<=1.5){
     for(const {i,g,m,rig,flex,branch,baseX,baseY,baseZ,corners} of pieces){
       if(!g.visible||!m.visible)continue;
       // Label the body of each group. Detached fasteners have their own
       // occupied rectangles so text cannot cover them or span the stack.
       const loose=flex||(unplug>0&&branch!==undefined)||move>0&&['stud','washer','nut','lowerScrew','upperScrew','imu'].includes(rig);
       const bounds=loose?[Infinity,-Infinity,Infinity,-Infinity]:screenBoxes[i];
       if(loose)screenBoxes.push(bounds);
       for(const p of corners){
         v.set(p.x+m.position.x-baseX,p.y+m.position.y-baseY,p.z+m.position.z-baseZ).applyMatrix4(camera.matrixWorldInverse);
         bounds[0]=Math.min(bounds[0],v.x);bounds[1]=Math.max(bounds[1],v.x);
         bounds[2]=Math.min(bounds[2],v.y);bounds[3]=Math.max(bounds[3],v.y)
       }
     }
   }
   camera.left=mid-w/2/scale;camera.right=mid+w/2/scale;camera.top=top+h/2/scale;camera.bottom=top-h/2/scale;camera.updateProjectionMatrix();
   // Keep the turntable pivot fixed and avoid rerendering all shadow casters
   // during a camera-only move. A new pose or a part selection invalidates it.
   ren.shadowMap.autoUpdate=false;
   if(shadowKey!==lastLayout||shadowModel!==model||shadowGhost!==xray||shadowDetail!==selectedDetail||shadowSolo!==soloDetail){
     fitShadows(bounds);
     ren.shadowMap.needsUpdate=true;shadowKey=lastLayout;shadowModel=model;shadowGhost=xray;shadowDetail=selectedDetail;shadowSolo=soloDetail
   }
   if(loadMode)alignForceGlyphs();
   ren.render(scene,camera);
   if(magnifying)drawLens(guard);
   else showFastener(leftSpace+pan.x);
   if(loadMode)projectForces();
   if(boltMode){
     const placed=[];
     for(const {tag,center,m,baseY,west} of boltLabels){
       v.copy(center);v.y+=m.position.y-baseY;v.project(camera);
       const x=(v.x+1)*w/2,y=(1-v.y)*h/2;
       const len=Math.max(18,Math.min(h*.155,w*.165));
       tag.hidden=boltStep<.995||Math.abs(pitch)>1.25||zoom>1.42||y<10||y>h-9||
         placed.some(([ty,tw])=>tw===west&&Math.abs(y-ty)<24);
       if(tag.hidden)continue;
       placed.push([y,west]);tag.style.top=y+'px';tag.style.left=x+(west?-len:len)+'px';tag.style.setProperty('--stem',len+'px');
     }
   }
   if(magnifying){
     traces.hidden=true;callouts.clear();pins.forEach(p=>p.b.hidden=true);
     return
   }
   if(traceView)traceLabels(guard);
   const withKeys=!traceView&&labels&&!boltMode&&!loadMode&&!spinning&&!moving&&!drag?.moved&&!tween;
   const keyed=withKeys&&callouts.draw({front:Math.cos(yaw)>.95&&Math.abs(pitch)<.34,w,h,camera,pieces,isolated,nov:isNov,wire:wireView,selected:selectedDetail,split:split||columns,ready:split,zoom});
   if(!withKeys)callouts.clear();
   // Place all type and leader lines outside screen-space geometry, even after a drag.
   const rects=screenBoxes.map(([l,r,b,t])=>[(l-mid)*scale+w/2,(r-mid)*scale+w/2,(top-t)*scale+h/2,(top-b)*scale+h/2]);
   const taken=[];
   const allClear=([l,r,t,b])=>![...rects,...taken].some(([x,q,y,z])=>q>l-3&&x<r+3&&z>t-3&&y<b+3);
   // One type edge for each column in the presentation view.
   const edge=columns&&wide?Math.min(...rects.slice(0,5).map(r=>r[0]))-25:null;
   for(const {b,pos,i} of pins){
     const chosen=columns||split ? wide&&i<5 : (move>=pace.joint&&wide)||(isWhole?[4,5,6]:[3,2,5]).includes(i);
     b.hidden=true;
     if(split||keyed||wireView>=0||boltMode||loadMode||!labels||isolated>=0||!chosen||!groups[i].visible||moving||drag?.moved||spinning||zoom>1.5)continue;
     const [l,r,t,d]=rects[i];
     if(!Number.isFinite(l))continue;
     b.hidden=false;
     const bw=b.offsetWidth,bh=b.offsetHeight;
     let fit=false;
     const west=(l+r)<w;
     const midY=Math.min(h-bh/2-2,Math.max(bh/2+2,(d+t)/2));
     for(const left of [west,!west]){
       for(const diff of [0,-22,22,-44,44]){
         const Y=midY+diff;
         if(Y<bh/2+1||Y>h-bh/2-1||Y<t-4||Y>d+4)continue;
         const end=left?l-6:r+6,space=left?end:w-end-((Y/h>.13&&Y/h<.90)?58:10);
         const stem=Math.min(edge!==null&&left&&i<5?end-edge:w>910?57:34,space-bw-6);
         if(stem<5)continue;
         const X=end+(left?-stem:stem);
         const box=[left?X-bw:end,left?end:X+bw,Y-bh/2,Y+bh/2];
         if(!allClear(box))continue;
         b.style.left=X+'px';b.style.top=Y+'px';b.style.setProperty('--link',stem+'px');b.classList.toggle('west',left);
         taken.push(box);fit=true;break;
       }
       if(fit)break
     }
     b.classList.remove('vertical');
     if(!fit&&t>bh+22&&move>=pace.joint&&w>=810){
       const x=(l+r)/2,stem=Math.min(25,t-bh-10),Y=t-stem-6;
       const bounds=[x-bw/2,x+bw/2,Y-bh,t-5];
       if(bounds[0]>=4&&bounds[1]<w-56&&bounds[2]>0&&allClear(bounds)){
         b.classList.remove('west');b.classList.add('vertical');
         b.style.left=x+'px';b.style.top=Y+'px';b.style.setProperty('--link',stem+'px');
         taken.push(bounds);fit=true
       }
     }
     b.hidden=!fit
   }
 }
 function resize(){
   if(lost)return;
   const width=el.clientWidth,height=el.clientHeight;
   if(!width||!height){w=h=0;return}
   // For a fullscreen resize, keep inspecting the same projected feature,
   // even if the new aspect ratio moves the centre of the drawing area.
   if(magnifying&&aim&&w&&h&&!drag&&!pinch&&(width!==w||height!==h)){
     aim.world=new T.Vector3(2*aim.u-1,1-2*aim.v,0).unproject(camera)
   }
   // Extra samples help fine traces at 1×. Bound the work on high-DPI
   // displays and never reallocate the buffer just to change a selection.
   const ratio=Math.min(2,Math.max(window.devicePixelRatio||1,1.25),Math.sqrt(2600000/(width*height)));
   if(w!==width||h!==height||ren.getPixelRatio()!==ratio)ren.setDrawingBufferSize(width,height,ratio);
   w=width;h=height;draw();
 }
 function sync(){
   syncPan();
   syncLens();
   setStatus();
   key('loads').hidden=isNov;
   key('loads').title=route==='theo-doi'?'Hiện hoặc ẩn lực của phiên đo':'So sánh 17 đỉnh đo trên hai gối';
   key('loads').setAttribute('aria-pressed',String(loadMode));
   key('ghost').hidden=loadMode||isolated>=0;
   key('ghost').setAttribute('aria-pressed',String(xray));
   key('labels').hidden=loadMode||boltMode||magnifying;
   stage.classList.toggle('rotating',spinning);
   const cut=isolated<0&&(mode||move>0||moving);
   if(!cut){note.hidden=true;rackSelect.hidden=true}
   stage.classList.toggle('sliced',!!cut);bar.hidden=!cut;rail.hidden=!cut;
   const c=key('motion');c.title=pace.controls(move,target,moving).title;
   c.setAttribute('aria-label',c.title);c.innerHTML=icon(moving?'Pause':'Play');
   const btn=key('spin');btn.setAttribute('aria-pressed',String(spinning));btn.innerHTML=icon(spinning?'Pause':'Orbit')+(spinning?'Dừng xoay':'Xoay 360°');
   key('labels').setAttribute('aria-pressed',String(labels));
 }
 function update(){if(!frame)frame=requestAnimationFrame(animate)}
 function animate(time){
   frame=0;
   if(lost){clock=0;return}
   if(!el.clientWidth||document.hidden||document.querySelector('dialog[open]')){clock=0;if(spinning||moving||tween||boltTarget!==boltStep)update();return}
   // Preserve at least two frames per step when teaching. Returning to
   // the assembled pose follows elapsed time even on a slow projector.
   const elapsed=clock?Math.max(0,(time-clock)/1000):0;clock=time;
   const dt=Math.min(moving&&target<move?.13:.27,elapsed);
   const orbitGoal=spinning&&!moving&&!tween?1:0;
   orbitMix=reduced.matches?orbitGoal:clamp(orbitMix+(orbitGoal?1:-1)*dt/.46);
   if(boltStep!==boltTarget)boltStep=pace.advanceBolt(boltStep,boltTarget,dt);
   if(tween){
     tween.s+=dt;
     const u=ease(tween.s/tween.d);
     yaw=tween.a+(tween.c-tween.a)*u;pitch=tween.b+(tween.f-tween.b)*u;
     if(u>=1)tween=null
   }else if(spinning)yaw-=dt*Math.PI/13;
   if(moving){
     const before=move;
     move=reduced.matches?target:pace.advance(move,target,dt);
     if(target===0&&before>pace.joint&&move<=pace.joint)toAngle(.42,.42,1.15);
     if(move===target){moving=false;sync()}
   }
   draw();
   if(spinning||moving||tween||boltTarget!==boltStep||orbitMix!==orbitGoal)update();else clock=0
 }
 function spin(on){if(on){tween=null;syncPan(true)}spinning=on;sync();update()}
 function toAngle(a,b,d=.8,view){
   const shortest=Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw));
   if(reduced.matches){yaw=a;pitch=b;tween=null}
   else tween={s:0,d,a:yaw,b:pitch,c:yaw+shortest,f:b,view};
   update()
 }
 // Use the same camera for presets, keyboard and touch. The tiny offset
 // at the poles prevents lookAt from flipping its up vector.
 const views={
   iso:[.57,.57,'Góc nhìn'],top:[0,1.569,'Từ trên'],front:[0,0,'Mặt trước'],
   right:[Math.PI/2,0,'Bên phải'],back:[Math.PI,0,'Mặt sau'],
   bottom:[0,-1.569,'Mặt đáy'],left:[-Math.PI/2,0,'Bên trái']
 };
 const viewKeys=Object.keys(views);
 let lastView,lastPercent;
 function notifyCamera(){
   const view=spinning?'free':tween?tween.view||'free':viewKeys.find(k=>{
     const [a,b]=views[k];
     return Math.abs(pitch-b)<1e-6&&Math.cos(yaw-a)>1-1e-12
   })||'free';
   const percent=Math.round(zoom*100);
   if(lastView===view&&lastPercent===percent)return;
   lastView=view;lastPercent=percent;
   key('angles').querySelector('span').textContent=views[view]?.[2]||'Góc nhìn';
   stage.dispatchEvent(new CustomEvent('m1:camera',{detail:{view,zoom:percent},bubbles:true}));
 }
 function cameraView(name){
   if(lost||!viewKeys.includes(name))return false;
   magnifying=false;
   syncPan(true);
   const [a,b]=views[name];
   angle=viewKeys.indexOf(name);spinning=false;
   // Give a half turn more time than a small correction, particularly
   // when switching between an edge-on view and the full cable layout.
   const arc=Math.hypot(Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw)),b-pitch);
   toAngle(a,b,.44+.14*Math.min(Math.PI,arc),name);sync();notifyCamera();return true
 }
 function reset(){
   magnifying=false;
   angle=0;zoom=1;tween=null;spinning=false;yaw=isolated===6?.51:move>.1&&isolated<0?.27:.57;
   pitch=loadMode?.28:isolated===6?.43:isolated===4?.82:move>.1&&isolated<0?.30:.57;
   if(traceView){
     [yaw,pitch]=traceView.angle;
     if(traceView.end){
       const {key,end}=traceView;
       if(key==='tft') [yaw,pitch]=end===2?[3.52,.07]:[.39,1.21];
       if(key==='load') [yaw,pitch]=[.12,.53];
       if(key==='hx') [yaw,pitch]=[.75,1.1];
     }
   }
   if(wireView>=0){pitch=.105;yaw=.065}else if(move===1&&isolated<0){pitch=.14;yaw=.09}
   if(loadMode){pitch=.245;yaw=.055}
   if(boltMode){pitch=.21;yaw=.55}
   key('angles').querySelector('span').textContent='Góc nhìn';sync();update()
 }
 function travel(goal,quick=false){
   if(wireView>=0)focusCables(-1);
   const on=goal>0;
   mode=Number(on);target=goal;zoom=1;angle=0;spinning=false;clock=performance.now();
   if(quick||reduced.matches){move=target;moving=false;yaw=on?.09:.57;pitch=on?.14:.57;tween=null}
   else{
     moving=move!==target;
     // A wire-only transition preserves the angle chosen by the presenter.
     if(move>=pace.joint&&goal>=pace.joint)tween=null;
     else if(on)toAngle(.09,.14,1.45);
     else if(move<=pace.joint)toAngle(.42,.42,1.15);
   }
   key('angles').querySelector('span').textContent='Góc nhìn';sync();update()
 }
 function explode(on,quick=false){travel(Number(on),quick)}
 function change(v){
   if(v==='loupe')return toggleLens();
   if(v==='pan'){
     if(!canPan()||lost)return false;
     pan.on=!pan.on;
     if(pan.on){spinning=false;tween=null}
     sync();update();return pan.on
   }
   if(v==='tray'||v==='allWires'||v==='idc'){if(move===1){focusCables(v==='allWires'?6:v==='idc'?3:-1);sync();update()}return}
   if(v==='detach'){
     if(wireView>=0)focusCables(-1);
     const {connect}=pace.controls(move,target,moving);
     if(!isWhole||loadMode)clearLayers();
     isWhole=true;
     travel(connect?pace.joint:1);
     return
   }
   if(v==='loads')return viewLoads();
   if(v==='ghost'){if(wireView>=0)focusCables(-1);return through()}
   if(['home','explode','whole','closed','open'].includes(v))clearLayers();
   if(v==='spin'){drag=null;return spin(!spinning)}
   if(v==='labels'){labels=!labels;sync();update();return}
   if(v==='reset')return reset();
   if(v==='home'||v==='explode'){
     isWhole=true;orbitMix=0;explode(v==='explode',true);
     if(v==='home'&&route==='tong-quan'&&!reduced.matches){
       // Start already framed for a full turn. A slightly lower elevation
       // makes better use of a wide screen without hiding the display.
       yaw=.57;pitch=el.clientWidth>el.clientHeight*1.6?.37:.57;
       orbitMix=1;spin(true)
     }
     return
   }
   if(v==='whole'||v==='closed'){isWhole=v==='whole';return explode(false)}
   if(v==='open'){if(!move&&!moving){isWhole=true;return explode(true)}return explode(!mode)}
   if(v==='motion'){
     if(moving){moving=false;tween=null;sync();update()}
     else travel(pace.controls(move,target,moving).resume);
     return
   }
   if(v==='angles'){
     return cameraView(viewKeys[(angle+1)%viewKeys.length])
   }
   if(v==='plus'||v==='minus')setZoom(zoom*(v==='plus'?1.22:1/1.22));
   update()
 }
 slider.addEventListener('input',()=>{
   moving=spinning=false;tween=null;
   syncPan(true);
   if(wireView>=0)focusCables(-1,false);
   clock=0;
   const next=+slider.value/1000;
   target=pace.scrubTarget(move,next);
   move=next;mode=1;
   sync();update()
 });
 const touches=new Map();
 let pinch=null;
 function pointer(e){
   const r=canvas.getBoundingClientRect();
   return {x:(e.clientX-r.left)*w/r.width,y:(e.clientY-r.top)*h/r.height}
 }
 function fingers(){
   const [a,b]=touches.values();
   return {x:(a.x+b.x)/2-pan.cx,y:(a.y+b.y)/2-pan.cy,d:Math.hypot(a.x-b.x,a.y-b.y)}
 }
 function startDrag(e){
   if(lost||!w||!h||e.button!==0||e.target.closest('.sceneBar,.modes,.tools,.turnHud,.partRail,.isopart,.scrub,#loadPanel,button:not(.beacon),input,select,a'))return;
   if(touches.size>=2)return;
   e.preventDefault();
   const hot=e.target.closest('[data-isolate]')?.dataset.isolate;
   const pt=pointer(e);
   touches.set(e.pointerId,pt);
   try{stage.setPointerCapture(e.pointerId)}catch{}
   tween=null;spinning=false;
   if(touches.size===2){
     const {x,y,d}=fingers();
     pinch={d:d||1,z:zoom,x:x-pan.x,y:y-pan.y};drag=lastTap=null
   }else{
     drag={id:e.pointerId,...pt,a:yaw,b:pitch,hot,moved:false,pan:canPan()&&(pan.on||e.shiftKey)};
     if(magnifying)aimAt(pt)
   }
   canvas.focus({preventScroll:true});sync();update()
 }
 function turn(e){
   if(!touches.has(e.pointerId)){
     if(magnifying&&!touches.size&&!e.buttons&&e.pointerType!=='touch'&&e.target===canvas){
       aimAt(pointer(e));update()
     }
     return
   }
   const pt=pointer(e);
   touches.set(e.pointerId,pt);
   if(pinch){
     // Keep the point beneath the original midpoint attached to the
     // moving midpoint, including a two-finger slide at constant span.
     const {x,y,d}=fingers();
     setZoom(pinch.z*d/pinch.d);
     if(magnifying)aimAt({x:x+pan.cx,y:y+pan.cy});
     if(canPan()){
       pan.x=x-pinch.x*zoom/pinch.z;
       pan.y=y-pinch.y*zoom/pinch.z;
     }
     update();return
   }
   if(!drag||drag.id!==e.pointerId)return;
   const dx=pt.x-drag.x,dy=pt.y-drag.y;
   if(Math.hypot(dx,dy)>4)drag.moved=true;
   if(magnifying){
     if(!drag.afterPinch||dx||dy)aimAt(pt);
     update();
     if(!drag.pan)return
   }
   if(!drag.moved)return;
   if(drag.pan){
     if(canPan()){pan.x+=dx;pan.y+=dy}
     drag.x=pt.x;drag.y=pt.y;update();return
   }
   yaw=drag.a-dx*Math.max(.007,Math.min(.018,5.5/w));
   pitch=Math.max(-1.569,Math.min(1.569,drag.b+dy*Math.max(.006,Math.min(.013,3.5/h))));
   update()
 }
 function finishDrag(e){
   if(!touches.has(e.pointerId))return;
   if(e.type==='pointerup')turn(e);
   touches.delete(e.pointerId);
   if(pinch){
     pinch=null;drag=null;
     // Lifting the second finger must not trigger a tap or a sudden orbit.
     if(touches.size===1){const [id,v]=touches.entries().next().value;drag={id,...v,pan:true,moved:true,afterPinch:true}}
     update();
     return
   }
   const ptr=drag;drag=null;update();
   if(!ptr||ptr.moved||e.type!=='pointerup'||loadMode||boltMode){lastTap=null;return}
   if(ptr.hot!==undefined)return isolate(+ptr.hot);
   const pt=pointer(e);
   if(magnifying&&e.pointerType==='touch'){
     // A tap places the lens. A second tap on the same spot picks the part.
     const repeat=lastTap&&e.timeStamp-lastTap.time<450&&Math.hypot(pt.x-lastTap.x,pt.y-lastTap.y)<18;
     lastTap=repeat?null:{...pt,time:e.timeStamp};
     if(!repeat)return
   }
   pickAt(pt)
 }
 function pickAt(pt){
   if(pt.x<0||pt.x>w||pt.y<0||pt.y>h)return;
   const ray=new T.Raycaster();ray.setFromCamera({x:2*pt.x/w-1,y:1-2*pt.y/h},camera);
   ray.layers.mask=camera.layers.mask;
   const hit=ray.intersectObjects(groups.filter((g,i)=>g.visible&&!(xray&&(i===3||i===4))),true).find(h=>h.object.visible);
   if(!hit&&!moving&&unplug===1&&w<810&&wireView<0&&Math.cos(yaw)>.95&&Math.abs(pitch)<.34){
     // On a phone the gaps are much easier to hit than a single 1px wire.
     const v=ray.ray.at(-ray.ray.origin.z/ray.ray.direction.z,new T.Vector3());
     if(v&&v.x>100&&v.x<322&&v.y>-73&&v.y<275){
       focusCables(6);sync();update();return
     }
   }
   if(hit){
     if(traceView)return;
     const branch=pieces.find(p=>p.m===hit.object)?.branch;
     if(unplug>.999&&branch!==undefined){focusCables(branch);sync();update();return}
     if(wireView>=0&&wireView<7)return;
     const i=isolated===5&&hit.object.userData.readerSupport?5:groups.indexOf(hit.object.parent);if(i<0)return;
     if(isolated<0&&(i===5||i===6)&&window.M1Circuits.pick(hit.object.name))return;
     if(wireView>=7&&window.M1Detail.pickPart(i,hit.object.name))return;
     if(isolated>=0){if(!window.M1Detail.pick(i,hit.object.name))window.showPart(i)}else isolate(i)}
 }
 stage.addEventListener('pointerdown',startDrag);
 stage.addEventListener('pointermove',turn);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(type,finishDrag);
 window.addEventListener('blur',()=>{touches.clear();drag=pinch=null;update()});
 canvas.addEventListener('webglcontextlost',e=>{
   e.preventDefault();lost=true;clock=0;stage.classList.add('gl-lost');
   spinning=moving=false;touches.clear();drag=pinch=null;sync();
   scene.environment=null;environment?.dispose();environment=null;
   sun.shadow.map?.dispose();sun.shadow.map=null;
 });
 canvas.addEventListener('webglcontextrestored',()=>{
   // Restore generated GPU textures, not only the renderer's GL state.
   reflectors();shadowKey=undefined;lost=false;w=h=0;
   stage.classList.remove('gl-lost');sync();resize();update();
 });
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){clock=0;resize();update()}});
  canvas.addEventListener('keydown',e=>{
    const cmd={'ArrowLeft':[-.14,0],'ArrowRight':[.14,0],'ArrowDown':[0,-.12],'ArrowUp':[0,.12]}[e.key];
    if(magnifying&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&(cmd||['Escape','Enter','Home'].includes(e.key))){
      e.preventDefault();
      if(e.key==='Escape')return toggleLens();
      if(e.key==='Home'){aim=null;update();return}
      if(!aim)initialAim();
      const x=aim.u*w,y=aim.v*h;
      if(e.key==='Enter')return pickAt({x,y});
      const step=e.shiftKey?32:9;
      aimAt({x:x+Math.sign(cmd[0])*step,y:y-Math.sign(cmd[1])*step});
      update();return
    }
    if(cmd){tween=null;spin(false);e.preventDefault();yaw+=cmd[0];pitch=Math.max(-1.569,Math.min(1.569,pitch+cmd[1]));update()}
    if(['+','=','-','0'].includes(e.key))change(e.key==='-'?'minus':e.key==='0'?'reset':'plus')
 });
 function focus(i){
    leaveBolt();clearLayers();frameBox=null;isolated=i;moving=false;
    groups.forEach((g,id)=>g.visible=i<0?(id!==6||isWhole):id===i);
    // In a seated close-up only, show the four feet with the reader.
    // Never reparent them: they stay on the acrylic as the screws lift.
    if(i===5){
      groups[0].visible=true;
      hiddenBase=groups[0].children.filter(m=>m.visible&&!m.userData.readerSupport);
      for(const m of hiddenBase)m.visible=false;
    }
    reset();resize()
 }
 new ResizeObserver(resize).observe(el);sync();resize();
 return {toggle:change,resize,isolate:focus,detail,trace,cores,spin,revise,viewBolt,splitBolt,telemetry,cameraView}
};
