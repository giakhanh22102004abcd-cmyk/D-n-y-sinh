// Separate mechanical trainer example. This is an illustration of a foam
// stopper, not a feature, measurement, or recorded outcome of the M1 trials.
window.foamDemo=function foamDemo(T,models){
 'use strict';const {scene}=models;
 const stage=new T.Group(),pi=Math.PI,angle=1.38,origin=new T.Vector3(0,344.6,6.5);
 stage.name='Minh họa riêng · nút xốp của áo tập';stage.position.copy(origin);stage.visible=false;scene.add(stage);
 const plug=new T.Group();stage.add(plug);
 const mat=(color,roughness=.5,metalness=.035)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const orange=mat(0xff721c,.89),tip=mat(0xffa82e,.91);
 // Fine, repeatable open-cell grain, generated locally.
 if(typeof document!=='undefined'&&T.CanvasTexture){
  const tile=document.createElement('canvas');tile.width=tile.height=128;
  const ctx=tile.getContext('2d'),im=ctx.createImageData(128,128);
  let seed=43;
  for(let j=0;j<im.data.length;j+=4){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const v=255-139*Math.pow(seed/4294967296,5);
   im.data[j]=im.data[j+1]=im.data[j+2]=v;im.data[j+3]=255;
  }
  ctx.putImageData(im,0,0);
  const tx=new T.CanvasTexture(tile);tx.wrapS=tx.wrapT=1000;
  for(const m of [orange,tip])Object.assign(m,{map:tx,bumpMap:tx,bumpScale:.2});
 }
 // Revolve profiles to form a genuinely open socket and soft, rolled edges.
 function turn(host,label,m,profile){
  const geo=new T.BoxGeometry(),Attr=geo.attributes.position.constructor;
  const xyz=[],uv=[],idx=[],n=80;let path=0;
  profile.forEach(([y,r],j)=>{
   if(j)path+=Math.hypot(y-profile[j-1][0],r-profile[j-1][1]);
   for(let i=0;i<=n;i++){
    const a=i*2*pi/n;
    xyz.push(Math.sin(a)*r,y,Math.cos(a)*r);
    uv.push(i/n*2,path/50);
    if(i<n&&j){
     const k=(j-1)*(n+1)+i,b=k+n+1;
     idx.push(k,k+1,b,b,k+1,b+1);
    }
   }
  });
  geo.clearGroups();geo.deleteAttribute('normal');geo.setAttribute('position',new Attr(new Float32Array(xyz),3));geo.setAttribute('uv',new Attr(new Float32Array(uv),2));geo.setIndex(idx);geo.computeVertexNormals();
  const obj=new T.Mesh(geo,m);obj.name=label;obj.castShadow=obj.receiveShadow=true;host.add(obj);
 }
 // Reuse the scan's closed boundary around the lips. The open pose replaces
 // everything inside this edge loop, so no second set of lips or tube can
 // intersect the face. The rest pose keeps its original mesh and normals.
 let face;
 models.bust.traverse(m=>{if(m.name==='Khuôn mặt và vành tai')face=m});
 function fitFace(mesh){
  const {geometry,material}=mesh,rest=geometry.attributes.position;
  // One complete loop on the 4,372-vertex hm08 head in head.js, clockwise
  // from the philtrum. The chin rotates down and back into the neck.
  const edge=[1787,3921,3922,3923,3924,3941,3920,2594,2597,2598,3579,2599,2600,3542,2619,2620,2621,2694,2700,491,
    485,479,401,400,399,1392,380,379,1429,378,377,374,1786,1808,1791,1790,1789,1788];
  if(rest.count!==4372||!geometry.index)return;
  const idx=geometry.index.array,neighbors=Array.from({length:rest.count},()=>[]);
  for(let k=0;k<idx.length;k+=3){
   const a=idx[k],b=idx[k+1],c=idx[k+2];
   neighbors[a].push(b,c);neighbors[b].push(a,c);neighbors[c].push(a,b)
  }
  const seam=new Set(edge),remove=new Set([474]);
  for(const i of remove)for(const j of neighbors[i])if(!seam.has(j))remove.add(j);
  if(remove.size!==722)return;
  const shell=[],lips=[],lining=[],throat=[];
  for(let k=0;k<idx.length;k+=3){
   const a=idx[k],b=idx[k+1],c=idx[k+2];
   if(!remove.has(a)&&!remove.has(b)&&!remove.has(c))shell.push(a,b,c)
  }
  const p=Array.from(rest.array);
  for(let k=0;k<p.length;k+=3){
   const x=p[k],y=p[k+1],z=p[k+2];
   if(z<=-86||y>=390||y<285)continue;
   const blend=Math.min(1,Math.max(0,(y-285)/21),Math.max(0,(z+86)/77));
   const jaw=17*blend*blend*(3-2*blend)*Math.exp(-((x/49)**4))/(1+Math.exp((y-355)/4));
   p[k+1]-=jaw;p[k+2]-=jaw*.17;
  }
  // Follow the cheek contour on both sides. The upper and lower lips are
  // different depths. The inner shell tapers to a closed, recessed cavity.
  let outer=edge;
  function loop(out,w,h,top,bottom,bend,center,soft){
   const ids=edge.map((j,i)=>{
    const theta=Math.atan2(p[3*j]/28,(p[3*j+1]-346)/23);
    const a=theta*.66+Math.sign(theta)*Math.min(i,edge.length-i)*pi/19*.34;
    const x=Math.sin(a),y=Math.cos(a);
    const arch=soft*Math.max(0,y)*Math.exp(-((x/.22)**2));
    const z=(top+bottom)/2+(top-bottom)/2*y-bend*x*x;
    return p.push(w*x, center+h*y*(1-.105*x*x)-arch,z)/3-1
   });
   for(let i=0;i<ids.length;i++){
    const j=(i+1)%ids.length;
    out.push(outer[j],outer[i],ids[i],outer[j],ids[i],ids[j]);
   }
   outer=ids
  }
  loop(shell,25.4,19.8,21.8,13.2,10.8,346.1,1.6);
  loop(shell,22.9,17.9,23.4,15.9,11.0,346.6,1.8);
  loop(lips,21.4,16.9,24.1,17.0,11.2,346.8,1.6);
  loop(lips,19.4,15.1,23.8,17.3,10.4,346.9,1.3);
  loop(lips,18.4,13.7,21.6,16.2,9.7,347.0,.7);
  loop(lining,18.2,13.2,17.5,13.8,8.4,347.0,.4);
  loop(lining,18.6,13.4,12.1,9.5,7.6,346.1,.2);
  loop(throat,19.6,14.6,5.5,3.6,5.2,345,0);
  loop(throat,19.0,14.6,-5,-6,4.2,343,0);
  loop(throat,15.0,11.2,-17,-18,2.2,341,0);
  const back=p.push(0,340,-23)/3-1;
  outer.forEach((a,i)=>throat.push(outer[(i+1)%outer.length],a,back));
  const g=geometry.clone();
  g.clearGroups();g.deleteAttribute('normal');
  g.setAttribute('position',new rest.constructor(new Float32Array(p),3));
  g.setIndex(shell.concat(lips,lining,throat));
  let start=0;
  [shell,lips,lining,throat].forEach((row,i)=>{g.addGroup(start,row.length,i);start+=row.length});
  g.computeVertexNormals();
  const opened=new T.Mesh(g,[material[0],material[1],mat(0x632d30,.93),mat(0x452027,1)]);
  opened.name=mesh.name;opened.castShadow=opened.receiveShadow=true;
  opened.visible=false;mesh.parent.add(opened);
  return opened
 }
 const opened=face&&fitFace(face);
 function airway(visible){
  if(!opened)return;
  face.visible=!visible;opened.visible=visible
 }
 turn(plug,'Nút xốp',orange,[[-18,0],[-18,11],[-17,13],[-15,14],[-11,14.1],[1,14.1],[3,14.7],[4,16],[4.8,18],[6,19],[15,19],[17,18.6],[18.2,17.5],[19,15],[19,0]]);
 turn(plug,'Viền nút',tip,[[8,18.97],[8.4,19.15],[11.5,19.15],[12,18.97]]);
 const ease=a=>{a=Math.min(1,Math.max(0,a));return a*a*a*(10+a*(-15+6*a))};
 // Time remap eases into the first few centimetres and arrests the flight
 // near its apex. Parabolic travel is independent of all M1 inputs.
 const axis=new T.Vector3(0,Math.cos(angle),Math.sin(angle));
 const base=axis.clone().multiplyScalar(19.8);
 const air=new T.Group();stage.add(air);
 const vapor=new T.MeshBasicMaterial({color:0x18bac5,transparent:true,opacity:0,depthWrite:false});
 for(let i=-1;i<=1;i++){
  const cv=new T.CatmullRomCurve3([0,.2,.4,.7,1].map(s=>new T.Vector3(i*(5+s*11),s*(49-i*6),s*s*5)));
  const obj=new T.Mesh(new T.TubeGeometry(cv,24,1.28,8,false),vapor);
  obj.name='Ký hiệu luồng khí';air.add(obj)
 }
 air.position.copy(base);air.rotation.x=angle;
 return t=>{
  stage.visible=t>=28;airway(stage.visible);
  // Keep the same training bust in frame as the gaze travels from
  // the gloved hands to the outlet. No cut to a different model.
  const settle=ease((t-28)/1.93),dolly=ease((t-29.74)/.78),pan=ease((t-30.28)/3.25);
  const u=Math.min(1,Math.max(0,(t-30.55)/3.1)),q=1-Math.pow(1-u,1.75);
  const f=1.04*q-.04*(1-Math.exp(-26*q));
  const free=Math.max(0,f-.14);
  plug.position.copy(base).addScaledVector(axis,169*f);
  plug.position.y-=93*free*free;
  plug.rotation.set(angle+free*1.94,.65*free,-.51*free);
  const squash=ease((t-29.93)/.62)*(1-ease((t-30.55)/.34));
  plug.scale.set(.68*(1+.035*squash),.76*(1-.11*squash),.68*(1+.035*squash));
  air.visible=f>.14&&f<.81;
  air.scale.y=Math.max(.001,Math.min(1,(f-.139)*3));
  vapor.opacity=.47*ease((f-.14)/.17)*(1-ease((f-.49)/.32));
  const pin=plug.position.clone().add(origin);
  const camera=[-.71-.08*settle-.13*dolly-.19*pan,.145-.095*dolly+.058*pan,
    0,143-9*settle+265*dolly-42*pan,-72+73*dolly+71*pan,1042-23*settle-680*dolly+37*pan];
  return {camera,shadow:100+Math.round(46*f+3*squash),pin}
 };
};
