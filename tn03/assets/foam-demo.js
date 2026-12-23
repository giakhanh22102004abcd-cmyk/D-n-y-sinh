// Separate mechanical trainer example. This is an illustration of a foam
// stopper, not a feature, measurement, or recorded outcome of the M1 trials.
window.foamDemo=function foamDemo(T,models){
 'use strict';const {scene}=models;
 const stage=new T.Group(),pi=Math.PI,angle=1.38,origin=new T.Vector3(0,344.6,6.5);
 stage.name='Minh họa riêng · nút xốp của áo tập';stage.position.copy(origin);stage.visible=false;scene.add(stage);
 const plug=new T.Group();
 const mat=(color,roughness=.5,metalness=.035)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const orange=mat(0xff750d,.89),tip=mat(0xffb837,.91);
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
 // The cutaway uses the same world coordinates and camera as the shell. Its
 // isolated depth buffer lets the cartilage occlude itself through the shirt.
 const V=T.Vector3,cut=new T.Group(),v=(x,y,z)=>new V(x,y,z);
 cut.name='Đường thở · Lớp giải phẫu minh họa';scene.add(cut);
 models.airwayView=cut;
 function shell(color,roughness=.46,opacity=1){
  const m=mat(color,roughness);
  m.transparent=opacity<1;m.opacity=opacity;m.depthWrite=!m.transparent;
  return m
 }
 const core=shell(0x097788,.43),arc=shell(0x78e0da,.37),cricoid=shell(0x5bc7c4,.48),
   wall=shell(0x138f98,.52,.70),leaf=shell(0x58cfc7,.62,.78);
 function add(label,g,m,order=0){
   const o=new T.Mesh(g,m);o.name=label;o.renderOrder=order;cut.add(o);return o
 }
 function path(points){return new T.CatmullRomCurve3(points.map(p=>v(...p)))}
 function pipe(label,points,r,m,seg=22,radial=12,order=0){
   return add(label,new T.TubeGeometry(path(points),seg,r,radial,false),m,order)
 }
 // Continuous, elliptical anatomical profiles. Radius in the sagittal plane
 // is adjusted independently so the larynx tapers into the trachea.
 function contour(name,rows,material,flat=0){
  const n=40,g=new T.BoxGeometry(),Attr=g.attributes.position.constructor;
  const pos=[],idx=[];
  rows.forEach(([y,z,w,h],i)=>{
   for(let j=0;j<n;j++){
    const a=j*pi*2/n,x=Math.sin(a),c=Math.cos(a);
    pos.push(w*x,y,z+h*(c+flat*Math.max(0,c)*(Math.abs(c)**5-.5)));
    if(!i)continue;
    const l=(i-1)*n+j,r=(i-1)*n+(j+1)%n;
    idx.push(l,r,l+n,r,r+n,l+n);
   }
  });
  g.clearGroups();g.deleteAttribute('normal');g.deleteAttribute('uv');
  g.setAttribute('position',new Attr(new Float32Array(pos),3));g.setIndex(idx);g.computeVertexNormals();
  return add(name,g,material,2)
 }
 // The opening in each cartilage C faces the spine (negative Z). The
 // anatomical right main bronchus is wider, shorter and more vertical.
 const lower=[0,126,-106],upper=[0,239,-83];
 function branch(name,points,radius,count,long){
   const c=path(points),axis=new V(0,0,1);
   pipe(name,points,radius,core,40,28);
   const start=long?.036:.15,end=long?.956:.934;
   for(let i=0;i<count;i++){
    const t=start+(end-start)*i/(count-1),pt=c.getPointAt(t),dir=c.getTangentAt(t);
    const width=dir.clone().cross(axis).normalize(),front=width.clone().cross(dir).normalize();
    const pts=Array.from({length:23},(_,j)=>{
      const a=-2.49+j*4.98/22;
      return pt.clone().addScaledVector(width,(radius-.12)*Math.sin(a))
        .addScaledVector(front,(radius-.12)*Math.cos(a))
        .addScaledVector(dir,.30*Math.sin(2*a+.43*i)).toArray()
    });
    pipe(long?'Sụn khí quản hình chữ C':'Sụn phế quản',pts,long?1.81:1.36,arc,28,9)
   }
   const tip=c.getPointAt(1);
   const cap=add(name+' · đầu cắt',new T.CylinderGeometry(radius*.98,radius*.98,1,24),core);
   cap.position.copy(tip);cap.quaternion.setFromUnitVectors(v(0,1,0),c.getTangentAt(1));
 }
 branch('Khí quản',[upper,[0,212,-87],[0,167,-97],lower],11,17,true);
 branch('Phế quản chính phải',[[0,130,-105],[-10,119,-108],[-22,102,-112],[-29,88,-114]],9,6,false);
 branch('Phế quản chính trái',[[0,130,-105],[13,118,-108],[33,106,-111],[53,94,-116]],7.7,8,false);
 contour('Sụn nhẫn',[[235,-84,10.8,10.8],[237,-84,13.4,13.4],[243,-84,14,13.7],[246,-84,11.8,11.8]],cricoid);
 contour('Thanh quản',[[240,-84,11.4,11.6],[250,-84,13,12],[266,-83,16,13],[280,-84,14,12],[287,-86,11,10]],core);
 contour('Sụn giáp',[[247,-83,13.5,12],[250,-83,16,14],[261,-82,19.5,16],[273,-82,21,17],[275,-82,20.4,16]],wall,.32);
 for(const s of [-1,1]){
   pipe('Bờ sụn giáp',[[0,269,-63],[8*s,276,-66],[17*s,276,-72],[20*s,274,-87],[17*s,277,-96],[16*s,284,-98]],1.57,arc);
   pipe('Bờ dưới sụn giáp',[[0,250,-67],[11*s,249,-73],[15*s,250,-82],[15*s,252,-92]],1,cricoid);
 }
 // A sagittal cutaway. The roof, tongue and posterior wall have independent
 // profiles, leaving the front of the cavity open to the viewer.
 const cavity=new T.Group();cavity.name='Mặt cắt hầu miệng';cut.add(cavity);
 const lining=shell(0x602334,.72,.94),mucosa=shell(0xd97865,.66,.86),
       tongue=shell(0xc75450,.62,.99),palate=shell(0xd07a75,.7,.91);
 const tint=[lining,mucosa,tongue,palate,leaf];
 const alpha=tint.map(m=>m.opacity);
 tint.forEach(m=>{m.side=T.DoubleSide;m.forceSinglePass=true});
 // Join smooth three-dimensional contours. Surface normals are shared at
 // internal samples to avoid a succession of faceted ridges along the jaw.
 function tissue(name,sections,material,order){
   const n=60,k=10,paths=sections.map(path),g=new T.BoxGeometry(),A=g.attributes.position.constructor;
   const xyz=[],idx=[];
   for(let i=0;i<=n;i++){
     const c=new T.CatmullRomCurve3(paths.map(q=>q.getPoint(i/n)));
     for(let j=0;j<=k;j++){
       const a=i*(k+1)+j;
       xyz.push(...c.getPoint(j/k).toArray());
       if(i&&j)idx.push(a-k-2,a-k-1,a,a-k-2,a,a-1)
     }
   }
   g.clearGroups();g.deleteAttribute('normal');g.deleteAttribute('uv');
   g.setAttribute('position',new A(new Float32Array(xyz),3));g.setIndex(idx);g.computeVertexNormals();
   const o=new T.Mesh(g,material);o.name=name;o.renderOrder=order;cavity.add(o)
 }
 const outer=[[0,272,-94],[0,291,-102],[0,313,-106],[0,336,-104],[0,349,-102],[0,354,-93],[0,357,-75],[0,363,-59],[0,367,-42],[0,367,-25],[0,363,-8],[0,356,9]];
 const inner=[[0,272,-74],[0,284,-72],[0,296,-71],[0,308,-72],[0,320,-69],[0,332,-58],[0,336,-45],[0,336,-34],[0,334,-22],[0,331,-9],[0,332,0],[0,336,11]];
 const middle=outer.map(([x,y,z],i)=>[i<2?10:i>9?9:17,(y+inner[i][1])*.5,(z+inner[i][2])*.5]);
 tissue('Hầu và khoang miệng',[outer,middle,inner],lining,1);
 const border=(a,dy,dz)=>a.map(([,y,z],i)=>[0,y+dy[i],z+dz[i]]);
 const roof=border(outer,[0,0,0,1,1,2,2,2,2,2,1,0],[0,-2,-2,-2,-2,-1,0,0,0,0,0,0]);
 tissue('Thành sau họng',[outer.slice(0,4),roof.slice(0,4)],mucosa,3);
 const base=[[0,286,-69],[0,298,-69],[0,309,-71],[0,320,-68],[0,331,-57],[0,335,-43],[0,335,-30],[0,333,-16],[0,331,-5],[0,334,5]];
 const midline=[[5,286,-69],[7,298,-64],[9,308,-58],[13,315,-50],[15,320,-41],[16,324,-32],[16,325,-22],[12,326,-12],[8,327,-5],[4,333,5]];
 const jaw=[[0,286,-69],[0,294,-62],[0,300,-55],[0,306,-47],[0,311,-39],[0,315,-31],[0,318,-22],[0,321,-13],[0,324,-5],[0,332,5]];
 tissue('Lưỡi và đáy lưỡi',[base,midline,jaw],tongue,3);
 const arch=[[0,349,-81],[0,356,-77],[0,361,-66],[0,366,-48],[0,367,-30],[0,364,-12],[0,358,4]];
 tissue('Khẩu cái mềm và vòm miệng',[arch,[[5,349,-81],[8,356,-78],[11,362,-67],[12,367,-47],[12,369,-29],[9,366,-12],[4,358,4]],[[0,349,-81],[0,358,-81],[0,366,-67],[0,370,-50],[0,371,-31],[0,368,-13],[0,358,4]]],palate,4);
 const flap=contour('Nắp thanh quản',[[270,-72,1,1],[280,-68,5,1.8],[291,-67,7,1.7],[299,-69,6,1.4],[304,-71,5,1.15],[310,-74,1,.5]],leaf);
 flap.renderOrder=4;
  // Mid-sagittal orientation based on Netter, head and neck views 63 and 67.
 // The nasopharynx is ABOVE the soft palate. The oesophagus runs posterior
 // to the larynx, separate from the path of the illustrated stopper.
 const nasal=shell(0x602334,.68,.94),edge=shell(0xffb694,.75,.93),
   turbinate=shell(0xd36456,.66,.96),oesophagus=shell(0xa84f52,.73,.83),
   fibre=shell(0xf78471,.72,.57),posterior=shell(0xba564d,.61,.95);
 for(const m of [nasal,edge,turbinate,oesophagus,fibre,posterior]){
  m.side=T.DoubleSide;m.forceSinglePass=true;tint.push(m);alpha.push(m.opacity)
 }
 const nasalTop=[[0,344,-104],[0,353,-104],[0,373,-104],[0,385,-92],[0,390,-68],[0,397,-43],[0,398,-30],[0,388,-11],[0,377,12],[0,376,22]];
 const nasalBase=[[0,345,-80],[0,347,-81],[0,349,-81],[0,358,-77],[0,367,-66],[0,371,-48],[0,372,-34],[0,370,-17],[0,368,3],[0,371,21]];
 const recess=nasalTop.map(([,y,z],i)=>[7,(y+nasalBase[i][1])/2,(z+nasalBase[i][2])/2]);
 tissue('Hốc mũi và hầu mũi',[nasalTop,recess,nasalBase],nasal,1);
 tissue('Thành sau hầu mũi',[nasalTop,nasalTop.map(([,y,z],i)=>[0,y+(i<3?0:1.35),z-(i<4?1.8:0)])],posterior,3);
 function ridge(name,points,r,m,order=5){
  const obj=pipe(name,points,r,m,46,9,order);cavity.add(obj)
 }
 for(let j=0;j<2;j++){
  const ys=j?[381,385,387,388,388,386]:[374,376,378,379,379,378];
  const xs=j?[-69,-64,-53,-39,-31,-24]:[-73,-67,-48,-29,-17,-8];
  const curl=xs.map((z,i)=>[1,ys[i],z]);
  tissue(j?'Cuốn mũi giữa':'Cuốn mũi dưới',[
   curl,curl.map(([,y,z])=>[-1,y+2,z]),curl.map(([,y,z],i)=>[1,y+[0,5,6,6,5,1][i],z])],turbinate,3);
  ridge('Bờ cuốn mũi',curl,.64,edge)
 }
 ridge('Khẩu cái cứng',[[0,366,-57],[0,369,-35],[0,367,-17],[0,362,1]],1.18,edge);
 ridge('Lưỡi gà',[[0,361,-72],[0,354,-78],[0,349,-80],[0,347,-81]],1.95,turbinate);
 ridge('Viền lưỡi',base,.79,edge);
 ridge('Viền nắp thanh quản',[[0,282,-68],[0,293,-67],[0,302,-69],[0,310,-74]],1.15,edge);
 for(let j=0;j<13;j++){
   const t=j/12;
   ridge('Thớ cơ lưỡi',[[0,318+5*t,-21-1.5*t],[0,317+12*t,-35],[0,312+19*t,-49],[0,301+24*t,-63+t*t*6]],.33,fibre)
 }
 const post=[[0,305,-106],[0,289,-107],[0,276,-108],[0,256,-109],[0,234,-111],[0,212,-114],[0,170,-124],[0,120,-137]];
 const ant=[[0,305,-101],[0,289,-99],[0,276,-100],[0,256,-100],[0,234,-101],[0,212,-104],[0,170,-115],[0,120,-128]];
 tissue('Thực quản sau khí quản',[post,ant],oesophagus,2);
 ridge('Thành thực quản',post,.9,edge);
 ridge('Lòng thực quản',ant.map(([x,y,z],i)=>[x,y,(z+post[i][2])*.5]),1.18,nasal);

 const route=[[0,299,-88],[0,316,-88],[0,331,-86],[0,341,-76],[0,349,-55],[0,349,-32],[0,347,-9],[0,346,10],[0,350,25]];
 const track=path(route);
 models.orientAirway=cam=>{
  cavity.scale.x=cam.position.x>0?-1:1;
  if(clinicalObjects)clinicalObjects.relief.scale.x=-cavity.scale.x
 };
 const rays=[];
 for(let i=0;i<3;i++){
  const m=new T.MeshBasicMaterial({color:0xe3fffe,transparent:true,depthWrite:false});
  const b=add('Ký hiệu luồng khí',new T.RoundedBoxGeometry(3.4,14,3.4,3,1.6),m,7);
  rays.push(b)
 }
 cut.add(plug);plug.traverse(m=>{m.castShadow=m.receiveShadow=false});
 const up=v(0,1,0),axis=v(0,Math.cos(angle),Math.sin(angle));
 // Swap the entire airway to avoid overlap with the legacy foam trainer.
 const legacy=cut.children.filter(o=>o!==plug&&!rays.includes(o));
 let clinicalObjects,clinicalActive=false,practiceActive=false;
 // The plug follows the centre of the open mouth. Its flexible rim
 // compresses through the narrowing between the front teeth.
 const practiceTrack=path([[0,299,-88],[0,316,-88],[0,329,-85],[0,339,-75],
  [0,346,-58],[0,349,-39],[0,347,-19],[0,345,-3],[0,345.5,9],[0,347,19],[0,348.1,25]]);
 function showSection(value){
  const {anatomy,dye}=clinicalObjects,blend=value<1;
  anatomy.visible=value>.002;
  dye.opacity=value;
  if(dye.transparent!==blend){dye.transparent=blend;dye.needsUpdate=true}
 }
 function buildCutaway(){
  // Optional static anatomical display. It uses the trainer coordinate
  // system, with a separate foreign-body model and no link to USB values.
  const anatomy=new T.Group();anatomy.name='Giải phẫu đầu cổ · minh họa';anatomy.visible=false;cut.add(anatomy);
  const clinical=shell(0xfb7a12,.47);
  function ellipsoid(name,m,x,y,z,w,h,d,host=anatomy){
   const shape=new T.Group();
   const profile=Array.from({length:33},(_,i)=>{
    const a=(i/32-.5)*pi;return [h*Math.sin(a),w*Math.cos(a)]
   });
   turn(shape,name,m,profile);
   shape.position.set(x,y,z);shape.scale.z=d/w;host.add(shape);
   return shape
  }
  // The orange object rests at the inlet. It is independent of the
  // mechanical plug and the violet food bolus shown only in the film.
  const particle=ellipsoid('Dị vật màu cam ở lối vào thanh quản',clinical,0,298,-88,12.9,14.4,12.6);
  particle.rotation.x=-.32;
  // Draw a continuous sagittal relief. Each section follows two splines,
  // with real surface depth and interpolated tissue colour across the span.
  // Only the relief is mirrored to face the camera, never the foam.
  const relief=new T.Group(),spine=new T.Group();
  relief.name='Mặt cắt dọc liên tục';spine.name='Cột sống cổ';
  anatomy.add(relief);relief.add(spine);
  const dye=shell(0xffffff,.77);dye.vertexColors=true;dye.side=T.DoubleSide;
  dye.forceSinglePass=true;
  const Attr=new T.BoxGeometry().attributes.position.constructor;
  const ribbon=(name,a,b,col,d,h=1,n=34,k=12,host=relief)=>{
   const spline=pts=>new T.CatmullRomCurve3(pts.map(([z,y,x=0])=>v(x,y,z))).getPoints(n);
   const l=spline(a),r=spline(b),colors=col.map(c=>new T.Color(c)),pos=[],rgb=[],index=[];
   const geo=new T.BoxGeometry();geo.clearGroups();geo.deleteAttribute('uv');geo.deleteAttribute('normal');
   for(let i=0;i<=n;i++)for(let j=0;j<=k;j++){
    const u=i/n,t=j/k,w=t*(col.length-1),s=Math.min(col.length-2,Math.floor(w));
    const p=l[i].clone().lerp(r[i],t),arc=Math.sin(t*pi);
    const round=.38+.62*Math.sin(u*pi);
    pos.push(p.x+d+arc*h*round,p.y,p.z);
    const c=colors[s].clone().lerp(colors[s+1],w-s);
    c.multiplyScalar(.87+.13*round+.012*Math.sin(p.y*3.1)*Math.sin(2*p.z+1.2*p.y));
    rgb.push(c.r,c.g,c.b);
    const q=i*(k+1)+j;if(i&&j)index.push(q-k-2,q-k-1,q,q-k-2,q,q-1)
   }
   geo.setAttribute('position',new Attr(new Float32Array(pos),3));
   geo.setAttribute('color',new Attr(new Float32Array(rgb),3));geo.setIndex(index);geo.computeVertexNormals();
   const mesh=new T.Mesh(geo,dye);mesh.name=name;host.add(mesh)
  };
  const flesh=[0xb36752,0xe79a7d,0xf2ad8b,0xe18c73,0x994737],
   foldTone=[0x874032,0xc7745d,0xf2ab8f,0xd48567,0x82372d],
   muscle=[0x974533,0xc56e55,0xdb8969,0xbf614e,0x884036],
   bone=[0xac7357,0xf4d0af,0xffefd6,0xe9be94,0xa46956],
   cart=[0xad715b,0xe2a686,0xffdbb6,0xf4c3a0,0xc28064],
   air=[0x6a3026,0x74342a,0x7b392e,0x713128,0x662c23];
  // A continuous deep fascial sheet joins the base of the skull to the
  // prevertebral muscles, the floor of the mouth and the lower neck.
  ribbon('Tổ chức mềm vùng cổ',
   [[5,360],[-12,373],[-50,377],[-85,382],[-111,389],[-137,383],[-142,361],[-142,320],[-145,272],[-155,216],[-151,166],[-146,122],[-127,115]],
   [[5,360],[8,328],[2,317],[-14,305],[-33,297],[-47,290],[-57,279],[-60,253],[-65,230],[-71,195],[-81,162],[-92,124],[-127,115]],
   [0xd38670,0xf3b195,0xd18c74,0xe69e7e,0xc87565,0xebb095],-29,2,90,22);
  const posteriorWall=[[-103,377],[-106,354],[-107,331],[-108,306],[-109,287],[-110,267],[-111,243],[-114,217],[-120,189],[-127,160],[-135,126]];
  const shift=(p,a,b=0)=>p.map(([z,y])=>[z+a,y+b]);
  ribbon('Fascia trước cột sống',shift(posteriorWall,-16),shift(posteriorWall,-1),muscle,-24,4,62);
  ribbon('Cơ co thắt hầu',shift(posteriorWall,-6),posteriorWall,flesh,-13,2,60);
  ribbon('Cơ sâu sau cột sống',[[-130,376],[-132,330],[-135,274],[-140,225],[-143,200]],
   [[-140,376],[-141,330],[-145,274],[-151,225],[-148,194]],muscle,-20,1.4);
  // A continuous ligament and intervertebral discs bind the vertebral
  // bodies. No detached posterior projections or marker pins.
  ribbon('Dây chằng dọc trước',[[-112,379],[-114,324],[-116,271],[-120,223],[-125,197]],
   [[-136,379],[-137,324],[-139,271],[-143,223],[-145,197]],cart,-18,2,42,12,spine);
  for(let i=0;i<7;i++){
   const y=365-i*25,z=-123-.48*i-.18*i*i;
   const line=(sy,dy,w)=>[[z+w,y+sy-1],[z,y+sy+dy],[z-w,y+sy+1]];
   const margin=a=>[[z+7*a,y+11],[z+9*a,y+9],[z+8*a,y+1],[z+9*a,y-9],[z+7*a,y-11]];
   ribbon('Thân đốt cổ C'+(i+1),margin(1),margin(-1),bone,-14,1.6,19,12,spine);
   ribbon('Xương xốp',line(8,-.6,7),line(-8,.6,7),[0xf2cda8,0xe0ac86,0xf1c79f],-11,1,12,9,spine);
   if(i<6)ribbon('Đĩa đệm cổ',line(-10,.2,9),line(-15,-.2,9),[0xb77f68,0xf3d3b5,0xc09378],-10,.7,14,7,spine)
  }
  // Air and food share the pharynx above the larynx. The food path
  // then continues behind the larynx and through a narrow oesophagus.
  ribbon('Ổ miệng và hầu miệng',
   [[11,355],[-3,360],[-27,365],[-51,366],[-71,358],[-85,357],[-95,373],[-104,373],[-107,347],[-108,319],[-108,300],[-109,280]],
   [[10,337],[-1,332],[-20,331],[-39,330],[-54,325],[-62,315],[-65,306],[-68,295],[-70,290],[-73,285],[-81,279],[-99,272]],
   air,-23,2,70,20);
  ribbon('Đáy hầu',[[-108,320],[-108,306],[-106,292],[-104,282],[-99,270]],
   [[-68,315],[-66,302],[-68,290],[-76,277],[-99,270]],air,-24,.5);
  ribbon('Hầu thanh quản',[[-106,315],[-108,295],[-109,274],[-110,257],[-106,244]],
   [[-106,315],[-94,295],[-98,274],[-99,257],[-106,244]],air,-20,2);
  ribbon('Thành sau hầu',posteriorWall.slice(0,7),shift(posteriorWall.slice(0,7),2.1),foldTone,-7,1.2);
  const oes=[[-105,251],[-106,237],[-109,213],[-113,193],[-120,166],[-126,143],[-131,124]];
  ribbon('Miệng thực quản',[[-109,256],[-111,251],[-111,244],[-111,236]],
   [[-102,256],[-101,251],[-101,244],[-101,236]],foldTone,-14,1);
  ribbon('Thực quản',shift(oes,5),shift(oes,-5),foldTone,-13,2,51);
  ribbon('Lòng thực quản xẹp',shift(oes,1),shift(oes,-1),air,-9,.24,42,6);
  ribbon('Bờ trước thực quản',shift(oes,1),shift(oes,4),flesh,-7,.8,42,8);
  const tr=[[-83,249],[-84,232],[-88,206],[-94,178],[-100,152],[-105,125]];
  ribbon('Khí quản',shift(tr,12),shift(tr,-13),air,-17,1.35,53,16);
  for(const s of [-1,1])ribbon('Thành khí quản',shift(tr,10*s),shift(tr,13*s),flesh,-9,1,43,7);
  for(let i=0;i<16;i++){
   const y=234-i*6.78,z=-71.7-.19*(234-y);
   ribbon('Sụn khí quản',[ [z-1,y+2],[z+2,y+2],[z+3,y+.6] ],
    [[z-1,y-2],[z+1,y-2],[z+3,y+.5]],cart,-5,.84,10,7)
  }
  // The teeth seat in the gingiva and the mandibular symphysis closes
  // the anterior floor of the mouth. The soft palate continues posteriorly.
  ribbon('Khẩu cái cứng',[[5,365],[-8,371],[-30,372],[-48,372],[-57,370]],
   [[5,355],[-9,359],[-30,362],[-48,362],[-57,362]],bone,-9,3);
  ribbon('Khẩu cái mềm',[[-52,371],[-62,368],[-73,362],[-79,355],[-80,352]],
   [[-52,362],[-60,361],[-68,356],[-76,351],[-80,352]],flesh,-5,2);
  ribbon('Niêm mạc khẩu cái',[[5,361],[-17,365],[-42,367],[-61,364],[-73,357],[-79,352]],
   [[5,356],[-17,360],[-42,361],[-61,359],[-73,353],[-79,352]],foldTone,-1,1.5);
  ribbon('Xương hàm dưới',[[9,332],[10,324],[9,318],[2,312],[-8,311]],
   [[3,333],[-3,328],[-5,323],[-8,317],[-8,311]],bone,-5,2);
  ribbon('Răng cửa dưới',[[9,326],[10,334],[9,337]],[[3,326],[4,335],[9,337]],bone,-2,1);
  ribbon('Răng cửa trên',[[11,365],[12,356],[10,354]],[[4,365],[5,355],[10,354]],bone,-2,1);
  ribbon('Sàn miệng',[[-2,325],[-12,322],[-31,312],[-47,300],[-53,294]],
   [[-1,314],[-13,306],[-30,299],[-45,293],[-53,294]],muscle,-11,3);
  const dorsal=[[2,331],[-3,334],[-19,336],[-35,336],[-48,333],[-57,327],[-64,316],[-66,306],[-62,296],[-58,294]];
  ribbon('Lưỡi và rễ lưỡi',dorsal,
   [[2,331],[-1,326],[-6,322],[-13,317],[-21,312],[-32,305],[-43,301],[-52,297],[-57,294],[-58,294]],
   [0xf3aa91,0xe48676,0xc96158,0xab5347,0xc97059],-7,6,63,22);
  ribbon('Niêm mạc lưỡi',dorsal,dorsal.map(([z,y],j)=>[z+(j===0?-1:1),y-1.25]),[0xdd8d75,0xf6ba9d,0xcc7364],-.7,.62,47,6);
  ribbon('Chỗ bám cơ cằm lưỡi',[[-3,322],[-7,324],[-11,325],[-18,326]],
   [[-3,315],[-7,314],[-12,314],[-18,312]],muscle,-4.1,1.1);
  // Fan fibres originate at the inner superior genial tubercle.
  const fan=[[-8,329],[-19,333],[-31,333],[-43,331],[-53,326],[-59,318],[-61,309],[-58,302],[-50,297]];
  const fanCurve=new T.CatmullRomCurve3(fan.map(([z,y])=>v(0,y,z)));
  for(let j=0;j<19;j++){
   const u=j/18,p=fanCurve.getPointAt(u),z=p.z,y=p.y;
   const fiber=(w)=>[[-4,318+w*.27],[-4+.22*(z+4),318+(y-318)*.24+w*.3],[-4+.55*(z+4),318+.62*(y-318)+w*.62],[z,y+w]];
   ribbon('Cơ cằm lưỡi',fiber(-.28),fiber(.34),[0xa85342,0xf4ae8a,0xd48870],.36+j*.015,.16,19,4)
  }
  ribbon('Củ cằm trên',[[-3,320],[-5,320],[-6,318]],[[-3,316],[-5,316],[-6,318]],bone,1,.8,11,7);
  ribbon('Xương móng',[[-46,294],[-50,296],[-55,295],[-56,291]],
   [[-46,294],[-49,289],[-54,289],[-56,291]],bone,-1,1.4);
  ribbon('Dây chằng móng – nắp thanh môn',[[-54,294],[-58,293],[-65,292]],
   [[-54,290],[-59,289],[-65,288]],cart,.65,.71,25,8);
  ribbon('Hố lưỡi nắp thanh môn',[[-65,309],[-64,300],[-66,299],[-69,305]],
   [[-61,307],[-60,296],[-65,295],[-69,305]],muscle,-4,1.5);
  // The open inlet lies behind the leaf and in front of the arytenoids.
  ribbon('Cửa vào thanh quản',[[-81,297],[-67,289],[-68,274],[-70,260],[-72,242]],
   [[-81,297],[-98,289],[-98,274],[-97,260],[-96,242]],air,-19,1.2);
  ribbon('Nếp phễu nắp thanh môn',[[-68,301],[-75,290],[-86,284],[-96,283]],
   [[-68,292],[-75,284],[-86,280],[-96,280]],foldTone,-16,.83);
  ribbon('Bờ sau thanh quản',[[-96,283],[-93,272],[-93,258],[-94,246],[-94,237]],
   [[-96,283],[-101,272],[-101,258],[-100,246],[-99,237]],foldTone,-12,1.2);
  ribbon('Tiền đình thanh quản',[[-70,301],[-76,289],[-86,283],[-96,284]],
   [[-69,284],[-76,277],[-86,276],[-96,283]],air,-17,1);
  ribbon('Sụn phễu',[[-95,285],[-91,280],[-91,273],[-90,268]],
   [[-95,285],[-99,280],[-100,273],[-99,268]],cart,-8,2);
  ribbon('Nắp thanh môn',[[-71,311],[-67,306],[-63,296],[-63,286],[-66,278],[-70,273]],
   [[-71,311],[-73,305],[-71,296],[-69,286],[-70,278],[-70,273]],foldTone,-3,2.3,42,14);
  ribbon('Bờ trước thanh quản',[[-62,288],[-63,272],[-68,250],[-73,228]],
   [[-69,288],[-72,272],[-75,250],[-76,228]],foldTone,-12,1);
  ribbon('Sụn giáp',[[-65,280],[-62,274],[-62,263],[-66,254],[-70,248]],
   [[-65,280],[-70,272],[-71,263],[-72,254],[-70,248]],cart,-3,2);
  for(const side of [-1,1]){
   const z=side<0?-94:-70;
   for(const y of [263,272])ribbon(y===263?'Nếp thanh âm':'Nếp tiền đình',
    [[z,y+3],[z-6*side,y+1],[z-9*side,y]],[[z,y-3],[z-6*side,y-1],[z-9*side,y]],flesh,-7,1,18,7);
  }
  ribbon('Cung sụn nhẫn',[[-70,249],[-68,245],[-69,239],[-72,237]],
   [[-70,249],[-74,245],[-75,239],[-72,237]],cart,-4,1.5);
  ribbon('Mảnh sụn nhẫn',[[-95,259],[-91,252],[-92,241],[-96,237]],
   [[-95,259],[-99,252],[-100,241],[-96,237]],cart,-5,1.7);
  anatomy.traverse(m=>{if(m.isMesh){m.layers.set(1);m.castShadow=m.receiveShadow=false}});
  return {anatomy,spine,particle,relief,dye}
 }
 function setMode(){
  const section=clinicalActive||practiceActive;
  for(const o of legacy)o.visible=!section;
  if(!section)cavity.visible=lining.opacity>.002;
  for(const ray of rays)ray.visible=!section&&ray.material.opacity>.01;
  plug.visible=!clinicalActive;
  if(section&&!clinicalObjects)clinicalObjects=buildCutaway();
  if(clinicalObjects){
   showSection(1);
   clinicalObjects.anatomy.visible=section;
   clinicalObjects.particle.visible=clinicalActive
  }
 }
 models.practiceCutaway=enabled=>{
  if(!!enabled===practiceActive)return;
  practiceActive=!!enabled;clinicalActive=false;
  setMode();
  if(enabled)clinicalObjects.spine.visible=true
 };
 models.clinicalMode=(active,showBones=true,obstruction=true)=>{
  practiceActive=false;clinicalActive=!!active;setMode();
  if(active){
   clinicalObjects.spine.visible=showBones;
   clinicalObjects.particle.visible=obstruction
  }
 };
 cut.traverse(m=>{if(m.isMesh){m.layers.set(1);m.castShadow=m.receiveShadow=false}});
 
 return t=>{
  stage.visible=cut.visible=t>=28;airway(stage.visible);
  const dolly=ease((t-29.52)/.94),pan=ease((t-30.55)/2.40),widen=ease((t-32.36)/1.53);
  const rise=Math.max(0,Math.min(1,(t-30.48)/1.21));
  // The slow-motion shot accelerates through the upper airway, then
  // decelerates on leaving the lips under a downward acceleration.
  const s=rise*rise*(1.74-.74*rise);
  const free=Math.max(0,Math.min(1,(t-31.69)/2.16)),f=1-Math.pow(1-free,1.68);
  const curve=practiceActive?practiceTrack:track;
  const pin=curve.getPointAt(s).addScaledVector(axis,174*f);
  pin.y-=88*f*f;
  plug.position.copy(pin);
  const tangent=practiceActive
   ?curve.getPointAt(Math.min(1,s+.052)).sub(curve.getPointAt(Math.max(0,s-.052))).normalize()
   :curve.getTangentAt(s);
  plug.quaternion.setFromUnitVectors(up,tangent);
  plug.rotateX(f*1.7);plug.rotateY(f*.59);plug.rotateZ(-f*.49);
  const squash=ease((t-29.80)/.55)*(1-ease((t-30.50)/.35));
  plug.scale.set(.726*(1+.04*squash),.77*(1-.1*squash),.726*(1+.04*squash));
  if(practiceActive){
   const turn=ease((t-30.63)/.33)*(1-ease((t-31.18)/.25));
   const lips=ease((t-31.20)/.27)*(1-ease((t-31.70)/.18));
   plug.scale.y*=1-.2*turn-.12*lips;
   plug.scale.z*=1-.34*turn-.52*lips;
   showSection((.68+.32*ease((t-29.5)/.67))*(1-ease((t-31.85)/.68)));
   // A stationary sagittal view during the turn avoids foreshortening.
   // Only the camera target follows the plug until it clears the lips.
   const close=ease((t-29.15)/1.15),follow=ease((t-30.62)/1.12),
    fly=ease((t-31.55)/1.64);
   const camera=[-.48-1.065*close+.27*fly,.112-.104*close+.075*fly,
    0,139+177*close+23*follow-12*fly,-77+7*close+55*follow+92*fly,
    976-760*close-8*follow+97*fly];
   return {camera,shadow:100+Math.round(46*f+3*squash),pin}
  }
  const show=ease((t-29.52)/.72)*(1-ease((t-31.44)/.59));
  cavity.visible=!clinicalActive&&show>.002;
  tint.forEach((m,i)=>m.opacity=alpha[i]*(m===leaf?1:show));
  const pulse=ease((t-29.63)/.23)*(1-ease((t-30.36)/.63));
  rays.forEach((b,i)=>{
   const u=((t-29.58)*.99+i/3)%1;
   b.position.set(0,137+u*122,-90+u*24);
   b.rotation.x=.2;b.material.opacity=pulse*.95*Math.sin(Math.max(0,u)*pi);b.visible=!clinicalActive&&b.material.opacity>.01
  });
  // Slight oblique establishing view, then a profile close-up. The tilt
  // keeps the tracheal bifurcation in view during the cutaway.
  const camera=[-.48-.93*dolly+.19*pan,.112-.072*dolly+.048*pan,
    0,139+175*dolly+28*pan+2*widen,-77+31*dolly+82*pan+50*widen,976-702*dolly+28*pan+40*widen];
  return {camera,shadow:100+Math.round(46*f+3*squash),pin}
 };
};
