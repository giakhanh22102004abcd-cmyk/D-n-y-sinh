// Orientation and nomenclature follow the median and internal views of the
// pharynx in Netter 6. Coordinates belong to the manikin, in arbitrary units.
(()=>{
 'use strict';
 // The anatomy belongs only to this viewer. Pressing the measuring
 // plate cannot change this cross-section or move the object.
 function anatomyModel(T,models){
 const {scene}=models,pi=Math.PI;
 const mat=(color,roughness=.5,metalness=.035)=>new T.MeshStandardMaterial({color,roughness,metalness});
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
 models.orientAirway=cam=>{
  if(clinicalObjects)clinicalObjects.relief.scale.x=cam.position.x>0?1:-1
 };
 let clinicalObjects;
 function buildCutaway(){
  // Optional static anatomical display. It uses the trainer coordinate
  // system, with a separate foreign-body model and no link to USB values.
  const anatomy=new T.Group();anatomy.name='Giải phẫu đầu cổ · minh họa';cut.add(anatomy);
  const clinical=shell(0x7826e4,.47);
  function ellipsoid(name,m,x,y,z,w,h,d,host=anatomy){
   const shape=new T.Group();
   const profile=Array.from({length:33},(_,i)=>{
    const a=(i/32-.5)*pi;return [h*Math.sin(a),w*Math.cos(a)]
   });
   turn(shape,name,m,profile);
   shape.position.set(x,y,z);shape.scale.z=d/w;host.add(shape);
   return shape
  }
  // The optional obstruction stays at the laryngeal inlet.
  const particle=ellipsoid('Khối thức ăn màu tím ở lối vào thanh quản',clinical,0,298,-88,12.9,14.4,12.6);
  particle.rotation.x=-.32;
  // Draw a continuous sagittal relief. Each section follows two splines,
  // with real surface depth and interpolated tissue colour across the span.
  // Only the relief is mirrored to face the camera, keeping the marked coordinates on the midline.
  const relief=new T.Group();
  relief.name='Mặt cắt dọc liên tục';
  anatomy.add(relief);
  const dye=shell(0xffffff,.55);dye.vertexColors=true;dye.side=T.DoubleSide;
  dye.forceSinglePass=true;
  const Attr=new T.BoxGeometry().attributes.position.constructor;
  const ribbon=(name,a,b,col,d,h=1,n=34,k=12,host=relief)=>{
   const spline=pts=>new T.CatmullRomCurve3(pts.map(([z,y,x=0])=>v(x,y,z))).getPoints(n);
   const l=spline(a),r=spline(b),colors=col.map(c=>new T.Color(c)),pos=[],rgb=[],index=[];
   const geo=new T.BoxGeometry();geo.clearGroups();geo.deleteAttribute('uv');geo.deleteAttribute('normal');
   for(let i=0;i<=n;i++)for(let j=0;j<=k;j++){
    const u=i/n,t=j/k,w=t*(col.length-1),s=Math.min(col.length-2,Math.floor(w));
    const p=l[i].clone().lerp(r[i],t),arc=Math.sin(t*pi);
    const round=.27+.73*Math.sin(u*pi);
    // Fine ridges arise within the tongue volume. Integrating their
    // normals in the same mesh prevents floating, wire-like fibres.
    const lingual=name==='Lưỡi và rễ lưỡi';
    const radial=Math.hypot(p.z+4,p.y-318);
    const theta=Math.atan2(p.y-318,-p.z-4);
    const grain=lingual?ease((radial-2)/7)*ease((-p.z-3)/9)*Math.sin(t*pi)**.6:0;
    const phi=theta*69+Math.sin(radial*.086)*1.6+radial*.07;
    const reliefTone=Math.cos(phi)*.14+Math.cos(2*phi)*.038;
    if(lingual)p.x+=grain*reliefTone;
    pos.push(p.x+d+arc*h*round,p.y,p.z);
    const c=colors[s].clone().lerp(colors[s+1],w-s);
    c.multiplyScalar(.83+.17*round+.016*Math.sin(p.y*3.1)*Math.sin(2*p.z+1.2*p.y)+grain*reliefTone*.97);
    if(lingual){c.g+=grain*(.026+.014*Math.sin(phi));c.b+=grain*.009}
    rgb.push(c.r,c.g,c.b);
    const q=i*(k+1)+j;if(i&&j)index.push(q-k-2,q-k-1,q,q-k-2,q,q-1)
   }
   geo.setAttribute('position',new Attr(new Float32Array(pos),3));
   geo.setAttribute('color',new Attr(new Float32Array(rgb),3));geo.setIndex(index);geo.computeVertexNormals();
   const mesh=new T.Mesh(geo,dye);mesh.name=name;host.add(mesh)
  };
  const flesh=[0xa14f47,0xe78270,0xffb297,0xe58b76,0x943d33],
   foldTone=[0x822b28,0xd36556,0xf4a892,0xd77668,0x76271f],
   muscle=[0x974533,0xc56e55,0xdb8969,0xbf614e,0x884036],
   bone=[0xac7357,0xf4d0af,0xffefd6,0xe9be94,0xa46956],
   cart=[0xa96551,0xe9a783,0xffe8ca,0xfff0d3,0xf6c6a2,0xaa644d],
   air=[0x351511,0x61251e,0x792d24,0x5a211a,0x33110e];
  // Stop the section at the roof of the mouth. Its contour is shared
  // with the palate so the intact skin continues immediately above.
  const shift=(p,a,b=0)=>p.map(([z,y])=>[z+a,y+b]);
  const posteriorWall=[[-104,351],[-106,346],[-107,331],[-108,306],[-109,287],[-110,267],[-111,243],[-114,217],[-120,189],[-127,160],[-135,126]];
  ribbon('Tổ chức mềm vùng cổ',
   [[5,360],[-12,363],[-48,364],[-69,357],[-80,352],[-103,351],[-113,345],[-116,320],[-117,272],[-121,216],[-133,166],[-140,122],[-127,117]],
   [[5,360],[8,328],[2,317],[-14,305],[-33,297],[-47,290],[-57,279],[-60,253],[-65,230],[-71,195],[-81,162],[-92,124],[-127,117]],
   [0xc26d58,0xf3b195,0xcf735e,0xe69e7e,0xbc5944,0xebb095],-29,2,90,22);
  ribbon('Cơ co thắt hầu',shift(posteriorWall,-5),posteriorWall,flesh,-13,2,60);
  // Air and food share the pharynx above the larynx. The food path
  // then continues behind the larynx and through a narrow oesophagus.
  ribbon('Ổ miệng và hầu miệng',
   [[11,355],[-3,360],[-27,365],[-51,366],[-69,358],[-79,352],[-95,352],[-104,351],[-107,347],[-108,319],[-108,300],[-109,280]],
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
  ribbon('Khẩu cái cứng',[[5,365],[-8,370],[-30,372],[-48,371],[-57,369]],
   [[5,355],[-9,359],[-30,362],[-48,362],[-57,362]],bone,-9,3);
  ribbon('Khẩu cái mềm',[[-52,370],[-62,368],[-73,362],[-79,355],[-80,352]],
   [[-52,362],[-60,361],[-68,356],[-76,351],[-80,352]],flesh,-5,2);
  ribbon('Niêm mạc khẩu cái',[[5,361],[-17,365],[-42,367],[-61,364],[-73,357],[-79,352]],
   [[5,356],[-17,360],[-42,361],[-61,359],[-73,353],[-79,352]],foldTone,-1,1.5);
  ribbon('Xương hàm dưới',[[9,332],[10,324],[9,318],[2,312],[-8,311]],
   [[3,333],[-3,328],[-5,323],[-8,317],[-8,311]],bone,-5,2);
  ribbon('Răng cửa dưới',[[9,326],[10,334],[9,337]],[[3,326],[4,335],[9,337]],bone,-2,1);
  ribbon('Răng cửa trên',[[11,365],[12,356],[10,354]],[[4,365],[5,355],[10,354]],bone,-2,1);
  ribbon('Sàn miệng',[[-2,325],[-12,322],[-31,312],[-47,300],[-53,294]],
   [[-1,314],[-13,306],[-30,299],[-45,293],[-53,294]],muscle,-11,3);
  const dorsal=[[3.5,331],[-3,333],[-19,336],[-35,336],[-48,333],[-57,327],[-64,316],[-66,306],[-62,296],[-58,294]];
  ribbon('Lưỡi và rễ lưỡi',dorsal,
   [[3.5,331],[-1,326],[-6,322],[-13,317],[-21,312],[-32,305],[-43,301],[-52,297],[-57,294],[-58,294]],
   [0xc95950,0xfca194,0xe97469,0xd56159,0xc23f3f,0xad443d,0xe2806c,0x863024],-7,8.3,152,103);
  ribbon('Niêm mạc lưỡi',dorsal,dorsal.map(([z,y],j)=>[z+(j===0?-1:1),y-1.25]),[0xca5c48,0xffb8a0,0xeb8d7d],-4.7,.74,63,8);
  ribbon('Chỗ bám cơ cằm lưỡi',[[-3,322],[-7,324],[-11,325],[-18,326]],
   [[-3,315],[-7,314],[-12,314],[-18,312]],muscle,-4.1,1.1);
  // The fan joins the superior genial tubercle and spreads into the
  // lingual body. Its finer striations are part of the dorsal surface.
  ribbon('Cơ cằm lưỡi',[[-3,318],[-7,322],[-13,324],[-17,321],[-24,316]],
   [[-3,318],[-6,316],[-12,315],[-18,315],[-24,316]],
   [0xc06353,0xe8876d,0xd35c50,0xaf463c],-3,.9,36,10);
  ribbon('Củ cằm trên',[[-3,320],[-5,320],[-6,318]],[[-3,316],[-5,316],[-6,318]],bone,1,.8,11,7);
  ribbon('Xương móng',[[-46,294],[-50,296],[-55,295],[-56,291]],
   [[-46,294],[-49,289],[-54,289],[-56,291]],bone,-1,1.4);
  ribbon('Dây chằng móng – nắp thanh môn',[[-53,294],[-58,293.4],[-63,293],[-65,292]],
   [[-53,290],[-58,289.7],[-63,289],[-65,288]],bone,.65,.86,32,11);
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
  return {particle,relief}
 }
 cut.visible=false;
 models.clinicalMode=(active,_unused,obstruction)=>{
  if(active&&!clinicalObjects)clinicalObjects=buildCutaway();
  airway(active);
  cut.visible=active;
  if(clinicalObjects)clinicalObjects.particle.visible=active&&obstruction;
 };
 return ()=>({camera:[1.55,.008,0,306,-70,215],shadow:1})
 }
 const points=[
  ['Dị vật',[0,298,-88],'Khối thức ăn màu tím mắc ở cửa vào thanh quản, ngay sau nắp thanh môn. Nếu lối này bị bít, không khí khó đi xuống khí quản.'],
  ...window.M1Anatomy.terms.map(([title,desc],i)=>[title,window.M1Anatomy.xyz[i],desc])
 ];
 function open(){
  if(dialog.open&&dialog.classList.contains('neckView'))return;
  if(typeof viewer!=='undefined')viewer?.spin?.(false);
  const transport=dialog.querySelector('video');
  const at=transport?.src.includes('/giai-phau-m1.mp4')?transport.currentTime:0;
  transport?.pause();
  if(mediaM1.some(f=>f.route===location.hash))history.replaceState(history.state,'','#tong-quan');
  modal('Giải phẫu vùng họng',
   '<div class="neckTabs" role="group" aria-label="Kiểu hình"><button data-neck="chart">15 cấu trúc</button><button data-neck="study">Theo phim</button><button data-neck="three">Nộm 3D</button></div><div id="regionAtlas"></div><div id="neckStudy"></div><div class="neckGrid" hidden><section>'+
   '<div class="neckBox"><canvas tabindex="0" aria-label="Kéo hoặc dùng các phím mũi tên để xoay đầu nộm. Phím cộng và trừ để phóng to, thu nhỏ."></canvas>'+
   '<div class="neckPin" hidden><i></i><b></b></div>'+
   '<div class="neckTools"><button data-neck="left" aria-label="Mặt hướng trái">'+icon('ChevronLeft')+'</button><button data-neck="reset">Đặt lại</button><button data-neck="right" aria-label="Mặt hướng phải">'+icon('ChevronRight')+'</button><button data-neck="minus" aria-label="Thu nhỏ">−</button><button data-neck="plus" aria-label="Phóng to">+</button></div></div>'+
   '<div class="neckSwitch"><label><input type="checkbox" checked data-neck="object">Dị vật</label><label><input type="checkbox" checked data-neck="label">Chú thích</label></div>'+
   '</section>'+
   '<aside><div class="eyebrow">MỐC GIẢI PHẪU</div><select aria-label="Chọn mốc giải phẫu" class="neckList">'+points.map(([n],i)=>'<option value="'+i+'"'+(!i?' hidden':'')+'>'+(i?i+'. ':'')+n+'</option>').join('')+'</select>'+
   '<div class="neckInfo" aria-live="polite"><h3></h3><p></p></div>'+
   '<a class="btn blue" href="docs/giai-phau-m1.html#doi-chieu" style="color:white" target="_blank" rel="noopener">Xem chậm từng cảnh ↗</a><button class="btn" data-nom-view="gan">Gắn M1 lên nộm</button>'+
   '<p class="neckLimit">Bật “Dị vật” để xem vị trí có thể bị bít. M1 không đo được độ tắc đường thở.</p>'+
   '<a href="docs/tai-lieu-tham-khao.html#duong-tho" target="_blank" rel="noopener">Nguồn giải phẫu và giới hạn ↗</a></aside></div>','wide neckView');
  const grid=dialog.querySelector('.neckGrid'),q=s=>grid.querySelector(s),cv=q('canvas'),tag=q('.neckPin');
  const study=dialog.querySelector('#neckStudy'),plate=dialog.querySelector('#regionAtlas');
  const focus=window.M1Anatomy.mount(plate);
  window.M1Atlas.mount(study,{media:'media/',at,onTime:t=>watchM1(4,t,true)});
  const ctrl=s=>dialog.querySelector('[data-neck="'+s+'"]');
  let stage,region=0,chart=false,cam=null,closed=false;
  const view=side=>[side*1.55,.008,0,region>=12?275:region&&region<=5?340:306,-70,region>=12?205:215];
  function project(c){
   cam=c;tag.hidden=true;
   if(chart||!ctrl('label').checked||!region&&!ctrl('object').checked)return;
   const w=cv.clientWidth,h=cv.clientHeight,p=new window.THREE.Vector3(...points[region][1]).project(c);
   const x=w*(1+p.x)/2,y=h*(1-p.y)/2,dir=x<=w/2?1:-1;
   if(Math.abs(c.position.x)<35||Math.abs(p.x)>.94||Math.abs(p.y)>.85||Math.abs(p.z)>1||y>h-65||w<225)return;
   tag.hidden=false;
   const b=q('.neckPin b'),line=q('.neckPin i');
   const reach=Math.min(.24*w,(dir>0?w-x:x)-b.offsetWidth-10);
   if(reach<15){tag.hidden=true;return}
   const dy=y>h-138?-36:Math.min(32,h-y-76);
   tag.style.transform='translate('+x+'px,'+y+'px)';
   line.style.width=Math.hypot(reach,dy)+'px';
   line.style.transform='rotate('+Math.atan2(dy,dir*reach)+'rad)';
   b.style.transform='translate('+(dir*reach-(dir<0?b.offsetWidth:0))+'px,'+(dy-b.offsetHeight/2)+'px)'
  }
  function display(type){
   grid.hidden=type!=='three';study.hidden=type!=='study';plate.hidden=type!=='chart';
   if(type==='chart'){if(region>0)focus.select(region-1);focus.overview()}
   chart=type!=='three';
   if(!chart&&!stage&&!q('.neckStill'))boot();

   cv.hidden=chart||!stage;tag.hidden=true;
   q('.neckSwitch').hidden=q('.neckTools').hidden=chart||!stage;

   for(const key of ['study','three','chart'])ctrl(key).setAttribute('aria-pressed',String(type===key));
   if(!chart&&cam)project(cam)
  }
  function select(n){
   region=n;
   q('.neckList').value=String(n);
   q('.neckInfo h3').textContent=q('.neckPin b').textContent=(n?n+'. ':'')+points[n][0];
   q('.neckPin').style.setProperty('--mc',n?M1Anatomy.shade(n-1):'#7826e4');
   q('.neckInfo p').textContent=points[n][2];
   if(n===0&&!ctrl('object').checked){ctrl('object').checked=true;update()}
   if(cam)project(cam)
  }
  function update(){stage?.clinical(true,false,ctrl('object').checked);if(cam)project(cam)}
  function boot(){try{
   stage=window.makeM1UsageViewer(cv,anatomyModel,project);
   update();stage.pose(0,true);stage.view(view(1),true);

  }catch(e){
   stage?.close();stage=null;console.warn('WebGL',e);
   ctrl('three').textContent='Ảnh nộm 3D';cv.hidden=true;
   const still=document.createElement('img');still.className='neckStill';still.src='media/3d/m1-giai-phau.webp?v=m1credits';still.alt='Hình 3D tĩnh khi thiết bị chưa hỗ trợ WebGL';
   cv.after(still);q('.neckList').hidden=true;select(0);q('.neckInfo p').textContent+=' Trình duyệt đang dùng ảnh tĩnh. Chọn “15 cấu trúc” để xem từng vị trí.'
  }}
  select(0);display(transport?.src.includes('/giai-phau-m1.mp4')?'study':'chart');
  dialog.querySelector('.neckTabs').addEventListener('click',event=>{
   const type=event.target.closest('button')?.dataset.neck;
   if(type==='three'&&!plate.hidden){
    if(!q('.neckStill')){ctrl('object').checked=false;select(focus.selected()+1);update()}
    if(stage)stage.view(view(1),true);
   }
   if(type)display(type)
  });
  grid.addEventListener('change',e=>{
   if(e.target===q('.neckList')){
    select(+e.target.value);
    stage?.view(view(Math.sin(stage.angle())>=0?1:-1),true)
   }
   if(e.target===ctrl('object')){
    select(ctrl('object').checked?0:11);
    stage?.view(view(Math.sin(stage.angle())>=0?1:-1),true)
   }
   update()
  });
  grid.addEventListener('click',e=>{
   const hit=e.target.closest('button');if(!hit)return;
   const k=hit.dataset.neck;
   if(k==='left'||k==='right'||k==='reset')stage?.view(view(k==='right'?-1:1),k==='reset');
   if(k==='plus'||k==='minus')stage?.zoom(k==='plus'?.8:1.25)
  });
  const observer=new MutationObserver(()=>{if(!grid.isConnected)cleanup()});
  function cleanup(){
   if(closed)return;
   closed=true;observer.disconnect();dialog.removeEventListener('close',cleanup);stage?.close();stage=null
  }
  observer.observe(dialog,{childList:true});dialog.addEventListener('close',cleanup)
 }
 document.addEventListener('click',e=>{
  const button=e.target.closest('[data-use-m1="throat"]');if(!button)return;
  e.preventDefault();open()
 });
 const url=new URL(location.href);
 if(url.searchParams.get('use')==='throat'){
  url.searchParams.delete('use');history.replaceState(history.state,'',url);open()
 }
})();
