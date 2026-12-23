// Visual reconstruction of the December setup, based on Appendix IIIa, figure 2.
// The textile, mannequin, leads and enclosure are illustrative. The LCD image
// is a texture sampled from the right-hand photo, never a simulated measurement.
(function(){
 const views=[
  ['Toàn cảnh','M1 được gắn ở đâu?','Hai đai ngang ôm thân nộm. Hai dây qua vai giữ cụm ép ở phía trước. Cáp dẹt nối mạch đọc bên dưới với hộp hiển thị trên bàn.','setup',[-.51,.22,53,119,-5,967]],
  ['Cụm ép','Quan sát từ phía trước','Hai vùng tròn trên tấm ép là màng cảm biến tiếp xúc. Xoay ngang để thấy khoảng hở giữa hai tấm mica và các bu lông ở bốn góc.','z02',[-.31,.18,0,-7,27,233]],
  ['Đường dây','Từ mạch đọc đến hộp hiển thị','Các dây nhỏ đi từ cụm ép đến mạch đọc. Theo cáp dẹt màu xám qua bo nối màu xanh trên bàn đến khe của hộp.','z14',[-.28,1.03,63,-113,141,387]],
  ['Màn hình','Hộp hiển thị trên bàn','Ảnh A03 cho thấy nút kim loại dưới màn hình và giá đỡ nghiêng. Mặt hiển thị trong mô hình lấy từ Hình 2. Góc nghiêng và đường dây là minh họa.','a03',[.45,.69,132,-93,247,177]],
  ['Sau lưng','Ba điểm chạm sau lưng','Mỗi miếng đen giữ một cảm biến FSR. Ba dây đi riêng lên vai. Chọn vùng để xem lại số đo ngày 19/12.','a08',[Math.PI,.03,19,135,-215,285]]
 ];
 function withManikin(T,scene,redraw,lesson){
  const v=(...args)=>new T.Vector3(...args), bust=window.trainingBust(T);
  const straps=window.trainingStraps(T,bust);
  scene.add(bust,straps);
  const plate=window.makeM1(T);window.enrichM1(T,plate);
  const base=plate.children[0],board=plate.children[5];
  for(const p of base.children){
   if(/^(Đai dệt|Khoen luồn|Khóa cài|Gờ khóa|Lưỡi gài|Lẫy mở)/.test(p.name)||(p.name===base.name&&p.position.z>100))p.visible=false;
  }
  // In the photograph the HX711 carrier hangs below the plate, in contrast
  // to the bench view. Re-route each of the live meshes to this position.
  const imuAt=board.children.findIndex(p=>p.name==='Bo quán tính');
  const parts=board.children.map((m,j)=>{
   const rig=j<imuAt||m.userData.rig==='reader'?'reader':'imu';
   if(m.name==='Cáp dẹt')m.visible=false;
   const {x:baseX,y:baseY,z:baseZ}=m.position;
   return {m,rig,i:5,baseX,baseY,baseZ,corners:Array.from({length:8},()=>v())}
  });
  const pose={reader:[-61,7,106],beams:[0,0,0],imu:[0,0,0],fsr:[0,0,0]};
  const wire=window.linkM1Wires(T,parts);
  for(const p of parts)p.m.position.add(v(...pose[p.rig]));
  wire(pose);
  plate.rotation.x=Math.PI/2;plate.position.set(0,0,7);
  // Matte, dark fittings follow the machine in the photo. Keep metal and
  // wire insulation distinct in the grazing light.
  const seen=new Set();
  plate.traverse(o=>{
   for(const m of [].concat(o.material||[])){
    if(seen.has(m)||!m.color)continue;seen.add(m);
    const {r,g,b}=m.color;
    if(m.color.getHex()===0xe32b32)m.color.setHex(0x305959);
    if(m.color.getHex()===0x6a161f)m.color.setHex(0x373c43);
    if(b>.12&&b>3*r&&b>1.6*g&&!m.transparent&&o.parent!==board){
     m.color.setHex(0x202734);m.emissiveIntensity=0
    }
   }
  });
  scene.add(plate);
  const mat=(n,r=.56,met=.04)=>new T.MeshStandardMaterial({color:n,roughness:r,metalness:met});
  const black=mat(0x10151f),slate=mat(0x252c37,.49),steel=mat(0xd4dde2,.29,.71),gold=mat(0xb7a264,.29,.6);
  function add(geo,m,x,y,z,name,host=scene){
   const form=new T.Mesh(geo,m);form.position.set(x,y,z);form.name=name;
   form.receiveShadow=form.castShadow=true;host.add(form);return form
  }
  function box(x,y,z,w,h,d,r,m,name,host=scene){return add(r?new T.RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z,name,host)}
  function tube(points,r,m,name,count=60){
   const cv=new T.CatmullRomCurve3(points.map(p=>v(...p)));
   add(new T.TubeGeometry(cv,count,r,9,false),m,0,0,0,name)
  }
  // The short and long stretches of ribbon include the two IDC sockets.
  const cable=mat(0x82888e,.72),red=mat(0xb92e4a);
  function ribbon(nodes){
   const curve=new T.CatmullRomCurve3(nodes.map(p=>v(...p)));
   for(let i=0;i<10;i++){
    const points=[];
    for(let j=0;j<=68;j++){
     const t=j/68,a=curve.getPointAt(t),d=curve.getTangentAt(t);
     const h=Math.min(1,t*4),dir=v(Math.max(.02,d.z),0,-d.x*h).normalize();
     a.addScaledVector(dir,(4.5-i)*1.5);points.push(a.toArray())
    }
    tube(points,.77,i?cable:red,'Dải cáp IDC',80)
   }
  }
  ribbon([[-8,-129,31],[-8,-140,37],[1,-145,67],[39,-142,93],[53,-141,114]]);

  box(53,-147,124,22,2,28,.8,mat(0x13724b),'Bo chuyển tiếp');
  for(const z of [114,134]){
   box(53,-142.8,z,21,7,5,.65,black,'Giắc IDC');
   for(let i=0;i<10;i++)box(46.25+1.5*i,-139.3,z,.62,.38,1.8,0,steel,'Tiếp điểm')
  }
  for(let i=0;i<8;i++)for(let j=0;j<3;j++)
   add(new T.TorusGeometry(.72,.22,5,10),gold,44+i*2.54,-145.88,121+j*2.54,'Đảo hàn').rotation.x=Math.PI/2;
  // Enclosure based on photos A01–04 and A15. The two STL envelopes
  // overlap. The inclination, depth of engagement and port paths are illustrative.
  const dock=new T.Group();dock.name='Hộp hiển thị M1';scene.add(dock);
  dock.position.set(132,-92,253);dock.rotation.x=.57;
  const at=(...p)=>dock.localToWorld(v(...p)).toArray();
  const shell=mat(0x171b22,.78),rim=mat(0x080b0f,.54),alloy=mat(0x96a0ae,.34,.52);
  const part=(x,y,z,w,h,d,r,m,name)=>box(x,y,z,w,h,d,r,m,name,dock);
  const stud=(x,y,z,r,h,m,name)=>add(new T.CylinderGeometry(r,r,h,32),m,x,y,z,name,dock);
  part(0,-5.5,0,118,31,81,3.1,shell,'Thân hộp M1');
  part(0,10,0,116.6,1.3,79.6,.54,rim,'Khe nắp');
  part(0,16,0,118,11.2,81,2.8,slate,'Nắp hộp');
  part(0,21.7,-4,86,1.1,57,.5,rim,'Viền TFT');
  part(0,22.17,-4,81,.5,52,.2,black,'Khung hiển thị');
  for(const x of [-52,52])for(const z of [-33,33]){
   stud(x,21.63,z,3.18,.32,rim,'Lỗ vít chìm');
   stud(x,21.85,z,2.17,.56,alloy,'Vít nắp');
   for(const a of [0,Math.PI/2])part(x,22.15,z,2.85,.16,.56,0,rim,'Rãnh vít').rotation.y=a+.27
  }
  stud(0,21.9,31.5,6.2,1.06,rim,'Đệm nút nhấn');
  stud(0,22.5,31.5,5.6,1.3,steel,'Vành nút kim loại');
  stud(0,23.2,31.5,4.4,.5,black,'Khe nút nhấn');
  stud(0,23.52,31.5,3.94,.84,alloy,'Nút nhấn');
  // Each strut runs from the tabletop cradle to the back of the inclined case.
  for(const dx of [-43,43]){
   const x=132+dx;
   box(x,-144,238,13,8,94,1.7,black,'Đế giá nghiêng');
   for(const z of [199,278])box(x,-148.35,z,11,2.6,10,.85,rim,'Chân cao su');
   for(const [z,q] of [[199,-23],[277,32]]){
    const a=v(x,-143,z),b=v(...at(dx,-20,q)),mid=a.clone().lerp(b,.5);
    const brace=box(...mid.toArray(),11,a.distanceTo(b)+2,10,1.4,slate,'Thanh đỡ nghiêng');
    brace.quaternion.setFromUnitVectors(v(0,1,0),b.sub(a).normalize())
   }
   part(dx,-22,1,12,4.5,78,1.3,black,'Gá đỡ thân hộp');
   part(dx,-18,42,12,12,4,1.25,black,'Gờ chặn chân hộp')
  }
  for(const z of [197,279])box(132,-144,z,84,8,11,1.65,black,'Giằng chân đế');
  part(0,-5,-41,21,8,5,1.2,rim,'Đầu cáp vào hộp');
  part(0,-5,-44,17,4,4,.85,mat(0xc18c34,.58),'Bọc đầu cáp');
  ribbon([[53,-141,134],[61,-144,152],[97,-144,163],[121,-124,172],[132,-78,186],at(0,-5,-59),at(0,-5,-45)]);
  part(58.6,-4,6,1.8,10,16,.8,rim,'Khe cổng USB-C');
  part(59.45,-4,6,1.6,5,10,.77,steel,'Vành USB-C');
  part(60.24,-4,6,.26,3.84,8.7,.12,black,'Lòng cổng USB-C');
  const lcd=new T.PlaneGeometry(80,51),uv=lcd.attributes.uv;
  [[826,259],[882,254],[833,297],[889,293]].forEach(([x,y],i)=>uv.setXY(i,x/990,1-y/391));
  const screenImage=document.createElement('canvas');screenImage.width=990;screenImage.height=391;
  const displayCtx=screenImage.getContext('2d');
  displayCtx.fillStyle='#0c1b32';displayCtx.fillRect(0,0,990,391);
  displayCtx.fillStyle='#91eef3';displayCtx.font='bold 18px sans-serif';displayCtx.fillText('M1',842,282);
  const texture=new T.CanvasTexture(screenImage);
  if(!lesson&&location.protocol!=='file:'){
   const img=new Image();
   img.onload=()=>{displayCtx.drawImage(img,0,0,990,391);texture.needsUpdate=true;redraw()};
   img.src='assets/photos/setup.webp'
  }
  texture.colorSpace=T.SRGBColorSpace;
  const display=add(lcd,new T.MeshBasicMaterial({map:texture}),0,22.49,-4,'Ảnh TFT · Hình 2',dock);
  display.rotation.x=-Math.PI/2;display.receiveShadow=display.castShadow=false;
  box(...at(66,-4,6),12,7,11,1,black,'Đầu USB').rotation.x=dock.rotation.x;
  // The laptop on the right is present in the wide reference image. Keep
  // its screen blank. The still on the TFT is the only display evidence.
  const laptop=mat(0x303742,.4,.39),keys=mat(0x161921,.5);
  box(343,-144,-76,270,10,182,4,laptop,'Máy tính ghi dữ liệu');
  box(343,-138.9,-102,248,1.35,107,2,black,'Khay phím');
  for(let i=0;i<6;i++)for(let j=0;j<15;j++){
   if(i===5&&j>3&&j<10)continue;
   const space=i===5&&j===3;
   const x=231+16*j+(space?48:0);
   box(x,-137.4,-143+i*16.7,space?109:14.5,2,15,.7,keys,'Phím');
   if(!space)box(x-2,-136.32,-145+i*16.7,2.8,.25,.8,0,slate,'Dấu phím')
  }
  box(342,-138.82,-17,89,.5,45,.17,slate,'Bàn di chuột');
  const lid=new T.Group();scene.add(lid);
  lid.position.set(343,-138,-162);lid.rotation.x=-.26;
  add(new T.RoundedBoxGeometry(268,172,7,2,3),slate,0,86,0,'Khung màn hình',lid);
  add(new T.BoxGeometry(250,149,1),mat(0x192736,.21,.27),0,87,3.6,'Màn hình máy tính',lid);
  box(200,-143,-34,18,6,14,1.2,black,'Đầu USB');
  tube([at(71,-4,6),at(78,-4,6),[224,-107,248],[222,-141,217],[192,-146,169],[169,-146,140],[166,-146,80],[173,-146,0],[174,-145,-26],[193,-143,-34]],2.35,black,'Dây nối máy tính',110);
  // Soft white work surface. Its edge is outside all three close-up views.
  const tableGeo=new T.PlaneGeometry(1460,1220,150,136),pos=tableGeo.attributes.position;
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),z=pos.getY(i);
   const lift=.36*Math.sin(.029*x-.08*z)+.29*Math.sin(.07*x+.09*z)+.18*Math.sin(.087*x+.12*z);
   pos.setZ(i,lift*(.8+Math.min(1,Math.hypot(x,z)*.002)));
  }
  tableGeo.computeVertexNormals();
  const table=add(tableGeo,mat(0x959694,.98,0),0,-149.3,0,'Khăn trải bàn');
  table.rotation.x=-Math.PI/2;table.castShadow=false;
  const cv=document.createElement('canvas');cv.width=cv.height=128;
  const ctx=cv.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'#081022b0');g.addColorStop(.7,'#08102269');g.addColorStop(1,'#08102200');
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
  const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false});
  for(const [x,z,w,h] of [[0,-102,467,320],[132,254,167,108],[53,125,45,55]]){
   const s=add(new T.PlaneGeometry(w,h),shade,x,-147.42,z,'Bóng tiếp xúc');
   s.rotation.x=-Math.PI/2;s.castShadow=s.receiveShadow=false
  }
  return {plate,bust,straps,display,lid,scene};
 }
 function makeMountedViewer(canvas,lesson,annotate){
  const T=window.THREE,scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,1,4000);
  const ren=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  ren.outputColorSpace=T.SRGBColorSpace;ren.setPixelRatio(Math.min(devicePixelRatio,lesson?1.45:1.7));
  ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;ren.shadowMap.needsUpdate=true;
  const pm=new T.PMREMGenerator(ren),room=new T.RoomEnvironment(),env=pm.fromScene(room,.036);
  scene.environment=env.texture;pm.dispose();room.dispose?.();
  scene.add(new T.HemisphereLight(0xecf5ff,0x9fb1cc,1.17));
  const sun=new T.DirectionalLight(0xfff1d9,2.02);sun.position.set(-385,735,476);
  sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-410,right:410,top:410,bottom:-410,near:40,far:1710});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(lesson?1024:1536,lesson?1024:1536);sun.shadow.normalBias=.32;sun.shadow.bias=-.00021;
  scene.add(sun);
  const rim=new T.DirectionalLight(0xc0e2ff,1.44);rim.position.set(135,180,-345);scene.add(rim);
  for(const light of scene.children)if(light.isLight)light.layers.enable(1);
  let frame=0,stopped=false,drag=null,move=null,current=views[0][4].slice(),size=1;
  function queue(){if(!stopped&&!frame)frame=requestAnimationFrame(draw)}
  function draw(t){
   frame=0;
   if(!canvas.isConnected||stopped)return;
   if(move){
    const a=Math.min(1,Math.max(0,(t-move.at)/650)),s=a*a*(3-2*a);
    current=move.from.map((b,i)=>b+(move.to[i]-b)*s);
    if(Math.abs(move.to[0]-move.from[0])>1.6)current[5]+=260*Math.sin(s*Math.PI);
    if(a<1)queue();else move=null
   }
   const [yaw,pitch,x,y,z,span]=current,dist=span*1.635*size;
   camera.position.set(x+Math.sin(yaw)*Math.cos(pitch)*dist,y+Math.sin(pitch)*dist,z+Math.cos(yaw)*Math.cos(pitch)*dist);
   camera.lookAt(x,y,z);ren.render(scene,camera);
   // Keep the anatomy depth-tested internally, independent of the clothing.
   if(models.airwayView?.visible){
    models.orientAirway?.(camera);
    const mask=camera.layers.mask,auto=ren.autoClear;
    try{
     camera.layers.set(1);ren.autoClear=false;ren.clearDepth?.();ren.render(scene,camera)
    }finally{camera.layers.mask=mask;ren.autoClear=auto}
   }
   if(annotate)annotate(camera,models)
  }
  const models=withManikin(T,scene,queue,lesson);
  const guide=lesson?.(T,models);
  let manual=false,shadowKey;
  function pose(at,reset=false){
   if(stopped||!guide)return;
   if(reset)manual=false;
   const state=guide(at);
   if(!manual){move=null;current=state.camera.slice()}
   if(shadowKey!==state.shadow){shadowKey=state.shadow;ren.shadowMap.needsUpdate=true}
   queue()
  }
  const resize=new ResizeObserver(()=>{
   if(stopped||!canvas.clientHeight||!canvas.clientWidth)return;
   const w=canvas.clientWidth,h=canvas.clientHeight;
   camera.aspect=w/h;size=Math.max(1,1.12/camera.aspect);camera.updateProjectionMatrix();ren.setSize(w,h,false);queue()
  });resize.observe(canvas);
  canvas.onpointerdown=e=>{manual=true;canvas.setPointerCapture(e.pointerId);move=null;drag=[e.clientX,e.clientY,current[0],current[1],e.pointerId]};
  canvas.onpointermove=e=>{
   if(!drag||e.pointerId!==drag[4])return;
   current[0]=drag[2]-(e.clientX-drag[0])*.009;
   current[1]=Math.max(.05,Math.min(1.51,drag[3]+(e.clientY-drag[1])*.006));queue()
  };
  canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
  function zoom(factor){manual=true;move=null;current[5]=Math.max(108,Math.min(1025,current[5]*factor));queue()}
  canvas.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?.88:1.14)};
  canvas.onkeydown=e=>{
   if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','+','-'].includes(e.key)){
    e.preventDefault();e.stopPropagation();manual=true;move=null;
    if(e.key.length===1)zoom(e.key==='+'?.83:1.2);
    else if(e.key==='ArrowLeft'||e.key==='ArrowRight')current[0]+=e.key==='ArrowLeft'?.16:-.16;
    else current[1]=Math.min(1.51,Math.max(.05,current[1]+(e.key==='ArrowUp'?.13:-.13)));
    queue()
   }
  };
  function view(values,instant=false){
   if(stopped)return;
   const to=values.slice();
   const diff=to[0]-current[0];to[0]=current[0]+Math.atan2(Math.sin(diff),Math.cos(diff));
   move={from:current.slice(),to,at:performance.now()};
   if(instant||matchMedia('(prefers-reduced-motion: reduce)').matches){move=null;current=to}
   queue()
  }
  return {zoom,pose,view,clinical(...values){models.clinicalMode?.(...values);queue()},
   angle:()=>current[0],
   orbit(yaw){
    if(stopped||!Number.isFinite(yaw))return;
    manual=true;move=null;current[0]=yaw;queue()
   },
   focus(i,instant=false){view(views[i][4],instant)},
   close(){
   if(stopped)return;
   stopped=true;cancelAnimationFrame(frame);resize.disconnect();
   canvas.onwheel=canvas.onkeydown=canvas.onpointerdown=canvas.onpointermove=canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=null;
   scene.traverse(o=>{o.geometry?.dispose();for(const m of [].concat(o.material||[])){m.map?.dispose();m.dispose()}});
   sun.shadow.dispose?.();env.dispose();ren.dispose();ren.forceContextLoss?.()
  }}
 }
 window.makeM1UsageViewer=makeMountedViewer;
 // R56, Table 4, Appendix IIIa p. 9. One simultaneous sample per selected
 // peak. Never copy these rows to live USB state or turn them into newtons.
 const backNames=['Trên','Giữa','Dưới'];
 const backPeaks=[['30,02',[2096,43,0]],['26,34',[0,2593,267]],['28,93',[0,0,1906]]];
 function backPanel(){
  return '<section class="backRead" hidden><div class="backTabs" role="group" aria-label="Xem số đọc khi từng vùng đạt đỉnh">'+
    backNames.map((n,i)=>'<button type="button" data-zone="'+i+'">'+n+'</button>').join('')+'</div>'+
    '<div class="backPlot" aria-live="polite" aria-atomic="true"></div>'+
    '<a href="docs/thiet-bi.html#lung" target="_blank" rel="noopener">Cách lắp, chân GPIO và giới hạn ↗</a></section>'
 }
 function openMounted(initial=0){
  if(typeof viewer!=='undefined')viewer?.spin?.(false);
  const tags=backNames.map((name,i)=>'<button class="backTag" data-zone="'+i+'" aria-label="Xem đỉnh lưng '+name.toLowerCase()+'" hidden>'+name+'</button>').join('');
  modal('M1 trên nộm · Bản tháng 12',
   '<div class="nomNav">'+views.map(([label],i)=>'<button data-pov="'+i+'" aria-pressed="'+(i===initial)+'">'+label+'</button>').join('')+'</div>'+
   '<div class="nomStage"><div class="nomField"><canvas tabindex="0" aria-label="Kéo hoặc dùng phím mũi tên để xoay M1 trên nộm"></canvas>'+tags+'<div class="nomHint">Kéo để xoay 360°</div><div class="nomZoom"><button aria-label="Phóng to" data-factor=".8">+</button><button aria-label="Thu nhỏ" data-factor="1.25">−</button></div></div>'+
   '<aside><div class="eyebrow">ẢNH THỰC TẾ</div><button class="nomRef" title="Phóng to ảnh"><img></button><h3></h3><p></p>'+backPanel()+'<button data-film="0" data-start="69" class="btn blue">'+icon('Play')+'Ảnh gá máy · 01:09</button></aside></div>'+
   '<div class="nomNote"><a href="docs/bao-cao.pdf#page=4" target="_blank" rel="noopener">Phụ lục IIIa · Hình 2 ↗</a> · <a href="docs/thiet-bi.html#hop" target="_blank" rel="noopener">Hộp và dây ↗</a> · Cụm M1 và dây đai dựa trên ảnh gá thử. Đầu và tay được dựng thêm. Màn hình dùng ảnh tĩnh. <a href="docs/tai-lieu-tham-khao.html?v=tn03-airway1#mo-phong" target="_blank" rel="noopener">Nguồn đối chiếu ↗</a></div>'+
   '<div class="nomNote backSource" hidden><a href="docs/anh-thiet-bi.pdf#page=9" target="_blank" rel="noopener">Ảnh A08 ↗</a> · <a href="docs/bao-cao.pdf#page=9" target="_blank" rel="noopener">R56 · Bảng 4, trang 9 ↗</a> · Kích thước và khoảng cách ba miếng dán được ước dựng theo ảnh. Mã ADC cho biết tín hiệu tiếp xúc, chưa quy đổi ra lực vỗ.</div>','wide mountedView');
  const el=dialog.querySelector('.nomStage'),ref=el.querySelector('.nomRef'),cv=el.querySelector('canvas');
  const labels=[...el.querySelectorAll('.backTag')],field=el.querySelector('.nomField');
  let stage=null,isBack=false,first=true;
  function projectTags(camera){
   const w=cv.clientWidth,h=cv.clientHeight;
   const anchor=[190,146,102].map(y=>{
    const p=new window.THREE.Vector3(...window.bustPoint(y,Math.PI));
    p.z-=4.5;p.project(camera);
    return [(1+p.x)*w/2,(1-p.y)*h/2,p.z]
   });
   const spaced=anchor[1][1]-anchor[0][1]>35&&anchor[2][1]-anchor[1][1]>35;
   const show=isBack&&spaced&&camera.position.z<-257&&Math.abs(camera.position.x)<(-camera.position.z-215)*1.22;
   for(const [i,tag] of labels.entries()){
    const [x,y,z]=anchor[i],length=Math.min(100,w-x-77,w*.155);
    tag.hidden=!show||x<15||y<22||y>h-70||Math.abs(z)>1||length<36;
    if(tag.hidden)continue;
    tag.style.left=x+length+'px';tag.style.top=y+'px';
    tag.style.setProperty('--leader',length+'px')
   }
  }
  function selectZone(i){
   const [at,readings]=backPeaks[i];
   el.querySelectorAll('[data-zone]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.zone===i)));
   const note=['Vùng giữa cũng có tín hiệu nhỏ.','Cùng lúc, vùng dưới cũng ghi 267. Một lần chạm có thể ảnh hưởng hai vùng.','Hai vùng còn lại đều ghi 0 tại thời điểm này.'][i];
   el.querySelector('.backPlot').innerHTML='<strong>Đỉnh lưng '+backNames[i].toLowerCase()+' · '+at+' giây</strong>'+
    readings.map((n,j)=>'<div class="backRow'+(i===j?' main':'')+'"><span>'+backNames[j]+'</span><i><i style="width:'+(100*n/2593)+'%"></i></i><b>'+n.toLocaleString('vi-VN')+'</b></div>').join('')+
    '<small>Mã ADC · Cùng thang 0 – 2.593</small><p>'+note+'</p>'
  }
  try{stage=makeMountedViewer(cv,null,projectTags)}catch(err){
   console.warn('WebGL',err);field.innerHTML='<img><div class="nomHint"></div>'
  }
  function select(i){
   const row=views[i],pic=photos[ph(row[3])];
   isBack=row[3]==='a08';
   el.classList.toggle('hasBack',isBack);
   el.querySelector('.backRead').hidden=!isBack;
   el.querySelector('[data-film]').hidden=isBack;
   el.querySelector('.eyebrow').textContent=isBack?'ẢNH A08 · NHÌN TỪ SAU':'ẢNH THỰC TẾ';
   dialog.querySelector('.nomNote').hidden=isBack;dialog.querySelector('.backSource').hidden=!isBack;
   if(!isBack)labels.forEach(t=>t.hidden=true);
   ref.querySelector('img').src='assets/photos/'+pic.file;ref.querySelector('img').alt=pic.title;
   el.querySelector('aside h3').textContent=row[1];el.querySelector('aside p').textContent=row[2];
   dialog.querySelectorAll('[data-pov]').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
   ref.classList.remove('peek');ref.setAttribute('aria-expanded','false');
   if(!stage){
    field.querySelector('img').src=isBack?'media/3d/m1-lung.webp':'assets/photos/'+pic.file;
    field.querySelector('img').alt=isBack?'Ba miếng FSR xếp dọc lưng và ba cặp dây lên vai':pic.title;
    field.querySelector('.nomHint').textContent=isBack?'Minh họa tĩnh · Nhìn từ sau':'Ảnh thực tế · Chưa bật được 3D'
   }
   stage?.focus(i,first);first=false
  }
  ref.onclick=()=>ref.setAttribute('aria-expanded',String(ref.classList.toggle('peek')));
  dialog.querySelectorAll('[data-pov]').forEach(b=>b.onclick=()=>select(+b.dataset.pov));
  el.querySelectorAll('[data-zone]').forEach(b=>b.onclick=()=>selectZone(+b.dataset.zone));
  el.querySelectorAll('[data-factor]').forEach(b=>b.onclick=()=>stage?.zoom(+b.dataset.factor));
  selectZone(1);select(initial);
  const mo=new MutationObserver(()=>{if(!cv.isConnected)clean()});
  function clean(){mo.disconnect();stage?.close();stage=null;dialog.removeEventListener('close',clean)}
  mo.observe(dialog,{childList:true});dialog.addEventListener('close',clean,{once:true})
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-mount]');if(b)openMounted(b.dataset.mount==='lung'?4:0)
 });
 const mode=new URLSearchParams(location.search).get('nom');
 if(['3d','lung'].includes(mode)){
  const next=new URL(location.href);next.searchParams.delete('nom');history.replaceState(history.state,'',next);
  openMounted(mode==='lung'?4:0)
 }
})();
