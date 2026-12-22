// Separate mechanical trainer example. This is an illustration of a foam
// stopper, not a feature, measurement, or recorded outcome of the M1 trials.
window.foamDemo=function foamDemo(T,models){
 'use strict';const {scene}=models;
 const stage=new T.Group(),pi=Math.PI,angle=1.38,origin=new T.Vector3(0,349,6.5);
 stage.name='Minh họa riêng · nút xốp của áo tập';stage.position.copy(origin);stage.visible=false;scene.add(stage);
 const nozzle=new T.Group();stage.add(nozzle);nozzle.rotation.x=angle;nozzle.position.y=7;
 const plug=new T.Group();stage.add(plug);
 const mat=(color,roughness=.5,metalness=.035)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const navy=mat(0x102f47),slate=mat(0x24435a),rim=mat(0x19b6b0,.37),inner=mat(0x071626,.92);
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
 // Recessed insert in the mannequin's mouth.
 nozzle.position.y=0;nozzle.scale.x=1.30;
 // Move the lower jaw of this training shell, preserving the original closed
 // face in the fitting and measurement lessons. No displacement from sensors.
 let face=null,open=false;
 models.bust.traverse(m=>{if(m.name==='Khuôn mặt và vành tai')face=m});
 const vertices=face?.geometry.attributes.position;
 const rest=vertices?.array.slice(),spoken=rest?.slice();
 if(vertices){
  for(let i=0;i<rest.length;i+=3){
   const x=rest[i],y=rest[i+1],z=rest[i+2];
   if(z<-20||y>387||y<302)continue;
   const jaw=1/(1+Math.exp((y-355)/2.4))*Math.exp(-((x/47)**4))*Math.min(1,(z+20)/23);
   const Y=y-9*jaw,dist=(x/18)**2+((Y-350)/14)**2;
   spoken[i+1]=Y;spoken[i+2]=z-2*jaw-10*Math.exp(-dist*dist*1.48);
  }
 }
 function airway(visible){
  if(!vertices||visible===open)return;
  open=visible;vertices.array.set(open?spoken:rest);vertices.needsUpdate=true;face.geometry.computeVertexNormals();
 }
 turn(nozzle,'Vành mô phỏng ở miệng nộm',mat(0xbb735d),[[-6,13],[0,15.2],[2.1,15.7],[5.4,15.3],[6.7,14],[8.9,12],[8,10.8],[7,11]]);
 turn(nozzle,'Lòng miệng',mat(0x431f20),[[9.6,11.65],[8,11.65],[8,11],[7,10.2],[7,0]]);
 turn(nozzle,'Cửa thoát trên nộm',inner,[[9.55,10.58],[9,10.6],[8.9,10],[8.58,8],[8.55,0]]);
 turn(plug,'Nút xốp',orange,[[-18,0],[-18,11],[-17,13],[-15,14],[-11,14.1],[1,14.1],[3,14.7],[4,16],[4.8,18],[6,19],[15,19],[17,18.6],[18.2,17.5],[19,15],[19,0]]);
 turn(plug,'Viền nút',tip,[[8,18.97],[8.4,19.15],[11.5,19.15],[12,18.97]]);
 const ease=a=>{a=Math.min(1,Math.max(0,a));return a*a*a*(10+a*(-15+6*a))};
 // Time remap eases into the first few centimetres and arrests the flight
 // near its apex. Parabolic travel is independent of all M1 inputs.
 const axis=new T.Vector3(0,Math.cos(angle),Math.sin(angle));
 const base=axis.clone().multiplyScalar(8.1).add(nozzle.position);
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
