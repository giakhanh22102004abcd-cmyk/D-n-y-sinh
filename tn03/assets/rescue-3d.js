// Illustrative adult scenario. Coordinates are in mm, timing is artistic.
// It uses neither measurements nor any device geometry from the M1 trial.
window.adultRescue=function adultRescue(T,canvas,opts){
 'use strict';opts=opts||{};
 const pi=Math.PI, V=T.Vector3,vec=(...v)=>new V(...v);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(29,1,5,16000);
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:!!opts.film});
 renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const mix=(a,b,k)=>a+(b-a)*k,clamp=k=>Math.min(1,Math.max(0,k));
 const ease=k=>{k=clamp(k);return k*k*k*(10+k*(-15+6*k))};
 const step=(a,b,t)=>ease((t-a)/(b-a));
 const mat=(color,roughness=.78)=>new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide});
 const group=(parent,label,x=0,y=0,z=0)=>{
  const g=new T.Group();g.name=label;g.position.set(x,y,z);parent.add(g);return g
 };
 const add=(parent,name,geo,m,x=0,y=0,z=0)=>{
  const node=new T.Mesh(geo,m);node.position.set(x,y,z);node.name=name;
  node.castShadow=node.receiveShadow=true;parent.add(node);return node
 };
 const thread=(parent,name,points,m,r,closed=false)=>{
  const curve=new T.CatmullRomCurve3(points,closed);
  return add(parent,name,new T.TubeGeometry(curve,points.length*2,r,6,closed),m)
 };
 const patient=group(scene,'Người lớn bị hóc');
 const doctor=group(scene,'Bác sĩ',0,0,-325);
 const upper=group(patient,'Thân trên');
 const helper=group(doctor,'Tư thế bác sĩ');
 const rig=group(helper,'Cánh tay và thân',0,212,429);
 const gloves=window.makeTrainingGloves(T);rig.add(gloves);
 const assist=window.makeRescuer(T,rig,gloves,true);
 const neck=group(upper,'Chuyển động cổ',0,543,4);
 const skull=group(neck,'Khuôn mặt',0,-265,104);
 const face=window.makePatientFace(T,skull);
 const skin=mat(0xd19872,.65),jersey=mat(0xc55b39),hem=mat(0x993d28),seam=mat(0xde7a56);
 const arms=window.patientArms(T,upper,skin);
 // Continuous ring mesh with a small woven texture and stitched edges.
 const TAU=2*pi;
 function rings(label,parent,paint,rows,shape,radial=56){
  const verts=[],indices=[],uv=[],n=(rows.length-1)*4;
  const geo=new T.BoxGeometry(),A=geo.attributes.position.constructor;
  for(let i=0;i<=n;i++){
   const u=Math.min(rows.length-2,Math.floor(i/4)),k=i/4-u;
   const a=rows[Math.max(0,u-1)],b=rows[u],c=rows[u+1],d=rows[Math.min(u+2,rows.length-1)];
   const row=b.map((val,j)=>val+.5*k*(c[j]-a[j]+k*(2*a[j]-5*val+4*c[j]-d[j]+k*(3*val-3*c[j]+d[j]-a[j]))));
   for(let j=0;j<radial;j++){
    const p=shape(row,TAU*j/radial,i/n);
    verts.push(...p.toArray());uv.push(j/radial,i/n);
    const q=i*radial+j,r=i*radial+(j+1)%radial;
    if(i<n)indices.push(q,r,q+radial,r,r+radial,q+radial)
   }
  }
  geo.clearGroups();geo.deleteAttribute('normal');geo.setAttribute('position',new A(new Float32Array(verts),3));geo.setAttribute('uv',new A(new Float32Array(uv),2));
  geo.setIndex(indices);geo.computeVertexNormals();
  return add(parent,label,geo,paint)
 }
 const shirt=([y,z,rx,rz],a)=>{
  const s=Math.sin(a),c=Math.cos(a),lift=step(460,556,y),lo=step(190,5,y);
  const fold=(1-lift)*(1.35*Math.sin(13*a+.013*y)+1.55*Math.sin(9*a-.004*y)+.65*Math.sin(24*a+.04*y)+lo*(3.2*Math.cos(.085*y+4*s)+1.55*Math.sin(.164*y+5*c)));
  return vec((rx+fold)*s,y-(Math.max(0,c)**2)*lift*39+lo*3*Math.sin(4*a),z+(rz+fold)*c+lift*13*Math.max(0,c)**3)
 };
 const rows=[[-25,5,162,121],[-27,6,180,134],[-23,6,183,136],[-9,2,181,137],[21,-5,177,134],[55,-10,175,132],[72,-13,174,131],[95,-12,164,122],[121,-3,160,112],[158,-2,153,110],[201,0,149,108],[239,0,148,109],[270,-2,155,112],[312,-3,165,115],[360,-2,179,120],[400,-4,186,122],[445,-7,195,113],[474,-10,195,103],[495,-12,183,91],[511,-13,161,77],[529,-10,117,69],[542,-8,83,62],[546,-7,62,53],[537,-6,46,38]];
 const torso=rings('Áo thun',upper,jersey,rows,shirt,96);
 const pos=torso.geometry.attributes.position,rest=pos.array.slice();
 const collar=[[536,-8,98,67],[539,-8,96,67],[546,-6,75,62],[549,-6,63,56],[546,-6,57,52],[537,-6,56,52]];
 rings('Cổ áo',upper,hem,collar,shirt,88);
 const arc=(r,fn=shirt)=>Array.from({length:80},(_,i)=>fn(r,TAU*i/80));
 thread(upper,'Chỉ viền cổ áo',arc(collar[1]),seam,.96,true);
 thread(upper,'Đường may gấu áo',arc(rows[3]),hem,1.15,true);
 rings('Cổ áo trong',upper,hem,[[477,-6,72,61],[488,-7,68,61],[493,-6,55,47],[482,-7,0,0]],shirtNeck,48);
 function shirtNeck([y,z,rx,rz],a){return vec(Math.sin(a)*rx,y,z+Math.cos(a)*rz)}
 for(const sign of [-1,1]){
  const sleeve=group(upper,'Tay áo',sign*186,483,-10);
  sleeve.rotation.order='ZXY';sleeve.rotation.z=sign*.154;sleeve.rotation.x=-.812;
  const r=[[ -133,0,52,52],[-139,0,62,60],[-136,0,65,63],[-119,0,64,63],[-93,0,65,65],[-55,0,67,64],[-18,0,70,64],[4,-2,67,61],[23,-7,56,52],[37,-14,43,42],[45,-25,31,27],[51,-35,0,0]];
  function cap([y,z,w,h],a){
   const crease=(1.7*Math.cos(9*a+.033*y)+.69*Math.cos(17*a-.04*y))*step(24,-66,y);
   return vec((w+crease)*Math.sin(a)-sign*step(-40,51,y)*27,y,z+(h+crease)*Math.cos(a))
  }
  rings('Tay áo ngắn',sleeve,jersey,r,cap);
  thread(sleeve,'Đường may tay áo',arc(r[3],cap),hem,.87,true);
  thread(sleeve,'Gấu tay áo',arc(r[2],cap),hem,1.45,true);
  thread(upper,'Đường may sườn',rows.slice(2,16).map(row=>shirt(row,sign*1.71)),hem,.97)
 }
 // Local contact shadows are centred under the four individual shoes.
 const tile=document.createElement('canvas');tile.width=tile.height=128;
 const ctx=tile.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);
 grad.addColorStop(0,'#10324caa');grad.addColorStop(.38,'#10324c66');grad.addColorStop(1,'#15355100');
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
 const tex=new T.CanvasTexture(tile);
 function contact(host,x,z,w,h,opacity){
  const sh=add(host,'Bóng tiếp xúc',new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,opacity,depthWrite:false}),x,-928,z);
  sh.rotation.x=-pi/2;sh.castShadow=sh.receiveShadow=false
 }
 for(const host of [doctor,patient]){
  const feet=window.makeStanding(T,host,host===doctor);
  for(const [x,y,z] of feet||[])contact(host,x,z,235,453,1);
  contact(host,0,0,1260,940,.53)
 }
 const floor=add(scene,'Mặt sàn',new T.PlaneGeometry(10000,10000),new T.ShadowMaterial({opacity:.112}),0,-931,0);
 floor.rotation.x=-pi/2;floor.castShadow=false;
 const light=new T.DirectionalLight(0xfff0db,2.08);
 light.position.set(-1440,2110,1560);light.target.position.set(0,322,0);
 light.castShadow=true;
 Object.assign(light.shadow.camera,{left:-820,right:820,top:820,bottom:-820,near:430,far:5200});
 light.shadow.mapSize.set(opts.film?2048:1024,opts.film?2048:1024);
 light.shadow.normalBias=1.33;light.shadow.bias=-.00018;light.shadow.camera.updateProjectionMatrix();
 const fill=new T.DirectionalLight(0xcee3ff,.49);fill.position.set(1570,309,520);
 const rim=new T.DirectionalLight(0xc2edff,1.98);rim.position.set(809,580,-960);
 scene.add(light,light.target,fill,rim,new T.HemisphereLight(0xe4f1ff,0xb2a9a3,1.49));
 // Textured, irregular bite of food. Its world-space launch point and
 // velocity are fixed at release, independent of subsequent head motion.
 const crumb=mat(0x7826e4,.62),foodGeo=new T.SphereGeometry(9,40,32).scale(1.1,.77,1.04);
 const points=foodGeo.attributes.position;
 for(let i=0;i<points.count;i++){
  const p=vec().fromBufferAttribute(points,i),r=1+.044*Math.sin(p.x*.74+p.y*.39)+.052*Math.cos(.61*p.z-.41*p.y)+.018*Math.sin(2*p.x+p.z);
  points.setXYZ(i,p.x*r,p.y*r,p.z*r)
 }
 foodGeo.computeVertexNormals();
 const food=add(scene,'Dị vật · mẩu thức ăn',foodGeo,crumb);
 const anchor=vec(...face.mouth);
 const pulse=(t,a,b,c,d)=>step(a,b,t)-step(c,d,t);
 function pose(t){
  const grip=pulse(t,3.75,6.61,11.7,13.32),push=pulse(t,8.56,9.16,9.29,10.46);
  const relief=step(11.72,13.3,t),breath=Math.sin(t*3.17);
  const distress=1-relief,turn=step(12.84,14.02,t),nod=pulse(t,13.64,14.09,14.15,14.71);
  const lean=.105+.093*step(0,3.77,t)+.055*grip+.047*push-.077*relief+.006*breath;
  upper.rotation.x=lean+.035*nod;upper.rotation.y=.021*Math.sin(1.59*t)*distress-.17*turn;upper.scale.y=1+.005*breath-.021*relief+.013*push;
  neck.rotation.set(.038+.064*pulse(t,1.25,3.1,8.65,10.02)-.235*pulse(t,8.64,10.34,11.6,12.85)+.206*nod-.05*turn,-.078-.05*Math.cos(t*.63)-1.29*turn,-.068*distress+.14*nod,'YXZ');
  const blink=Math.max(...[1.92,4.32,7.46,9.14,11.91,14.06].map(a=>Math.exp(-(((t-a)/.095)**2))));
  const opening=.36+.065*Math.sin(t*4.8)*distress+.71*pulse(t,8.56,9.96,11.15,12.58)-.36*relief;
  face.pose(clamp(opening),distress,blink,neck.quaternion.clone().invert());arms(1-pulse(t,-.18,1.62,11.75,13.22));
  for(let i=2;i<pos.array.length;i+=3){
   const d=(rest[i-2]/78)**2+((rest[i-1]-227)/68)**2;
   pos.array[i]=rest[i]+(rest[i]>0?(-24*push*Math.exp(-d)+1.65*breath*Math.exp(-((rest[i-1]-373)**2)/7600)):0)
  }
  pos.needsUpdate=true;torso.geometry.computeVertexNormals();
  helper.rotation.x=.015+.095*grip+.023*push+.006*breath;
  const handsAt=rig.worldToLocal(upper.localToWorld(vec(0,209+35*push,111-22*push)));
  gloves.position.copy(handsAt);
  const slack=1-grip;
  gloves.position.z+=24*slack;gloves.position.y-=29*slack;
  gloves.children[0].position.x=76*slack;gloves.children[1].position.x=-76*slack;
  gloves.children[1].position.z=6*slack;
  assist(slack,push,grip-turn*2+.99*pulse(t,14.15,14.53,14.53,15.1));
 }
 const emit=10.57;
 pose(emit);
 const departure=skull.localToWorld(anchor.clone().add(vec(0,0,35)));
 const velocity=vec(-.035,.044,1).transformDirection(skull.matrixWorld).multiplyScalar(1960);
 function flight(t){
  food.visible=t>9.56&&t<13.5;
  if(t<emit){
   const run=step(9.54,10.16,t),offset=-21*(1-run)+35*clamp((t-10.16)/.41)**2;
   food.position.copy(skull.localToWorld(anchor.clone().add(vec(0,0,offset))));
   food.rotation.set(.14,.015,.39)
  }else{
   const elapsed=t-emit,s=.083*elapsed+.011*elapsed**2+.145*Math.max(elapsed-1.28,0)**2;
   food.position.copy(departure).addScaledVector(velocity,s);
   food.position.y-=4905*s*s;
   food.rotation.set(.14+s*12,s*5.6,.39-s*8.4);
   if(food.position.y<-912)food.visible=false
  }
 }
 const target=vec(),look=vec();
 function render(t,controls={}){
  pose(t);flight(t);
  const w=canvas.clientWidth||960,h=canvas.clientHeight||540,a=w/h;
  const scale=opts.film?1:Math.min(devicePixelRatio||1,1.6,Math.sqrt(1430000/(w*h)));
  if(canvas.width!==Math.floor(w*scale)||canvas.height!==Math.floor(h*scale))renderer.setSize(Math.floor(w*scale),Math.floor(h*scale),false);
  const chest=step(1.81,3.94,t),grip=pulse(t,4.18,6.53,9.05,10.14),close=pulse(t,9.05,10.14,11.79,12.96);
  const side=step(10.17,11.77,t),travel=step(10.38,12.6,t),thanks=step(12,13.53,t);
  const whole=controls.full?1:0;
  let yaw=-1.08+.52*chest-.25*grip-.49*side*close+.066*Math.sin(t*.9)-.38*thanks;
  let pitch=.068+.03*chest-.12*close;
  
  const distant=Math.max(2110,1250/a),medium=Math.max(1000,1130/a);
  let height=mix(distant,medium,chest);
  target.set(0,mix(-40,418,chest),mix(-88,11,chest));
  target.lerp(vec(0,245,93),grip);
  height=mix(height,Math.max(577,785/a),grip);
  const mouth=skull.localToWorld(anchor.clone());
  look.copy(mouth);look.y+=39-63*travel;look.z+=32+128*travel;
  target.lerp(look,close);height=mix(height,Math.max(356,353/a)+149*travel,close);
  target.lerp(vec(0,562,-58),thanks);height=mix(height,Math.max(706,857/a),thanks);
  if(whole){target.set(0,-40,-88);height=distant;yaw=-1.14;pitch=.06}
  yaw+=controls.yaw||0;pitch+=controls.pitch||0;
  height/=controls.zoom||1;
  camera.aspect=a;camera.updateProjectionMatrix();
  const r=height/(2*Math.tan(camera.fov*pi/360));
  camera.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(r).add(target);
  camera.lookAt(target);renderer.render(scene,camera);
  return {point:food.position.clone().project(camera),visible:food.visible}
 }
 function close(){
  const all=new Set([tex,light.shadow]);
  scene.traverse(m=>{if(m.geometry)all.add(m.geometry);for(const item of [].concat(m.material||[])){all.add(item);if(item.map)all.add(item.map)}});
  all.forEach(x=>x.dispose?.());renderer.dispose();renderer.forceContextLoss?.()
 }
 return {render,close,scene,camera}
};
