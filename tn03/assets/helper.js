// Adult demonstrator. The sleeves bridge the shoulder, elbow and glove cuff
// in each pose. No forces, data thresholds or participant geometry are inferred.
window.makeRescuer=function makeRescuer(T,scene,hands,standing){
 'use strict';
 const body=new T.Group(),V=T.Vector3,pi=Math.PI,tau=2*pi;
 body.name='Người thao tác · Mô phỏng';scene.add(body);
 const mat=(color,roughness=.85)=>new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide});
 const scrub=mat(0x087a79),piping=mat(0x006869),trim=mat(0x4eb9ad),jersey=mat(0x12314b),wrist=mat(0x0a243a);
 const head=new T.Group();head.name='Đầu và cổ người thao tác';
 const face=window.trainingHead(T,{helper:true});
 face.position.set(0,-252,109);head.add(face);body.add(head);
 head.position.set(-20,302,-369);
 const add=(geo,material,name)=>{
  const node=new T.Mesh(geo,material);node.name=name;
  node.castShadow=node.receiveShadow=true;body.add(node);return node
 };
 const ramp=(x,a,b)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
 const g=x=>Math.exp(-x*x);
 // Shared ring topology. Animated surfaces update their buffers in place.
 function surface(name,m,n,segments){
  const geo=new T.BoxGeometry(),Attribute=geo.attributes.position.constructor;
  geo.clearGroups();geo.deleteAttribute('normal');geo.deleteAttribute('uv');
  const pos=new Attribute(new Float32Array(n*segments*3),3),index=[];
  for(let i=0;i<n-1;i++)for(let j=0;j<segments;j++){
   const p=i*segments+j,q=i*segments+(j+1)%segments;
   index.push(p,q,p+segments,q,q+segments,p+segments)
  }
  geo.setAttribute('position',pos);geo.setIndex(index);
  const mesh=add(geo,m,name);
  return {pos,finish(){
   pos.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()
  },mesh}
 }
 // Ring profiles of the scrub top. The neckline is lowered in front.
 const torso=[
  [-149,-429,142,96,0],[-145,-429,161,106,0],[-139,-428,168,109,0],
  [-125,-427,169,108,0],[-116,-425,166,106,0],[-107,-423,171,109,0],
  [-86,-419,168,108,0],[-61,-413,158,104,0],[-26,-404,153,105,0],
  [4,-397,150,109,0],[49,-388,155,111,0],[100,-382,169,117,0],
  [157,-372,182,122,0],[196,-365,192,125,0],[228,-358,202,118,0],
  [251,-357,198,106,0],[273,-358,184,91,3],[287,-359,155,82,8],
  [300,-360,122,73,13],[311,-361,97,63,19],[320,-362,74,58,28],
  [323,-362,66,54,32],[323,-362,57,50,34],[320,-362,48,46,34],[305,-362,35,35,21]
 ];
 if(standing) {
  // Extend the shirt hem to the waistband while leaving the shoulder rig intact.
  for(const row of torso)row[0]-=82*ramp(row[0],0,-149);
 }
 const interpolate=(rows,k)=>{
  const i=Math.min(rows.length-2,Math.floor(k)),a=rows[Math.max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[Math.min(rows.length-1,i+2)],t=k-i;
  return b.map((x,l)=>x+.5*t*(c[l]-a[l]+t*(2*a[l]-5*x+4*c[l]-d[l]+t*(3*x-a[l]-3*c[l]+d[l]))))
 };
 function shirt([y,z,w,d,v],theta,pad=0){
  const u=Math.sin(theta),a=Math.cos(theta),lift=ramp(y,218,321),b=ramp(y,290,209);
  const tuck=b*(.6+Math.pow(Math.abs(u),2))*(1.9*Math.sin(12*theta+y*.013)+1.08*Math.sin(23*theta-y*.041));
  const hem=y+102+13*Math.sin(theta*2.8)+5*Math.cos(theta*6);
  const fold=tuck+pad-3*g(hem/5)+1.35*g((hem+8)/7)-1.4*g((y+131)/3);
  const drop=v*Math.max(0,a)**2*(1-.86*Math.abs(u));
  return new V(-17*lift+(w+fold)*u,y-drop,z+(d+fold)*a+drop*.87)
 }
 function cloth(name,m,rows){
  const n=(rows.length-1)*3+1,radial=80;
  const panel=surface(name,m,n,radial);
  for(let i=0;i<n;i++){
   const row=interpolate(rows,i/3);
   for(let j=0;j<radial;j++){
    const p=shirt(row,tau*j/radial);
    panel.pos.setXYZ(i*radial+j,p.x,p.y,p.z)
   }
  }
  panel.finish()
 }
 cloth('Áo thực hành',scrub,torso);
 cloth('Viền cổ áo',piping,[[310,-361,100,65,18],[316,-362,88,63,24],[322,-362,76,60,29],[325,-362,62,55,33],[322,-362,53,49,34]]);
 cloth('Áo lót ở cổ',jersey,[[303,-363,51,53,15],[316,-364,57,54,12],[324,-364,56,52,8],[328,-364,52,51,8],[327,-364,45,46,6],[320,-364,0,0,0]]);
 function seam(name,m,points,r,closed=false){
  const c=new T.CatmullRomCurve3(points,closed);
  add(new T.TubeGeometry(c,points.length,r,6,closed),m,name)
 }
 const rowLine=(row,off)=>Array.from({length:88},(_,i)=>shirt(row,tau*i/88,off));
 seam('Bo cổ áo',trim,rowLine([315,-362,90,63,22],1.1),1.5,true);
 seam('Gấu áo',piping,rowLine(torso[3],.8),1.1,true);
 for(const sign of [-1,1]){
  seam('Đường may sườn',piping,torso.slice(2,17).map(r=>shirt(r,sign*1.64,1)),1.2);
  seam('Cầu vai',piping,torso.slice(12,22).map(r=>shirt(r,sign*2.36,1)),1.1)
 }
 // A single curved, tapered fabric surface runs up each wrist. Its first
 // rings are inside the deltoid and its last rings tuck under the glove.
 function sleeve(name,m,stations,style){
  const radial=24,n=(stations-1)*3+1,strip=surface(name,m,n,radial);
  const axis=new V(),a=new V(),b=new V(),pt=new V();
  return rows=>{
   const centers=Array.from({length:n},(_,k)=>interpolate(rows,k/3));
   for(let i=0;i<n;i++){
    const center=centers[i],p=centers[Math.max(0,i-1)],q=centers[Math.min(n-1,i+1)];
    axis.set(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize();
    a.set(0,1,0).addScaledVector(axis,-axis.y).normalize();
    b.crossVectors(axis,a).normalize();
    const s=i/(n-1);
    for(let j=0;j<radial;j++){
     const angle=tau*j/radial;
     let fold=0;
     if(style===1)fold=(1.24*Math.sin(9*angle+s*4)+.76*Math.cos(13*angle-s*4))*Math.sin(pi*s);
     if(style===2)fold=(1.9*Math.cos(s*111-5*Math.cos(angle))+.7*Math.sin(s*95+angle*4))*(g((s-.38)/.16)+g((s-.82)/.08));
     pt.set(center[0],center[1],center[2]);
     pt.addScaledVector(a,Math.cos(angle)*(center[3]+fold)).addScaledVector(b,Math.sin(angle)*(center[4]+fold));
     strip.pos.setXYZ(i*radial+j,pt.x,pt.y,pt.z)
    }
   }
   strip.finish()
  }
 }
 const sides=hands.children.map((glove,i)=>{
  const sign=i===0?1:-1;
  for(const m of glove.children)if(m.name==='Ống tay')m.visible=false;
  const side=i===0?'trái':'phải';
  const upper=sleeve('Tay áo ngắn '+side,scrub,11,1);
  const band=sleeve('Viền tay áo '+side,piping,4,0);
  const arm=sleeve('Cánh tay '+side,jersey,16,2);
  const rib=sleeve('Bo cổ tay '+side,wrist,5,0);
  return (reach,effort=0)=>{
   const dz=i===0?16:48;
   const S=[201,247,-291];
   let E,ring;
   if(standing){
    E=[270+20*reach,4+effort*16+7*i,-125+reach*20-effort*14+12*i];
    ring=(x,y,z)=>new V(sign*x+glove.position.x,hands.position.y+y,hands.position.z+glove.position.z+dz+z);
   }else{
    // Solve the two-link arm in shirt space. The contact point on M1 stays
    // fixed as the demonstrator shifts weight, leans and looks down.
    glove.updateMatrix();
    const map=body.matrix.clone().invert().multiply(hands.matrix).multiply(glove.matrix);
    ring=(x,y,z)=>new V(sign*x,y,dz+z).applyMatrix4(map);
    const shoulder=new V(sign*S[0]-8,S[1],S[2]);
    const axis=ring(80,4,-2).sub(shoulder),d=axis.length();
    axis.normalize();
    const along=(347**2-276**2+d*d)/(2*d),bend=Math.sqrt(Math.max(0,347**2-along*along));
    const pole=new V(sign*(311+10*reach),24+13*reach+6*i-9*effort,-44+21*reach+10*i).sub(shoulder);
    pole.addScaledVector(axis,-pole.dot(axis)).normalize();
    const elbow=shoulder.addScaledVector(axis,along).addScaledVector(pole,bend);
    E=[elbow.x*sign,elbow.y,elbow.z];
   }
   const segment=(u,r,h=r)=>{
    const x=S[0]+(E[0]-S[0])*u+16*Math.sin(u*pi);
    return [sign*x-8*(1-u),S[1]+(E[1]-S[1])*u,S[2]+(E[2]-S[2])*u,r,h]
   };
   upper([
    [sign*108-8,233,-346,24,26],[sign*140-8,242,-329,49,54],
    [sign*171-8,249,-314,55,60],segment(.018,61,65),segment(.137,59,61),
    segment(.255,55,57),segment(.335,54,56),segment(.407,55,55),
    segment(.442,55,54),segment(.45,49,50),segment(.443,40,43)
   ]);
   band([segment(.394,54.2,55.4),segment(.399,55.7,56),segment(.441,55.5,54.9),segment(.446,54,53.5)]);
   const row=(x,y,z,r,h=r)=>[sign*x,y,z,r,h];
   const [ex,ey,ez]=E;
   const cuff=(x,y,z,r,h)=>[...ring(x,y,z).toArray(),r,h];
   const end=ring(80,4,0);
   const forearm=(x,fraction,r,h)=>{
    const u=standing?(ex-x)/(ex-80):fraction,arc=Math.sin(pi*u);
    return row(ex+(sign*end.x-ex)*u,ey+(end.y-ey)*u+2*arc,ez+(end.z-ez)*u+19*arc,r,h)
   };
   const inset=standing?0:1.4;
   arm([
    segment(.36,43,43),segment(.47,46,45),segment(.56,47,46),segment(.69,42,42),
    segment(.77,39,39),segment(.86,39,39),segment(.93,38,38),
    row(ex-6,ey+8,ez-4,39,38),forearm(ex-22,.10,40,39),
    forearm(233,.24,42,37),forearm(210,.38,41,36),
    forearm(182,.56,36,31),forearm(143,.72,32,28),
    cuff(115,9,-9,28-inset,24-inset),cuff(91,6,-4,25-inset,21-inset),cuff(72,4,-1,22-inset,18-inset)
   ]);
   rib([cuff(109,8,-8,27,23),cuff(105,7,-7,28,24),
        cuff(88,5,-4,26.7-inset,22.8-inset),cuff(82,4,-2,25.5-inset,21-inset),cuff(79,4,-2,23,19)])
  }
 });
 if(standing){
  body.name='Bác sĩ · cảnh minh họa ở người lớn';
  return (reach,effort,glance)=>{
   head.rotation.set(.245+.055*glance,-.095,.115);
   for(const pose of sides)pose(reach,effort);
  }
 }
 const hip=new V(0,-143,-430),offset=new V();
 let last;
 return time=>{
  const active=time>=10.30&&time<=24.45,example=time>=28&&time<=41;
  body.visible=hands.visible=active||example;
  if(!body.visible)return;
  // Clamp the approach to an anatomically reachable distance while
  // preserving the timing and position of the glove's contact with M1.
  const t=time>=17?time-17:time-11;
  const pressure=example?ramp(time,29.12,29.90)-ramp(time,30.36,31):
   ramp(t,1.42,2.62)-ramp(t,3.39,4.55);
  const reach=example?1-ramp(time,28.2,29.38)+ramp(time,30.56,31.9):1-ramp(t,.65,1.94)+ramp(t,4.25,5.66);
  const shift=example?ramp(time,28,29)-ramp(time,30.8,31.95):ramp(t,.32,1.64)-ramp(t,4.62,5.88);
  const pull=example?ramp(time,29,29.94)-ramp(time,30.46,31.28):ramp(t,1.38,2.68)-ramp(t,3.47,4.77);
  const look=example?ramp(time,30.05,30.96):0;
  const breath=Math.sin(1.62*time),balance=Math.sin(1.03*time+.75);
  // The two hands meet before contact. Both stay locked to the pad
  // throughout compression, then open independently as the arms relax.
  hands.position.set(5*balance*reach,-20+6*pressure-9*reach,73+43*reach-17*pressure);
  hands.rotation.set(.045*reach,.048*reach,-.055*reach);
  hands.children[0].position.x=22*reach;
  hands.children[1].position.set(-31*reach,5*reach,3*(1-pressure)+10*reach);
  if(time===last)return;
  last=time;
  // Rotate about the hips rather than the centre of the model. The upper
  // body leads the reach and rocks back with the pull. Let the head follow
  // slightly later and turn towards the foam plug as it leaves the mouth.
  body.rotation.set(-.057+.059*shift-.070*pull+.006*breath,
   .031-.058*shift+.022*pull+.012*balance,.037+.036*shift-.020*pull+.012*balance,'YXZ');
  body.position.copy(hip).sub(offset.copy(hip).applyQuaternion(body.quaternion));
  body.position.x+=3*balance-5*shift;
  body.position.y+=2*breath-7*shift+10*pull;
  body.position.z-=10;
  head.rotation.set(.25+.12*shift+.032*pressure-.165*look+.011*Math.sin(time*1.62-.45),
   .074+.054*shift+.057*look+.022*balance,.116+.066*shift-.061*look);
  body.updateMatrix();hands.updateMatrix();
  for(const pose of sides)pose(reach,pull)
 }
};
