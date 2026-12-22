// Separate mechanical trainer example. This is an illustration of a foam
// stopper, not a feature, measurement, or recorded outcome of the M1 trials.
window.foamDemo=function foamDemo(T,models){
 'use strict';const {scene}=models;
 const stage=new T.Group(),pi=Math.PI,angle=.64,origin=new T.Vector3(0,300,-109);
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
 turn(stage,'Viền đế',navy,[[-5.2,0],[-5.2,39],[-4,43],[-1,44],[1,43],[3,40],[3,0]]);
 turn(stage,'Chân đỡ',slate,[[2,39],[4,38],[7,35],[10,30],[12,26],[13,22],[13,0]]);
 turn(stage,'Gờ đế',rim,[[-2,44.1],[-1.5,44.8],[0,44.8],[.5,44.1],[.5,43]]);
 turn(nozzle,'Cổ thoát khí',navy,[[-9,21],[4,25],[14,24.5],[18,23.5],[21,22],[30,22],[33,23],[35,23],[37,22],[38,20],[38,16],[37,15],[35,15],[34,15.3]]);
 turn(nozzle,'Lòng ống',inner,[[36,15.2],[34,15],[12,15],[11,14],[10,13],[10,0]]);
 turn(nozzle,'Vòng nhận diện',rim,[[23,21.9],[23.6,22.6],[28.4,22.6],[29,21.9]]);
 turn(nozzle,'Mép ống',slate,[[30,22],[31,23.5],[32,24],[35,24],[37,23],[38.3,21],[38.3,17.3],[38,17]]);
 turn(plug,'Nút xốp',orange,[[-18,0],[-18,11],[-17,13],[-15,14],[-11,14.1],[1,14.1],[3,14.7],[4,16],[4.8,18],[6,19],[15,19],[17,18.6],[18.2,17.5],[19,15],[19,0]]);
 turn(plug,'Viền nút',tip,[[8,18.97],[8.4,19.15],[11.5,19.15],[12,18.97]]);
 const ease=a=>{a=Math.min(1,Math.max(0,a));return a*a*a*(10+a*(-15+6*a))};
 // Time remap eases into the first few centimetres and arrests the flight
 // near its apex. Parabolic travel is independent of all M1 inputs.
 const axis=new T.Vector3(0,Math.cos(angle),Math.sin(angle));
 const base=axis.clone().multiplyScalar(34.8).add(nozzle.position);
 const air=new T.Group();stage.add(air);
 const vapor=new T.MeshBasicMaterial({color:0x18bac5,transparent:true,opacity:0,depthWrite:false});
 for(let i=-1;i<=1;i++){
  const cv=new T.CatmullRomCurve3([0,.2,.4,.7,1].map(s=>new T.Vector3(i*(5+s*11),s*(49-i*6),s*s*5)));
  const obj=new T.Mesh(new T.TubeGeometry(cv,24,1.28,8,false),vapor);
  obj.name='Ký hiệu luồng khí';air.add(obj)
 }
 air.position.copy(base);air.rotation.x=angle;
 return t=>{
  stage.visible=t>=28;
  // Keep the same training bust in frame as the gaze travels from
  // the gloved hands to the outlet. No cut to a different model.
  const settle=ease((t-28)/1.93),dolly=ease((t-29.74)/.78),pan=ease((t-30.28)/3.25);
  const u=Math.min(1,Math.max(0,(t-30.55)/3.1)),q=1-Math.pow(1-u,1.75);
  const f=1.04*q-.04*(1-Math.exp(-26*q));
  const free=Math.max(0,f-.14);
  plug.position.copy(base).addScaledVector(axis,161*f);
  plug.position.y-=85*free*free;
  plug.rotation.set(angle+free*1.94,.65*free,-.51*free);
  const squash=ease((t-29.93)/.62)*(1-ease((t-30.55)/.34));
  plug.scale.set(1+.035*squash,1-.11*squash,1+.035*squash);
  air.visible=f>.14&&f<.81;
  air.scale.y=Math.max(.001,Math.min(1,(f-.139)*3));
  vapor.opacity=.88*ease((f-.14)/.17)*(1-ease((f-.49)/.32));
  const pin=plug.position.clone().add(origin);
  const camera=[-.57-.20*settle-.18*dolly-.25*pan,.17+.19*dolly-.11*pan,0,
   104+18*settle+202*dolly+36*pan,-10-81*dolly+45*pan,626-48*settle-403*dolly+61*pan];
  return {camera,shadow:100+Math.round(46*f+3*squash),pin}
 };
};
