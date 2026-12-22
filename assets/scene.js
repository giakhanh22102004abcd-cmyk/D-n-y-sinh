// Orbit and layout use the projected extents of every part to fit both assembly states.
window.initViewer=function(){
 const el=document.querySelector('#scene'),canvas=document.querySelector('#webgl'),flat=document.querySelector('#rendered'),axis=document.querySelector('#markers');
 const T=window.THREE,stage=document.querySelector('#stage');
 let isolated=-1,ren,mode=0,move=0,yaw=.61,pitch=.54,zoom=1,w,h,frame=0,live=true;
 try{ren=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})}catch(e){live=false}
 function status(){
   stage.querySelector('[data-do=closed]').setAttribute('aria-pressed',String(!mode));
   stage.querySelector('[data-do=open]').setAttribute('aria-pressed',String(!!mode));
 }
 function fallback(){
    canvas.hidden=true;flat.hidden=false;flat.src='assets/m1-'+mode+'.webp';
    stage.querySelector('.hint').textContent='Ảnh mô phỏng 3D';
    for(const v of ['plus','minus','reset'])stage.querySelector('[data-do='+v+']').hidden=true;
    status();
 }
 if(!live){fallback();return {toggle(v){if(v==='open'||v==='closed')mode=+(v==='open');fallback()}}}
 const scene=new T.Scene(),model=window.makeM1(T),camera=new T.OrthographicCamera(-110,110,110,-110,.5,2000);
 scene.add(model);ren.setPixelRatio(Math.min(window.devicePixelRatio||1,2));ren.outputColorSpace=T.SRGBColorSpace;
 const pm=new T.PMREMGenerator(ren);scene.environment=pm.fromScene(new T.RoomEnvironment(),.035).texture;pm.dispose();
 scene.add(new T.HemisphereLight(0xe4efff,0x7c91b4,.95));
 const sun=new T.DirectionalLight(0xfff8ed,1.85);sun.position.set(-100,245,95);scene.add(sun);
 const bounce=new T.DirectionalLight(0xbadfff,1.1);bounce.position.set(105,160,-100);scene.add(bounce);
 ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-148,right:148,top:148,bottom:-148,near:1,far:550});sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0005;sun.shadow.normalBias=.25;sun.shadow.radius=3;
 const paper=new T.Mesh(new T.PlaneGeometry(500,500),new T.ShadowMaterial({color:0x48628a,opacity:.08}));
 paper.rotation.x=-Math.PI/2;paper.receiveShadow=true;scene.add(paper);
 const blur=document.createElement('canvas');blur.width=blur.height=256;const cx=blur.getContext('2d');
 const grad=cx.createRadialGradient(128,128,0,128,128,128);grad.addColorStop(0,'#14284488');grad.addColorStop(.6,'#28466444');grad.addColorStop(1,'#39537000');cx.fillStyle=grad;cx.fillRect(0,0,256,256);
 const shadow=new T.Mesh(new T.PlaneGeometry(234,228),new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(blur),depthWrite:false}));
 shadow.rotation.x=-Math.PI/2;scene.add(shadow);
 const pins=[[3,-54,33,-27,'Tấm ép'],[2,-13,18,34,'Gối đo'],[5,58,20,9,'Mạch đọc']].map(([i,x,y,z,name])=>{
    const b=document.createElement('button');b.className='pin';b.setAttribute('aria-label','Xem '+name.toLowerCase());b.innerHTML='<span>'+name+'</span>';b.dataset.part=i;axis.append(b);
    return {b,i,pos:new T.Vector3(x,y,z)}
 });
 const pts=[];
 model.children.forEach(g=>g.children.forEach(m=>{
   m.geometry.computeBoundingBox();const a=m.geometry.boundingBox;
   m.updateMatrix();
   for(const x of [a.min.x,a.max.x])for(const y of [a.min.y,a.max.y])for(const z of [a.min.z,a.max.z])
    pts.push({p:new T.Vector3(x,y,z).applyMatrix4(m.matrix),g});
 }));
 function draw(){
   if(!w||!h)return;
   model.children.forEach(g=>g.position.y=g.userData.travel*move);
   paper.position.y=-9-24*move;shadow.position.y=paper.position.y+.1;
   shadow.visible=paper.visible=pitch>0&&isolated<0;
   camera.position.set(Math.cos(pitch)*Math.sin(yaw)*520,Math.sin(pitch)*520,Math.cos(pitch)*Math.cos(yaw)*520);
   camera.lookAt(0,0,0);camera.updateMatrixWorld();
   let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
   const v=new T.Vector3();
   for(const {p,g} of pts){
    if(!g.visible)continue;
    v.copy(p);v.y+=g.position.y;v.applyMatrix4(camera.matrixWorldInverse);
    x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y);
   }
   const pad=w<580?56:145;
   const scale=zoom*Math.min((w-pad)/(x1-x0),h*.88/(y1-y0)),mid=(x0+x1)/2+(w<580?17:6)/scale,top=(y0+y1)/2-1/scale;
   camera.left=mid-w/2/scale;camera.right=mid+w/2/scale;camera.top=top+h/2/scale;camera.bottom=top-h/2/scale;camera.updateProjectionMatrix();
   ren.render(scene,camera);
   for(const {b,pos,i} of pins){
     const pt=v.copy(pos);pt.y+=model.children[i].position.y;pt.project(camera);
     const X=(pt.x+1)*w/2,Y=(1-pt.y)*h/2;
     b.hidden=isolated>=0||Y<13||Y>h-13||X<13||X>w-55||Math.abs(yaw-.61)>.37||Math.abs(pitch-.54)>.32||zoom>1.22;
     b.style.left=X+'px';b.style.top=Y+'px';
     b.classList.toggle('flip',X<w*.5);
     b.querySelector('span').style.visibility=(X<w*.5?X>128:X<w-164)?'visible':'hidden';
   }
 }
 function resize(){w=el.clientWidth;h=el.clientHeight;if(w&&h){ren.setSize(w,h,false);draw()}}
 new ResizeObserver(resize).observe(el);resize();
 const update=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)};
 function change(v){
    if(v==='reset'){yaw=.61;pitch=.54;zoom=1}
    if(v==='plus'||v==='minus')zoom=Math.max(.65,Math.min(2.5,zoom*(v==='plus'?1.17:1/1.17)));
    if(v==='open'||v==='closed'){
      zoom=1;mode=+(v==='open');status();
      if(matchMedia('(prefers-reduced-motion: reduce)').matches)move=mode;
      const step=()=>{if(Math.abs(mode-move)<.016){move=mode;draw();return}move+=(mode-move)*.24;draw();requestAnimationFrame(step)};
      step();return;
    }
    update();
 }
 let drag;
 canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,a:yaw,b:pitch};canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!drag)return;yaw=drag.a-(e.clientX-drag.x)*.012;pitch=Math.min(1.55,Math.max(-1.5,drag.b+(e.clientY-drag.y)*.011));update()});
 canvas.addEventListener('pointerup',e=>{
   if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4){
    const r=canvas.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera({x:2*(e.clientX-r.left)/w-1,y:1-2*(e.clientY-r.top)/h},camera);
    const hit=ray.intersectObjects(model.children.filter(g=>g.visible),true)[0];if(hit)window.showPart(model.children.indexOf(hit.object.parent))
   }drag=null;
 });
 canvas.addEventListener('lostpointercapture',()=>drag=null);
 canvas.addEventListener('keydown',e=>{
    const cmd={'ArrowLeft':[-.14,0],'ArrowRight':[.14,0],'ArrowDown':[0,-.12],'ArrowUp':[0,.12]}[e.key];
    if(cmd){e.preventDefault();yaw+=cmd[0];pitch=Math.min(1.52,Math.max(-1.52,pitch+cmd[1]));update()}
    if(['+','=','-','0'].includes(e.key))change(e.key==='-'?'minus':e.key==='0'?'reset':'plus')
 });
 function isolate(i){
    isolated=i;
    model.children.forEach((g,id)=>g.visible=i<0||id===i);
    change('reset');draw();
 }
 return {toggle:change,resize,isolate};
};
