// Orientation and nomenclature follow the median and internal views of the
// pharynx in Netter 6. Coordinates belong to the manikin, in arbitrary units.
(()=>{
 'use strict';
 const points=[
  ['Dị vật',[0,298,-88],'Khối màu cam nằm gần cửa vào thanh quản, ngay sau nắp thanh quản. Nếu lối này bị bít, không khí khó đi xuống khí quản.'],
  ['Hầu mũi',[0,375,-89],'Phần trên của hầu nằm sau hốc mũi và phía trên khẩu cái mềm. Không khí từ mũi đi qua đây.'],
  ['Khẩu cái mềm',[0,356,-77],'Phần sau di động của vòm miệng. Khi nuốt, phần này nâng lên để ngăn thức ăn đi vào hầu mũi.'],
  ['Gốc lưỡi',[0,319,-63],'Phần sau của lưỡi hướng vào hầu miệng. Nắp thanh quản nằm ngay phía sau gốc lưỡi.'],
  ['Nắp thanh quản',[0,305,-72],'Mảnh sụn hình lá giúp che lối vào thanh quản khi nuốt. Đây là một phần của cơ chế bảo vệ đường thở.'],
  ['Khí quản',[0,229,-85],'Ống có các vòng sụn hình chữ C ở phía trước thực quản. Không khí đi từ thanh quản xuống khí quản rồi vào hai phế quản chính.'],
  ['Thực quản',[0,253,-106],'Ống đưa thức ăn từ hầu xuống dạ dày, nằm sau khí quản và trước cột sống cổ.']
 ];
 function open(){
  if(dialog.open&&dialog.classList.contains('neckView'))return;
  if(typeof viewer!=='undefined')viewer?.spin?.(false);
  const transport=dialog.querySelector('video');
  const at=transport?.src.includes('/giai-phau-m1.mp4')?transport.currentTime:0;
  transport?.pause();
  if(mediaM1.some(f=>f.route===location.hash))history.replaceState(history.state,'','#tong-quan');
  modal('Giải phẫu vùng họng',
   '<div class="neckTabs" role="group" aria-label="Kiểu hình"><button data-neck="study">Theo phim</button><button data-neck="three">Nộm 3D</button><button data-neck="chart">Sơ đồ</button></div><div id="neckStudy"></div><div class="neckGrid" hidden><section>'+
   '<div class="neckBox"><canvas tabindex="0" aria-label="Kéo hoặc dùng các phím mũi tên để xoay đầu nộm. Phím cộng và trừ để phóng to, thu nhỏ."></canvas>'+
   '<div class="neckPin" hidden><i></i><b></b></div><img hidden src="media/3d/mat-cat-co.svg?v=m1syn22" alt="Mặt cắt dọc. Dị vật màu cam ở cửa vào thanh quản. Khí quản ở trước thực quản.">'+
   '<div class="neckTools"><button data-neck="left" aria-label="Mặt hướng trái">'+icon('ChevronLeft')+'</button><button data-neck="reset">Đặt lại</button><button data-neck="right" aria-label="Mặt hướng phải">'+icon('ChevronRight')+'</button><button data-neck="minus" aria-label="Thu nhỏ">−</button><button data-neck="plus" aria-label="Phóng to">+</button></div></div>'+
   '<div class="neckSwitch"><label><input type="checkbox" checked data-neck="object">Dị vật</label><label><input type="checkbox" checked data-neck="bone">Cột sống cổ</label><label><input type="checkbox" checked data-neck="label">Chú thích</label></div>'+
   '<div class="neckChartLinks" hidden><a href="media/3d/mat-cat-co.svg?v=m1syn22" target="_blank" rel="noopener">Mở hình lớn ↗</a></div></section>'+
   '<aside><div class="eyebrow">MỐC GIẢI PHẪU</div><div class="neckList">'+points.map(([n],i)=>'<button data-region="'+i+'">'+n+'</button>').join('')+'</div>'+
   '<div class="neckInfo" aria-live="polite"><h3></h3><p></p></div>'+
   '<a class="btn blue" href="docs/giai-phau-m1.html#doi-chieu" style="color:white" target="_blank" rel="noopener">Xem chậm từng cảnh ↗</a><button class="btn" data-use-m1="airway">'+icon('Play')+' Xem nút xốp trên nộm</button><button class="btn" data-nom-view="gan">Gắn M1 lên nộm</button>'+
   '<p class="neckLimit">Trong hình này, khối màu cam là dị vật. Nút xốp trên áo tập là chi tiết cơ khí. M1 đo lực và ghi vùng chạm trên nộm.</p>'+
   '<a href="docs/tai-lieu-tham-khao.html#duong-tho" target="_blank" rel="noopener">Nguồn giải phẫu và giới hạn ↗</a></aside></div>','wide neckView');
  const grid=dialog.querySelector('.neckGrid'),q=s=>grid.querySelector(s),cv=q('canvas'),img=q('.neckBox img'),tag=q('.neckPin');
  const study=dialog.querySelector('#neckStudy');
  window.M1Atlas.mount(study,{media:'media/',at,onTime:t=>watchM1(4,t,true)});
  const ctrl=s=>dialog.querySelector('[data-neck="'+s+'"]');
  let stage,region=0,chart=false,cam=null,closed=false;
  const view=side=>[side*1.55,.008,0,region===5?285:316,-70,region===5?236:216];
  function project(c){
   cam=c;tag.hidden=true;
   if(chart||!ctrl('label').checked||!region&&!ctrl('object').checked)return;
   const w=cv.clientWidth,h=cv.clientHeight,p=new window.THREE.Vector3(...points[region][1]).project(c);
   const x=w*(1+p.x)/2,y=h*(1-p.y)/2,dir=x<=w/2?1:-1;
   if(Math.abs(p.x)>.94||Math.abs(p.y)>.85||Math.abs(p.z)>1||y>h-70||w<300)return;
   tag.hidden=false;
   const b=q('.neckPin b'),line=q('.neckPin i');
   const reach=Math.min(.24*w,(dir>0?w-x:x)-b.offsetWidth-10);
   if(reach<35){tag.hidden=true;return}
   const dy=Math.min(32,h-y-76);
   tag.style.transform='translate('+x+'px,'+y+'px)';
   line.style.width=Math.hypot(reach,dy)+'px';
   line.style.transform='rotate('+Math.atan2(dy,dir*reach)+'rad)';
   b.style.transform='translate('+(dir*reach-(dir<0?b.offsetWidth:0))+'px,'+(dy-b.offsetHeight/2)+'px)'
  }
  function display(type){
   grid.hidden=type==='study';study.hidden=!grid.hidden;
   chart=type!=='three';
   if(!chart&&!stage&&!q('.neckStill'))boot();
   grid.classList.toggle('neckFlat',chart);
   cv.hidden=chart||!stage;tag.hidden=true;img.hidden=!chart;
   q('.neckSwitch').hidden=q('.neckTools').hidden=chart||!stage;
   q('.neckChartLinks').hidden=!chart;
   for(const key of ['study','three','chart'])ctrl(key).setAttribute('aria-pressed',String(type===key));
   if(!chart&&cam)project(cam)
  }
  function select(n){
   region=n;
   for(const b of grid.querySelectorAll('[data-region]'))b.setAttribute('aria-pressed',String(+b.dataset.region===n));
   q('.neckInfo h3').textContent=q('.neckPin b').textContent=points[n][0];
   q('.neckInfo p').textContent=points[n][2];
   if(n===0&&!ctrl('object').checked){ctrl('object').checked=true;update()}
   if(cam)project(cam)
  }
  function update(){stage?.clinical(true,ctrl('bone').checked,ctrl('object').checked);if(cam)project(cam)}
  function boot(){try{
   stage=window.makeM1UsageViewer(cv,window.makeM1Lesson,project);
   stage.pose(30.46,true);update();stage.view(view(1),true);

  }catch(e){
   stage?.close();stage=null;console.warn('WebGL',e);
   ctrl('three').textContent='Ảnh nộm 3D';cv.hidden=true;
   const still=document.createElement('img');still.className='neckStill';still.src='media/3d/m1-giai-phau.webp?v=m1syn22';still.alt='Hình 3D tĩnh khi thiết bị chưa hỗ trợ WebGL';
   cv.after(still)
  }}
  select(0);display('study');
  dialog.querySelector('.neckTabs').addEventListener('click',event=>{
   const type=event.target.closest('button')?.dataset.neck;
   if(type)display(type)
  });
  grid.addEventListener('change',update);
  grid.addEventListener('click',e=>{
   const hit=e.target.closest('button');if(!hit)return;
   const k=hit.dataset.neck;
   if(hit.dataset.region!=null){
    const prev=region;select(+hit.dataset.region);
    if(!chart)stage?.view(view(Math.sin(stage.angle())>=0?1:-1),prev!==5&&region!==5)
   }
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
