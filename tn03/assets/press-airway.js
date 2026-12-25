// One approved sagittal sequence. Follow the press clock, including backwards
// scrubs, without starting another video, timer or audio track.
(()=>{
 'use strict';
 const stages=[
  [0,'Dị vật ở cửa vào thanh quản'],
  [1.42,'Dị vật bắt đầu di chuyển'],
  [1.55,'Dị vật qua hầu'],
  [1.92,'Dị vật qua ổ miệng'],
  [2.25,'Dị vật qua môi'],
  [2.75,'Dị vật đã ra khỏi hình']
 ];
 const source=new URL('../media/hau-ep.webp',document.currentScript?.src||new URL('assets/press-airway.js',document.baseURI));
 source.searchParams.set('v','nap45');
 window.makeM1Airway=function makeM1Airway(host){
  const element=document.createElement('figure');
  element.className='m1Airway';
  element.innerHTML='<div class="m1AirwayView"><div class="m1AirwayCrop"><img alt="" loading="eager" decoding="async" draggable="false"></div><span>Đang tải mặt cắt…</span></div>'+
   '<figcaption><span>Kịch bản minh họa</span><strong></strong></figcaption>';
  const image=element.querySelector('img'),label=element.querySelector('strong'),status=element.querySelector('.m1AirwayView span');
  image.onload=()=>{status.hidden=true};
  image.onerror=()=>{image.hidden=true;status.textContent='Chưa tải được mặt cắt.'};
  image.src=source.href;
  let frame=-1,stage=-1;
  function seek(t){
   const u=Number.isFinite(t)?t:0;
   const next=Math.round(Math.max(0,Math.min(59,(u-1.27)*30)));
   if(next!==frame){
    frame=next;
    image.style.transform='translate('+(-10*(frame%10))+'%,'+(-100*Math.floor(frame/10)/6)+'%)';
    element.dataset.frame=String(frame)
   }
   let i=0;
   while(i+1<stages.length&&u>=stages[i+1][0])i++;
   if(i!==stage){stage=i;label.textContent=stages[i][1]}
  }
  seek(0);
  host.append(element);
  return {element,seek}
 }
})();
