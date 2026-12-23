/* Portfolio media is independent of the device connection and research data. */
(()=>{
 'use strict';
 if(isEnglish)document.querySelector('.pf-garden').href='garden.html?lang=en';
 const feature=document.querySelector('#m1'),one=q=>feature.querySelector(q);
 const media=one('.m1-media'),model=one('[data-pane="model"]'),video=one('video');
 const photos=[
  ['setup',tr('Gá M1 lên nộm và kết nối máy tính','M1 mounted on the manikin and connected to a laptop')],
  ['z01',tr('Cụm ép, cáp dẹt và hộp điều khiển','Compression unit, ribbon cable and controller')],
  ['z03',tr('Hai tấm mica và cơ cấu giữ dầm','Acrylic plates and the load cell supports')],
  ['z10',tr('Dây tín hiệu và mạch đọc','Sensor leads and readout board')],
  ['z19',tr('Bên trong hộp điều khiển','Inside the control unit')],
  ['z23',tr('Bo ESP32-S3 và đầu nối cáp','ESP32-S3 board and cable connector')]
 ];
 let photo=0,current='model',loaded=false;
 const zoomBox=document.querySelector('.pf-photo');
 function showPhoto(index){
  photo=(index+photos.length)%photos.length;
  const [src,label]=photos[photo];
  for(const p of [one('[data-pane="photos"]'),zoomBox]){
   const img=p.querySelector('img');
   img.src='./tn03/assets/photos/'+src+'.webp';img.alt=label;
   p.querySelector('.actual-row span').textContent=(photo+1)+' / '+photos.length+'　'+label
  }
 }
 for(const b of document.querySelectorAll('[data-photo-step]'))b.onclick=()=>showPhoto(photo+Number(b.dataset.photoStep));
 one('.actual-shot').onclick=()=>zoomBox.showModal();
 zoomBox.querySelector('.photo-close').onclick=()=>zoomBox.close();
 zoomBox.addEventListener('click',e=>{if(e.target===zoomBox)zoomBox.close()});
 zoomBox.addEventListener('keydown',e=>{if(e.key==='ArrowRight')showPhoto(photo+1);if(e.key==='ArrowLeft')showPhoto(photo-1)});
 const clips=['m1-bantin','nguyen-mau','chot','hoc-di-vat'];
 function showClip(i,play=false){
  const prefix='./tn03/media/'+clips[i];
  video.pause();
  video.poster=prefix+'.jpg?v=m1nam';video.src=prefix+'.mp4?v=m1nam';
  const cc=document.createElement('track');
  cc.kind='captions';cc.srclang='vi';cc.label='Tiếng Việt';cc.src=prefix+'.vtt?v=m1nam';
  video.replaceChildren(cc);video.load();
  feature.querySelectorAll('[data-clip]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.clip)===i)));
  if(play)video.play().catch(()=>{});
 }
 for(const b of feature.querySelectorAll('[data-clip]'))b.onclick=()=>showClip(+b.dataset.clip,true);
 function startModel(){
  if(loaded||current!=='model')return;
  loaded=true;
  const frame=document.createElement('iframe');
  frame.title=tr('Mô hình 3D M1, xoay và tách các cụm','Interactive M1 model, rotate and separate components');
  frame.src='m1-viewer.html?v=m1nam&lang='+(isEnglish?'en':'vi');
  frame.allowFullscreen=true;
  frame.addEventListener('load',()=>model.classList.add('is-ready'));
  model.append(frame)
 }
 one('.stage-start').onclick=startModel;
 function choose(tab,click=false){
  current=tab;
  if(tab!=='video')video.pause();
  for(const btn of media.querySelectorAll('[data-media]'))btn.setAttribute('aria-pressed',String(btn.dataset.media===tab));
  for(const pane of media.querySelectorAll('[data-pane]'))pane.hidden=pane.dataset.pane!==tab;
  if(tab==='photos')showPhoto(photo);
  if(tab==='video'&&!video.hasAttribute('src'))showClip(0);
  if(tab==='model')startModel();
  if(click)history.replaceState(null,'','#m1-'+(tab==='model'?'3d':tab));
 }
 for(const b of media.querySelectorAll('[data-media]'))b.onclick=()=>choose(b.dataset.media,true);
 function fromLink(){
  const tab={'#m1':'model','#m1-video':'video','#m1-prototype':'video','#m1-training':'video','#m1-photos':'photos','#m1-3d':'model'}[location.hash];
  if(!tab){
   if(!location.hash.startsWith('#du-an-')){video.pause();feature.hidden=true}
   return;
  }
  feature.hidden=false;
  feature.focus({preventScroll:true});
  choose(tab);
  if(location.hash==='#m1-training')showClip(3,true);
  else if(location.hash==='#m1-prototype')showClip(1,true);
  else if(location.hash==='#m1-video'&&!video.src.includes('m1-bantin'))showClip(0);
  requestAnimationFrame(()=>feature.scrollIntoView({block:'start',behavior:'instant'}));
 }
 addEventListener('hashchange',fromLink);fromLink();
 if('IntersectionObserver' in window){
  const io=new IntersectionObserver(entries=>{
   if(entries[0].isIntersecting){startModel();io.disconnect()}
  },{rootMargin:'120px'});
  io.observe(media)
 }else startModel();
 document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause()});
 document.getElementById('panel').addEventListener('beforetoggle',()=>video.pause());
})();
