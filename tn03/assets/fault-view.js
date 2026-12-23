// A second, independent view of the M1 assembly. Dimensions in model millimetres.
// The loose IDC end illustrates a check, not a measurement or a pin assignment.
window.M1FaultView=function(host){
 const T=window.THREE,circuits=window.M1Circuits;
 if(!T||!circuits||!host)return null;
 const canvas=document.createElement('canvas'),labels=document.createElement('canvas');
 const ctx=labels.getContext('2d');
 let renderer;
 try{
   renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 }catch{return null}
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,1800);
 const v=(...args)=>new T.Vector3(...args),clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
 let env,observer,frame=0,dead=false,w=0,h=0,pixelRatio;
 let zone='all',mode='view',part='',yaw,pitch,scale,factor,points=[],marks=[],parts,november;
 const pivot=v(),listeners=new AbortController();
 function destroy(){
   if(dead)return;
   dead=true;
   cancelAnimationFrame(frame);observer?.disconnect();listeners.abort();
   const resources=new Set();
   scene.traverse(obj=>{
     if(obj.geometry)resources.add(obj.geometry);
     for(const mat of [obj.material].flat())if(mat){
       resources.add(mat);
       for(const prop of Object.values(mat))if(prop?.isTexture)resources.add(prop);
     }
   });
   resources.forEach(r=>r.dispose());env?.dispose();renderer.dispose();renderer.forceContextLoss?.();
   canvas.remove();labels.remove();
 }
 const harness={
   'Dây nối FSR':0,'Dây tín hiệu bo quán tính':1,'Dây tín hiệu':2,
   'Cáp dẹt':3,'Cáp dẹt trong hộp':3,'Dây TFT':4,'Dây phía sau TFT':4,
   'Bó dây bọc đen':4,'Dây nối bo HX711':5,'Dây nhảy đến giắc cáp':5,'Dây mô-đun áp suất':5
 };
 function assemble(nov){
   // Only the auxiliary pressure board needs the November controller.
   const model=nov?new T.Group():makeM1(T);
   if(nov)for(let i=0;i<6;i++)model.add(new T.Group());
   model.add(makeController(T,nov));
   if(!nov)enrichM1(T,model,false);
   scene.add(model);model.updateMatrixWorld(true);
   const list=rigM1(model,nov);
   for(const p of list){
     const m=p.m;
     p.branch=harness[m.name]??(p.rig==='ribbon'?3:m.name==='Băng cách điện màu hổ phách'?(m.position.y>24?0:2):undefined);
     if(p.i===2)p.left=m.position.x<0;
     if(p.branch===2)p.left=m.name==='Dây tín hiệu'?m.geometry.parameters.path.getPoint(0).x<0:m.position.x<27;
     p.tip=m.name==='Cáp dẹt'&&m.geometry.parameters.tubularSegments===32;
   }
   return {model,list};
 }
 const loose=new T.Group();
 function buildPlug(){
   const block=(color,x,y,z,a,b,c)=>{
     const mesh=new T.Mesh(new T.BoxGeometry(a,b,c),new T.MeshStandardMaterial({color,metalness:.35,roughness:.37}));
     mesh.position.set(x,y,z);loose.add(mesh);
   };
   block(0x162337,84.5,13,-27,18.7,5.2,5);
   block(0x354a5d,84.5,15.7,-27,18.2,.7,3.1);
   for(let i=0;i<10;i++){
     const x=91.25-i*1.5;
     block(0xf7b343,x,7,-37.9,.72,.69,3.6);
     block(0x030812,x,13,-29.53,1.06,1.8,.16);
     block(i?0xa9b8cb:0xef2837,x,15.69,-28.8,.87,.25,1.35);
   }
   scene.add(loose);
 }
 function select(key,p){
   if(key==='all')return true;
   if(key==='idc')return p.rig==='ribbon';
   if(key==='load'&&zone!=='load'&&p.left!==undefined&&p.left!==(zone==='left'))return false;
   return circuits.visible(key,p);
 }
 const angles={
   all:[.38,.64],usb:[-.41,.46],esp:[.35,1.18],hx:[1.45,1.09],load:[.37,.59],
   imu:[.38,.96],fsr:[1.29,1.02],idc:[1.31,.83],tft:[3.20,1.10],alert:[1.22,.9],pressure:[1.26,1.1]
 };
 function show(request='all',kind='view',component=''){
   if(dead)return;
   const key=({power:'usb',left:'load',right:'load'})[request]||request;
   if(!Object.hasOwn(angles,key))return;
   zone=request;mode=kind;part=component;
   const old=key==='pressure';
   if(old&&!november)november=assemble(true);
   parts.model.visible=!old;
   if(november)november.model.visible=old;
   const active=old?november:parts;
   loose.visible=key==='idc'&&mode==='unplug';
   const selected=[];
   for(const p of active.list){
     const m=p.m;
     if(p.tip)m.position.set(0,loose.visible?6:0,loose.visible?15:0);
     m.visible=select(key,p);
     if(m.visible)selected.push(p);
   }
   active.model.updateMatrixWorld(true);
   const plugs=circuits.paths[key]&&circuits.anchors(key,selected,T,-1);
   const spot=name=>{
     const ms=selected.filter(p=>p.m.name===name);
     return ms.reduce((q,p)=>q.add(p.m.position),v()).divideScalar(ms.length||1);
   };
   const a=plugs?.a,b=plugs?.b,chip=spot('Vỏ chắn nhiễu ESP32-S3'),reader=spot('IC đọc tín hiệu');
   const usb=spot('Ổ USB');
   marks={
     all:[['Cụm đo',v(0,38,6)],['Hộp điều khiển',v(158,35,-40)]],
     usb:[[zone==='power'?'Nguồn USB-C':'Cổng USB-C',usb],['Bo điều khiển',chip]],
     esp:[['ESP32-S3',chip],['Giắc cáp',spot('Giắc cáp dẹt')]],
     hx:[['HX711',reader],['Giắc tín hiệu',v(53,18,23)]],
     left:[['Gối đo F₁',a],['Giắc mạch đọc',b]],
     right:[['Gối đo F₂',a],['Giắc mạch đọc',b]],
     load:[['Gối đo F₁',v(-13,19,32)],['Gối đo F₂',v(13,19,32)]],
     imu:[['MPU-6050',a],['Mạch đọc',b]],
     fsr:[['Màng FSR',v(0,37,6.2)],['Đầu dây FSR',v(44,17,4)]],
     idc:loose.visible?[['Giắc IDC',v(84.5,7,-39)],['Đầu cáp rời',v(84.5,13,-28)]]:
       [['Từ mạch đọc',v(84.5,8,-62)],['Sang hộp',v(84.5,8,-42)]],
     tft:[['Mặt sau TFT',b],['Bo điều khiển',a]],
     pressure:[['Bo áp suất',a],['Bo điều khiển',b]],
     alert:[['Còi minh họa',spot('Mặt còi')],['Bo đọc',reader]]
   }[zone==='power'?'usb':zone].filter(([,p])=>p);
   // A firmware hint can narrow the search to one end. Without a side
   // identifier both connectors remain marked, including in red alert mode.
   if(key==='idc'&&!loose.visible){
     if(part==='IDC_IN')marks=marks.slice(0,1);
     if(part==='IDC_OUT')marks=marks.slice(1);
   }
   if(key==='fsr'){
     if(part==='FSR_IN')marks=[['Đuôi FSR trong',v(0,35.57,56.38)],['Mạch đọc',v(44,18.36,8.98)]];
     if(part==='FSR_UP')marks=[['Đuôi FSR lên',v(0,35.57,-56.38)],['Mạch đọc',v(44,18.36,-1.24)]];
   }
   if(kind==='heat'&&['esp','hx','alert','pressure','imu','left','right'].includes(key))marks=marks.slice(0,1);
   canvas.setAttribute('aria-label',marks.map(([name])=>name).join(' · ')+'. Dùng phím mũi tên để xoay, dấu cộng và trừ để thu phóng, Home để đặt lại.');
   const mid=loose.visible?-44:-52;
   // Fit a detail window on the junction. Other views fit every selected mesh.
   points=key==='idc'?[new T.Box3(v(73,1,mid-23),v(96,17,mid+23))]:selected.map(p=>p.m);
   [yaw,pitch]=angles[key];
   factor=1;fit();
 }
 function orient(){
   camera.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
   camera.position.multiplyScalar(650).add(pivot);camera.lookAt(pivot);camera.updateMatrixWorld();
 }
 function fit(){
   if(!w||!h||!points.length)return;
   pivot.set(0,0,0);orient();
   const rect=new T.Box3(),view=camera.matrixWorldInverse,local=view.clone(),point=v();
   // Measure in camera space directly. Re-projecting world-axis boxes wastes
   // much of the frame on diagonally mounted boards.
   for(const mesh of points){
     if(mesh.isBox3){rect.union(mesh.clone().applyMatrix4(view));continue}
     const pos=mesh.geometry.attributes.position;
     local.multiplyMatrices(view,mesh.matrixWorld);
     for(let i=0;i<pos.count;i++)rect.expandByPoint(point.fromBufferAttribute(pos,i).applyMatrix4(local));
   }
   rect.getCenter(pivot).applyMatrix4(camera.matrixWorld);
   const size=rect.getSize(v());
   scale=Math.max(.01,Math.min((w-26)/size.x,(h-(w<420?64:78))/size.y));
   schedule();
 }
 function resize(){
   w=host.clientWidth;h=host.clientHeight;
   if(!w||!h)return;
   pixelRatio=Math.min(2,window.devicePixelRatio||1);
   renderer.setPixelRatio(pixelRatio);renderer.setSize(w,h,false);
   labels.width=w*pixelRatio;labels.height=h*pixelRatio;ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);
   fit();
 }
 function schedule(){
   if(!frame&&!dead)frame=requestAnimationFrame(draw);
 }
 function draw(){
   frame=0;
   if(!w||!h||!scale||dead)return;
   const n=2*scale*factor;
   camera.left=-w/n;camera.right=w/n;camera.top=h/n;camera.bottom=-h/n;
   orient();
   if(factor>1&&marks.length){
     // As the user moves in, keep the selected connector in the frame.
     const offset=marks[0][1].clone().applyMatrix4(camera.matrixWorldInverse);
     const follow=1-1/factor;
     camera.left+=offset.x*follow;camera.right+=offset.x*follow;
     camera.top+=offset.y*follow;camera.bottom+=offset.y*follow;
   }
   camera.updateProjectionMatrix();renderer.render(scene,camera);
   paint();
 }
 function paint(){
   ctx.clearRect(0,0,w,h);
   const compact=w<420;
   const accent=mode==='heat'?'#ff6963':mode==='view'?'#56f5e9':'#ffbf57';
   const radius=(compact?10:14)*(mode==='heat'?1.9:1);
   const targets=marks.map(([name,pos])=>{
     const pt=pos.clone().project(camera);
     return {name,x:w*(1+pt.x)/2,y:h*(1-pt.y)/2};
   }).filter(p=>p.x>0&&p.x<w&&p.y>0&&p.y<h).sort((a,b)=>a.y-b.y);
   ctx.font='600 '+(compact?12:14)+'px "Be Vietnam Pro", system-ui, sans-serif';
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
   function ring(x,y,r){
     ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
   }
   targets.forEach(({name,x,y},i)=>{
     const width=ctx.measureText(name).width+24,height=compact?25:30;
     const upper=targets.length>1?i===0:y>=h/2;
     const side=x<w/2?-1:1;
     const ly=upper?height/2+9:h-height/2-9;
     const limit=width/2+9;
     const preferred=clamp(x+side*(width*.58+20),limit,w-limit);
     const lx=[preferred,limit,w-limit,w/2].find(cx=>targets.every(t=>
       Math.abs(t.x-cx)>width/2+radius+3||Math.abs(t.y-ly)>height/2+radius+3))??preferred;
     const r=targets.length>1?Math.min(radius,.39*Math.hypot(x-targets[1-i].x,y-targets[1-i].y)):radius;
     ctx.save();
     const theta=Math.atan2(ly-y,lx-x);
     ctx.beginPath();
     ctx.moveTo(x+r*Math.cos(theta),y+r*Math.sin(theta));
     ctx.lineTo(lx,ly);
     ctx.lineWidth=3.4;ctx.strokeStyle='#031323bb';ctx.stroke();
     ctx.lineWidth=1.4;ctx.strokeStyle=accent;ctx.stroke();
     ring(x,y,r);
     ctx.strokeStyle='#021220bb';ctx.lineWidth=4.2;ctx.stroke();
     ctx.fillStyle=accent+'25';ctx.fill();
     ctx.strokeStyle=accent;ctx.lineWidth=2;ctx.stroke();
     ring(x,y,Math.max(2.8,Math.min(4,r*.3)));
     ctx.fillStyle=accent;ctx.fill();ctx.strokeStyle='#041627';ctx.lineWidth=1.2;ctx.stroke();
     ctx.beginPath();ctx.roundRect(lx-width/2,ly-height/2,width,height,7);
     ctx.fillStyle='#081e31f7';ctx.fill();
     ctx.strokeStyle=accent+'aa';ctx.lineWidth=1;ctx.stroke();
     ctx.fillStyle=accent;ctx.fillText(name,lx,ly+.5);ctx.restore();
   });
 }
 const pointers=new Map();
 const distance=()=>{
   const [a,b]=pointers.values();
   return b?Math.hypot(a.x-b.x,a.y-b.y):0;
 };
 function zoom(by){
   if(Number.isFinite(by)&&by>0){factor=clamp(factor*by,.45,4);schedule()}
 }
 function reset(){show(zone,mode,part)}
 function rotate(dx,dy){
   yaw-=dx*.009;pitch=clamp(pitch+dy*.009,-1.53,1.53);schedule();
 }
 function on(type,fn){canvas.addEventListener(type,fn,{signal:listeners.signal,passive:false})}
 try{
   renderer.outputColorSpace=T.SRGBColorSpace;
   if(T.RoomEnvironment){
     const pm=new T.PMREMGenerator(renderer),room=new T.RoomEnvironment();
     env=pm.fromScene(room,.036);scene.environment=env.texture;
     pm.dispose();room.dispose?.();
   }
   scene.add(new T.HemisphereLight(0xc1e3ff,0x636989,.93));
   for(const [color,intensity,x,y,z] of [[0xffeed7,2.4,-125,245,120],[0x3abaff,3.7,120,85,-145],[0xffac58,1.4,-110,25,-160],[0x628fff,1.4,38,-135,62]]){
     const light=new T.DirectionalLight(color,intensity);
     light.position.set(x,y,z);scene.add(light);
   }
   parts=assemble(false);buildPlug();
   canvas.className='ft3canvas';labels.className='ft3labels';
   canvas.style.cssText='position:absolute;inset:0;display:block;width:100%;height:100%;cursor:grab;touch-action:none;';
   labels.style.cssText='position:absolute;inset:0;display:block;width:100%;height:100%;pointer-events:none;';
   labels.setAttribute('aria-hidden','true');
   canvas.tabIndex=0;
   host.append(canvas,labels);
   on('pointerdown',e=>{
     if(e.button!==0)return;
     canvas.setPointerCapture(e.pointerId);
     pointers.set(e.pointerId,e);canvas.style.cursor='grabbing';
   });
   on('pointermove',e=>{
     const old=pointers.get(e.pointerId);
     if(!old)return;
     const d=distance();pointers.set(e.pointerId,e);
     if(pointers.size===1)rotate(e.x-old.x,e.y-old.y);
     else if(d>0)zoom(distance()/d);
   });
   on('lostpointercapture',e=>{
     pointers.delete(e.pointerId);if(!pointers.size)canvas.style.cursor='grab';
   });
   on('wheel',e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-120,120)*.002))});
   on('keydown',e=>{
     const fn={ArrowLeft:()=>rotate(-12,0),ArrowRight:()=>rotate(12,0),ArrowUp:()=>rotate(0,-12),ArrowDown:()=>rotate(0,12),
       '+':()=>zoom(1.2),'=':()=>zoom(1.2),'-':()=>zoom(1/1.2),Home:reset}[e.key];
     if(fn){e.preventDefault();fn()}
   });
   on('webglcontextrestored',schedule);
   observer=new ResizeObserver(resize);observer.observe(host);resize();show();
   return {show,reset,zoom,destroy};
 }catch(error){destroy();console.warn('M1 3D',error);return null}
};
