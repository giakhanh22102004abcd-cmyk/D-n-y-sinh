// Standing adults, local coordinates in mm about the pelvis. Both shoes are
// grounded even when the upper body bends. Costume dimensions are illustrative.
window.makeStanding=function makeStanding(T,parent,doctor){
 'use strict';
 const G=new T.Group(),V=T.Vector3,pi=Math.PI,tau=2*pi,{cos,sin,pow,abs}=Math;
 parent.add(G);G.name=doctor?'Bác sĩ · tư thế đỡ':'Người lớn · tư thế đứng';
 const mat=(color,roughness=.91)=>new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide});
 const cotton=mat(doctor?0x06585e:0x2b3e5c),shadow=mat(doctor?0x064248:0x192940);
 const seam=mat(doctor?0x147276:0x405471),rubber=mat(doctor?0x144357:0x425164,.71);
 const mid=mat(0xdbe4e5,.78),shoe=mat(doctor?0xcbdede:0xf1ede4,.76),lace=mat(0xfefbf1),trim=mat(doctor?0x24828a:0xb5afa3,.78);
 const mix=(a,b,t)=>a+(b-a)*t;
 function ease(x,a,b){let t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
 const g=x=>Math.exp(-x*x);
 function sample(rows,y){
  let i=0;while(i<rows.length-2&&rows[i+1][0]<y)i++;
  const a=rows[Math.max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[Math.min(rows.length-1,i+2)];
  const dy=c[0]-b[0],t=Math.max(0,Math.min(1,(y-b[0])/dy)),s=1-t;
  return b.map((v,j)=>v*s*s*(1+2*t)+c[j]*t*t*(1+2*s)+dy*t*s*(s*(c[j]-a[j])/(c[0]-a[0])-t*(d[j]-b[j])/(d[0]-b[0])))
 }
 function put(host,name,geo,material){
  const node=new T.Mesh(geo,material);node.name=name;node.castShadow=node.receiveShadow=true;host.add(node);
 }
 function tube(host,name,m,pts,r,loop=false){
  const path=new T.CatmullRomCurve3(pts.map(p=>new V(...p)),loop);
  put(host,name,new T.TubeGeometry(path,Math.max(12,pts.length),r,6,loop),m)
 }
 function sheet(host,name,m,verts,ix,rev=false){
  const geo=new T.BoxGeometry(),Attr=geo.attributes.position.constructor;
  geo.clearGroups();geo.deleteAttribute('normal');geo.deleteAttribute('uv');
  geo.setAttribute('position',new Attr(new Float32Array(verts),3));geo.setIndex(rev?ix.reverse():ix);
  geo.computeVertexNormals();put(host,name,geo,m)
 }
 const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i));
 const centers=[];
 for(const s of [-1,1]){
  const dx=doctor?(s>0?193:211):(s>0?165:144);
  const dz=doctor?(s>0?62:-125):(s>0?86:-67);
  const yaw=s*(doctor?(s>0?.185:.36):s>0?.175:.23);
  centers.push([s*dx+58*sin(yaw),-930,dz+58*cos(yaw)]);
  // Half of a shared waistband transitions into an independent thigh
  // through a sewn inseam. Each side bends around its own knee and ankle.
  const kneeX=dx*.51+63,kneeZ=dz*.44+(doctor?89:56);
  const flare=doctor?8:0;
  const profile=[
   [-841,dx,dz,40,41],[-831,dx,dz,49+flare,52+flare],[-827,dx,dz,54+flare,56+flare],
   [-813,dx,dz+1,54+flare,57+flare],[-800,dx,dz+2,52+flare,54+flare],
   [-779,dx-2,dz+2,57+flare,58+flare],[-742,dx-4,dz-1,52+flare,56+flare],
   [-660,mix(dx,kneeX,.41),mix(dz,kneeZ,.4)-13,57+flare,63+flare],
   [-575,mix(dx,kneeX,.65),mix(dz,kneeZ,.64)-11,60+flare,69+flare],
   [-513,mix(dx,kneeX,.85),mix(dz,kneeZ,.89),58+flare,65+flare],
   [-468,kneeX,kneeZ,61+flare,67+flare],[-439,kneeX-1,kneeZ+5,63+flare,70+flare],
   [-417,kneeX-3,kneeZ+4,65+flare,72+flare],[-379,kneeX-7,kneeZ,66+flare,76+flare],
   [-301,mix(95,kneeX,.49),kneeZ*.72,72+flare*.63,81+flare*.5],
   [-214,98,kneeZ*.44,81,93],[-173,93,kneeZ*.3,85,98],
   [-136,90,kneeZ*.19,88,103],[-112,89,kneeZ*.13,89,107],[-40,87,1,89,113],[80,88,0,83,106]
  ];
  const hip=[[-214,171,107,5],[-100,170,112,-4],[-65,174,118,-7],[-34,172,121,-7],
             [-4,169,118,-5],[33,160,112,-3],[61,156,109,-2],[73,156,109,-2],[78,154,108,-2],[79,130,87,-2]];
  function pants(y,a,pad=0){
   const [,x,z,w,d]=sample(profile,y),[,W,D,Z]=sample(hip,y),co=cos(a),si=sin(a);
   const k=ease(y,-214,-99),ua=(a+pi/4)/(1.5*pi),q=Math.min(1,ua)*pi;
   const midline=ua>1;
   const hx=W*sin(q),hz=Z+D*(midline?-cos((ua-1)*3*pi):cos(q));
   // Fabric tension at the knee cap, diagonal folds behind it and
   // asymmetric stacking of cloth where it rests on the collar of the shoe.
   const knee=y+452+s*8,heel=y+802-4*s;
   const tuck=y+122+32*co+10*s;
   let fold=1.55*cos(a*7+s*.52+y*.009)+.69*cos(13*a+.021*y);
   fold+=g(knee/70)*(3.5-2*co)*sin(knee*.16+4*si+s*.7)+g((knee+33)/39)*2*sin(knee*.28-3*si);
   fold+=g(heel/53)*(4.4*sin(heel*.18+2.9*si+.6*s)+1.5*sin(heel*.32-3*si))+
      g(tuck/62)*(3.4*cos(.173*tuck+3*si)+1.7*cos(.219*tuck-5*si));
   fold-=2.2*g((a-1.65)/.085)+1.9*g((y+814)/2.75);
   // Taper the asymmetric folds to zero along the shared centreline.
   fold=fold*ease(y,69,26)*ease(y,-838,-821)*mix(1,ease(abs(sin(q)),0,.35),k)+pad;
   const fx=mix(x+(w+fold)*si,hx+fold*sin(q),k);
   const fz=mix(z+(d+fold)*co,hz+fold*cos(q),k);
   return [s*fx,y+4*cos(a+.35*s)*g((y+826)/34),fz]
  }
  const verts=[],ix=[],N=40,ys=[...seq(156,u=>-838+739*u),...seq(40,u=>-99+177*u).slice(1),79];
  ys.forEach((y,j)=>{
   for(let i=0;i<N;i++){
    let a=-pi/4+tau*i/N;
    verts.push(...(y===79?[0,79,-2]:pants(y,a)));
    if(j>0&&(i<30||y<=-99)){
     let h=(j-1)*N+i,k=(j-1)*N+(i+1)%N;
     ix.push(h,k,h+N,k,k+N,h+N)
    }
   }
  });
  sheet(G,'Quần · ống '+(s>0?'trái':'phải'),cotton,verts,ix,s<0);
  tube(G,'Đường may dọc',shadow,ys.slice(3,-2).map(y=>pants(y,1.66,.85)),1.14);
  tube(G,'Đường viền ống',seam,seq(41,t=>pants(-814,-pi/4+tau*t,.7)).slice(0,-1),.91,true);
  tube(G,'Miệng túi',shadow,seq(36,t=>pants(40-151*t,.58+.966*t,1)),2.4);
  tube(G,'Diễu túi',seam,seq(36,t=>pants(40-151*t,.65+.966*t,1.2)),1.07);
  if(doctor&&s===1){
   const points=[],ids=[];
   for(let j=0;j<=22;j++)for(let i=0;i<=12;i++){
    points.push(...pants(-328+131*j/22,1.03+1.27*i/12,3.2));
    const p=i+13*j;if(j<22&&i<12)ids.push(p,p+1,p+13,p+1,p+14,p+13);
   }
   sheet(G,'Túi quần bên',cotton,points,ids);
   tube(G,'Bo miệng túi',seam,seq(18,t=>pants(-203,1.03+1.27*t,4)),2.1);
   tube(G,'Viền túi',shadow,seq(18,t=>pants(-326,1.03+1.27*t,4)),1.3)
  }
  const foot=new T.Group();G.add(foot);foot.name=doctor?'Giày y tế':'Giày thể thao';
  foot.position.set(s*dx,-930,dz);foot.rotation.y=yaw;
  // Shoe last sampled from heel to toe. The arch lifts on the inner side,
  // with a rounded forefoot, separate outsole and stitched heel counters.
  const last=[[-84,0,8,92],[-81,21,6,105],[-72,36,2,117],[-51,45,0,122],[-23,47,0,126],
   [9,48,0,134],[33,48,2,133],[53,47,4,116],[84,51,1,90],[119,56,0,73],
   [146,56,1,62],[164,52,5,57],[180,42,10,51],[194,24,18,44],[199,0,24,42]];
  function lastPoint(z,a,type,lift=0){
   const [,w,b,h]=sample(last,z),u=sin(a),v=cos(a);
   const heel=ease(z,-20,-72),front=ease(z,144,194);
   const base=b+Math.max(0,-u*s)*4*g((z-57)/35),edge=base+24+heel*10-front*10;
   let Y,W;
   if(type===0){Y=mix(base,base+9,.5+.5*Math.sign(v)*pow(abs(v),.33));W=w}
   if(type===1){Y=mix(base+4,edge,.5+.5*Math.sign(v)*pow(abs(v),.4));W=w*1.025}
   if(type===2){Y=mix(edge-5,h,.5+.5*Math.sign(v)*pow(abs(v),.73));W=w*(.925-.102*v)}
   return [W*Math.sign(u)*pow(abs(u),type<2?.44:.797)-s*6*ease(z,109,179),Y+lift,z]
  }
  const M=28;
  for(let type=0;type<3;type++){
   const positions=[],triangles=[];
   for(let j=0;j<=42;j++)for(let i=0;i<M;i++){
    const a=tau*i/M;
    positions.push(...lastPoint(57.5-141.5*cos(pi*j/42),a,type));
    if(j>0){const p=(j-1)*M+i,q=(j-1)*M+(i+1)%M;triangles.push(p,p+M,q,q,p+M,q+M)}
   }
   sheet(foot,['Đế cao su','Lớp đệm đế','Thân giày'][type],[rubber,mid,shoe][type],positions,triangles)
  }
  for(const t of [-1,1]){
   tube(foot,'Ốp gót',trim,seq(24,u=>lastPoint(-67+101*u,t*(1.28+.76*u),2)),3.2);
   tube(foot,'Đường viền',mid,seq(26,u=>lastPoint(40+125*u,t*(1.07+.22*sin(u*pi)),2)),1.75);
   tube(foot,'Nẹp cổ giày',trim,seq(24,u=>lastPoint(31+87*u,t*.53,2,1)),3.2)
  }
  for(let i=0;i<(doctor?2:5);i++){
   const z=doctor?62+i*39:56+13*i;
   tube(foot,doctor?'Đai giày':'Dây giày',lace,seq(13,u=>lastPoint(z+4*u,(u-.5)*1.16,2,2)),doctor?7.3:2.65)
  }
  const sock=new T.CylinderGeometry(38,37,69,20);sock.translate(0,128,0);
  put(foot,'Tất',sock,doctor?mid:shadow)
 }
 return centers
};
