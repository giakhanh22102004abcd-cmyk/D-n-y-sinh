// M1 stage. Millimetres in object space. Distances along the disassembly
// path are for viewing, not measurements or service clearances.
window.initViewer=function(){
 const el=document.querySelector('#scene'),canvas=document.querySelector('#webgl'),flat=document.querySelector('#rendered'),axis=document.querySelector('#markers');
 const T=window.THREE,stage=document.querySelector('#stage'),find=s=>stage.querySelector(s),key=k=>find('[data-do='+k+']');
 const slider=find('#separate'),bar=find('.scrub'),rail=find('.partRail'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let loadMode=false,xray=false,isNov=false;
 let isWhole=true,spinning=false,isolated=-1,ren,mode=0,move=0,yaw=.61,pitch=.54,zoom=1,w,h,frame=0,labels=true;
 let target=0,moving=false,clock=0,angle=0,tween=null,drag;
 function setStatus(){
   stage.classList.toggle('inPart',isolated>=0);
   key('whole').setAttribute('aria-pressed',String(isWhole&&!mode&&!loadMode));
   key('closed').setAttribute('aria-pressed',String(!isWhole&&!mode&&!loadMode));
   key('open').setAttribute('aria-pressed',String(!!mode));
   key('open').querySelector('span').textContent=mode&&(move>0||moving)?'Ráp lại':'Tách lớp';
 }
 function fallback(){
   stage.classList.add('flatMode');key('detach').hidden=true;key('loads').hidden=key('ghost').hidden=true;
   
   canvas.hidden=true;flat.hidden=false;flat.src='assets/'+(mode?'open':isWhole?'whole':'closed')+(isNov?'-nov':'-dec')+'.webp?v=wires5';
   find('.sceneBar').hidden=true;
   for(const v of ['plus','minus','reset'])key(v).hidden=true;
   setStatus();
 }
 try{ren=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})}
 catch{fallback();return {revise(nov){isNov=nov;fallback()},toggle(v){if(v==='open')mode=1-mode;else if(v==='explode'){mode=1;isWhole=true}else if(['home','closed','whole'].includes(v)){mode=0;isWhole=v!=='closed'}fallback()}}}
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-110,110,110,-110,.5,2000);
 let model=window.makeM1(T);model.add(window.makeController(T));window.enrichM1?.(T,model,false);
 let groups=model.children;const models=[model];
 scene.add(model);
 ren.setPixelRatio(Math.min(window.devicePixelRatio||1,2));ren.outputColorSpace=T.SRGBColorSpace;
 const pm=new T.PMREMGenerator(ren);scene.environment=pm.fromScene(new T.RoomEnvironment(),.036).texture;pm.dispose();
 scene.add(new T.HemisphereLight(0xc1e3ff,0x636989,.93));
 function light(color,power,x,y,z){
   const s=new T.DirectionalLight(color,power);s.position.set(x,y,z);scene.add(s);return s
 }
 const sun=light(0xffeed7,2.4,-125,245,120);
 light(0x3abaff,3.7,120,85,-145);light(0xffac58,1.4,-110,25,-160);light(0x628fff,1.4,38,-135,62);
 ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
 sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-245,right:245,top:245,bottom:-245,near:1,far:710});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.00035;sun.shadow.normalBias=.22;
 const blur=document.createElement('canvas');blur.width=blur.height=192;const cx=blur.getContext('2d');
 const gr=cx.createRadialGradient(96,96,0,96,96,96);gr.addColorStop(0,'#000e');gr.addColorStop(.54,'#0008');gr.addColorStop(1,'#0000');cx.fillStyle=gr;cx.fillRect(0,0,192,192);
 const ground=new T.Mesh(new T.PlaneGeometry(390,254),new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(blur),depthWrite:false}));
 ground.rotation.x=-Math.PI/2;scene.add(ground);
 const pins=[[0,-48,4,60],[1,-49,34,49],[2,-13,19,34],[3,-53,33,-33],[4,0,41,6],[5,55,18,10],[6,156,46,-69]].map(([i,x,y,z])=>{
    const b=document.createElement('button');b.className='beacon';b.setAttribute('aria-label','Xem riêng '+componentNames[i].toLowerCase());
    b.style.setProperty('--tone',shades[i]);b.style.setProperty('--delay',(-i*.3)+'s');
    b.innerHTML='<span>'+componentNames[i]+'</span>';b.dataset.isolate=i;axis.append(b);
    return {b,i,pos:new T.Vector3(x,y,z)}
 });
 // Fit from actual geometry, including the offsets of the lifted TFT and PCB.
 let pieces=[],routeWires,rack;
 const pace=window.M1Motion;
 let wireView=-1,unplug=0;
 const callouts=window.M1Callouts(T,axis,value=>{focusCables(value);sync();update()});
 let selectedDetail=-1;
 const rackSelect=document.createElement('select');
 rackSelect.id='wirePick';rackSelect.hidden=true;
 rackSelect.setAttribute('aria-label','Phóng to nhóm dây hoặc trở về máy');
 bar.insertBefore(rackSelect,slider);
 const note=document.createElement('div');note.className='rackNote';note.hidden=true;
 stage.append(note);
 function focusCables(value,adjust=true){
   wireView=value;rackSelect.value=String(value);
   camera.layers.set(value<0?0:value===6?8:value+1);
   stage.classList.toggle('wireFocus',value>=0);
   frameBox=null;lastLayout='';
   if(adjust){spinning=false;zoom=1;tween=null;yaw=value<0?.14:.065;pitch=value<0?.19:.105}
   if(value>=0){
     const pair=value===6?['Dây mạch M1','Chọn nhóm dây để xem riêng. Màu và khoảng cách dùng để minh họa.']:rack.kinds[value].slice(1);
     note.innerHTML='<button type="button" aria-label="Trở về bảy cụm">← Về máy</button><b>'+pair[0]+'</b><span>'+pair[1]+'</span>';
   }
   note.hidden=value<0;
 }
 note.addEventListener('click',e=>{if(e.target.closest('button')){focusCables(-1);sync();update()}});
 rackSelect.addEventListener('change',()=>{focusCables(+rackSelect.value);sync();update()});
 key('detach').title='Tách riêng các dây khỏi giắc hoặc nối lại để theo dõi đường đi';
 scene.traverse(m=>{if(m.isLight)m.layers.enableAll()});
 
 function measureParts(){
   pieces=window.rigM1(model,isNov).map(({m,i,rig})=>{
   const g=groups[i];
   if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
   const a=m.geometry.boundingBox;m.updateMatrix();const corners=[];
   for(const x of [a.min.x,a.max.x])for(const y of [a.min.y,a.max.y])for(const z of [a.min.z,a.max.z])
    corners.push(new T.Vector3(x,y,z).applyMatrix4(m.matrix));
   return {g,i,m,rig,baseX:m.position.x,baseY:m.position.y,baseZ:m.position.z,angle:m.rotation.y,corners};
   });
   routeWires=window.linkM1Wires(T,pieces);
   rack=window.M1CableRack(T,pieces,scene);
   rackSelect.innerHTML='<option value="-1">Soi từng dây</option><option value="6">Tất cả dây</option>'+rack.kinds.map(([name],i)=>'<option value="'+i+'">'+name+'</option>').join('');
 }
 measureParts();
 let bolt=null,boltMode=false,boltParts=[],boltLabels=[],boltStep=0,boltTarget=0;
 function leaveBolt(){
   boltMode=false;boltStep=boltTarget=0;
   if(bolt)bolt.visible=false;
   boltLabels.forEach(l=>l.tag.hidden=true);
   model.visible=true;stage.classList.remove('boltMode')
 }
 function viewBolt(){
   if(!bolt){
     bolt=window.makeBolt(T);scene.add(bolt);
     const names={nut:'Đai ốc',nutWasher:'Vòng đệm',plate:'Tấm ép',stopWasher:'Vòng chặn',sleeve:'Ống PETG',base:'Đế mica',bolt:'Bu lông M5'};
     const captured=new Set();
     for(const m of bolt.children){
       m.geometry.computeBoundingBox();const a=m.geometry.boundingBox,corners=[];m.updateMatrix();
       for(const x of [a.min.x,a.max.x])for(const y of [a.min.y,a.max.y])for(const z of [a.min.z,a.max.z])
         corners.push(new T.Vector3(x,y,z).applyMatrix4(m.matrix));
       boltParts.push({g:bolt,m,baseY:m.position.y,corners});
       const k=m.userData.kind;
       if(!captured.has(k)){
         captured.add(k);
         const tag=document.createElement('span');tag.className='boltTag';tag.textContent=names[k];tag.hidden=true;axis.append(tag);
         const center=new T.Vector3();for(const c of corners)center.add(c);center.multiplyScalar(.125);
         const west=['nut','plate','sleeve','bolt'].includes(k);tag.classList.toggle('west',west);
         boltLabels.push({tag,center,m,baseY:m.position.y,west})
       }
     }
   }
   boltMode=true;bolt.visible=true;model.visible=false;
   stage.classList.add('boltMode');pitch=.21;yaw=.55;zoom=1;tween=null;
   sync();resize();update()
 }
 function splitBolt(){
   if(!boltMode)return;
   boltTarget=1-boltTarget;if(reduced.matches)boltStep=boltTarget;
   toAngle(.48,.15,boltTarget?1.1:.48);zoom=1;spinning=false;sync();update();
   return boltTarget===1
 }
 function revise(nov) {
   clock=0;
   leaveBolt();
   if(!models[+nov]){
     const rig=window.makeM1(T,true);rig.add(window.makeController(T,true));window.enrichM1?.(T,rig,true);models[1]=rig
   }
   clearLayers();rack.dispose();routeWires(window.m1Pose(1));lastLayout="";pieces.forEach(p=>{p.m.position.set(p.baseX,p.baseY,p.baseZ);p.m.rotation.y=p.angle;p.m.visible=true});isNov=nov;scene.remove(model);model=models[+nov];groups=model.children;scene.add(model);
   pins[2].pos.y=nov?13.25:19;pins[3].pos.y=nov?26.55:33;
   pins[1].pos.set(nov?-47:-49,nov?26:34,nov?42:49);
   pins[4].pos.y=nov?32:41;
   groups.forEach((g,i)=>g.visible=i!==6||isWhole);
   measureParts();sync();update()
 }

 // The analysis view reads Table 6 only. The monitor gets the same frame as the chart.
 const meter=find('#live3D'),origin=find('#liveOrigin'),values=Array.from(find('#liveForces').children);
 let stationMode=false,lastFrame=null,previousPaint='';
 const loadPanel=find('#loadPanel'),selector=find('#peakId'),rows=SAMPLE_TN03.rows;
 let current=2;
 selector.innerHTML=rows.map((r,i)=>'<option value="'+i+'">'+r.id+'</option>').join('');
 const arrowRoot=new T.Group();scene.add(arrowRoot);arrowRoot.visible=false;
 const arrows=[0xffad45,0x2ef4d4,0x9feaff].map((tint,i)=>{
   const root=new T.Group();root.position.set(i===2?0:i?13:-13,i===2?38:28.2,i===2?0:26.5);root.visible=false;arrowRoot.add(root);
   const mat=new T.MeshStandardMaterial({color:tint,metalness:.23,roughness:.31,emissive:tint,emissiveIntensity:.5});
   const shaft=new T.Mesh(new T.CylinderGeometry(2.35,2.35,1,30),mat);
   const tip=new T.Mesh(new T.CylinderGeometry(0,5.5,1,32),mat);tip.rotation.z=Math.PI;
   const disk=new T.Mesh(new T.TorusGeometry(7.2,.52,7,50),new T.MeshBasicMaterial({color:tint,side:T.DoubleSide}));
   disk.rotation.x=-Math.PI/2;root.add(shaft,tip,disk);
   return {root,shaft,tip,set(n){
     root.visible=n>0;if(!root.visible)return;
     const length=n*1.04,head=Math.min(length*.58,11.5);
     tip.scale.set(Math.min(1,head/7),head,Math.min(1,head/7));tip.position.y=head/2;
     shaft.scale.y=length-head;shaft.position.y=head+(length-head)/2
   }}
 });
 // Labels follow the actual load paths over the two receiving pads. Keep
 // the names on the instrument's own axes, including in a rear view.
 const forceMap=document.createElement('div');
 forceMap.className='forceMap';forceMap.hidden=true;
 forceMap.setAttribute('aria-hidden','true');
 forceMap.innerHTML='<svg width="100%" height="100%"></svg>';
 axis.append(forceMap);
 const leaders=forceMap.firstElementChild;
 const forceLabels=['F₁ · Gối trái','F₂ · Gối phải','Tổng lực'].map((name,i)=>{
   const tone=['#ffc46a','#59ffe0','#a3e7ff'][i];
   const tag=document.createElement('div');tag.className='loadTag';
   tag.style.setProperty('--path-color',tone);
   tag.innerHTML='<strong>'+name+'</strong><b></b><small></small>';forceMap.append(tag);
   const path=document.createElementNS('http://www.w3.org/2000/svg','path');
   path.setAttribute('stroke',tone);leaders.append(path);
   const end=document.createElementNS(path.namespaceURI,'circle');
   end.setAttribute('r','3');end.setAttribute('fill',tone);leaders.append(end);
   return {tag,path,end,point:new T.Vector3()}
 });
 const legend=find('.forceLegend');
 legend.insertAdjacentHTML('afterend','<div class="resultant"><span>F₁</span><div><i></i></div><span>F₂</span></div>');
 const ruler=find('.resultant');
 const choose=find('.measureMode');
 choose.querySelector('b').textContent='Bảng 6 · '+rows.length+' đỉnh';
 const loadGuide=document.createElement('span');
 loadGuide.className='loadGuide';forceMap.append(loadGuide);
 const explanation=document.createElement('div');explanation.className='loadReading';meter.append(explanation);
 function setForceLabels(row,mono,gain){
   forceMap.hidden=!row;
   if(!row)return;
   const sum=mono?row[0]:row[0]+row[1];
   forceMap.classList.toggle('singleLoad',!!mono);
   loadGuide.textContent=stationMode?'Chiều dài hai mũi tên cùng tỉ lệ với lực':'Hai mũi tên cùng tỉ lệ · ◇ Hợp lực quy đổi';
   if(mono)loadGuide.textContent='Một kênh · Chỉ đo tổng lực';
   forceLabels.forEach(({tag,path,end,point},i)=>{
     const show=mono?i===2:i!==2;
     tag.hidden=!show;path.style.display=end.style.display=show?'':'none';
     if(!show)return;
     const n=mono?sum:row[i];
     tag.querySelector('b').textContent=fmt(n)+' N';
     tag.querySelector('small').textContent=mono?'':fmt(n*100/sum,1)+'%';
     tag.style.setProperty('--share',mono?'0%':n*100/sum+'%');
     point.copy(arrows[i].root.position);
     point.y+=n*gain*1.04;
   })
 }
 // In a side view the pads project to one spot. Fan the two glyphs
 // along the pads only (z). Both measured x positions, the marker rings
 // and the arrow lengths stay fixed. The pads are 21 mm deep.
 function alignForceGlyphs(){
   const facing=Math.cos(yaw);
   const fan=Math.max(0,1-Math.abs(facing)/.61)*Math.sin(yaw)*(facing<0?-1:1);
   for(let i=0;i<2;i++){
     const d=(i?-1:1)*8.4*fan;
     arrows[i].shaft.position.z=arrows[i].tip.position.z=d;
     forceLabels[i].point.z=arrows[i].root.position.z+d;
   }
 }
 function projectForces(){
   if(forceMap.hidden)return;
   const compact=w<560,margin=compact?8:14;
   const mid=w/2-(compact?12:18),dx=Math.min(w*.263,Math.max(145,h*.53));
   const reverse=Math.cos(yaw)<0;
   const v=new T.Vector3();
   for(const [i,{tag,path,end,point}] of forceLabels.entries()){
     if(tag.hidden)continue;
     v.copy(point).project(camera);
     const x=(1+v.x)*w/2,y=(1-v.y)*h/2;
     const side=(i===2?-1:(i?1:-1)*(reverse?-1:1));
     const bw=tag.offsetWidth,bh=tag.offsetHeight;
     const left=Math.max(margin,Math.min(mid+dx*side-bw/2,w-bw-margin-(compact?8:45)));
     const up=compact||h<250;
     const top=stationMode&&compact&&!loadGuide.offsetHeight?6:up?Math.max(3,Math.min(32,h*.10)):Math.max(23,Math.min(h*.3,y-bh-26));
     tag.style.transform='translate('+Math.round(left)+'px,'+Math.round(top)+'px)';
     const on=x>0&&x<w&&y>0&&y<h;
     end.style.display=path.style.display=on?'':'none';
     if(!on)continue;
     const vertical=up||Math.abs(x-left-bw/2)<bw*.62;
     const sx=left+(vertical?bw*.5:side>0?0:bw),sy=top+(vertical?bh:bh*.58);
     path.setAttribute('d','M'+sx+','+sy+(vertical?'V'+(sy+Math.max(5,(y-sy)*.34)):'H'+(sx+(x-sx)*.55))+'L'+x+','+y);
     end.setAttribute('cx',x);end.setAttribute('cy',y);
   }
 }
 function offsetWords(e){
   return Math.abs(e)<.005?'Hợp lực ở tâm':'Lệch '+(e<0?'trái ':'phải ')+signed(e)+' mm';
 }
 let saved=[];
 const ghost=new T.MeshStandardMaterial({color:0x63c8fc,transparent:true,opacity:.075,roughness:.32,depthWrite:false});
 const shade=new T.MeshStandardMaterial({color:0x6c8db8,transparent:true,opacity:.24,roughness:.74,depthWrite:false});
 // Highlight a small part in place, or fit only its matching meshes. Never
 // edit the shared materials. Restore both visibility and shadow state on exit.
 const dimmed=new T.MeshBasicMaterial({color:0x75afcd,opacity:.078,transparent:true,depthWrite:false,side:T.DoubleSide});
 let masking=[],soloDetail=false;
 function restoreDetail(){
   selectedDetail=-1;
   if(!masking.length)return;
   for(const {m,material,castShadow,visible,renderOrder} of masking){
     Object.assign(m,{material,castShadow,visible,renderOrder})
   }
   masking=[];soloDetail=false;frameBox=null
 }
 function detail(j,alone=false){
   restoreDetail();
   if(isolated<0||boltMode)return false;
   const list=groups[isolated].children;
   const item=window.M1_DETAILS?.[isolated]?.[j];
   if(item){
     const re=new RegExp(item.match,'i');
     const keep=list.filter(m=>re.test(m.name)&&m.visible);
     if(!keep.length){update();return false}
     selectedDetail=j;soloDetail=alone;
     for(const m of list){
       if(keep.includes(m))continue;
       masking.push({m,material:m.material,castShadow:m.castShadow,visible:m.visible,renderOrder:m.renderOrder});
       if(alone)m.visible=false;
       else {m.material=dimmed;m.castShadow=false;m.renderOrder=-3}
     }
   }
   frameBox=null;zoom=1;spin(false);return true
 }
 function clearLayers(){
   if(wireView>=0)focusCables(-1,false);
   rack.restore();lastLayout='';
   restoreDetail();
   setForceLabels(null);stationMode=false;previousPaint='';meter.hidden=true;meter.dataset.state='idle';meter.dataset.count='0';
   stage.classList.remove('monitor3D');
   for(const a of arrows)a.set(0);
   for(const [m,mat,c] of saved){m.material=mat;m.castShadow=c}
   saved=[];xray=false;loadMode=false;loadPanel.hidden=true;
   arrowRoot.visible=false;stage.classList.remove('loads');
 }
 function fade(load){
   for(const {m,g} of pieces){
     const n=groups.indexOf(g);
     if(n===3||n===4||(load&&[1,5].includes(n))){
       saved.push([m,m.material,m.castShadow]);m.material=n===1||n===5?shade:ghost;m.castShadow=false
     }
   }
 }
 function loadPeak(i){
   current=+i;const r=rows[current];selector.value=String(current);
   arrows[0].set(r.f1);arrows[1].set(r.f2);
   for(const b of loadPanel.querySelectorAll('[data-r]'))b.setAttribute('aria-pressed',String(+b.dataset.r===current));
   setForceLabels([r.f1,r.f2],false,1);
   ruler.style.setProperty('--offset',(50+r.e/13*50)+'%');
   ruler.querySelector('i').textContent='Tâm';
   const report=find('#shiftTotal');
   report.innerHTML='<b>Tổng '+fmt(r.total)+' N</b> · '+offsetWords(r.e);
   report.title='Hợp lực quy đổi trên trục hai gối, cách tâm mỗi bên 13 mm. Không phải vị trí bàn tay.';
   find('#forceA').textContent='F₁  '+fmt(r.f1)+' N';find('#forceB').textContent='F₂  '+fmt(r.f2)+' N';
   update()
 }
 selector.onchange=()=>loadPeak(selector.value);
 for(const b of loadPanel.querySelectorAll('[data-r]'))b.onclick=()=>loadPeak(b.dataset.r);
 function livePaint(){
   if(!stationMode)return;
   const {r,mono,status,source}=lastFrame||{status:'waiting',source:'M1'};
   const t=r?(r.luc_N??(r.f1+r.f2)):0;
   const row=mono?[t]:[r?.f1??0,r?.f2??0];
   const ok=status==='active'&&r;
   const positive=ok&&t>=1&&row.every(a=>Number.isFinite(a)&&a>=0);
   const badge={stale:'Mất tín hiệu',stopped:'Đã dừng',waiting:'Chờ dữ liệu',paused:'Tạm dừng'}[status]||source;
   const chart=ok?(mono?['Tổng '+fmt(t)+' N','']:['F₁  '+fmt(row[0])+' N','F₂  '+fmt(row[1])+' N']):['',''];
   const tag=JSON.stringify([mono,status,badge,chart,!!positive]);
   if(tag===previousPaint)return;
   previousPaint=tag;meter.dataset.state=status;meter.dataset.single=String(!!mono);
   meter.dataset.count=positive?String(row.filter(x=>x>0).length):'0';
   origin.textContent=badge;origin.dataset.play=String(!!source&&source.startsWith('Phát lại'));
   for(let i=0;i<2;i++){values[i].textContent=chart[i];values[i].hidden=!chart[i]}
   // Both arrows share the same gain. Beyond the visible scale, reduce both proportionally.
   const gain=positive?Math.min(1,65/Math.max(1,...row)):0;
   arrows[0].set(positive&&!mono?row[0]*gain:0);
   arrows[1].set(positive&&!mono?row[1]*gain:0);
   arrows[2].set(positive&&mono?t*gain:0);
   setForceLabels(positive?row:null,mono,gain);
   const e=positive&&!mono?(r.e??13*(row[1]-row[0])/t):null;
   explanation.textContent=positive?(mono?'Chưa có số đo riêng từng gối':'Tổng '+fmt(t)+' N · '+offsetWords(e)):ok?'Chưa đủ lực để tính độ lệch':'';
   meter.classList.toggle('readout',!!positive);
   arrowRoot.visible=!!positive;update()
 }
 function station(force){
   if(isolated>=0||route!=='theo-doi')return;
   if(stationMode){if(force)return livePaint();clearLayers();isWhole=true;return explode(false,true)}
   clearLayers();stationMode=loadMode=true;mode=move=target=0;spinning=moving=isWhole=false;zoom=1;
   meter.hidden=false;stage.classList.add('monitor3D');
   fade(true);sync();livePaint();toAngle(.055,.245,.6)
 }
 function telemetry(payload,open){
   lastFrame=payload;
   if(open&&!stationMode)station(true);
   if(stationMode)livePaint()
 }
 function viewLoads(){
   if(route==='theo-doi')return station(false);
   if(isNov||isolated>=0||route==='theo-doi')return;
   if(loadMode){clearLayers();isWhole=true;return explode(false,true)}
   clearLayers();loadMode=true;mode=move=target=0;spinning=moving=isWhole=false;zoom=1;
   arrowRoot.visible=true;loadPanel.hidden=false;stage.classList.add('loads');
   fade(true);loadPeak(current);sync();toAngle(.055,.245,.8)
 }
 function through(){
   if(loadMode||isolated>=0)return;
   if(xray){clearLayers()}
   else{rack.restore();lastLayout='';fade(false);xray=true}
   sync();update()
 }
 const clamp=n=>Math.max(0,Math.min(1,n)),ease=u=>{u=clamp(u);return u*u*(3-2*u)};
 const turnHud=document.createElement("div");
 turnHud.className="turnHud";turnHud.innerHTML='<button type="button" data-yaw="-1" aria-label="Xoay trái 30 độ" title="Xoay trái 30°">'+icon("ChevronLeft")+'</button><output>0°</output><button type="button" data-yaw="1" aria-label="Xoay phải 30 độ" title="Xoay phải 30°">'+icon("ChevronRight")+'</button>';
 stage.append(turnHud);
 turnHud.addEventListener('click',e=>{
   const b=e.target.closest('[data-yaw]');if(!b)return;
   spin(false);tween=null;yaw+=Number(b.dataset.yaw)*Math.PI/6;update()
 });
 const phases=[
   [.115,'Luồn bu lông','Rút bu lông'],[.24,'Lắp ngàm, ống','Nhấc ngàm, ống'],
   [.38,'Đặt hai dầm','Nhấc hai dầm'],[.50,'Gắn mạch đọc','Rút mạch đọc'],
   [.65,'Hạ tấm ép','Nâng tấm ép'],[.712,'Lắp vòng đệm','Nhấc vòng đệm'],
   [.78,'Vặn đai ốc','Tháo đai ốc'],[.89,'Gắn màng FSR','Nhấc màng FSR'],
   [.928,'Đặt bo vào hộp','Nhấc bo khỏi hộp'],[.96,'Gắn màn hình','Tách màn hình'],[1,'Đưa hộp vào','Tách hộp ra']
 ];
 const phaseText=find('#phaseText');
 // A small witness mark above each active fastener keeps its turning
 // direction visible even when the head covers just a few screen pixels.
 const marks=Array.from({length:4},()=>{
   const tag=document.createElement('i');
   tag.className='threadMark';tag.hidden=true;tag.setAttribute('aria-hidden','true');axis.append(tag);return tag
 });
 function indicateTurns(){
   let count=0;
   if(labels&&!loadMode&&isolated<0&&(boltMode||move>0&&move<pace.joint)){
     for(const p of boltMode?boltParts:pieces){
       const m=p.m,rig=boltMode?m.userData.kind:p.rig;
       if(rig!=='nut'&&(!['lowerScrew','upperScrew'].includes(rig)||m.name!=='Vít lục giác chìm'))continue;
       const dy=m.position.y-p.baseY,angle=boltMode?m.rotation.y:pace.turn(rig,dy);
       if(!angle||Math.abs(angle)>=2*Math.PI-.001)continue;
       const world=m.position.clone();world.y+=rig==='nut'?3.8:rig==='lowerScrew'?-1.6:1.6;
       const aim=world.clone().add(new T.Vector3(Math.sin(angle),0,Math.cos(angle))).project(camera);
       world.project(camera);
       const tag=marks[count++];tag.hidden=false;tag.style.left=(world.x+1)*w/2+'px';tag.style.top=(1-world.y)*h/2+'px';
       tag.style.setProperty('--turn',Math.atan2((world.y-aim.y)*h,(aim.x-world.x)*w)+'rad');
       if(count===marks.length)break
     }
   }
   for(let i=count;i<marks.length;i++)marks[i].hidden=true
 }

 let lastLayout='',frameBox;
 function layout(){
   const a=isolated<0&&!boltMode?move:0;
   // The final fifth of the slider pulls the exposed harness free. Reverse it
   // on assembly so the plugs are seated before closing the housing.
   const t=pace.pose(a);
   unplug=loadMode||!isWhole?0:clamp((a-pace.joint)/(1-pace.joint));
   ground.visible=isolated<0&&pitch>0&&!boltMode;ground.position.set(isWhole?70:0,-18,0);
   ground.scale.x=isWhole?1.09:.7;ground.material.opacity=(.77-.5*a)*ease(pitch/.1);
   const key=[isNov,isWhole,isolated,a,boltMode,boltStep,loadMode,target,unplug,wireView,moving].join('/');
   if(key===lastLayout)return;
   lastLayout=key;frameBox=null;
   rack.restore();
   const pose=window.m1Pose(t,isWhole);
   pace.align(t,pose);
   if(unplug)pace.placeBoards(pose,a);
   groups[6].visible=isolated<0?isWhole:isolated===6;
   for(const p of pieces){
     const {m,rig,baseX,baseY,baseZ}=p;
     const [x,y,z]=pose[rig];
     m.position.set(baseX+x,baseY+y,baseZ+z);
     if(rig==='nut'||rig==='upperScrew'||rig==='lowerScrew'){
       m.rotation.y=p.angle+(Math.cos(m.rotation.x)<0?-1:1)*pace.turn(rig,y);
     }
   }
   routeWires(pose);
   rack.spread(unplug,unplug?pace.cables(a):null);
   const free=unplug===1;
   const showPick=free&&!moving;
   rackSelect.hidden=!showPick;
   stage.classList.toggle('cableFree',showPick);
   const state=pace.controls(a,target,moving);
   stage.dataset.wires=free?'detached':unplug?(state.paused?'paused':'moving'):'connected';
   const cab=find('[data-do=detach]');
   cab.setAttribute('aria-pressed',String(free));
   cab.querySelector('span').textContent=state.connect?'Nối dây':'Tách dây';
   cab.hidden=boltMode||isolated>=0||loadMode;
   
   if(boltMode){
     // In the M5 cutaway the sleeve is stationary. Seat the lower sheet and
     // bolt before the stop washer, upper sheet, washer and nut.
     const order=['base','bolt','stopWasher','plate','nutWasher','nut'];
     for(const {m,baseY} of boltParts){
       const idx=order.indexOf(m.userData.kind);
       const u=clamp(boltStep*order.length-(5-idx));
       const dy=idx<0?0:m.userData.dy*ease(u);
       if(idx===5){
         const gap=6*ease(u/.7)+14*ease((u-.7)/.3);
         m.position.y=baseY+gap;m.rotation.y=2*Math.PI*ease(gap/6);
       }else m.position.y=baseY+dy;
     }
   }
   slider.value=Math.round(move*1000);
   const step=phases.findIndex(([end])=>t<=end);
   const label=!a?'Đã ráp':free?'Đã tách dây':state.paused?state.status:unplug?pace.caption(a,target):
     a===pace.joint?'Dây đã nối':t>.38&&t<.446?(target>move?'Tháo vít dưới':'Siết vít dưới'):
     t>.65&&t<.712?(target>move?'Vít và đệm':'Lắp vít và đệm'):phases[step][target>move?2:1];
   const active=unplug?[4,5,2,5,6,6][pace.wireIndex(a)]:[1,1,2,5,3,1,1,4,6,6,6][step];
   if(phaseText.dataset.step!==String(active)||a>0&&a<1&&!rail.querySelector('.currentPart')){
     phaseText.dataset.step=active;
     const focus=active;
     phaseText.style.setProperty('--step-color',shades[focus]);
     for(const b of rail.querySelectorAll('[data-isolate]'))b.classList.toggle('currentPart',Number(b.dataset.isolate)===focus&&a>.00001&&a<.99999);
   }
   if(!a||a===1||a===pace.joint)rail.querySelector('.currentPart')?.classList.remove('currentPart');
   phaseText.textContent=label;
   phaseText.title=state.paused?state.title:label;
   slider.setAttribute('aria-valuetext',state.paused?label+' · '+state.title:label);
 }
 // The orthographic camera orbits a fixed centre. Fit the swept radius and
 // vertical envelope once, independently of yaw and the frame capture rate.
 function envelope(parts){
   if(frameBox&&frameBox.pitch===pitch)return frameBox;
   let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
   function visit(fn){
     for(const p of parts){
       const {g,m}=p;
       if(!g.visible||!m.visible||!camera.layers.test(m.layers))continue;
       const dx=g.position.x+(boltMode?0:m.position.x-p.baseX),dy=g.position.y+m.position.y-p.baseY,dz=g.position.z+(boltMode?0:m.position.z-p.baseZ);
       for(const v of p.corners)fn(v.x+dx,v.y+dy,v.z+dz);
     }
     if(loadMode)for(const x of [-13,13])fn(x,110,26.5)
   }
   visit((x,y,z)=>{x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)});
   const align=boltMode||(isolated===0&&!soloDetail)||(!isWhole&&isolated<0);
   const x=align?0:(x0+x1)/2,z=align?0:(z0+z1)/2;
   let radius=1,lo=Infinity,hi=-Infinity;
   const cos=Math.cos(pitch),sin=Math.abs(Math.sin(pitch));
   visit((u,y,v)=>{
     const r=Math.hypot(u-x,v-z);
     radius=Math.max(radius,r);lo=Math.min(lo,y*cos-r*sin);hi=Math.max(hi,y*cos+r*sin);
   });
   return frameBox={x,z,radius,lo,hi,pitch};
 }
 let shadowKey,shadowModel,shadowGhost,shadowDetail,shadowSolo;
 function draw(){
   if(!w||!h)return;
   layout();
   const bearing=Math.round(yaw*180/Math.PI);const bearingText=((bearing%360+360)%360)+'°';
   if(turnHud.children[1].textContent!==bearingText)turnHud.children[1].textContent=bearingText;
   camera.position.set(Math.cos(pitch)*Math.sin(yaw)*620,Math.sin(pitch)*620,Math.cos(pitch)*Math.cos(yaw)*620);
   camera.lookAt(0,0,0);camera.updateMatrixWorld();
   const v=new T.Vector3();
   const {x,z,radius,lo,hi}=envelope(boltMode?boltParts:pieces);
   const dock=w<540&&h>Math.max(w*.85,277)&&stage.classList.contains('sliced')&&
     !boltMode&&!loadMode&&wireView<0&&isolated<0;
   stage.classList.toggle('bottomTools',dock);
   if(dock)stage.style.setProperty('--tool-top',(el.offsetTop+h-37)+'px');
   const guard=dock?0:w<540?44:66;
   v.set(x,0,z).applyMatrix4(camera.matrixWorldInverse);
   const split=unplug===1&&wireView<0&&isolated<0;
   const columns=unplug>=.155&&wireView<0&&isolated<0&&Math.cos(yaw)>.95&&Math.abs(pitch)<.34;
   const annotate=labels&&!boltMode&&!loadMode&&(isolated>=0||wireView>=0);
   const singleWire=wireView>=0&&wireView<6;
   const margin=annotate?(singleWire?Math.min(76,w*.038):(w<520?74:Math.min(128,w*.204))+9):0;
   const wide=w>=810;
   const budget=w-guard-(dock?16:0)-2*margin-(w>=810?Math.min(236,w*.245)*pace.column(move):0);
   const scale=zoom*Math.min(Math.max(52,budget)/(2*radius+(wireView>=0?24:0)),(h-(dock?50:0))*(annotate?.89:.955)/(hi-lo)),mid=v.x+guard*(annotate?.48:.28)/scale,top=v.y+(lo+hi)/2-(dock?15/scale:0);
   const screenBoxes=groups.map(()=>[Infinity,-Infinity,Infinity,-Infinity]);
   if(wireView<0&&!boltMode&&labels&&!spinning&&!moving&&!drag?.moved&&!loadMode&&isolated<0&&zoom<=1.5){
     for(const {i,g,m,rig,flex,branch,baseX,baseY,baseZ,corners} of pieces){
       if(!g.visible||!m.visible)continue;
       // Label the body of each group. Detached fasteners have their own
       // occupied rectangles so text cannot cover them or span the stack.
       const loose=flex||(unplug>0&&branch!==undefined)||move>0&&['stud','washer','nut','lowerScrew','upperScrew','imu'].includes(rig);
       const bounds=loose?[Infinity,-Infinity,Infinity,-Infinity]:screenBoxes[i];
       if(loose)screenBoxes.push(bounds);
       for(const p of corners){
         v.set(p.x+m.position.x-baseX,p.y+m.position.y-baseY,p.z+m.position.z-baseZ).applyMatrix4(camera.matrixWorldInverse);
         bounds[0]=Math.min(bounds[0],v.x);bounds[1]=Math.max(bounds[1],v.x);
         bounds[2]=Math.min(bounds[2],v.y);bounds[3]=Math.max(bounds[3],v.y)
       }
     }
   }
   camera.left=mid-w/2/scale;camera.right=mid+w/2/scale;camera.top=top+h/2/scale;camera.bottom=top-h/2/scale;camera.updateProjectionMatrix();
   // Keep the turntable pivot fixed and avoid rerendering all shadow casters
   // during a camera-only move. A new pose or a part selection invalidates it.
   ren.shadowMap.autoUpdate=false;
   if(shadowKey!==lastLayout||shadowModel!==model||shadowGhost!==xray||shadowDetail!==selectedDetail||shadowSolo!==soloDetail){
     ren.shadowMap.needsUpdate=true;shadowKey=lastLayout;shadowModel=model;shadowGhost=xray;shadowDetail=selectedDetail;shadowSolo=soloDetail
   }
   if(loadMode)alignForceGlyphs();
   ren.render(scene,camera);
   if(loadMode)projectForces();
   indicateTurns();
   if(boltMode){
     const placed=[];
     for(const {tag,center,m,baseY,west} of boltLabels){
       v.copy(center);v.y+=m.position.y-baseY;v.project(camera);
       const x=(v.x+1)*w/2,y=(1-v.y)*h/2;
       const len=Math.max(18,Math.min(h*.155,w*.165));
       tag.hidden=boltStep<.995||Math.abs(pitch)>1.25||zoom>1.42||y<10||y>h-9||
         placed.some(([ty,tw])=>tw===west&&Math.abs(y-ty)<24);
       if(tag.hidden)continue;
       placed.push([y,west]);tag.style.top=y+'px';tag.style.left=x+(west?-len:len)+'px';tag.style.setProperty('--stem',len+'px');
     }
   }
   const withKeys=labels&&!boltMode&&!loadMode&&!spinning&&!moving&&!drag?.moved&&!tween;
   const keyed=withKeys&&callouts.draw({front:Math.cos(yaw)>.95&&Math.abs(pitch)<.34,w,h,camera,pieces,isolated,nov:isNov,wire:wireView,selected:selectedDetail,split:split||columns,ready:split,zoom});
   if(!withKeys)callouts.clear();
   // Place all type and leader lines outside screen-space geometry, even after a drag.
   const rects=screenBoxes.map(([l,r,b,t])=>[(l-mid)*scale+w/2,(r-mid)*scale+w/2,(top-t)*scale+h/2,(top-b)*scale+h/2]);
   const taken=[];
   const allClear=([l,r,t,b])=>![...rects,...taken].some(([x,q,y,z])=>q>l-3&&x<r+3&&z>t-3&&y<b+3);
   // One type edge for each column in the presentation view.
   const edge=columns&&wide?Math.min(...rects.slice(0,5).map(r=>r[0]))-25:null;
   for(const {b,pos,i} of pins){
     const chosen=columns||split ? wide&&i<5 : (move>=pace.joint&&wide)||(isWhole?[4,5,6]:[3,2,5]).includes(i);
     b.hidden=true;
     if(keyed||wireView>=0||boltMode||loadMode||!labels||isolated>=0||!chosen||!groups[i].visible||moving||drag?.moved||spinning||zoom>1.5)continue;
     const [l,r,t,d]=rects[i];
     if(!Number.isFinite(l))continue;
     b.hidden=false;
     const bw=b.offsetWidth,bh=b.offsetHeight;
     let fit=false;
     const west=(l+r)<w;
     const midY=Math.min(h-bh/2-2,Math.max(bh/2+2,(d+t)/2));
     for(const left of [west,!west]){
       for(const diff of [0,-22,22,-44,44]){
         const Y=midY+diff;
         if(Y<bh/2+1||Y>h-bh/2-1||Y<t-4||Y>d+4)continue;
         const end=left?l-6:r+6,space=left?end:w-end-((Y/h>.13&&Y/h<.90)?58:10);
         const stem=Math.min(edge!==null&&left&&i<5?end-edge:w>910?57:34,space-bw-6);
         if(stem<5)continue;
         const X=end+(left?-stem:stem);
         const box=[left?X-bw:end,left?end:X+bw,Y-bh/2,Y+bh/2];
         if(!allClear(box))continue;
         b.style.left=X+'px';b.style.top=Y+'px';b.style.setProperty('--link',stem+'px');b.classList.toggle('west',left);
         taken.push(box);fit=true;break;
       }
       if(fit)break
     }
     b.classList.remove('vertical');
     if(!fit&&t>bh+22&&move>=pace.joint&&w>=810){
       const x=(l+r)/2,stem=Math.min(25,t-bh-10),Y=t-stem-6;
       const bounds=[x-bw/2,x+bw/2,Y-bh,t-5];
       if(bounds[0]>=4&&bounds[1]<w-56&&bounds[2]>0&&allClear(bounds)){
         b.classList.remove('west');b.classList.add('vertical');
         b.style.left=x+'px';b.style.top=Y+'px';b.style.setProperty('--link',stem+'px');
         taken.push(bounds);fit=true
       }
     }
     b.hidden=!fit
   }
 }
  function resize(){
    w=el.clientWidth;h=el.clientHeight;
    if(w&&h){ren.setSize(w,h,false);draw()}
 }
 function sync(){
   setStatus();
   key('loads').hidden=isNov;
   key('loads').title=route==='theo-doi'?'Hiện hoặc ẩn lực của phiên đo':'So sánh 17 đỉnh đo trên hai gối';
   key('loads').setAttribute('aria-pressed',String(loadMode));
   key('ghost').hidden=loadMode||isolated>=0;
   key('ghost').setAttribute('aria-pressed',String(xray));
   key('labels').hidden=loadMode||boltMode;
   stage.classList.toggle('rotating',spinning);
   const cut=isolated<0&&(mode||move>0||moving);
   if(!cut){note.hidden=true;rackSelect.hidden=true}
   stage.classList.toggle('sliced',!!cut);bar.hidden=!cut;rail.hidden=!cut;
   const c=key('motion');c.title=pace.controls(move,target,moving).title;
   c.setAttribute('aria-label',c.title);c.innerHTML=icon(moving?'Pause':'Play');
   const btn=key('spin');btn.setAttribute('aria-pressed',String(spinning));btn.innerHTML=icon(spinning?'Pause':'Orbit')+(spinning?'Dừng xoay':'Xoay 360°');
   key('labels').setAttribute('aria-pressed',String(labels));
 }
 function update(){if(!frame)frame=requestAnimationFrame(animate)}
 function animate(time){
   frame=0;
   if(!el.clientWidth||document.hidden||document.querySelector('dialog[open]')){clock=0;if(spinning||moving||tween||boltTarget!==boltStep)update();return}
   // Preserve at least two frames per step when teaching. Returning to
   // the assembled pose follows elapsed time even on a slow projector.
   const elapsed=clock?Math.max(0,(time-clock)/1000):0;clock=time;
   const dt=Math.min(moving&&target<move?.13:.27,elapsed);
   if(boltStep!==boltTarget)boltStep+=Math.sign(boltTarget-boltStep)*Math.min(Math.abs(boltTarget-boltStep),dt/(boltTarget?5.4:3.4));
   if(tween){
     tween.s+=dt;
     const u=ease(tween.s/tween.d);
     yaw=tween.a+(tween.c-tween.a)*u;pitch=tween.b+(tween.f-tween.b)*u;
     if(u>=1)tween=null
   }else if(spinning)yaw-=dt*Math.PI/13;
   if(moving){
     move=reduced.matches?target:pace.advance(move,target,dt);
     if(move===target){moving=false;sync()}
   }
   draw();
   if(spinning||moving||tween||boltTarget!==boltStep)update();else clock=0
 }
 function spin(on){if(on)tween=null;spinning=on;sync();update()}
 function toAngle(a,b,d=.8){
   const shortest=Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw));
   if(reduced.matches){yaw=a;pitch=b;tween=null}
   else tween={s:0,d,a:yaw,b:pitch,c:yaw+shortest,f:b};
   update()
 }
 function reset(){
   angle=0;zoom=1;tween=null;spinning=false;yaw=isolated===6?.51:move>.1&&isolated<0?.27:.57;
   pitch=loadMode?.28:isolated===6?.43:isolated===4?.82:move>.1&&isolated<0?.30:.57;
   if(loadMode){pitch=.245;yaw=.055}
   if(boltMode){pitch=.21;yaw=.55}
   key('angles').querySelector('span').textContent='Góc nhìn';sync();update()
 }
 function travel(goal,quick=false){
   if(wireView>=0)focusCables(-1,false);
   const on=goal>0;
   mode=Number(on);target=goal;zoom=1;angle=0;spinning=false;clock=performance.now();
   if(quick||reduced.matches){move=target;moving=false;yaw=on?.13:.57;pitch=on?.19:.57;tween=null}
   else{
     moving=move!==target;
     // A wire-only transition preserves the angle chosen by the presenter.
     if(on&&move>=pace.joint)tween=null;
     else toAngle(on?.13:.57,on?.19:.57,on?1.45:.85);
   }
   key('angles').querySelector('span').textContent='Góc nhìn';sync();update()
 }
 function explode(on,quick=false){travel(Number(on),quick)}
 function change(v){
   if(v==='tray'||v==='allWires'||v==='idc'){if(move===1){focusCables(v==='allWires'?6:v==='idc'?3:-1);sync();update()}return}
   if(v==='detach'){
     if(wireView>=0)focusCables(-1);
     const {connect}=pace.controls(move,target,moving);
     if(!isWhole||loadMode)clearLayers();
     isWhole=true;
     travel(connect?pace.joint:1);
     return
   }
   if(v==='loads')return viewLoads();
   if(v==='ghost'){if(wireView>=0)focusCables(-1);return through()}
   if(['home','explode','whole','closed','open'].includes(v))clearLayers();
   if(v==='spin'){drag=null;return spin(!spinning)}
   if(v==='labels'){labels=!labels;sync();update();return}
   if(v==='reset')return reset();
   if(v==='home'||v==='explode'){
     isWhole=true;explode(v==='explode',true);
     if(v==='home'&&route==='tong-quan'&&!reduced.matches){yaw=.57;pitch=.57;spin(true)}
     return
   }
   if(v==='whole'||v==='closed'){isWhole=v==='whole';return explode(false)}
   if(v==='open'){if(!move&&!moving){isWhole=true;return explode(true)}return explode(!mode)}
   if(v==='motion'){
     if(moving){moving=false;tween=null;sync();update()}
     else travel(pace.controls(move,target,moving).resume);
     return
   }
   if(v==='angles'){
     spinning=false;zoom=1;angle=(angle+1)%6;
     const [a,b,name]=[[.57,.57,'Góc nhìn'],[0,1.569,'Từ trên'],[0,.015,'Mặt trước'],[Math.PI/2,.02,'Bên phải'],[Math.PI,.02,'Mặt sau'],[0,-1.569,'Mặt đáy']][angle];
     key('angles').querySelector('span').textContent=name;toAngle(a,b);sync();return
   }
   if(v==='plus'||v==='minus')zoom=Math.max(.55,Math.min(4,zoom*(v==='plus'?1.22:1/1.22)));
   update()
 }
 slider.addEventListener('input',()=>{
   moving=spinning=false;tween=null;
   if(wireView>=0)focusCables(-1,false);
   clock=0;
   const next=+slider.value/1000;
   target=pace.scrubTarget(move,next);
   move=next;mode=1;
   sync();update()
 });
 const touches=new Map();
 let pinch=null;
 const distance=()=>{const [a,b]=[...touches.values()];return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0};
 function startDrag(e){
   if(e.button!==0||e.target.closest('.sceneBar,.modes,.tools,.turnHud,.partRail,.isopart,.scrub,#loadPanel,button:not(.beacon),input,select,a'))return;
   if(touches.size>=2)return;
   e.preventDefault();
   const hot=e.target.closest('[data-isolate]')?.dataset.isolate;
   touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
   try{stage.setPointerCapture(e.pointerId)}catch{}
   tween=null;spinning=false;
   if(touches.size===2){pinch={d:distance()||1,z:zoom};drag=null}
   else drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:yaw,b:pitch,hot,moved:false};
   canvas.focus({preventScroll:true});sync();update()
 }
 function turn(e){
   if(!touches.has(e.pointerId))return;
   touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(pinch){zoom=Math.max(.55,Math.min(4,pinch.z*distance()/pinch.d));update();return}
   if(!drag||drag.id!==e.pointerId)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(Math.hypot(dx,dy)>4)drag.moved=true;
   if(!drag.moved)return;
   yaw=drag.a-dx*Math.max(.007,Math.min(.018,5.5/w));
   pitch=Math.max(-1.569,Math.min(1.569,drag.b+dy*Math.max(.006,Math.min(.013,3.5/h))));
   update()
 }
 function finishDrag(e){
   if(!touches.has(e.pointerId))return;
   if(e.type==='pointerup')turn(e);
   touches.delete(e.pointerId);
   if(pinch){
     pinch=null;drag=null;
     if(touches.size===1){const [id,v]=touches.entries().next().value;drag={id,x:v.x,y:v.y,a:yaw,b:pitch,moved:true}}
     return
   }
   const ptr=drag;drag=null;update();
   if(!ptr||ptr.moved||e.type!=='pointerup'||loadMode||boltMode)return;
   if(ptr.hot!==undefined)return isolate(+ptr.hot);
   const r=canvas.getBoundingClientRect();
   if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)return;
   const ray=new T.Raycaster();ray.setFromCamera({x:2*(e.clientX-r.left)/w-1,y:1-2*(e.clientY-r.top)/h},camera);
   ray.layers.mask=camera.layers.mask;
   const hit=ray.intersectObjects(groups.filter((g,i)=>g.visible&&!(xray&&(i===3||i===4))),true).find(h=>h.object.visible);
   if(!hit&&!moving&&unplug===1&&w<810&&wireView<0&&Math.cos(yaw)>.95&&Math.abs(pitch)<.34){
     // On a phone the gaps are much easier to hit than a single 1px wire.
     const v=ray.ray.at(-ray.ray.origin.z/ray.ray.direction.z,new T.Vector3());
     if(v&&v.x>100&&v.x<322&&v.y>-73&&v.y<275){
       focusCables(6);sync();update();return
     }
   }
   if(hit){
     const branch=pieces.find(p=>p.m===hit.object)?.branch;
     if(unplug>.999&&branch!==undefined){focusCables(branch);sync();update();return}
     if(wireView>=0)return;
     const i=groups.indexOf(hit.object.parent);if(i<0)return;if(isolated>=0){if(!window.M1Detail.pick(i,hit.object.name))window.showPart(i)}else isolate(i)}
 }
 stage.addEventListener('pointerdown',startDrag);
 stage.addEventListener('pointermove',turn);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(type,finishDrag);
 window.addEventListener('blur',()=>{touches.clear();drag=pinch=null;update()});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stage.classList.add('gl-lost');spinning=moving=false;sync()});
 canvas.addEventListener('webglcontextrestored',()=>{stage.classList.remove('gl-lost');shadowKey=undefined;resize();update()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){clock=0;resize();update()}});
  canvas.addEventListener('keydown',e=>{
    const cmd={'ArrowLeft':[-.14,0],'ArrowRight':[.14,0],'ArrowDown':[0,-.12],'ArrowUp':[0,.12]}[e.key];
    if(cmd){tween=null;spin(false);e.preventDefault();yaw+=cmd[0];pitch=Math.max(-1.569,Math.min(1.569,pitch+cmd[1]));update()}
    if(['+','=','-','0'].includes(e.key))change(e.key==='-'?'minus':e.key==='0'?'reset':'plus')
 });
 function focus(i){
    leaveBolt();clearLayers();frameBox=null;isolated=i;moving=false;
    groups.forEach((g,id)=>g.visible=i<0?(id!==6||isWhole):id===i);
    reset();resize()
 }
 new ResizeObserver(resize).observe(el);sync();resize();
 return {toggle:change,resize,isolate:focus,detail,spin,revise,viewBolt,splitBolt,telemetry}
};
