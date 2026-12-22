// Guided, illustrative use of the December apparatus. Only the recorded peak
// values from Table 6 are shown. No synthetic waveform or serial input.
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
  ['Nhịp R03','Quan sát một lần ép','Khi tay ép lên tấm mica, hai gối bên dưới cùng nhận lực. Khi tay nhả ra, bảng vẫn giữ số đo tại đỉnh của từng bên.','z02'],
  ['Nhịp R10','So lại hai gối đo','Quan sát lần ép thứ hai. Vẫn là hai gối đo ấy, nhưng ở nhịp R10 gối trái nhận phần lực lớn hơn.','z04'],
  ['Kết quả','Lực dồn về bên nào?','Hai tổng lực gần nhau, nhưng gối chịu lực lớn hơn đã đổi bên. Chọn một nhịp để xem lại lúc đạt đỉnh.','setup']
 ];
 const marks=[0,5,11,17,23,28],end=marks.at(-1);
 const stepAt=t=>marks.slice(1,-1).filter(v=>t>=v).length;
 const bpm=t=>t-(t>=17?17:11);
 const phase=t=>t<2.3?'Đưa đế vào vị trí':t<5?'Cài đai giữ đế':t<7.9?'Nối cáp tín hiệu':t<9.4?'Tấm ép không tải':t<11?'Trừ bì':t>=23?'Đối chiếu hai đỉnh':bpm(t)<1.7?'Đưa tay vào':bpm(t)<2.62?'Ép trên nộm':bpm(t)<3.42?'Đỉnh lực':bpm(t)<4.65?'Nhả tay':'Đọc kết quả';
 // Elliptical lofts along the arm and the flexed joints keep a continuous
 // silhouette. The gloves are a visual cue, not a required piece of equipment.
 function gloves(T){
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
  loft(support,'Ngón cái',outer,[[-46,16,47,11,12],[-31,28,40,13,10],[-17,35,28,11.2,10],[1,36,18,9,9],[15,33,16,7,8],[20,31,16,0,0]],[0,0,1]);
  return pair
 }
 function simulation(T,{scene,plate,straps,display,lid}){
  const hands=gloves(T),arrow=new T.Group(),ink=new T.MeshBasicMaterial({color:0xff7424});
  scene.add(hands,arrow);
  for(const [y,top,bottom,h] of [[6,4,4,55],[-29,11,0,21]]){
   const part=new T.Mesh(new T.CylinderGeometry(top,bottom,h,24),ink);
   part.position.y=y;arrow.add(part)
  }
  const strapsMat=new Set();
  straps.traverse(n=>{if(n.material){n.material.transparent=true;strapsMat.add(n.material)}});
  const wires=scene.children.filter(x=>x.name==='Dải cáp IDC'||x.name==='Dây nối máy tính');
  const plugs=scene.children.filter(x=>x.name==='Đầu USB');
  const canvas=document.createElement('canvas');canvas.width=640;canvas.height=408;
  const ctx=canvas.getContext('2d');
  display.geometry.dispose();display.geometry=new T.PlaneGeometry(80,51);
  display.material.map.dispose();
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
  display.material.map=tex;display.name='Minh họa màn hình M1';
  let drawn=-2;
  function lcd(code){
   if(code===drawn)return;
   drawn=code;
   const row=rows[code];
   function print(s,x,y,size,color='#fff'){
    ctx.font='bold '+size+'px sans-serif';ctx.fillStyle=color;ctx.fillText(s,x,y)
   }
   ctx.fillStyle='#071b33';ctx.fillRect(0,0,640,408);
   if(code!==-1){
    print('M1   /   '+(row?row.id:'TRỪ BÌ'),34,69,40,'#67eddf');
    print(row?peak(row):'Mốc 0',34,191,99);
    if(row){
     ctx.fillStyle='#4a8bff';ctx.fillRect(34,238,572,34);
     ctx.fillStyle='#21ceb5';ctx.fillRect(34,238,572*row.f1/(row.f1+row.f2),34);
     print('T   '+num(row.f1),34,343,45,'#67eddf');print('P   '+num(row.f2),334,343,45,'#8fbcff')
    }else print('KHÔNG TẢI',36,313,48,'#67eddf')
   }
   tex.needsUpdate=true
  }
  const shots=[
   [0,-.82,.28,0,37,27,551],[4,-.36,.24,0,36,12,505],[5,-.36,.24,0,36,12,505],
   [6.4,-.21,1,108,-116,131,418],[8,-.21,1,108,-116,131,418],[9.35,.025,1.27,132,-118,250,156],
   [11,.025,1.27,132,-118,250,156],[12.36,-.94,.27,0,3,55,288],[15.6,-.82,.23,0,3,55,288],
   [17,-.82,.23,0,3,55,288],[19,.89,.33,0,3,55,289],[21.6,1,.32,0,3,55,288],
   [23,.09,.33,18,4,39,413],[24.5,.015,1.26,132,-117,252,157],[28,.015,1.26,132,-117,252,157]
  ];
  function camera(t){
   const j=shots.findIndex(a=>a[0]>t);
   if(j<1)return shots.at(-1).slice(1);
   const a=shots[j-1],b=shots[j],p=ramp(a[0],b[0],t);
   return a.slice(1).map((x,i)=>x+(b[i+1]-x)*p)
  }
  return t=>{
   const drop=1-ramp(.15,2.36,t),fit=ramp(2.22,4.35,t);
   plate.position.set(0,drop*42,7+drop*136);
   straps.visible=fit>0;straps.scale.setScalar(1+(1-fit)*.09);
   straps.position.z=(1-fit)*13;
   strapsMat.forEach(m=>m.opacity=fit);
   wires.forEach((w,i)=>{
    const a=i<10?5.38:i<20?6.15:6.94;
    const g=w.geometry,ratio=ramp(a,a+.82,t);
    g.setDrawRange(0,Math.floor(g.index.count*ratio/3)*3)
   });
   plugs[0].visible=t>=6.94;plugs[1].visible=t>=7.72;
   const u=bpm(t),action=t>=11&&t<23;
   const contact=ramp(1.42,2.62,u)-ramp(3.39,4.55,u);
   const travel=1-ramp(.65,1.94,u)+ramp(4.25,5.66,u);
   hands.visible=action&&travel<1;
   hands.position.set(0,-14,73+travel*290-17*contact);
   hands.children[1].position.z=(1-contact)*8+travel*35;
   const push=action?ramp(2.23,2.65,u)-ramp(3.39,3.84,u):0;
   plate.children[3].position.y=plate.children[4].position.y=-1.8*push;
   arrow.visible=action&&u>1.32&&u<4.62;
   arrow.position.set(0,56,110-22*contact);
   arrow.rotation.x=(u>3.42?-1:1)*Math.PI/2;
   ink.color.setHex(u>3.42?0x087f89:0xf16c19);
   lcd(t<8.65?-1:t<13.62?-3:t<19.62?0:1);
   const shadow=t<4.36?Math.floor(t*6):action&&hands.visible?30+Math.floor(5*(travel+1-contact)):29;
   return {camera:camera(t),shadow}
  }
 }
 function gauge(r,i){
  return '<button class="muGauge" data-peak="'+i+'" aria-label="Xem đỉnh nhịp '+r.id+'"><span><b>'+r.id+'</b><strong>'+peak(r)+'</strong></span><i><i style="width:'+100*r.f1/(r.f1+r.f2)+'%"></i></i><span><b>Trái '+num(r.f1)+' N</b><b>Phải '+num(r.f2)+' N</b></span><small>Lệch '+side(r)+' '+num(Math.abs(r.e))+' mm</small></button>'
 }
 function open(withVoice=false){
  if(dialog.open&&dialog.classList.contains('muDialog'))return;
  if(typeof viewer!=='undefined')viewer?.spin?.(false);
  modal('Cách dùng M1 trên nộm',
   '<div class="mu"><div class="muSteps">'+steps.map(([label],i)=>'<button data-lesson="'+i+'"><b>'+(i+1)+'</b>'+label+'</button>').join('')+'</div>'+
   '<div class="muScene"><canvas aria-label="Mô phỏng M1 trên nộm. Kéo để xoay hoặc dùng các phím mũi tên." tabindex="0"></canvas><div class="muPin" hidden><i></i><b></b></div><span class="muBadge">MINH HỌA 3D</span><strong class="muPhase"></strong><button class="muVoice" data-op="voice" type="button"></button><button class="muFocus" title="Về góc máy hướng dẫn" aria-label="Về góc máy hướng dẫn">'+icon('Focus')+'</button></div>'+
   '<div class="muText"><div class="muTitle" aria-live="polite"><h3></h3><p></p></div><div class="muDetails"></div></div>'+
   '<div class="muBar"><button data-op="back" title="Bước trước" aria-label="Bước trước">'+icon('ChevronLeft')+'</button><button data-op="play"></button><button data-op="next" title="Bước tiếp" aria-label="Bước tiếp">'+icon('ChevronRight')+'</button><input type="range" min="0" max="'+end+'" value="0" step=".01" aria-label="Tua mô phỏng"><span class="muClock"></span><button data-op="reset" aria-label="Phát lại từ đầu" title="Phát lại từ đầu">'+icon('RotateCcw')+'</button></div>'+
   '<div class="muNote"><a href="docs/bao-cao.pdf#page=11" target="_blank" rel="noopener">Bảng 6 · Phụ lục IIIa ↗</a> · <a href="media/cach-dung.txt" target="_blank" rel="noopener">Lời đọc ↗</a> · Chỉ thử trên nộm. Chuyển động, thời gian và màn hình là minh họa. Chỉ các giá trị tại đỉnh lấy từ hồ sơ.</div></div>','wide muDialog');
  const root=dialog.querySelector('.mu'),get=s=>root.querySelector(s),cv=get('canvas'),range=get('input'),btn=get('[data-op="play"]');
  const chips=[...root.querySelectorAll('[data-lesson]')],detail=get('.muDetails'),phaseHint=get('.muPhase');
  let viewer3D=null,at=0,index=-1,playing=false,last,raf=0,closed=false,details='';
  // Narration is opt-in on direct links. Using the audio clock keeps the
  // hands in time even if the GPU misses frames during a camera change.
  const voice=new Audio('media/cach-dung.mp3?v=mach10'),toggle=get('.muVoice');
  voice.preload='metadata';
  let speaking=withVoice,serial=0;
  function labelVoice(){
    toggle.textContent=speaking?'Tắt lời đọc':'Nghe hướng dẫn';
    toggle.setAttribute('aria-pressed',String(speaking))
  }
  function syncVoice(){
    const ticket=++serial;
    if(!speaking||!playing){voice.pause();return}
    voice.currentTime=at;
    voice.play().catch(()=>{
      if(ticket!==serial||closed)return;
      speaking=false;labelVoice();last=performance.now()
    })
  }
  voice.onended=()=>{if(!closed&&speaking&&playing)update(end)};
  labelVoice();
  // Project an actual model anchor into CSS pixels after the camera moves.
  const pin=get('.muPin'),tag=pin.querySelector('b'),line=pin.querySelector('i');
  function annotate(cam,{plate}){
   const p=plate.position.clone();
   let label='Cụm ép';
   p.add(new window.THREE.Vector3(56,37,33));
   if(at>2.9&&at<5.35){label='Đai vai';p.set(71,141,14)}
   if(at>=5.35&&at<8.45){label='Cáp dẹt';p.set(44,-142,99)}
   if((at>=8.45&&at<=11.84)||at>=23.8){label='Màn hình';p.set(170,-113,230)}
   if((at>11.84&&at<23.8)){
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
  try{viewer3D=window.makeM1UsageViewer(cv,simulation,annotate)}catch(e){
   console.warn('M1 · 3D',e);
   cv.hidden=true;get('.muFocus').hidden=true;get('.muBadge').textContent='ẢNH ĐỐI CHIẾU';
   cv.insertAdjacentHTML('afterend','<img alt="Ảnh tư liệu của bước thực hành">')
  }
  function events(id){
   if(id==='0')return '<div class="muTip">'+icon('Info')+'<span>Mạch đọc nằm dưới đế. Hộp hiển thị đặt riêng trên bàn. Kéo mô hình để nhìn từ bên cạnh.</span></div>';
   if(id==='1')return '<div class="muTip">'+icon('Gauge')+'<span>Trừ bì lấy mốc không tải. Hai kênh vẫn cần hiệu chuẩn riêng. Mô hình ẩn áo phủ để thấy rõ linh kiện.</span></div>';
   if(id==='4')return gauge(rows[0],0)+gauge(rows[1],1)+'<p class="muDiff">Chênh <b>'+num(Math.abs(rows[0].total-rows[1].total))+' N</b> về tổng lực. Hai vị trí hợp lực cách nhau <b>'+num(Math.abs(rows[0].e-rows[1].e))+' mm</b>.</p>';
   if(id.length===1)return '<div class="muTip">'+icon('Hand')+'<span>Quan sát mũi tên khi ép và nhả. Số liệu sẽ hiện khi tay ép tới đỉnh.</span></div>';
   return gauge(rows[Number(id[0])-2],Number(id[0])-2)+'<p class="muDiff">Đỉnh lực trong Bảng 6. Độ lệch chỉ là ước tính, chưa xác định vị trí bàn tay.</p>'
  }
  function update(t,reset=false){
   at=Math.max(0,Math.min(t,end));
   const i=stepAt(at),s=steps[i],change=index!==i;
   if(change){
    index=i;chips.forEach((c,k)=>c.setAttribute('aria-pressed',String(i===k)));
    get('h3').textContent=s[1];get('p').textContent=s[2];
    get('[data-op="back"]').disabled=i===0;get('[data-op="next"]').disabled=i===4;
    if(!viewer3D)get('img').src='assets/photos/'+s[3]+'.webp'
   }
   const id=String(i)+((i===2||i===3)&&bpm(at)>=2.62?'f':'');
   if(id!==details){details=id;detail.innerHTML=events(id)}
   const label=phase(at);if(phaseHint.textContent!==label)phaseHint.textContent=label;
   range.value=at;get('.muClock').textContent='0:'+String(Math.floor(at)).padStart(2,'0')+' / 0:28';
   viewer3D?.pose(at,change||reset);
   if(at===end&&playing)play(false)
  }
  function loop(now){
   if(!playing||closed)return;
   if(now-last>=32){const dt=Math.min(1,(now-last)/1000);last=now;update(speaking?voice.currentTime:at+dt)}
   if(playing)raf=requestAnimationFrame(loop)
  }
  function play(active){
   cancelAnimationFrame(raf);playing=active;
   if(active){if(at===end)update(0,true);last=performance.now();raf=requestAnimationFrame(loop)}
   syncVoice();
   btn.innerHTML=icon(active?'Pause':'Play');
   btn.title=active?'Tạm dừng':at===end?'Phát lại':'Phát';
   btn.setAttribute('aria-label',btn.title)
  }
  function select(i){
   if(i<0||i>=steps.length)return;
   update(marks[i],true);play(true)
  }
  root.onclick=e=>{
   const hit=e.target.closest('button');if(!hit)return;
   const {op,lesson,peak}=hit.dataset;
   if(lesson!==undefined)select(+lesson);
   if(peak!==undefined){update(marks[2+(+peak)]+3,true);play(false)}
   if(op==='voice'){
     speaking=!speaking;labelVoice();
     if(speaking)play(true);else syncVoice()
   }
   if(op==='play')play(!playing);
   if(op==='next'||op==='back')select(index+(op==='next'?1:-1));
   if(op==='reset')select(0);
   if(hit.classList.contains('muFocus'))update(at,true)
  };
  range.oninput=()=>{update(+range.value,true);play(false)};
  root.onkeydown=e=>{
   if(e.target===cv||e.target===range||e.altKey||e.ctrlKey||e.metaKey)return;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();select(index+(e.key==='ArrowRight'?1:-1))}
  };
  const watch=new MutationObserver(()=>{if(!root.isConnected)clean()});
  function clean(){
   if(closed)return;closed=true;playing=false;cancelAnimationFrame(raf);
   serial++;voice.onended=null;voice.pause();voice.removeAttribute("src");voice.load();
   watch.disconnect();dialog.removeEventListener('close',clean);
   root.onclick=root.onkeydown=range.oninput=null;viewer3D?.close();viewer3D=null
  }
  watch.observe(dialog,{childList:true});dialog.addEventListener('close',clean,{once:true});
  update(0);play(withVoice||!matchMedia('(prefers-reduced-motion: reduce)').matches)
 }
 document.addEventListener('click',e=>{if(e.target.closest('[data-use-m1]')){e.preventDefault();open(e.isTrusted)}});
 function route(){
  const u=new URL(location.href);
  if(u.searchParams.get('use')!=='1')return;
  u.searchParams.delete('use');history.replaceState(history.state,'',u);open()
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',route,{once:true});else route()
})();
