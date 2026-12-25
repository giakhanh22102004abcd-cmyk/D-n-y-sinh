// Bảng 6 contains peaks only. Both views use the same orthographic scale.
(()=>{
 const rows=window.SAMPLE_TN03.rows;
 const fmt=n=>n.toLocaleString('vi-VN',{minimumFractionDigits:2,maximumFractionDigits:2});
 const box=document.createElement('dialog');
 box.id='duoM1';box.setAttribute('aria-labelledby','duoTitle');
 box.innerHTML=`<div class="duoHeader"><div><small>TN03　/　BẢNG 6　·　17 NHỊP GỐC</small><h2 id="duoTitle">So sánh lực 3D</h2></div>
 <button aria-label="Đóng so sánh" data-close>×</button></div>
 <section class="duoViews"><canvas tabindex="0" aria-label="Kéo hoặc dùng phím mũi tên để xoay cả hai mô hình"></canvas>
 ${['A','B'].map(id=>`<div class="duoCard"><div><select aria-label="Nhịp ${id}">${rows.map((r,i)=>'<option value="'+i+'">'+r.id+'</option>').join('')}</select><strong></strong></div>
 <div class="duoStage"></div><div class="duoScale"><span></span><span></span></div>
 <div class="duoBar"><i></i></div><b></b></div>`).join('')}</section>
 <div class="duoTools"><button data-home>Góc gốc</button><button data-front>Chính diện</button><button data-plate aria-pressed="false">Ẩn tấm ép</button>
 <button data-out aria-label="Thu nhỏ">−</button><button data-in aria-label="Phóng to">+</button></div>
 <div role="status" class="duoDelta"></div>
 <div class="duoTools"><button data-review-m1="0">Xem sơ đồ lực và công thức</button></div><p class="duoNote">Kéo để xoay cả hai mô hình. Mũi tên chỉ tải truyền xuống hai gối ở đỉnh lực. Độ lệch tính theo trục hai gối đo trên nộm.</p>`;
 document.body.append(box);
 const get=s=>box.querySelector(s),canvas=get('canvas'),cards=[...box.querySelectorAll('.duoCard')];
 const picks=cards.map(c=>c.querySelector('select'));
 let yaw=.34,pitch=.37,zoom=1,drag,paint,frame;
 function update(){
   const pair=picks.map(p=>rows[+p.value]);
   pair.forEach((r,i)=>{
     const c=cards[i];
     c.querySelector('strong').textContent=fmt(r.total)+' N';
     c.querySelectorAll('span').forEach((s,j)=>s.textContent=(j?'F₂  ':'F₁  ')+fmt(j?r.f2:r.f1)+' N');
     c.querySelector('i').style.width=100*r.f1/(r.f1+r.f2)+'%';
     c.querySelector('b').textContent=r.e===0?'Ở tâm':'Lệch '+(r.e<0?'trái ':'phải ')+fmt(Math.abs(r.e))+' mm';
     for(const o of picks[i].options)o.disabled=o.value===picks[1-i].value;
   });
   const [a,b]=pair;
   get('.duoDelta').textContent='Chênh tổng lực '+fmt(Math.abs(a.total-b.total))+' N  ·  Hai vị trí hợp lực cách nhau '+fmt(Math.abs(a.e-b.e))+' mm';
   redraw();
 }
 function redraw(){
   if(!box.open||!paint||frame)return;
   frame=requestAnimationFrame(()=>{frame=0;if(box.open)paint()});
 }
 function build(T){
   const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
   renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
   const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,1,1300);
   const model=window.makeM1(T);
   scene.add(model,new T.HemisphereLight(0xf4fbff,0xc2d7f2,1.8));
   for(const [x,y,z,intensity] of [[90,180,140,2.1],[-120,60,-100,1.5]]){
     const light=new T.DirectionalLight(0xffffff,intensity);light.position.set(x,y,z);scene.add(light);
   }
   const arrows=[0xffb447,0x37ebcf].map((color,j)=>{
     const group=new T.Group(),m=new T.MeshBasicMaterial({color});
     const stem=new T.Mesh(new T.CylinderGeometry(2,2,1,24),m);
     const tip=new T.Mesh(new T.CylinderGeometry(0,5,9,24),m);
     tip.rotation.z=Math.PI;tip.position.y=4.5;
     const ring=new T.Mesh(new T.TorusGeometry(6,.65,8,32),m);ring.rotation.x=Math.PI/2;
     group.add(stem,tip,ring);group.position.set(j?13:-13,28.2,26.5);scene.add(group);
     return force=>{stem.scale.y=force*1.2-9;stem.position.y=9+stem.scale.y/2};
   });
   let width,height;
   return ()=>{
     const rect=canvas.getBoundingClientRect();
     if(!rect.width||!rect.height)return;
     if(width!==rect.width||height!==rect.height){width=rect.width;height=rect.height;renderer.setSize(width,height,false)}
     renderer.setScissorTest(false);renderer.clear();renderer.setScissorTest(true);
     model.children[3].visible=get('[data-plate]').getAttribute('aria-pressed')!=='true';
     cam.position.set(500*Math.sin(yaw)*Math.cos(pitch),34+500*Math.sin(pitch),500*Math.cos(yaw)*Math.cos(pitch));
     cam.lookAt(0,34,0);
     cards.forEach((card,i)=>{
       const r=rows[+picks[i].value],v=card.querySelector('.duoStage').getBoundingClientRect();
       arrows[0](r.f1);arrows[1](r.f2);
       const scale=Math.min(v.width/224,v.height/(184+Math.max(0,Math.sin(pitch)-.38)*80))*zoom;
       cam.right=v.width/2/scale;cam.left=-cam.right;cam.top=v.height/2/scale;cam.bottom=-cam.top;cam.updateProjectionMatrix();
       const region=[v.left-rect.left,rect.bottom-v.bottom,v.width,v.height];
       renderer.setScissor(...region);renderer.setViewport(...region);renderer.render(scene,cam);
     });
   };
 }
 function fallback(){
   paint=null;canvas.hidden=true;
   get('.duoTools').hidden=true;
   get('.duoNote').textContent='WebGL không khả dụng. Bảng lực và độ lệch vẫn dùng số đo gốc.';
   box.classList.add('duoFlat');
 }
 function open(){
   if(box.open)return;
   picks[0].value='2';picks[1].value='9';
   box.showModal();
   if(!paint&&!canvas.hidden){try{paint=build(window.THREE)}catch(e){console.warn(e);fallback()}}
   home();update();
 }
 function home(){yaw=.34;pitch=.37;zoom=1;get('[data-plate]').setAttribute('aria-pressed','false');redraw()}
 function turn(x,y){yaw+=x;pitch=Math.max(-.8,Math.min(1.25,pitch+y));redraw()}
 function magnify(f){zoom=Math.max(.65,Math.min(2,zoom*f));redraw()}
 get('[data-home]').onclick=home;
 get('[data-front]').onclick=()=>{yaw=pitch=0;zoom=1;redraw()};
 get('[data-plate]').onclick=e=>{
   const el=e.currentTarget;el.setAttribute('aria-pressed',String(el.getAttribute('aria-pressed')!=='true'));redraw();
 };
 get('[data-in]').onclick=()=>magnify(1.2);
 get('[data-out]').onclick=()=>magnify(1/1.2);
 get('[data-close]').onclick=()=>box.close();
 picks.forEach(p=>p.onchange=update);
 canvas.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   canvas.setPointerCapture(e.pointerId);drag=e;
 };
 canvas.onpointermove=e=>{
   if(drag?.pointerId!==e.pointerId)return;
   turn((drag.clientX-e.clientX)*.009,(e.clientY-drag.clientY)*.009);drag=e;
 };
 canvas.onlostpointercapture=()=>drag=null;
 canvas.onkeydown=e=>{
   const d={ArrowLeft:[.12,0],ArrowRight:[-.12,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]}[e.key];
   if(d){e.preventDefault();turn(...d)}
 };
 canvas.addEventListener('webglcontextlost',fallback);
 new ResizeObserver(redraw).observe(canvas);
 window.addEventListener('hashchange',()=>box.close());
 document.addEventListener('click',e=>{if(e.target.closest('[data-duo]'))open()});
 if(new URLSearchParams(location.search).get('duo')==='1')open();
})();
