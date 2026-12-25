// The lesson compares paired readings at the peak of total force in Table 6.
// ep-nom can also pass in an illustrative rise to that peak, never USB data.
(function(){
 'use strict';
 const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
 const ramp=(a,b,t)=>smooth((t-a)/(b-a));
 const num=n=>n.toFixed(2).replace('.',',').replace('-','−');
 const side=r=>r.e<0?'trái':'phải';
 const peak=r=>num(r.total)+' N';
 const rows=['R03','R10'].map(id=>window.SAMPLE_TN03.rows.find(r=>r.id===id));
 const steps=[
  ['Gá máy','Cố định M1 trên nộm','Đặt đế lên bụng nộm. Luồn đai qua vai và quanh thân, cài khóa. Kiểm tra đai giữ chắc đế và để tấm ép tự do.','setup'],
  ['Kết nối','Nối cáp và trừ bì','Nối mạch đọc với hộp bằng cáp dẹt. Kết nối máy tính qua USB. Sau khi gá và phủ áo, nhấc tay khỏi tấm ép rồi trừ bì để đặt mốc 0.','z14'],
  ['Nhịp R03','Quan sát một lần ép','Gối phải chịu tải nhiều hơn ở đỉnh R03. Khối tím chuyển động theo kịch bản, độc lập với số đo.','z02'],
  ['Nhịp R10','So lại hai gối đo','Gối trái chịu tải nhiều hơn ở đỉnh R10. Cảnh dị vật ra ngoài được dựng lại như ở R03.','z04'],
  ['Kết quả','Lực dồn về bên nào?','Bảng 6 ghi số đọc hai gối cùng lúc tổng lực đạt đỉnh. Mỗi thanh cho biết hai bên chia nhau tải như thế nào.','setup'],
  ['So sánh','So sánh R03 và R10','Chọn một nhịp để xem lại. M1 đo lực trên nộm. Hai nhịp này chưa cho biết lực nào có thể làm bật dị vật.','setup'],
  ['USB','Thiếu số đo gối phải','Ví dụ khi truyền qua USB, trường luc2_N bị thiếu. Kiểm tra hai đầu dây F₂ xem giắc có lỏng hoặc chưa cắm. Chỉ báo sụt áp khi có số đo hoặc cảnh báo từ bo.','setup']
 ];
 const marks=[0,5,11,17,23,28,35,41],end=marks.at(-1);
 const stepAt=t=>marks.slice(1,-1).filter(v=>t>=v).length;
 const bpm=t=>Math.round((t-(t>=17?17:11))*1e6)/1e6;
 // Use the absolute cue for both the screen and the side panel. Subtracting
 // 11 from 13.62 in floating point can miss the first frame of the peak.
 const peakTimes=[13.62,19.62],releaseAt=3.39;
 const atPeak=t=>t>=peakTimes[t<17?0:1];
 const phase=t=>t>=35?'':t>=31.5?'R10 · Lệch trái':t>=28?'R03 · Lệch phải':t<2.3?'Đưa đế vào vị trí':t<5?'Cài đai giữ đế':t<7.9?'Nối cáp tín hiệu':t<9.4?'Tấm ép không tải':t<11?'Trừ bì':t>=23?'Đối chiếu hai đỉnh':bpm(t)<1.42?'Đặt tay':bpm(t)<2.25?'Ép trên nộm':bpm(t)<releaseAt?'Dị vật ra khỏi miệng':bpm(t)<4.55?'Nhả tay':'Xem đỉnh đã lưu';
 // Elliptical lofts along the arm and the flexed joints keep a continuous
 // silhouette. The gloves are a visual cue, not a required piece of equipment.
 function gloves(T,mounted=false){
  const pair=new T.Group(),V=T.Vector3;
  const glove=new T.MeshStandardMaterial({color:0x205d99,roughness:.69,side:T.DoubleSide});
  const outer=new T.MeshStandardMaterial({color:0x2586ba,roughness:.6,side:T.DoubleSide});
  const sleeve=new T.MeshStandardMaterial({color:0x153858,roughness:.88,side:T.DoubleSide});
  const seam=new T.MeshStandardMaterial({color:0x87dcf0,roughness:.72,side:T.DoubleSide});
  function loft(group,name,m,pts,axis=[0,1,0],segments=20){
   const c=new T.CatmullRomCurve3(pts.map(([x,y,z])=>new V(x,y,z)));
   const n=(pts.length-1)*5,p=[],indices=[],q=new V();
   const g=new T.BoxGeometry(),attr=g.attributes.position.constructor;
   for(let i=0;i<=n;i++){
    const t=i/n,k=Math.min(pts.length-2,Math.floor(i/5)),s=i/5-k;
    const center=c.getPoint(t),tangent=c.getTangent(t),vertical=new V(...axis);
    vertical.addScaledVector(tangent,-vertical.dot(tangent)).normalize();
    const normal=new V().crossVectors(tangent,vertical).normalize();
    const radius=j=>pts[k][j]*(1-s)+pts[k+1][j]*s;
    for(let a=0;a<segments;a++){
     const angle=a*2*Math.PI/segments;
     q.copy(center).addScaledVector(vertical,Math.cos(angle)*radius(3)).addScaledVector(normal,Math.sin(angle)*radius(4));
     p.push(q.x,q.y,q.z);
     if(i<n){
      const b=i*segments+a,d=i*segments+(a+1)%segments;
      indices.push(b,d,b+segments,d,d+segments,b+segments)
     }
    }
   }
   g.clearGroups();g.deleteAttribute('normal');g.deleteAttribute('uv');
   g.setAttribute('position',new attr(new Float32Array(p),3));g.setIndex(indices);g.computeVertexNormals();
   const part=new T.Mesh(g,m);part.name=name;part.receiveShadow=part.castShadow=true;group.add(part)
  }
  function gloveArm(sign,base,m){
   const g=new T.Group();g.name=sign>0?'Tay tiếp xúc':'Tay ôm ngoài';pair.add(g);
   const arm=(name,material,pts)=>loft(g,name,material,pts.map(([x,y,z,a,b])=>[sign*x,y,z+base,a,b]));
   arm('Ống tay',sleeve,[[72,3,0,21,19],[82,4,-2,26,21],[98,6,-5,26,22],[106,8,-7,25,22],[121,12,-11,29,24],[161,19,-25,33,28],[201,27,-58,35,31],[242,37,-164,37,34],[246,37,-202,32,31],[246,37,-209,0,0]]);
   arm('Viền găng',m,[[64,1,0,22,18],[79,4,-2,26,21],[84,5,-3,27,22],[85,5,-3,24,19]]);
   arm('Gân cổ tay',seam,[[80,4,-2,26,21],[81,4,-2,27,22],[82,4,-2,26,21]]);
   return g
  }
  const inner=gloveArm(1,16,glove),support=gloveArm(-1,48,outer);
  loft(inner,'Bàn tay',glove,[[79,3,15,22,19],[52,1,17,26,21],[32,-1,19,33,23],[5,-2,19,35,25],[-14,-2,19,32,20],[-27,-2,19,23,16],[-32,-2,19,0,0]]);
  for(let i=0;i<4;i++){
   const y=22-16.5*i,x=i===3?6:0;
   loft(inner,'Ngón gập',glove,[[4,y,26,7,9],[-19+x,y,28,9,12],[-30+x,y,23,9,11],[-36+x,y,11,8.5,9.5],[-32+x,y,1,8.3,8.6],[-20+x,y,-3,8,8.4],[-12+x,y,-2,6,6],[-9+x,y,1,0,0]])
  }
  loft(inner,'Ngón cái',glove,[[44,12,21,12,11],[25,20,29,15,12],[4,23,38,12,11],[-12,14,40,10,10],[-22,7,39,6,7],[-25,3,38,0,0]],[0,0,1]);
  loft(support,'Lòng găng',outer,[[-79,3,47,22,18],[-51,3,51,28,19],[-25,0,57,34,17],[1,-1,60,34,14],[18,-1,56,29,11],[25,-1,55,0,0]]);
  for(let i=0;i<4;i++){
   const y=24-16.7*i,x=i===3?-9:i===0?-3:0;
   loft(support,'Ngón ôm ngoài',outer,[[-11,y,63,7,7],[9,y,64,9.2,10],[26+x,y,60,9,9.8],[39+x,y+1,53,8.6,9.1],[48+x,y+1,44,7.7,8.2],[50+x,y+1,37,5,6],[50+x,y+1,34,0,0]])
  }
  // On M1 the support thumb rides over the knuckles of the inner fist.
  loft(support,'Ngón cái',outer,mounted?
   [[-46,16,47,11,12],[-34,28,48,13,10],[-18,36,46,11.2,10],[1,43,37,9,9],[18,41,26,7,8],[24,38,26,0,0]]:
   [[-46,16,47,11,12],[-31,28,40,13,10],[-17,35,28,11.2,10],[1,36,18,9,9],[15,33,16,7,8],[20,31,16,0,0]],[0,0,1]);
  // Each digit rotates about the first ring where it meets the palm.
  // Keep these pivots in glove space so moving the wrist never offsets them.
  function hinge(part,x,y,z){
   part.geometry.translate(-x,-y,-z);
   part.position.set(x,y,z);
   return part.rotation
  }
  const digits=[inner,support].map((hand,side)=>{
   const fingers=hand.children.filter(m=>m.name===(side?'Ngón ôm ngoài':'Ngón gập'));
   const thumb=hand.children.find(m=>m.name==='Ngón cái');
   return {
    fingers:fingers.map((m,i)=>side?hinge(m,-11,24-16.7*i,63):hinge(m,4,22-16.5*i,26)),
    thumb:side?hinge(thumb,-46,16,47):hinge(thumb,44,12,21)
   }
  });
  pair.flex=(reach,pressure)=>{
   // Use absolute pose values for scrubbing and replay. The inner fist
   // settles first, followed by the fingers that wrap over it.
   digits.forEach(({fingers,thumb},side)=>{
    const relax=smooth(reach*(side?1.18:.92));
    fingers.forEach((joint,i)=>{
     const spread=(1.5-i)*relax;
     const open=smooth(relax*(1.08-.055*i));
     joint.set(0,side?-.235*open+.033*pressure:.095*open-.024*pressure,
       (side ? .025 : -.018)*spread)
    });
    thumb.set(-.055*relax,.062*relax-.018*pressure,(side?1:-1)*(.145*relax-.035*pressure))
   })
  };
  return pair
 }
 window.makeTrainingGloves=gloves;
 function simulation(T,models){
  const {scene,plate,straps,display}=models;
  const hands=gloves(T,true),arrow=new T.Group(),ink=new T.MeshBasicMaterial({color:0xff7424});
  scene.add(hands,arrow);
  const demonstrate=window.makeRescuer(T,scene,hands);
  for(const [y,top,bottom,h] of [[6,4,4,55],[-29,11,0,21]]){
   const part=new T.Mesh(new T.CylinderGeometry(top,bottom,h,24),ink);
   part.position.y=y;arrow.add(part)
  }
  // Apply the two shoulder straps and the lower returns before closing
  // the waist belt. Each lock follows its own webbing, even when scrubbing.
  const fittings=straps.children.map(item=>{
   const shoulder=/qua vai|Tăng đơ/.test(item.name),lock=/Khóa bấm/.test(item.name);
   const adjust=/Tăng đơ/.test(item.name),back=item.name==='Đai ôm lưng';
   const a=adjust?2.57:shoulder?2.30:lock?3.89:back?3.52:3.07;
   const b=adjust?2.93:shoulder?3.69:lock?4.55:back?4.39:3.85;
   return {item,a,b,lock,rest:item.position.clone()}
  });
  const wires=scene.children.filter(x=>x.name==='Dải cáp IDC'||x.name==='Dây nối máy tính');
  const plugs=scene.children.filter(x=>x.name==='Đầu USB');
  const canvas=document.createElement('canvas');canvas.width=640;canvas.height=408;
  const ctx=canvas.getContext('2d');
  display.geometry.dispose();display.geometry=new T.PlaneGeometry(80,51);
  display.material.map.dispose();
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
  display.material.map=tex;display.name='Minh họa màn hình M1';
  let drawn=-2;
  function lcd(code,pending='',held=false){
   const read=models.pressReading;
   // The last interpolated frame can round to the recorded number even
   // before the peak. Include the source in the display cache key.
   const signature=read?[read.id,read.peak,held,num(read.total),num(read.f1),num(read.f2)].join('/'):pending||code+'/'+held;
   if(signature===drawn)return;
   drawn=signature;
   const row=read||rows[code];
   function print(s,x,y,size,color='#fff'){
    ctx.font='bold '+size+'px sans-serif';ctx.fillStyle=color;ctx.fillText(s,x,y,612-x)
   }
   ctx.fillStyle='#071b33';ctx.fillRect(0,0,640,408);
   if(read||code!==-1){
    const title=row?(read&&!read.peak?'MÔ PHỎNG ':held?'GIỮ ĐỈNH ':'ĐỈNH ')+row.id:pending?pending+' · CHỜ ĐỈNH':'TRỪ BÌ';
    print('M1   /   '+title,28,62,40,'#71ebda');
    print(row?peak(row):pending?'—':'Mốc 0',28,179,101);
    if(row){
     ctx.fillStyle=row.total?'#81adff':'#21455f';ctx.fillRect(28,209,584,19);
     ctx.fillStyle='#51e1c7';ctx.fillRect(28,209,584*row.f1/(row.f1+row.f2||1),19);
     print('Trái  '+num(row.f1),28,294,44,'#71ebda');
     print('Phải  '+num(row.f2),327,294,44,'#aaccff');
     print(read&&!read.peak?'NỘI SUY':'Lệch '+side(row)+' '+num(Math.abs(row.e))+' mm',28,375,43)
    }else if(!pending)print('KHÔNG TẢI',30,312,48,'#71ebda')
   }
   tex.needsUpdate=true
  }
  // The press, the jaw and the illustrative food share one timeline.
  // Positions are absolute so scrubbing and repeated presses give the same pose.
  const head=models.bust.children.find(obj=>obj.openMouth);
  const piece=new T.Mesh(new T.RoundedBoxGeometry(2,2,2,9,1),
   new T.MeshStandardMaterial({color:0x762de5,roughness:.38}));
  piece.name='Dị vật · khối thức ăn tím';
  piece.scale.set(12,8.5,13);piece.castShadow=true;
  piece.visible=false;scene.add(piece);
  function expel(u,active){
   const open=active?ramp(1.45,2.12,u)-ramp(2.72,3.81,u):0;
   head?.openMouth(.81*open);
   piece.visible=active&&u>=2.095;
   if(!piece.visible)return;
   // A slowed ballistic arc starting between the lips. The ground contact
   // time is calculated from the table height; no animation depends on USB.
   const sec=(u-2.25)*.222, g=9810,vy=429;
   const hit=(vy+Math.sqrt(vy*vy+2*g*(345+140)))/g;
   const t=Math.min(sec,hit),dt=Math.max(0,sec-hit),bounce=Math.min(dt,.041);
   const roll=1-Math.exp(-9*dt);
   piece.position.set(-84*t-4*roll,345+vy*t-.5*g*t*t+g*.5*bounce*(.041-bounce),
    19+1000*t+47*roll);
   piece.rotation.set(8.7*t+.55*roll,.15+3*t,.05+4*t)
  }
  // One three-quarter view keeps the mouth, both hands and the display visible.
  const pressView=[-.86,.15,0,152,26,913];
  const shots=[
   [0,-.69,.19,8,133,-12,968],[3.3,-.47,.18,4,116,0,895],[5,-.37,.22,0,38,17,506],
   [6.4,-.21,1,108,-116,131,418],[8,-.21,1,108,-116,131,418],[9.35,.105,.95,132,-78,262,149],
   [10.26,.105,.95,132,-78,262,149],[11,...pressView],[23,...pressView],
   [24.5,.015,.98,132,-78,262,138],[28,.015,.98,132,-78,262,138]
  ];
  function camera(t){
   const j=shots.findIndex(a=>a[0]>t);
   if(j<1)return shots.at(-1).slice(1);
   const a=shots[j-1],b=shots[j],p=ramp(a[0],b[0],t);
   return a.slice(1).map((x,i)=>x+(b[i+1]-x)*p)
  }
  return t=>{
   const drop=1-ramp(.15,2.36,t);
   plate.position.set(0,drop*42,7+drop*136);
   plate.rotation.x=Math.PI/2-.15*drop;
   straps.visible=t>=2.15;
   for(const {item,a,b,lock,rest} of fittings){
    const u=ramp(a,b,t);
    item.visible=t>=a;
    if(item.isMesh){
     const g=item.geometry;g.setDrawRange(0,Math.floor(g.index.count*u/3)*3)
    }
    item.position.copy(rest);
    if(lock)item.position.y-=12*(1-u);
    else{
     item.scale.set(1+.022*(1-u),1,1+.025*(1-u));
     item.position.z+=4*(1-u)
    }
   }
   wires.forEach((w,i)=>{
    const a=i<10?5.38:i<20?6.15:6.94;
    const g=w.geometry,ratio=ramp(a,a+.82,t);
    g.setDrawRange(0,Math.floor(g.index.count*ratio/3)*3)
   });
   plugs[0].visible=t>=6.76;plugs[1].visible=t>=7.55;
   plugs[0].position.x=198+11*(1-ramp(6.76,6.94,t));
   plugs[1].position.x=200-11*(1-ramp(7.55,7.76,t));
   const u=bpm(t),action=t>=11&&t<23;
   expel(u,action);
   const contact=ramp(1.42,2.62,u)-ramp(releaseAt,4.55,u);
   // Advance the two sensing surfaces and the grip from the same displacement.
   const push=action?contact:0;
   plate.children[3].position.y=plate.children[4].position.y=-1.8*push;
   const travel=demonstrate(Math.min(t,24.5),push,plate.children[3].position.y);
   arrow.visible=action&&u>1.32&&u<4.62;
   arrow.position.set(0,56,110-22*contact);
   arrow.rotation.x=(u>=releaseAt?-1:1)*Math.PI/2;
   ink.color.setHex(u>=releaseAt?0x087f89:0xf16c19);
   // During the comparison show the two recorded peaks in sequence.
   if(action&&!atPeak(t))lcd(null,t<17?'R03':'R10');
   else lcd(t<8.65?-1:t<11?-3:t<17||t>=28&&t<31.5?0:1,'',action&&u>=releaseAt);
   const shadow=t<4.58?Math.floor(t*6):hands.visible?30+Math.floor(5*(travel+1-contact)):29;
   return {camera:camera(t),shadow}
  }
 }
 function gauge(r,i){
  return '<button class="muGauge" data-peak="'+i+'" title="Xem lại nhịp '+r.id+' trên nộm"><span><b>Đỉnh '+r.id+'</b><strong>'+peak(r)+'</strong></span><i><i style="width:'+100*r.f1/(r.f1+r.f2)+'%"></i></i><span><b>Trái '+num(r.f1)+' N</b><b>Phải '+num(r.f2)+' N</b></span><small>Lệch '+side(r)+' '+num(Math.abs(r.e))+' mm</small></button>'
 }
 window.makeM1Lesson=simulation;
 function open(withVoice=false,start=0){
  if(dialog.open&&dialog.classList.contains('muDialog'))return;
  if(typeof viewer!=='undefined')viewer?.spin?.(false);
  modal('Cách dùng M1 trên nộm',
   '<div class="mu"><div class="muSteps">'+steps.map(([label],i)=>'<button data-lesson="'+i+'"><b>'+(i+1)+'</b>'+label+'</button>').join('')+'</div>'+
   '<div class="muScene"><canvas aria-label="Mô phỏng M1 trên nộm. Kéo để xoay hoặc dùng các phím mũi tên." tabindex="0"></canvas><div class="muPin" hidden><i></i><b></b></div><span class="muBadge">MINH HỌA 3D</span><div class="muEnd" hidden><div class="muUsb"><small>DỰ ÁN TN03 · M1</small><strong>Kiểm tra dữ liệu USB</strong><img class="usbPair" src="media/3d/goi-phai-usb.png" alt="Vùng cần kiểm tra trên gối phải F₂ và giắc mạch đọc"><div class="muBy"><img alt="GK" src="assets/logo-GK.svg"><b>Đặng Gia Khánh<br>Hỗ trợ kỹ thuật website và giải phẫu</b></div></div></div><strong class="muPhase"></strong><button class="muVoice" data-op="voice" type="button"></button><button class="muFocus" title="Về góc máy hướng dẫn" aria-label="Về góc máy hướng dẫn">'+icon('Focus')+'</button></div>'+
   '<div class="muText"><div class="muCut" hidden></div><div class="muTitle" aria-live="polite"><h3></h3><p></p></div><div class="muDetails"></div></div>'+
   '<div class="muBar"><button data-op="back" title="Bước trước" aria-label="Bước trước">'+icon('ChevronLeft')+'</button><button data-op="play"></button><button data-op="next" title="Bước tiếp" aria-label="Bước tiếp">'+icon('ChevronRight')+'</button><input type="range" min="0" max="'+end+'" value="0" step=".01" aria-label="Tua mô phỏng"><span class="muClock"></span><button data-op="reset" aria-label="Phát lại từ đầu" title="Phát lại từ đầu">'+icon('RotateCcw')+'</button></div>'+
   '<div class="muNote"><a href="docs/bao-cao.pdf#page=11" target="_blank" rel="noopener">Bảng 6 · Phụ lục IIIa ↗</a> · <a href="media/cach-dung.txt?v=nap45" target="_blank" rel="noopener">Lời đọc ↗</a> · <a href="docs/thiet-bi.html#hop" target="_blank" rel="noopener">Ảnh hộp thật ↗</a> · Đỉnh lực đo trên nộm người lớn. Cảnh dị vật bật ra là minh họa. Chưa xác định mức lực an toàn trên người.</div></div>','wide muDialog');
  const root=dialog.querySelector('.mu'),get=s=>root.querySelector(s),cv=get('canvas'),range=get('input'),btn=get('[data-op="play"]');
  const chips=[...root.querySelectorAll('[data-lesson]')],detail=get('.muDetails'),phaseHint=get('.muPhase');
  const cut=get('.muCut'),airway=window.makeM1Airway?.(cut);
  let viewer3D=null,at=0,index=-1,playing=false,last,raf=0,closed=false,details='';
  // Narration is opt-in on direct links. Using the audio clock keeps the
  // hands in time even if the GPU misses frames during a camera change.
  const voice=new Audio('media/cach-dung.mp3?v=nap45'),toggle=get('.muVoice');
  voice.preload='metadata';
  let speaking=withVoice,serial=0,localVoice='',fetching=false;
  const audioAbort=new AbortController();
  function labelVoice(){
    const label=speaking?'Tắt lời đọc':'Nghe hướng dẫn';
    toggle.textContent=label;
    toggle.setAttribute('aria-label',label);
    toggle.setAttribute('aria-pressed',String(speaking))
  }
  function syncVoice(){
    const ticket=++serial;
    if(!speaking||!playing||at>=voice.duration){voice.pause();return}
    if(fetching)return;
    // Basic HTTP servers often send a single non-seekable MP3. Use a
    // short-lived local URL in that case so chapter jumps stay in sync.
    if(at>.15&&!localVoice&&location.protocol!=='file:'&&voice.readyState>=1&&
       (!voice.seekable.length||voice.seekable.end(voice.seekable.length-1)<at)){
     fetching=true;voice.pause();
     fetch(voice.src,{signal:audioAbort.signal}).then(r=>{
      if(!r.ok)throw Error();
      return r.blob()
     }).then(blob=>{
      if(closed)return;
      localVoice=URL.createObjectURL(blob);
      voice.src=localVoice;
      voice.onloadedmetadata=()=>{voice.onloadedmetadata=null;fetching=false;if(!closed)syncVoice()};
      voice.load()
     }).catch(()=>{fetching=false;if(!closed){speaking=false;labelVoice();last=performance.now()}});
     return
    }
    voice.currentTime=at;
    voice.play().catch(()=>{
      if(ticket!==serial||closed)return;
      speaking=false;labelVoice();last=performance.now()
    })
  }
  voice.onerror=()=>{
    if(closed)return;
    fetching=speaking=false;labelVoice();last=performance.now()
  };
  voice.onended=()=>{
    if(closed||!speaking||!playing)return;
    last=performance.now();update(voice.duration>end-.25?end:Math.max(at,voice.duration))
  };
  labelVoice();
  // Project an actual model anchor into CSS pixels after the camera moves.
  const pin=get('.muPin'),tag=pin.querySelector('b'),line=pin.querySelector('i');
  function annotate(cam,{plate}){
   if(at>24.1){pin.hidden=true;return}
   const p=plate.position.clone();
   let label='Cụm ép';
   p.add(new window.THREE.Vector3(56,37,33));
   if(at>2.9&&at<5.35){label='Đai vai';p.set(71,141,14)}
   if(at>=5.35&&at<6.17){label='Mạch đọc';p.set(53,-2,25)}
   if(at>=6.17&&at<8.45){label='Cáp dẹt';p.set(53,-142,100)}
   if((at>9&&at<10.6)||(at>16.1&&at<17.48)){pin.hidden=true;return}
   if((at>=8.45&&at<=11.84)||at>=23.8){label='Màn hình';p.set(180,-74,263)}
   if(at>=11&&at<23){pin.hidden=true;return}
   if((at>=23&&at<23.8)){
    const edge=cam.position.x<0?-1:1;
    label='Tấm ép';p.set(edge*55,34,39+plate.children[3].position.y)
   }
   p.project(cam);
   pin.hidden=Math.abs(p.x)>.88||Math.abs(p.y)>.84||Math.abs(p.z)>1;
   if(pin.hidden)return;
   if(tag.textContent!==label)tag.textContent=label;
   const w=cv.clientWidth,h=cv.clientHeight,x=w*(p.x+1)/2,y=h*(1-p.y)/2;
   const tw=tag.offsetWidth,th=tag.offsetHeight;
   const right=x<w*.46?false:x>w*.54||label!=='Tấm ép';
   const targetX=right?Math.min(w-tw-10,x+w*.14):Math.max(tw+10,x-w*.14);
   let targetY=Math.max(th/2+12,y-h*.13);
   if(!right&&targetY<62)targetY=Math.min(y+h*.15,h-66);
   if(right&&targetX<x+10||!right&&targetX>x-10){
    targetY=y>h*.58?y-h*.23:y+h*.23
   }
   const dx=targetX-x,dy=targetY-y;
   pin.style.transform='translate('+x+'px,'+y+'px)';
   line.style.width=Math.hypot(dx,dy)+'px';line.style.transform='rotate('+Math.atan2(dy,dx)+'rad)';
   tag.style.transform='translate('+(dx-(right?0:tw))+'px,'+(dy-th/2)+'px)'
  }
  function fallback(){
   cv.hidden=true;get('.muFocus').hidden=pin.hidden=true;
   if(!get('.muScene>img'))cv.insertAdjacentHTML('afterend','<img alt="Ảnh tư liệu của bước thực hành">')
  }
  function lost(){
   if(closed||!viewer3D)return;
   const old=viewer3D;viewer3D=null;old.close();
   fallback();index=-1;update(at,true,true);play(false)
  }
  try{viewer3D=window.makeM1UsageViewer(cv,simulation,annotate)}catch(e){
   console.warn('M1 · 3D',e);fallback()
  }
  cv.addEventListener('webglcontextlost',lost);
  // On browsers without WebGL, use the same full-view six-second render.
  let preview=null,srcIndex=-1;
  const failed=new Set();
  function showPress(i,seek=false){
   if(viewer3D)return;
   const active=i===2||i===3;
   if(!active||failed.has(i)){
    if(preview){preview.pause();preview.hidden=true}
    return
   }
   if(!preview){
    preview=document.createElement('video');
    preview.muted=true;preview.playsInline=true;preview.className='muPress';
    preview.setAttribute('aria-label','Tay ép M1 và dị vật ra khỏi miệng nộm');
    get('.muPin').before(preview);
    preview.onloadedmetadata=()=>{if(!closed)showPress(index,true)}
    preview.onerror=()=>{
     if(closed||preview.hidden||srcIndex!==index)return;
     failed.add(index);preview.hidden=true;preview.pause();
     const photo=get('.muScene>img');photo.hidden=false;
     photo.alt='Ảnh thiết bị · '+steps[index][0];
     get('.muBadge').textContent='ẢNH ĐỐI CHIẾU';
     phaseHint.textContent='Ảnh đối chiếu'
    }
   }
   if(srcIndex!==i){
    srcIndex=i;preview.src='media/ep-nom'+(i===3?'-r10':'')+'.mp4?v=mouthsync'
   }
   preview.hidden=false;
   const target=bpm(at);
   if(preview.readyState>=1&&(seek||(!preview.seeking&&Math.abs(target-preview.currentTime)>.12)))preview.currentTime=target;
   if(playing&&preview.paused&&!preview.ended)preview.play().catch(()=>{});
   else if(!playing&&!preview.paused)preview.pause()
  }
  function events(id){
   if(id==='0')return '<div class="muTip">'+icon('Info')+'<span>Mô hình đặt mạch đọc sát cạnh phải của đế. Hộp hiển thị đặt riêng trên bàn. Kéo mô hình để nhìn từ bên cạnh.</span></div>';
   if(id==='1')return '<div class="muTip">'+icon('Gauge')+'<span>Trừ bì lấy mốc không tải. Hai kênh vẫn cần hiệu chuẩn riêng. Mô hình ẩn áo phủ để thấy rõ linh kiện.</span></div>';
   if(id==='4')return gauge(rows[0],0)+gauge(rows[1],1)+'<p class="muDiff">Chênh <b>'+num(Math.abs(rows[0].total-rows[1].total))+' N</b> về tổng lực. Hai vị trí hợp lực cách nhau <b>'+num(Math.abs(rows[0].e-rows[1].e))+' mm</b>. <a href="docs/phuong-phap.html" target="_blank" rel="noopener">Cách làm tròn ở R10 ↗</a></p>';
   if(id==='5')return gauge(rows[0],0)+gauge(rows[1],1)+'<p class="muDiff">R03 lệch phải. R10 lệch trái. Cần hiệu chuẩn riêng từng kênh. <a href="docs/bao-cao.pdf#page=11" target="_blank" rel="noopener">Xem Bảng 6 ↗</a></p>';
   if(id==='6')return '<button class="muAction" data-op="reset">'+icon('RotateCcw')+' Xem lại từ đầu</button><a class="muAction secondary" href="#ban-tin">'+icon('Play')+' Xem bản tin M1</a>';
   if(id.length===1&&airway)return '<div class="muTip"><span><b>'+rows[Number(id)-2].id+' · Ép trên nộm</b>Khối tím di chuyển theo kịch bản. M1 không theo dõi dị vật.</span></div>';
   if(id.length===1)return '<div class="muTip">'+icon('Hand')+'<span>Mũi tên chỉ chiều ép. Số đo của từng bên hiện khi lực đạt đỉnh.</span></div>';
   return gauge(rows[Number(id[0])-2],Number(id[0])-2)+'<p class="muDiff">Đỉnh lực trong Bảng 6. Độ lệch chỉ là ước tính, chưa xác định vị trí bàn tay.</p>'
  }
  function update(t,reset=false,precise=false){
   at=Math.max(0,Math.min(t,end));
   toggle.hidden=at>=end;
   const i=stepAt(at),s=steps[i],change=index!==i;
   if(change){
    index=i;labelVoice();chips.forEach((c,k)=>c.setAttribute('aria-pressed',String(i===k)));
    get('.muTitle h3').textContent=s[1];get('.muTitle p').textContent=s[2];
    get('[data-op="back"]').disabled=i===0;get('[data-op="next"]').disabled=i===steps.length-1;
    cut.hidden=!airway||(i!==2&&i!==3);
    root.classList.toggle('muPaired',!cut.hidden);
    const done=i===6;
    root.classList.toggle('muFinal',done);
    get('.muEnd').hidden=!done;
    cv.tabIndex=done?-1:0;
    if(!viewer3D){
     const photo=get('.muScene>img');
     const clip=(i===2||i===3)&&!failed.has(i);
     photo.hidden=done||clip;
     get('.muBadge').textContent=clip?'MINH HỌA 3D':'ẢNH ĐỐI CHIẾU';
     photo.alt='Ảnh thiết bị · '+s[0];photo.src='assets/photos/'+s[3]+'.webp';
    }
   }
   // Guide time drives both the internal view and the visible manikin.
   // For the second press restart the same six-second sequence from zero.
   if(!cut.hidden)airway.seek(bpm(at));
   const id=String(i)+((i===2||i===3)&&atPeak(at)?'f':'');
   if(id!==details){details=id;detail.innerHTML=events(id)}
   if(i===5){
    detail.querySelectorAll('[data-peak]').forEach((button,n)=>{
     button.classList.toggle('muCurrent',n===(at<31.5?0:1));
    });
   }
   const label=failed.has(i)?'Ảnh đối chiếu':phase(at);if(phaseHint.textContent!==label)phaseHint.textContent=label;
   range.value=at;get('.muClock').textContent='0:'+String(Math.floor(at)).padStart(2,'0')+' / 0:41';
   range.setAttribute('aria-valuetext',s[0]+' · '+num(at)+' giây'+(label?' · '+label:''));
   const outro=precise?1:ramp(35,35.66,at);
   get('.muEnd').style.setProperty('--reveal',String(outro));
   get('.muEnd').style.setProperty('--lift',(1-outro)*15+'px');
   showPress(i,reset||precise);
   if(i!==6||change||reset)viewer3D?.pose(at,change||reset);
   if(at===end&&playing)play(false)
  }
  function loop(now){
   if(!playing||closed)return;
   if(now-last>=32){
    const dt=Math.min(1,(now-last)/1000);
    last=now;
    const followsVoice=speaking&&!voice.ended&&(!Number.isFinite(voice.duration)||at<voice.duration);
    if(!followsVoice||!fetching){
     const next=followsVoice?voice.currentTime:at+dt;
     update(next)
    }
   }
   if(playing)raf=requestAnimationFrame(loop)
  }
  function play(active){
   cancelAnimationFrame(raf);playing=active;
   if(active){if(at===end)update(0,true);last=performance.now();raf=requestAnimationFrame(loop)}
   syncVoice();showPress(index,!active);
   btn.innerHTML=icon(active?'Pause':'Play');
   btn.title=active?'Tạm dừng':at===end?'Phát lại':'Phát';
   btn.setAttribute('aria-label',btn.title)
  }
  function select(i){
   if(i<0||i>=steps.length)return;
   // Re-entering the chapter also retries an unavailable offline clip.
   if(failed.delete(i)){index=-1;srcIndex=-1}
   update(marks[i],true);play(true)
  }
  root.onclick=e=>{
   const hit=e.target.closest('button');if(!hit)return;
   const {op,lesson,peak}=hit.dataset;
   if(lesson!==undefined)select(+lesson);
   if(peak!==undefined){
    seek(peakTimes[+peak]);
    // Seeking can replace the pressed result card. Keep keyboard focus
    // on the corresponding card when the lesson switches chapters.
    if(!hit.isConnected)get('[data-peak="'+peak+'"]')?.focus({preventScroll:true})
   }
   if(op==='voice'){
     speaking=!speaking;labelVoice();
     if(speaking)play(true);else syncVoice()
   }
   if(op==='play')play(!playing);
   if(op==='next'||op==='back')select(index+(op==='next'?1:-1));
   if(op==='reset')select(0);
   if(hit.classList.contains('muFocus'))update(at,true)
  };
  range.onpointerdown=()=>{if(playing)play(false)};
  range.oninput=()=>seek(+range.value);
  root.onkeydown=e=>{
   if(e.altKey||e.ctrlKey||e.metaKey)return;
   if((e.target===cv||e.target===range)&&e.key===' '){
    e.preventDefault();e.stopPropagation();if(!e.repeat)play(!playing);return
   }
   if(e.target===cv||e.target===range)return;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();select(index+(e.key==='ArrowRight'?1:-1))}
  };
  const seek=t=>{if(!closed&&Number.isFinite(t)){update(t,true,true);play(false)}};
  function visibility(){if(document.hidden&&playing)play(false)}
  document.addEventListener('visibilitychange',visibility);
  window.seekM1Usage=seek;
  const watch=new MutationObserver(()=>{if(!root.isConnected)clean()});
  function clean(){
   if(closed)return;closed=true;playing=false;cancelAnimationFrame(raf);
   if(window.seekM1Usage===seek)delete window.seekM1Usage;
   cv.removeEventListener('webglcontextlost',lost);
   document.removeEventListener('visibilitychange',visibility);
   serial++;audioAbort.abort();voice.onloadedmetadata=voice.onended=voice.onerror=null;
   if(preview){preview.onloadedmetadata=preview.onerror=null;preview.pause();preview.removeAttribute("src");preview.load()}
   voice.pause();voice.removeAttribute("src");voice.load();
   if(localVoice)URL.revokeObjectURL(localVoice);
   watch.disconnect();dialog.removeEventListener('close',closeIfDismissed);
   root.onclick=root.onkeydown=range.oninput=range.onpointerdown=null;viewer3D?.close();viewer3D=null
  }
  function closeIfDismissed(){if(!dialog.open)clean()}
  watch.observe(dialog,{childList:true});dialog.addEventListener('close',closeIfDismissed);
  update(start,true);play(withVoice||!matchMedia('(prefers-reduced-motion: reduce)').matches)
 }
 window.openM1Press=(withVoice=false)=>open(withVoice,marks[2]);
 document.addEventListener('click',e=>{
  const button=e.target.closest('[data-use-m1]');if(!button||button.dataset.useM1==='throat')return;
  e.preventDefault();
  open(e.isTrusted&&button.dataset.quiet!=='true')
 });
 function route(){
  const u=new URL(location.href);
  if(u.searchParams.get('use')!=='1')return;
  u.searchParams.delete('use');if(u.protocol!=='file:')history.replaceState(history.state,'',u);open()
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',route,{once:true});else route()
})();
