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
  ['Dây bo','Dây ngắn trên bo','Bên trái có 3 dây trên bo đọc HX711. Bên phải có 5 dây từ giắc cáp đến ESP32-S3.']
 ];
 // The assembled loom has two seated boots. As it pulls free the moving
 // connector collars take their place, so no empty ring hangs in mid-air.
 const boots=pieces.filter(p=>p.m.userData.sleeve);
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
   if(name==='Dây TFT')return [4,{...bent(114,167,35,3-j,3.28,0,0),core:6-j}];
   if(name==='Dây phía sau TFT')return [4,{...bent(308,255,35,j-3,3.28,0,0),core:j}];
   if(name==='Bó dây bọc đen')return [4,bent(166,256,35,0,0,2,9)];
   if(name==='Dây nối bo HX711')return [5,bent(120,192,-19,j-1,3,2,5)];
   if(name==='Dây nhảy đến giắc cáp')return [5,bent(227,303,-19,j-2,3,2,5)];
   if(name==='Dây mô-đun áp suất')return [5,bent(172,251,-47,j-1.5,3,2,4)];
   if(name==='Cáp dẹt trong hộp')return [3,bent(289,312,89,j-4.5,1.75,0,0)];
   const [a,b]=n===27?[109,141]:n===42?[141,190]:[232,289];
   return [3,bent(a,b,89,j-4.5,1.75,0,n===27?0:4)];
 }
 function point(d,f){
   const k=f*f*(3-2*f),arc=Math.sin(f*Math.PI)**2;
   const x=d.a+(d.b-d.a)*f;
   if(d.core!=null){
     // A central conductor and six around it, in the same colour order at
     // both ends. Before, the seven tubes were flattened through each other.
     const y=[-2,-1,-1,0,1,1,2][d.core]*1.24;
     const z=[0,1,-1,0,-1,1,0][d.core]*1.24*Math.sqrt(3);
     return V(x,d.y+k*(y-d.dy),z*k)
   }
   return V(x,d.y-d.sag*arc,d.z*arc);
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
     wires.push({p,geo,copy,old,bright,lit:bright.color.clone(),centers,sections,n,r,rad});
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
 const docks=[],tips=new T.Group();scene.add(tips);tips.visible=false;
 const box=new T.BoxGeometry(1,1,1);
 const ferrule=new T.CylinderGeometry(1,1,1,24).rotateZ(Math.PI/2);
 const finish=[0x172333,0x53667e,0xf4b74c,0xd0deeb,0xf23854].map((color,j)=>new T.MeshStandardMaterial({color,metalness:j===2||j===3?.56:.15,roughness:.4}));
 function cap(k,x,y,count,pitch,right=false){
   const sign=right?1:-1,socket=new T.Group(),total=pitch*count+1;
   socket.userData.branch=k;tips.add(socket);socket.position.set(x,y+rowOffset(k),0);
   // Pair each pin with a strand, including the reversed display end.
   // The two transition points inside the ribbon are continuous, not plugs.
   const ends=[];
   for(const w of wires)if(w.p.branch===k)for(const j of [0,w.n]){
     const v=w.sections[j],delta=v.y-socket.position.y;
     if(Math.abs(v.x-x)>.001||Math.abs(delta)>total/2)continue;
     ends.push({w,j,delta});
   }
   ends.sort((a,b)=>a.delta-b.delta);
   if(ends.length!==count){tips.remove(socket);return}
   const terminal=e=>e.w.centers[e.j].clone().add(e.w.p.m.position);
   const axis=terminal(ends.at(-1)).sub(terminal(ends[0]));
   const ratio=Math.max(.48,Math.min(1.35,axis.length()/((count-1)*pitch)));
   axis.normalize();
   // Outward pull axes of the board headers, FSR tails and IDC carrier.
   let pull=V(0,1,0);
   if(k===0&&!right)pull.set(0,0,y===234?-1:1);
   if((k===1&&!right)||k===2)pull.set(0,.22,1);
   // The inner ribbon exits along the controller's local +Z (front wall).
   if(k===3)pull=x===312?V(Math.sin(.39),0,Math.cos(.39)):V(0,0,x===232?1:-1);
   if(k===4&&right)pull.set(-.347,-.408,-.845);
   pull.addScaledVector(axis,-axis.dot(pull)).normalize();
   const normal=pull.clone().multiplyScalar(-sign);
   const orient=q0.clone().setFromUnitVectors(X,normal);
   const projected=Y.clone().applyQuaternion(orient);
   const twist=Math.atan2(normal.dot(tmp.crossVectors(projected,axis)),projected.dot(axis));
   orient.premultiply(q0.clone().setFromAxisAngle(normal,twist));
   docks.push({socket,ends,orient,ratio,pull,sign,home:socket.position.clone(),collars:[]});
   function block(off,v,z,w,h,d,c,shape=box){
     const m=new T.Mesh(shape,finish[c]);m.layers.enable(k+1);m.layers.enable(8);
     m.position.set(off*sign,v,z);m.scale.set(w,h,d);socket.add(m);
     if(shape===ferrule)docks.at(-1).collars.push({m,home:m.position.clone()});
     return m
   }
   const ribbon=k===3;
   block(2.2,0,0,5.5,total,ribbon?5:4.2,0);
   block(.4,0,0,1.2,total+.7,ribbon?5.6:4.8,1);
   if(ribbon){
     // Ten ribbon conductors map to the two rows of five contacts on the
     // carrier. Keep the red edge marker, press bar and polarising key.
     socket.name='Giắc cáp dẹt IDC';
     block(2.25,0,2.56,1.55,total-.75,.78,1);
     block(3.8,0,2.7,2.7,3.5,.95,0);
     for(const side of [-1,1])block(2.7,side*(total/2-.35),0,4.7,1.5,5.9,1);
     block(1.1,-4.5*pitch,2.94,3.3,1.3,.19,4);
     for(let j=-2;j<=2;j++)for(const side of [-1,1]){
       block(5.04,j*2.54,side*1.27,.61,1.89,1.89,1);
       block(6.56,j*2.54,side*1.27,2.82,.83,.83,2);
     }
     return
   }
   if(k===4){
     socket.name='Đầu nối và cổ bọc dây TFT';
     // Collar over the sheath mouth. The cable enters one unit past it.
     block(-53.4,0,0,4.9,4.86,4.86,0,ferrule);
     for(const off of [-51.6,-55.2])block(off,0,0,.71,5.05,5.05,1,ferrule);
     block(1.6,0,2.33,2.7,5.08,.81,1);
   }
   for(let i=0;i<count;i++){
     const h=(i-(count-1)*.5)*pitch;
     block(3.3,h,2.11,1.6,.85,.15,3);
     block(6.3,h,0,3.2,.8,.85,2)
   }
 }
 for(const y of [234,252,133,153]){
   const [k,n]=y>200?[0,2]:[2,3];
   cap(k,117,y,n,3.1);cap(k,302,y,n,3.1,true)
 }
 cap(1,130,193,4,3.25);cap(1,292,193,4,3.25,true);
 cap(3,109,89,10,1.75);cap(3,190,89,10,1.75,true);
 cap(3,232,89,10,1.75);cap(3,312,89,10,1.75,true);
 cap(4,114,35,7,3.28);cap(4,308,35,7,3.28,true);
 for(const [x,r,n] of [[120,192,3],[227,303,5],...(counts['Dây mô-đun áp suất']?[[172,251,4]]:[])]){
   const y=n===4?-47:-19;cap(5,x,y,n,3);cap(5,r,y,n,3,true)
 }
 // Bind the insulating sleeves to their local runs so that the tape does
 // not follow a straight line through space while the cable is bowing.
 const wraps=rigid.filter(({p})=>p.branch!==3).map(({p,goal})=>{
   const anchors=[];
   for(const w of wires){
     if(w.p.branch!==p.branch||Math.abs(w.sections[0].y-goal.y)>4)continue;
     let best=Infinity,index=0;
     w.centers.forEach((v,j)=>{
       const d=tmp.copy(v).add(w.p.m.position).distanceToSquared(p.m.position);
       if(d<best){best=d;index=j}
     });
     anchors.push({w,index})
   }
   return {p,anchors}
 });
 function flexWraps(amount,rows){
   for(const {p,anchors} of wraps){
     const f=rows?.[p.branch]??amount;
     if(!anchors.length||!f||f===1)continue;
     const u=travel(f),weight=ease(f/.17)*ease((1-f)/.15);
     center.set(0,0,0);direction.set(0,0,0);
     for(const {w,index} of anchors){
       const at=index+u*(w.n*.5-index);
       const j=Math.min(w.n-1,Math.floor(at));
       center.add(tmp.copy(w.centers[j]).lerp(w.centers[j+1],at-j)).add(w.p.m.position);
       direction.add(tmp.subVectors(w.centers[j+1],w.centers[j]).normalize());
     }
     p.m.position.lerp(center.multiplyScalar(1/anchors.length),weight);
     p.m.quaternion.slerp(q0.setFromUnitVectors(Y,direction.normalize()),weight);
     bounds(p)
   }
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
   for(const p of boots)p.m.visible=true;
   tips.visible=false;used=false
 }
 // Keep the final part of each return stroke for alignment and seating.
 // In reverse, withdraw the pins on their own axes before swinging clear.
 const ease=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
 const travel=f=>Math.max(0,(f-.19)/.81);
 const sleeve=wires.find(w=>w.p.m.name==='Bó dây bọc đen');
 const center=V(),attachment=V(),offset=V(),orientation=q0.clone();
 function seat(dock,f){
   const {socket,ends,orient,ratio,pull,sign,home,collars}=dock;
   const depth=ease((f-(sign>0?.044:0))/.145);
   socket.visible=depth>0;
   if(!socket.visible)return;
   tips.visible=true;
   if(f===1){
     socket.position.copy(home);socket.quaternion.identity();socket.scale.setScalar(1);
     for(const {m,home} of collars){m.position.copy(home);m.quaternion.identity()}
     return
   }
   const progress=travel(f),turn=ease(progress/.86);
   const pitch=ratio+(1-ratio)*turn;
   const fitted=.68+.32*turn;
   socket.quaternion.copy(orient).slerp(q0.identity(),turn);
   socket.scale.set(depth*fitted, pitch*Math.min(1,depth*2), depth*fitted);
   // The plug body advances along the connector normal. Its pins sink
   // into the contact block as the harness returns to its authored form.
   center.set(0,0,0);
   for(const {w,j} of ends)center.add(w.centers[j]).add(w.p.m.position);
   socket.position.copy(center.multiplyScalar(1/ends.length))
    .addScaledVector(pull,depth*13*(1-ease(progress/.61)));
   for(const {w,j,delta} of ends){
     attachment.set(0,delta*pitch,0).applyQuaternion(socket.quaternion).add(socket.position);
     offset.copy(attachment).sub(w.p.m.position).sub(w.centers[j]).multiplyScalar(depth);
     // Hold the wire firmly at the connector, relaxing back to the
     // centreline down the first third of the insulation.
     for(let i=0;i<w.n*.38;i++){
       w.centers[j?w.n-i:i].addScaledVector(offset,1-ease(i/(w.n*.38)));
     }
   }
   if(collars.length){
     // Strain relief tracks the end of the sheath, independently of
     // the connector fan-out. Reset exactly to the rack at full spread.
     const end=sign<0?0:sleeve.n,adj=sign<0?1:sleeve.n-1;
     const anchor=sleeve.centers[end];
     direction.subVectors(sleeve.centers[adj],anchor).normalize();
     orientation.copy(socket.quaternion).invert();
     direction.applyQuaternion(orientation).multiplyScalar(-sign);
     center.copy(anchor).add(sleeve.p.m.position).sub(socket.position).applyQuaternion(orientation).divide(socket.scale);
     for(const {m,home} of collars){
       m.position.copy(center).addScaledVector(direction,home.x+sign*52);
       m.quaternion.setFromUnitVectors(X,direction);
       m.position.lerp(home,ease((f-.90)/.10));
       m.quaternion.slerp(q0.identity(),ease((f-.9)/.1))
     }
   }
 }
 function transfer(p,f){
   if(f<=0||f>=1)return [f,0,0];
   f=travel(f);
   const t=f,lift=Math.sin(Math.PI*t);
   if(p.branch<3)return [t,-14*lift,(p.branch===0?12:6)*lift];
   if(p.branch===4)return [t,-10*lift,-28*lift];
   if(p.branch===5){
     const short=p.m.name==='Dây nối bo HX711';
     // Clear the side of the rack before passing under the TFT loom.
     const u=ease((f-.28)/.72);
     const x=p.m.position.x-p.baseX+(short?58:125);
     const y=p.m.position.y-p.baseY+(short?17:12);
     const aim=short?344:410;
     const row=p.m.name==='Dây mô-đun áp suất'?-65:-37;
     return [u,(aim-x)*ease(f/.38)*(1-u),(row-y)*ease(f/.58)*(1-u)];
   }
   return [t,0,0]
 }
 function spread(amount,rows){
  if(amount<=0)return;
  used=true;tips.visible=false;
  for(const p of boots)p.m.visible=(rows?.[4]??amount)<.08;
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
  for(const {p,geo,copy,old,bright,lit,sections,centers,n,r} of wires){
   const f=rows?.[p.branch]??amount;
   if(!f)continue;
   const [u,dx,dy]=transfer(p,f);
   const m=p.m,src=geo.attributes,stride=r+1;
   m.geometry=copy;m.material=bright;
   const light=ease((f-.12)/.56);
   bright.color.copy(lit);if(light<1)bright.color.lerp(old.color,1-light);
   if(bright.emissive){
     bright.emissive.copy(lit).multiplyScalar(.16);
     if(light<1)bright.emissive.lerp(old.emissive,1-light)
   }
   // Interpolate the centreline, not opposing edges. A cross-section
   // cannot collapse into a hairline when the two tangents are opposite.
   const tilt=p.branch===4?Math.sin(Math.PI*u):0;

   for(let j=0;j<=n;j++){
     const center=centers[j].set(0,0,0);
     for(let k=0;k<r;k++)center.add(tmp.fromBufferAttribute(src.position,j*stride+k));
     center.multiplyScalar(1/r).add(m.position).lerp(sections[j],u).sub(m.position);
     const lateral=tilt*(sections[j].x-210);
     center.x+=dx+.08*lateral;center.y+=dy-.14*lateral;
     if(f<1){
       // Keep joined ribbon sections and the TFT fan-out contiguous.
       // A slight bow leads the middle of each harness around the boards.
       const arc=Math.sin(Math.PI*travel(f));
       const belly=Math.sin(Math.PI*j/n)**2;
       center.z+=arc*(p.branch===4?26:p.branch===5?19:8)*belly;
       center.y-=arc*(p.branch===3?3:5)*belly;
     }
   }
  }
  for(const d of docks)seat(d,rows?.[d.socket.userData.branch]??amount);
  flexWraps(amount,rows);
  for(const {p,geo,copy,centers,n,r,rad} of wires){
   const f=rows?.[p.branch]??amount;
   if(!f)continue;
   const u=f===1?1:travel(f),stride=r+1,attr=copy.attributes;
   const radius=geo.parameters.radius*(1-u)+rad*u;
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
 return {spread,restore,kinds,dispose(){restore();scene.remove(tips);box.dispose();ferrule.dispose();finish.forEach(m=>m.dispose());for(const w of wires){w.copy.dispose();w.bright.dispose()}}}
};
