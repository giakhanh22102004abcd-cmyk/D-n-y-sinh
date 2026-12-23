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
 models.orientAirway=cam=>{cavity.scale.x=cam.position.x>0?-1:1};
 const rays=[];
 for(let i=0;i<3;i++){
  const m=new T.MeshBasicMaterial({color:0xe3fffe,transparent:true,depthWrite:false});
  const b=add('Ký hiệu luồng khí',new T.RoundedBoxGeometry(3.4,14,3.4,3,1.6),m,7);
  rays.push(b)
 }
 cut.add(plug);plug.traverse(m=>{m.castShadow=m.receiveShadow=false});
 const up=v(0,1,0),axis=v(0,Math.cos(angle),Math.sin(angle));
 // Both sections use the film palette. The standalone mechanical trainer
 // retains its own colours and the unmodified foam animation.
 const clinicalPalette=[
  [core,0xa85847],[arc,0xf6c7a6],[cricoid,0xedb997],
  [wall,0xde987d],[leaf,0xe58c72],[lining,0x7e4037],
  [mucosa,0xd58973],[tongue,0xca7367],[palate,0xe49879],
  [nasal,0x784036],[edge,0xf9c4a5],[turbinate,0xdc9377],
  [oesophagus,0xae5b50],[fibre,0xe99580],[posterior,0xb96758]
 ].map(([material,hex])=>[material,material.color.clone(),new T.Color(hex)]);
 let clinicalObjects,clinicalActive=false,practiceActive=false;
 // The plug follows the centre of the open mouth. Its flexible rim
 // compresses through the narrowing between the front teeth.
 const practiceTrack=path([[0,299,-88],[0,316,-88],[0,329,-85],[0,339,-75],
  [0,346,-58],[0,349,-39],[0,347,-19],[0,345,-3],[0,345.5,9],[0,347,19],[0,348.1,25]]);
 let sectionMaterials,sectionOpacity=1,airwayOpacity=1;
 function revealSection(section,airway=section){
  if(section===sectionOpacity&&airway===airwayOpacity)return;
  sectionOpacity=section;airwayOpacity=airway;
  for(const [m,opacity,transparent,write,isAirway] of sectionMaterials){
   const a=isAirway?airway:section,blend=transparent||a<1;
   if(m.transparent!==blend){m.transparent=blend;m.needsUpdate=true}
   m.depthWrite=write&&a===1;
   m.opacity=opacity*a
  }
 }
 function buildCutaway(){
  // Optional static anatomical display. It uses the trainer coordinate
  // system, with a separate foreign-body model and no link to USB values.
  const anatomy=new T.Group();anatomy.name='Giải phẫu đầu cổ · minh họa';anatomy.visible=false;cut.add(anatomy);
  const clinical=shell(0xfb7a12,.47),ivory=shell(0xffefd6,.64),disk=shell(0xe7cbbe,.73),
    cortical=shell(0xeac4a0,.78),dentin=shell(0xfff4da,.48),cartilage=shell(0xf5b198,.65),
    fibreRed=shell(0xbc7864,.76),thickWall=shell(0xd8876c,.72),fold=shell(0xffcaa2,.81);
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
  const spine=new T.Group();spine.name='Cột sống cổ';anatomy.add(spine);
  const vertebra=(name,m,x,y,z,w,h,d,r,tilt=.04)=>{
   const obj=new T.Mesh(new T.RoundedBoxGeometry(w,h,d,3,r),m);obj.name=name;
   obj.position.set(x,y,z);obj.rotation.x=tilt;spine.add(obj);return obj
  };
  for(let i=0;i<7;i++){
   const y=380-23*i,z=-126-1.8*Math.max(0,i-2),a=i<2?-.035:.082;
   if(i===0){
    vertebra('Cung trước đốt đội',ivory,0,y,z+8,22,13,7,2);
    vertebra('Cung sau đốt đội',ivory,0,y+1,z-23,28,12,9,3)
   }else{
    vertebra('Thân đốt cổ C'+(i+1),ivory,0,y,z,22,19,21,3,a);
    vertebra('Xương xốp C'+(i+1),cortical,0,y,z,22.4,14,16,2.4,a);
    if(i===1)ellipsoid('Mỏm nha đốt trục',ivory,0,y+15,z,6,13,5,spine);
    if(i<6)vertebra('Đĩa đệm cổ',disk,0,y-11.5,z-1,20,4,19,1.8,a);
    vertebra('Cung đốt sống cổ',ivory,0,y-6,z-28,16,9,20,2.6,-.46);
    for(let j=0;j<17;j++){
     const yy=y+5*Math.sin(4.1*j+i),zz=z+6.5*Math.sin(2.19*j+i);
     for(const x of [-11.14,11.14])vertebra("Bè xương",j%2?ivory:fibreRed,x,yy,zz,.47,1.25,1.01,.15)
    }
   }
  }
  // The spinal cord is posterior to the vertebral bodies. Never tie the
  // orange marker or the animation path to the posterior food passage.
  function band(name,m,points,r){
   const b=pipe(name,points,r,m,32,12);anatomy.add(b);return b
  }
  band('Tủy cổ',shell(0xeeb098,.71),[[0,390,-142],[0,351,-143],[0,300,-146],[0,240,-151]],5.5);
  band('Thành sau hầu',thickWall,[[0,383,-105],[0,369,-108],[0,342,-109],[0,312,-111],[0,289,-111]],2.4);
  band('Thành sau thực quản',fibreRed,[[0,294,-111],[0,253,-113],[0,209,-119],[0,164,-128]],2.8);
  band('Khẩu cái cứng',ivory,[[0,370,-50],[0,371,-30],[0,370,-18],[0,366,-3],[0,360,5]],1.8);
  band('Lợi hàm trên',thickWall,[[0,367,-1],[0,363,5],[0,359,6]],3);
  band('Lợi hàm dưới',thickWall,[[0,325,-4],[0,327,3],[0,331,5]],3);
  for(const side of [-1,1]){
   const front=new T.Mesh(new T.RoundedBoxGeometry(8.4,8.4,5.1,4,1.6),dentin);
   front.name='Răng cửa hàm trên';front.position.set(4.25*side,357.6,8.3);
   front.rotation.x=-.19;front.rotation.y=.26*side;anatomy.add(front);
   const lower=front.clone();lower.name='Răng cửa hàm dưới';lower.scale.set(.85,.79,.89);
   lower.position.set(3.8*side,333.7,6.3);lower.rotation.x=.14;anatomy.add(lower);
   band('Xương móng',ivory,[[0,293,-52],[side*9,294,-55],[side*12,299,-61]],2);
   band('Nếp thanh âm',fold,[[0,269,-71],[side*3,271,-82],[side*7,274,-91]],1.15);
  }
  band('Bờ nắp thanh quản',cartilage,[[0,277,-70],[0,294,-66],[0,306,-71],[0,311,-75]],1.36);
  anatomy.traverse(m=>{if(m.isMesh){m.layers.set(1);m.castShadow=m.receiveShadow=false}});
  return {anatomy,spine,particle}
 }
 // Fade only the anatomical overlay. The orange plug and the original
 // head are separate meshes and remain visible across the transition.
 function palette(natural){
  for(const [m,original,warm] of clinicalPalette)m.color.copy(natural?warm:original)
 }
 models.practiceCutaway=enabled=>{
  enabled=!!enabled;
  if(enabled===practiceActive)return;
  if(enabled){
   if(clinicalActive)models.clinicalMode(false);
   if(!clinicalObjects)clinicalObjects=buildCutaway();
   const {anatomy,spine,particle}=clinicalObjects;
   anatomy.visible=spine.visible=true;particle.visible=false;
   tint.forEach((m,i)=>m.opacity=alpha[i]);
   if(!sectionMaterials){
    const materials=new Set(clinicalPalette.map(([m])=>m));
    anatomy.traverse(o=>{if(o.isMesh)materials.add(o.material)});
    const tract=new Set([core,arc,cricoid,wall,leaf]);
    sectionMaterials=Array.from(materials,m=>[m,m.opacity,m.transparent,m.depthWrite,tract.has(m)])
   }
   for(const ray of rays)ray.visible=false
  }else{
   revealSection(1);
   clinicalObjects.anatomy.visible=false
  }
  practiceActive=enabled;palette(enabled);plug.visible=true
 };
 models.clinicalMode=(active,showBones=true,obstruction=true)=>{
  if(practiceActive)models.practiceCutaway(false);
  if(active&&!clinicalObjects)clinicalObjects=buildCutaway();
  if(clinicalObjects){
   const {anatomy,spine,particle}=clinicalObjects;
   anatomy.visible=active;spine.visible=showBones;particle.visible=obstruction;
  }
  if(clinicalActive!==!!active){
   clinicalActive=!!active;
   palette(active);
   for(const ray of rays)ray.visible=!active&&ray.material.opacity>.01
  }
  plug.visible=!active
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
   // The inlet is already visible in the establishing shot. Reveal the
   // sagittal layers once the camera is close enough to read them.
   const tract=1-ease((t-31.85)/.68),reveal=ease((t-29.50)/.67)*tract;
   revealSection(reveal,tract);
   cavity.visible=clinicalObjects.anatomy.visible=reveal>.002;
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
  cavity.visible=show>.002;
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
