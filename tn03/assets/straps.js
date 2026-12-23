// The four sewn returns enter the existing 23 × 4.65 mm slots in the M1 base.
// Webbing runs and fasteners are illustrative, following the setup photographs.
window.trainingStraps=function trainingStraps(T,bust){
 const group=new T.Group();group.name='Đai vai và đai bụng';
 const surface=window.bustPoint, V=T.Vector3, half=Math.PI/2, pi=Math.PI;
 const material=(color,roughness=.65,metalness=.04,opt={})=>new T.MeshStandardMaterial({color,roughness,metalness,...opt});
 const weave=material(0xffffff,.88,0,{vertexColors:true});
 const graphite=material(0x171a21,.54),lip=material(0x343942,.45),dark=material(0x0c1016,.72);
 const orange=material(0xed8119,.49),trim=material(0x40444d,.45);
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 function mesh(where,g,m,name,x=0,y=0,z=0){
   const part=new T.Mesh(g,m);part.name=name;part.position.set(x,y,z);part.castShadow=part.receiveShadow=true;
   where.add(part);return part;
 }
 // Solve the front or back of the textile cover at the requested x.
 function skin(x,y,back=false){
   let lo=0,hi=half,p;
   for(let i=0;i<13;i++){
     const a=(lo+hi)/2;p=surface(y,Math.sign(x)*(back?pi-a:a));
     if(Math.abs(p[0])<Math.abs(x))lo=a;else hi=a;
   }
   return p[2];
 }
 function shoulder(x,y,back=false,stand=2.6){
   return [x,y,skin(x,y,back)+(back?-stand:stand)];
 }
 // A swept rectangular ribbon with rolled selvedges, a subtle twill and
 // alternating warp ribs. Reuse one orthogonal frame per cross-section.
 function band(pts,width,h,axis,name){
   const line=new T.CatmullRomCurve3(pts.map(p=>new V(...p)));
   line.arcLengthDivisions=400;const n=Math.ceil(line.getLength()/1.74),cols=10;
   const g=new T.BoxGeometry(width,h,1,cols,1,n),p=g.attributes.position;
   const colors=new p.constructor(new Float32Array(3*p.count),3),frames=[];
   for(let j=0;j<=n;j++){
     const v=line.getPointAt(j/n),t=line.getTangentAt(j/n);
     let side=new V(...axis);
     if(axis[0]===1&&v.y>233)side.y=-Math.sign(v.x)*.17*smooth((v.y-233)/19);
     if(axis[0]===1 && v.y>85 && v.y<247){
       const back=v.z< -106,fall=smooth((v.y-85)/18)*(1-smooth((v.y-219)/28));
       const slope=(skin(v.x+10,v.y,back)-skin(v.x-10,v.y,back))*.05;
       side.z=Math.max(-1,Math.min(1,slope))*fall;
     }
     side.addScaledVector(t,-side.dot(t)).normalize();
     frames.push([v,side,new V().crossVectors(t,side).normalize()]);
   }
   // Sort by distance along each woven band, not by box face. A changing
   // draw range can then follow the sewn end around the shoulder and back.
   const station=new Uint16Array(p.count);
   const a=new V();
   for(let i=0;i<p.count;i++){
     const k=Math.round((p.getZ(i)+.5)*n),x=p.getX(i),j=Math.round((x/width+.5)*cols);
     station[i]=k;
     const edge=Math.min(j,cols-j),b=p.getY(i),[at,right,up]=frames[k];
     const lane=edge===1?Math.sign(x)*(width/2-.75):x;
     const rib=(k%2)*.078+((k+j)%3===0?.029:0)+(edge===1?.16:0);
     a.copy(at).addScaledVector(right,lane).addScaledVector(up,b+Math.sign(b)*rib);
     p.setXYZ(i,a.x,a.y,a.z);
     const c=edge===0?.003:edge===1?(k%4===0?.011:.025):(.005+(k%2)*.007+((k+j)%3===0?.005:0));
     colors.setXYZ(i,c,c*1.08,c*1.22);
   }
   const idx=g.index.array,triangles=Array.from({length:idx.length/3},(_,i)=>3*i);
   const along=i=>station[idx[i]]+station[idx[i+1]]+station[idx[i+2]];
   triangles.sort((a,b)=>along(a)-along(b));
   const reordered=new idx.constructor(idx.length);
   triangles.forEach((i,j)=>{reordered[3*j]=idx[i];reordered[3*j+1]=idx[i+1];reordered[3*j+2]=idx[i+2]});
   idx.set(reordered);
   g.setAttribute('color',colors);g.computeVertexNormals();mesh(group,g,weave,name);
 }
 const boxes=new Map();
 function box(g,m,x,y,z,w,h,d,r,name){
   const key=[w,h,d,r].join(',');
   if(!boxes.has(key))boxes.set(key,new T.RoundedBoxGeometry(w,h,d,2,r));
   return mesh(g,boxes.get(key),m,name,x,y,z);
 }
 function buckle(point,axis,front,release=false){
   const g=new T.Group();g.name=release?'Khóa bấm hai lẫy':'Tăng đơ đai vai';group.add(g);
   g.position.copy(point);
   const t=axis.normalize(),x=new V().crossVectors(t,front).normalize(),z=new V().crossVectors(x,t);
   const matrix=g.matrix.clone().makeBasis(x,t,z);g.quaternion.setFromRotationMatrix(matrix);
   const add=(m,x,y,z,w,h,d,r,n)=>box(g,m,x,y,z,w,h,d,r,n);
   for(const s of [-1,1]){
     add(graphite,s*12,0,0,3.85,release?34:23,5.1,1.78,'Thành khóa');
     add(graphite,0,s*(release?15.5:10),0,24,3.7,5.1,1.4,'Thanh luồn đai');
     if(!release)add(lip,0,s*10,2.52,19,.63,.35,.12,'Gờ bo mép');
   }
   if(!release){
     add(graphite,0,0,1.58,24,5.8,3.2,.9,'Thanh giữ đai');
     for(let i=-4;i<5;i++)add(lip,2.1*i,0,3.17,.7,3.45,.46,.2,'Khía tăng ma sát');
   }else{
     add(graphite,0,0,.6,25.5,18.65,6,1.93,'Vỏ khóa cài');
     add(dark,0,6,3.58,21.7,1.13,.4,.18,'Đường ráp khóa');
     add(lip,0,-.14,3.61,12,9,.98,.65,'Nắp khóa');
     for(const s of [-1,1])add(orange,s*12.86,-.4,.58,3.82,10.4,5.9,1.78,'Lẫy mở khóa');
     for(let k=-1;k<=1;k++)add(graphite,0,2.14*k,4.12,8,.77,.64,.28,'Gân khóa');
   }
 }
 for(const sign of [-1,1]){
   const x=42*sign,right=[1,0,0],up=[0,1,0];
   const slot=b=>[[x,42*b,1.83],[x,55*b,1.83],[x,59.8*b,2.37],[x,61*b,5.44],
     [x,61*b,11.1],[x,62.7*b,13.48],[x,68.3*b,13.52],[x,71.8*b,11.4],[x,76*b,6.3]];
   const sx=y=>sign*(42+66*smooth((y-75)/146));
   const strap=slot(1);
   for(let y=83;y<=239;y+=6)strap.push(shoulder(sx(y),y));
   for(const y of [242,246,248])strap.push(shoulder(sx(y),y));
   for(const [y,z] of [[251,-65],[253,-85],[254,-111],[253,-137],[251,-157]])strap.push([108*sign,y,z]);
   for(const y of [248,246,242])strap.push(shoulder(sx(y),y,true));
   for(let y=239;y>=-124;y-=6){
     const overlap=1-smooth((Math.min(Math.abs(y),Math.abs(y+125))-11)/15);
     strap.push(shoulder(sign*(42+66*smooth((y+117)/317)),y,true,2.75+3.36*overlap));
   }
   band(strap,19.8,1.72,right,'Sợi đai dệt qua vai');
   const yy=143,mid=new V(...shoulder(sx(yy),yy));
   const slope=(skin(mid.x+10,yy)-skin(mid.x-10,yy))/20;
   const dir=new V(...shoulder(sx(yy+8),yy+8)).sub(new V(...shoulder(sx(yy-8),yy-8)));
   buckle(mid,dir,new V(-slope,0,1));
   const lower=slot(-1);
   for(const y of [-83,-97,-110,-125])lower.push(shoulder(x,y));
   band(lower,19.8,1.72,right,'Đai dọc dưới đế');
   buckle(new V(...shoulder(x,-106)),new V(0,1,0),new V(0,0,1),true);
   // The two waist legs converge at the flank and continue across the back.
   for(const b of [-1,1]){
     const belt=[[sign*35,b*31,1.78],[sign*67,b*31,1.78]];
     for(let i=0;i<=22;i++){
       const a=.47+1.04*i/22,y=b*(31-30*smooth(i/22)),p=surface(y,sign*a);
       if(Math.abs(p[0])<73)continue;
       belt.push([p[0]+sign*2.47*Math.sin(a),y,p[2]+2.47*Math.cos(a)]);
     }
     band(belt,17,1.64,up,'Đai bụng bên hông');
   }
 }
 function loop(y,start,gap){
   const pts=[];
   for(let i=0;i<=86;i++){
     const a=start+(2*pi-2*start)*i/86,p=surface(y,a);
     pts.push([p[0]+gap*Math.sin(a),y,p[2]+gap*Math.cos(a)]);
   }
   band(pts,20,1.84,[0,1,0],'Đai ôm lưng');
 }
 loop(0,1.43,4.30);
 loop(-125,0,4.21);
 return group;
};
