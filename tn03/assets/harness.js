// Pose the wiring in the same coordinates as the seven assemblies. The extra
// cable length in an exploded view is a drawing convention, not a cut list.
window.linkM1Wires=function(T,parts){
 const V=()=>new T.Vector3(),u=V(),n=V(),angle=V(),norm=V(),rest=V();
 const rotation=parts[0].m.quaternion.clone();
 const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
 const runs=[],wraps=[],local=[];
 const ends={
   'Cáp dẹt trong hộp':['case','pcb','inside'],
   'Dây tín hiệu':['beams','reader','cell'],
   'Dây nối FSR':['fsr','reader','contact'],
   'Dây tín hiệu bo quán tính':['imu','reader','imu'],
   'Bó dây bọc đen':['pcb','lid','display'],
   'Dây mô-đun áp suất':['pcb','case','aux']
 };
 for(const p of parts){
   const {m,i,rig}=p;
   const geo=m.geometry,name=m.name;
   if(name==='Băng cách điện màu hổ phách'){wraps.push(p);continue}
   let link=ends[name];
   if(name==='Cáp dẹt'){
     // The first fan-out is integral with the reader. The two external
     // sections meet at an intermediate two-ended IDC carrier.
     if(i===5){p.rig='reader';continue}
     link=geo.parameters.tubularSegments===42?['reader','ribbon','tail']:['ribbon','case','plug'];
   }
   if(!link)continue;
   const {tubularSegments:count,radialSegments:edges}=geo.parameters;
   const pos=geo.attributes.position,nor=geo.attributes.normal,stride=edges+1;
   const centers=Array.from({length:count+1},(_,j)=>{
     const v=V();for(let k=0;k<edges;k++)v.add(u.fromBufferAttribute(pos,j*stride+k));
     return v.multiplyScalar(1/edges)
   });
   const target=centers.map(v=>v.clone());
   const [from,to,kind]=link;
   p.flex=true;
   runs.push({p,from,to,kind,pos,nor,geo,count,stride,centers,target,xyz:pos.array.slice(),axes:nor.array.slice()});
 }
 // Anchor the insulating wraps to the closest point of the corresponding lead.
 for(const p of wraps){
   const orig=new T.Vector3(p.baseX,p.baseY,p.baseZ);
   let best=Infinity,anchor;
   for(const w of runs)if(w.kind===(orig.y>24?'contact':'cell')){
     w.centers.forEach((v,index)=>{
       const d=u.copy(v).add(w.p.m.position).distanceToSquared(orig);
       if(d<best){best=d;anchor={w,index}}
     })
   }
   if(anchor){p.flex=true;local.push({p,...anchor})}
 }
 function fit(p){
   const geo=p.m.geometry;
   geo.computeBoundingBox();geo.computeBoundingSphere();
   const b=geo.boundingBox;
   let k=0;
   for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z])
     p.corners[k++].set(x+p.baseX,y+p.baseY,z+p.baseZ);
 }
 let prior=null;
 return function update(pose){
   const key=[pose.reader,pose.fsr,pose.beams,pose.imu,pose.case,pose.lid,pose.pcb,pose.ribbon].join('/');
   // Rigid offsets are restored by layout(), so reapply the calculated wrap shift even on a repeated pose.
   if(key!==prior){
     prior=key;
     for(const w of runs){
       const {p,from,to,kind,pos,nor,count,stride,centers,target,xyz,axes}=w;
       const a=pose[from],b=pose[to],base=pose[p.rig];
       const reach=Math.min(1,Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])/65);
       const ab=[a[0]-base[0],a[1]-base[1],a[2]-base[2]];
       const de=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];
       if(!reach&&ab.every(v=>v===0)){
         pos.array.set(xyz);nor.array.set(axes);
         target.forEach((v,j)=>v.copy(centers[j]));
       }else{
         for(let j=0;j<=count;j++){
           const q=j/count,bulge=reach*Math.sin(Math.PI*q)**2;
           let k=smooth(q),dx=0,dy=0,dz=0;
           if(kind==='display'){k=smooth((q-.14)/.54);dx=21*bulge;dz=-8*bulge}
           if(kind==='contact'){
             // Keep the two return loops outside the edges of the acrylic.
             const flare=bulge*smooth((q-.22)/.32);
             k=smooth((q-.22)/.66);
             // The front pair passes inside the IMU bundle on its way
             // down. Keep the mounted harness in its own resting route.
             const inner=centers[0].z>0?smooth(a[1]/5)*(1-smooth((b[0]-78)/60)):0;
             dx=flare*(centers[0].z<0?-3:32-42*inner);
             dz=Math.sign(centers[0].z)*flare*(20-15*inner);
           }
           if(kind==='cell'){dx=bulge*8;dz=bulge*10;dy=-bulge*5}
           if(kind==='imu'){const f=bulge*smooth((q-.12)/.31);k=smooth((q-.12)/.86);dx=f*20;dz=f*8}
           if(kind==='tail'){dy=bulge*10;dz=-bulge*8}
           if(kind==='plug'){dy=bulge*14;dz=-bulge*3}
           if(kind==='inside'){dx=-6*bulge;dz=2.46*bulge}
           if(kind==='aux'){dx=bulge*7;dz=bulge*12}
           target[j].copy(centers[j]);
           target[j].x+=ab[0]+de[0]*k+dx;target[j].y+=ab[1]+de[1]*k+dy;target[j].z+=ab[2]+de[2]*k+dz;
         }
         // Rotate each cross-section without stretching the wire diameter.
         // Start on the original vertex buffers, never on the previous frame.
         for(let j=0;j<=count;j++){
           const l=Math.max(0,j-1),r=Math.min(count,j+1);
           rest.subVectors(centers[r],centers[l]).normalize();
           angle.subVectors(target[r],target[l]).normalize();
           rotation.setFromUnitVectors(rest,angle);
           for(let k=j*stride;k<(j+1)*stride;k++){
             u.fromArray(xyz,k*3).sub(centers[j]).applyQuaternion(rotation).add(target[j]);
             n.fromArray(axes,k*3).applyQuaternion(rotation);
             pos.setXYZ(k,u.x,u.y,u.z);nor.setXYZ(k,n.x,n.y,n.z)
           }
         }
       }
       pos.needsUpdate=nor.needsUpdate=true;fit(p)
     }
   }
   for(const {p,w,index} of local){
     norm.subVectors(w.target[index],w.centers[index]);
     norm.add(w.p.m.position);norm.x-=w.p.baseX;norm.y-=w.p.baseY;norm.z-=w.p.baseZ;
     p.m.position.set(p.baseX+norm.x,p.baseY+norm.y,p.baseZ+norm.z)
   }
 }
};
