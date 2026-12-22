// Exploded wiring. Each loose strand is the same tube as in the connected
// harness. The layout exaggerates spacing for teaching, not electrical pinout.
window.M1CableRack=function(T,pieces,scene){
 const V=(...v)=>new T.Vector3(...v),X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
 const kinds=[
  ['FSR','Hai đầu cảm biến chạm','Hai cặp dây đi từ hai màng FSR về mạch đọc.'],
  ['Bo phụ','Bo quán tính','Bốn dây tín hiệu của bo phụ trên tấm ép.'],
  ['Gối đo','Hai gối đo lực','Hai nhóm dây dẫn tín hiệu trái và phải về mạch đọc.'],
  ['Cáp dẹt','Cáp dẹt và bo nối','Hai đoạn cáp xám gặp nhau ở hai giắc IDC trên bo xanh.'],
  ['Màn hình','Bó dây màn hình','Các dây màu ở hai đầu nối bo điều khiển với màn hình TFT.'],
  ['Dây bo','Dây ngắn trên bo','Dây nối bộ đọc HX711 và dây trên bo điều khiển.']
 ];
 const wires=[],rigid=[],counts={};
 const rowOffset=window.M1Motion?.rowOffset || (()=>0);
 const origin=V(84.5,6.5,-52),joint=V(211,89,0);
 const jq=pieces[0].m.quaternion.clone().identity().setFromAxisAngle(Z,Math.PI/2).multiply(pieces[0].m.quaternion.clone().identity().setFromAxisAngle(X,1.25));
 const q0=pieces[0].m.quaternion.clone().identity(),direction=new T.Vector3(), tmp=V(),tmp2=V();
 function layout(name,n,j){
   const sign=i=>i?1:-1;
   const bent=(a,b,y,k,space,depth=3,sag=7)=>({a,b,y:y+k*space,dy:k*space,z:depth,sag});
   if(name==='Dây tín hiệu')return [2,bent(117,302,143+sign(j>=3)*10,j%3-1,3.05,3,6)];
   if(name==='Dây nối FSR')return [0,bent(117,302,243+sign(j>=2)*9,j%2-.5,3.15,4,6)];
   if(name==='Dây tín hiệu bo quán tính')return [1,bent(130,292,193,j-1.5,3.25,4,7)];
   if(name==='Dây TFT')return [4,{...bent(114,167,35,j-3,3.28,2,0),cluster:1}];
   if(name==='Dây phía sau TFT')return [4,{...bent(308,255,35,j-3,3.28,2,0),cluster:1}];
   if(name==='Bó dây bọc đen')return [4,bent(166,256,35,0,0,2,9)];
   if(name==='Dây nối bo HX711')return [5,bent(120,192,-19,j-1,3,2,5)];
   if(name==='Dây nhảy đến giắc cáp')return [5,bent(227,303,-19,j-2,3,2,5)];
   if(name==='Dây mô-đun áp suất')return [5,bent(172,251,-47,j-1.5,3,2,4)];
   if(name==='Cáp dẹt trong hộp')return [3,bent(289,312,89,j-4.5,1.75,0,0)];
   const [a,b]=n===27?[109,141]:n===42?[141,186]:[236,289];
   return [3,bent(a,b,89,j-4.5,1.75,0,n===27?0:4)];
 }
 function point(d,f){
   const k=f*f*(3-2*f),arc=Math.sin(f*Math.PI)**2;
   return V(d.a+(d.b-d.a)*f,d.y-d.sag*arc-(d.cluster?k*d.dy*.84:0),d.z*arc);
 }
 function mark(p,idx){p.branch=idx;p.m.layers.enable(idx+1);p.m.layers.enable(8)}
 for(const p of pieces){
   const m=p.m,name=m.name,geo=m.geometry;
   if(geo.type==='TubeGeometry'&&(/^(Dây |Cáp dẹt|Bó dây)/).test(name)){
     const {tubularSegments:n,radialSegments:r,radius}=geo.parameters;
     const id=name==='Cáp dẹt'?name+n:name;
     const j=counts[id]||0;counts[id]=j+1;
     const [idx,d]=layout(name,n,j);mark(p,idx);
     d.y+=rowOffset(idx);
     const copy=geo.clone(), stride=r+1;
     // Store cross-sections once. Surface normals are rotated with the path
     // during separation instead of shearing the round insulation flat.
     const centers=[],sections=[];
     for(let i=0;i<=n;i++){
       const v=V();
       for(let k=0;k<r;k++)v.add(tmp.fromBufferAttribute(geo.attributes.position,i*stride+k));
       centers.push(v.multiplyScalar(1/r));
       sections.push(point(d,i/n))
     }
     const rad=idx===3?.89:name==='Bó dây bọc đen'?4.4:Math.max(radius,1.05);
     const old=m.material,bright=old.clone();
     if(bright.color){
       if(bright.color.getHex()<0x262626&&bright.color.b<.08)bright.color.setHex(0x405573);
       if(bright.emissive)bright.emissive.copy(bright.color).multiplyScalar(.16)
     }
     wires.push({p,geo,copy,old,bright,centers,sections,n,r,rad});
   }else if(p.rig==='ribbon'||name==='Băng cách điện màu hổ phách'){
     const v=V(p.baseX,p.baseY,p.baseZ),wrap=name.startsWith('Băng');
     let goal,rot,idx;
     if(wrap){
       const upper=p.baseY>24;
       idx=upper?0:2;
       const y=upper?243+Math.sign(p.baseZ)*9:143+(p.baseX>35?10:-10);
       goal=point({a:117,b:302,y,sag:6,z:upper?4:3},.5);
       rot=pieces[0].m.quaternion.clone().identity().setFromUnitVectors(Y,X)
     }else{
       idx=3;goal=v.clone().sub(origin).applyQuaternion(jq).add(joint);
       rot=jq.clone().multiply(m.quaternion)
     }
     goal.y+=rowOffset(idx);mark(p,idx);rigid.push({p,goal,rot,initial:m.quaternion.clone(),corners:p.corners.map(v=>v.clone())})
   }
 }
 // Illustrative terminations, present only in the separated teaching view.
 // Both tips of each cable travel with its layer, including the two IDC ends.
 const tips=new T.Group();scene.add(tips);tips.visible=false;
 const box=new T.BoxGeometry(1,1,1);
 const finish=[0x172333,0x53667e,0xf4b74c,0xd0deeb].map((color,j)=>new T.MeshStandardMaterial({color,metalness:j>=2?.56:.15,roughness:.4}));
 function cap(k,x,y,count,pitch,right=false){
   const sign=right?1:-1,socket=new T.Group(),total=pitch*count+1;
   socket.userData.branch=k;tips.add(socket);socket.position.set(x,y+rowOffset(k),0);
   function block(off,v,z,w,h,d,c){
     const m=new T.Mesh(box,finish[c]);m.layers.enable(k+1);m.layers.enable(8);
     m.position.set(off*sign,v,z);m.scale.set(w,h,d);socket.add(m)
   }
   const ribbon=k===3;
   block(2.2,0,0,5.5,total,ribbon?5:4.2,0);
   block(.4,0,0,1.2,total+.7,ribbon?5.6:4.8,1);
   if(ribbon)block(3.3,0,2.65,2.5,4,1,1);
   for(let i=0;i<count;i++){
     const h=(i-(count-1)*.5)*pitch;
     block(3.3,h,ribbon?2.52:2.11,1.6,.85,.15,3);
     block(6.3,h,0,3.2,.8,.85,2)
   }
 }
 for(const y of [234,252,133,153]){
   const [k,n]=y>200?[0,2]:[2,3];
   cap(k,117,y,n,3.1);cap(k,302,y,n,3.1,true)
 }
 cap(1,130,193,4,3.25);cap(1,292,193,4,3.25,true);
 cap(3,109,89,10,1.75);cap(3,186,89,10,1.75,true);
 cap(3,236,89,10,1.75);cap(3,312,89,10,1.75,true);
 cap(4,114,35,7,3.28);cap(4,308,35,7,3.28,true);
 for(const [x,r,n] of [[120,192,3],[227,303,5],...(counts['Dây mô-đun áp suất']?[[172,251,4]]:[])]){
   const y=n===4?-47:-19;cap(5,x,y,n,3);cap(5,r,y,n,3,true)
 }
 function bounds(p){
   const m=p.m,g=m.geometry;
   g.computeBoundingBox();g.computeBoundingSphere();
   const {min,max}=g.boundingBox;
   m.updateMatrix();let k=0;
   for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z]){
    const c=p.corners[k++];c.set(x,y,z).applyMatrix4(m.matrix);
    c.x+=p.baseX-m.position.x;c.y+=p.baseY-m.position.y;c.z+=p.baseZ-m.position.z
   }
 }
 let used=false;
 function restore(){
   if(!used)return;
   for(const {p,geo,old} of wires){p.m.geometry=geo;p.m.material=old;bounds(p)}
   for(const {p,initial,corners} of rigid){
     p.m.quaternion.copy(initial);p.corners.forEach((v,i)=>v.copy(corners[i]))
   }
   tips.visible=false;used=false
 }
 // Release both ends together, then straighten each group in free space
 // before sliding it onto its own shelf. The first three groups unfold on
 // the left, while the TFT loom clears the display on the right.
 function transfer(p,f){
   if(f<=0||f>=1)return [f,0,0];
   const ease=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
   const t=f,lift=Math.sin(Math.PI*t);
   if(p.branch<3)return [t,-24*lift,(p.branch===0?14:6)*lift];
   if(p.branch===4)return [t,-10*lift,-28*lift];
   if(p.branch===5){
     const short=p.m.name==='Dây nối bo HX711';
     // Clear the side of the rack before passing under the TFT loom.
     const u=ease((f-.49)/.51);
     const x=p.m.position.x-p.baseX+(short?58:125);
     const y=p.m.position.y-p.baseY+(short?17:12);
     const aim=short?344:410;
     const row=p.m.name==='Dây mô-đun áp suất'?-65:-37;
     return [u,(aim-x)*ease(f/.23)*(1-u),(row-y)*ease(f/.53)*(1-u)];
   }
   return [t,0,0]
 }
 function spread(amount,rows){
  if(amount<=0)return;
  used=true;tips.visible=false;
  for(const tip of tips.children){
    const phase=rows?.[tip.userData.branch]??amount;
    tip.visible=phase>.96;
    if(tip.visible){
      tips.visible=true;
      tip.scale.setScalar(Math.min(1,(phase-.96)/.04));
    }
  }
  for(const {p,goal,initial,rot} of rigid){
    const f=rows?.[p.branch]??amount;
    if(!f)continue;
    const [u,dx,dy]=transfer(p,f);
    if(p.branch===3){
      // All IDC parts, including the solder artwork with a world-space
      // origin, turn around the same board pivot for the entire movement.
      q0.identity().slerp(jq,u);
      tmp.set(p.baseX,p.baseY,p.baseZ).sub(origin);
      tmp2.copy(p.m.position).sub(tmp).lerp(joint,u);
      tmp2.y+=rowOffset(3)*u;
      p.m.position.copy(tmp.applyQuaternion(q0)).add(tmp2);
      p.m.quaternion.copy(q0).multiply(initial);
    }else{
      p.m.position.lerp(goal,u);p.m.position.x+=dx;p.m.position.y+=dy;
      p.m.quaternion.copy(initial).slerp(rot,u);
    }
    bounds(p)
  }
  for(const {p,geo,copy,bright,sections,centers,n,r,rad} of wires){
   const f=rows?.[p.branch]??amount;
   if(!f)continue;
   const [u,dx,dy]=transfer(p,f);
   const m=p.m,src=geo.attributes,attr=copy.attributes,stride=r+1;
   m.geometry=copy;if(f>.25)m.material=bright;
   // Interpolate the centreline, not opposing edges. A cross-section
   // cannot collapse into a hairline when the two tangents are opposite.
   const tilt=p.branch===4?Math.sin(Math.PI*u):0;
   const radius=geo.parameters.radius*(1-u)+rad*u;
   for(let j=0;j<=n;j++){
     const center=centers[j].set(0,0,0);
     for(let k=0;k<r;k++)center.add(tmp.fromBufferAttribute(src.position,j*stride+k));
     center.multiplyScalar(1/r).add(m.position).lerp(sections[j],u).sub(m.position);
     const lateral=tilt*(sections[j].x-210);
     center.x+=dx+.24*lateral;center.y+=dy-.23*lateral;
   }
   for(let j=0;j<=n;j++){
     const a=Math.max(0,j-1),b=Math.min(n,j+1);
     direction.subVectors(centers[b],centers[a]).normalize();
     q0.setFromUnitVectors(X,direction);
     for(let k=0;k<=r;k++){
       const i=j*stride+k,theta=k/r*2*Math.PI;
       tmp.set(0,-Math.cos(theta),Math.sin(theta)).applyQuaternion(q0);
       tmp2.copy(tmp).multiplyScalar(radius).add(centers[j]);
       attr.position.setXYZ(i,tmp2.x,tmp2.y,tmp2.z);
       attr.normal.setXYZ(i,tmp.x,tmp.y,tmp.z)
     }
   }
   attr.position.needsUpdate=attr.normal.needsUpdate=true;
   bounds(p)
  }
 }
 return {spread,restore,kinds,dispose(){restore();scene.remove(tips);box.dispose();finish.forEach(m=>m.dispose());for(const w of wires){w.copy.dispose();w.bright.dispose()}}}
};
