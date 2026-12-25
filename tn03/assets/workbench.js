/* The workbench drives the same Three.js scene, measurement selector and
   evidence dialogs as the rest of TN03. It keeps no copy of the readings. */
window.M1Workbench=(()=>{
 'use strict';
 const cameras=[
  ['iso','Góc xiên'],['front','Mặt trước'],['back','Mặt sau'],['top','Từ trên'],
  ['left','Bên trái'],['right','Bên phải'],['bottom','Mặt đáy']
 ];
 const steps=[
  ['Toàn bộ M1','Dây tín hiệu nối cụm ép với hộp điều khiển. Kéo để xem cả hai mặt.'],
  ['Hai gối đo','Nhìn xuyên tấm ép từ trên xuống để thấy hai gối đo bên trái và bên phải.'],
  ['Tách lớp','Kéo thanh trượt để quan sát thứ tự lắp các tấm, gối đo và ngàm.'],
  ['Đường dây','Chọn một bó dây để xem hai đầu nối. Nút Soi mạch mở ảnh và thông số.'],
  ['So sánh lực','Chọn So sánh để xem hai nhịp cạnh nhau. Mũi tên dài hơn chỉ bên chịu lực lớn hơn trên nộm.']
 ];
 let stage,lens,palette,more,bar,guide,current=-1,requestTour=false,backFocus;
 let camera={view:'free',zoom:100};
 const focus=el=>el?.focus({preventScroll:true});
 function closePalette(refocus=false){
   if(!palette||palette.hidden)return;
   palette.hidden=true;lens.setAttribute('aria-expanded','false');
   if(refocus)focus(lens)
 }
 function closeMore(refocus=false){
   if(!more?.open)return;
   more.open=false;if(refocus)focus(more.querySelector('summary'))
 }
 function notify(){
   const {view,zoom}=camera,caption=cameras.find(([id])=>id===view)?.[1]||'Tự do';
   lens.title='Chọn góc nhìn · '+caption+' · '+zoom+'%';
   lens.setAttribute('aria-label',lens.title);
   palette.querySelector('output').textContent=caption+' · '+zoom+'%';
   for(const button of palette.querySelectorAll('[data-face]')){
     if(button.dataset.face!=='reset')button.setAttribute('aria-pressed',String(button.dataset.face===view));
   }
 }
 function attach(el){
   stage=el;lens=stage.querySelector('[data-do="angles"]');
   lens.setAttribute('aria-controls','m1Views');lens.setAttribute('aria-expanded','false');
   palette=document.createElement('section');
   palette.id='m1Views';palette.hidden=true;palette.setAttribute('aria-label','Góc nhìn mô hình');
   palette.innerHTML='<div class="mvHead"><b>Góc nhìn</b><output></output><button aria-label="Đóng góc nhìn" data-dismiss>'+icon('X')+'</button></div>'+
     '<div class="mvGrid">'+cameras.map(([id,name])=>'<button type="button" data-face="'+id+'" aria-pressed="false"><img alt="" width="108" height="66" data-thumb="'+id+'"><span>'+name+'</span></button>').join('')+
     '<button type="button" data-face="reset">'+icon('RotateCcw')+'<span>Đặt lại</span></button></div>'+
     '<p>Kéo để xoay. Khi phóng to, giữ Shift và kéo hoặc dùng hai ngón để dịch hình.</p>';
   stage.querySelector('.sceneBar').after(palette);
   stage.addEventListener('m1:camera',e=>{camera=e.detail;notify()});
   palette.addEventListener('pointerdown',e=>e.stopPropagation());
   palette.addEventListener('wheel',e=>e.stopPropagation(),{passive:true});
   palette.addEventListener('click',e=>{
     const button=e.target.closest('button');if(!button)return;
     const id=button.dataset.face;
     if(id==='reset')viewer.toggle('reset');
     else if(id)viewer.cameraView(id);
     closePalette(true)
   });
   palette.addEventListener('keydown',e=>{
     const buttons=[...palette.querySelectorAll('[data-face]')],n=buttons.indexOf(e.target);
     const delta={ArrowLeft:-1,ArrowRight:1,ArrowDown:4,ArrowUp:-4,Home:-n,End:7-n}[e.key];
     if(n<0||delta===undefined)return;
     e.stopPropagation();e.preventDefault();focus(buttons[(n+delta+8)%8])
   });
   for(const type of ['pointerdown','focusin'])document.addEventListener(type,e=>{
     if(!palette.contains(e.target)&&!lens.contains(e.target))closePalette();
     if(!more?.contains(e.target))closeMore()
   },true);
   window.addEventListener('keydown',e=>{
     if(e.key!=='Escape'||document.querySelector('dialog[open]'))return;
     if(!palette.hidden)closePalette(true);
     else if(more?.open)closeMore(true);
     else if(stage.classList.contains('magnifying'))viewer.toggle('loupe');
     else if(current>=0&&!stage.classList.contains('large'))stop(true);
     else return;
     e.stopImmediatePropagation();e.preventDefault()
   },true);
   document.addEventListener('click',e=>{
     const button=e.target.closest('button,a');if(!button)return;
     if(more?.contains(button))closeMore();
     if(!palette.contains(button)&&!lens.contains(button))closePalette();
     if(button.hasAttribute('data-walk-start')){
       if(route==='cau-tao'){if(!current&&guide&&!guide.hidden)guide.scrollIntoView?.({block:'start'});else start()}
       else{requestTour=true;location.hash='cau-tao'}
       return
     }
     if(current<0)return;
     if(button.hasAttribute('data-step')){
       const cmd=button.dataset.step;
       if(cmd==='close'||(cmd==='next'&&current===steps.length-1))stop(true);
       else show(cmd==='next'?current+1:current-1);
     }else if(button.closest('.modes')||button.matches('[data-isolate]'))stop()
   });
   notify()
 }
 function choose(){
   if(!viewer?.cameraView||stage.classList.contains('flatMode'))return false;
   if(!palette.hidden){closePalette(true);return true}
   for(const img of palette.querySelectorAll('img[data-thumb]')){
     img.src='assets/angles/'+img.dataset.thumb+'.webp?v=studio48';img.removeAttribute('data-thumb')
   }
   notify();palette.hidden=false;lens.setAttribute('aria-expanded','true');
   focus(palette.querySelector('[aria-pressed="true"]')||palette.querySelector('[data-face]'));
   return true
 }
 function build(intro,actions,nov,v){
   const basic=!v?.cameraView||stage.classList.contains('flatMode');
   const start=nov||basic?'':'<button class="mbStart" data-walk-start>'+icon('Compass')+'Khám phá M1</button>';
   const tool=(attrs,ic,name)=>'<button type="button" '+attrs+'>'+icon(ic)+name+'</button>';
   bar=document.createElement('div');bar.className='mbBar';
   bar.innerHTML=start+tool('data-nom-view="studio"','Orbit','Nộm 3D')+
     tool('data-nom-view="lung"','ScanLine','Gắn sau lưng')+tool('data-use-m1="throat" data-neck-3d','Layers','Giải phẫu họng')+
     tool('data-pair-view','Activity','So sánh lực')+
     '<details class="mbOther"><summary>'+icon('Ellipsis')+'<span>Thêm</span></summary><div class="mbList">'+
     tool('data-circuit="esp"','Cpu','Soi mạch')+tool('data-parts-index','Boxes','Chi tiết 7 cụm')+tool('data-bolt="open"','Focus','Chốt M5')+
     tool('data-fault','ScanLine','Quét lỗi 3D')+tool('data-use-m1','Play','Cách dùng trên nộm')+
     tool('data-press','Hand','Ép với M1 3D')+'</div></details>';
   more=bar.querySelector('details');
   more.querySelector('.mbList').append(...actions.children);
   actions.replaceWith(bar);
   if(basic){
     const cap=intro.querySelector('.revCaption');
     cap.textContent='Máy đang dùng ảnh tĩnh. Chọn Toàn bộ, Cụm ép hoặc Tách lớp để đổi hình.';
   }
   guide=document.createElement('div');guide.className='mbGuide';guide.hidden=true;
   guide.innerHTML='<div class="mbStep" aria-live="polite" aria-atomic="true"><b></b><strong></strong><span></span></div>'+
     '<div class="mbNav"><button type="button" data-step="prev" aria-label="Bước trước">'+icon('ChevronLeft')+'</button>'+
     '<button type="button" data-step="next">Tiếp '+icon('ChevronRight')+'</button>'+
     '<button type="button" data-step="close" aria-label="Thoát hướng dẫn" title="Thoát hướng dẫn">'+icon('X')+'</button></div>';
   intro.append(guide);
 }
 function stop(restore=false){
   if(!guide||current<0)return;
   current=-1;guide.hidden=true;bar.hidden=false;
   if(restore){focus(backFocus);bar.scrollIntoView?.({block:'nearest'})}
 }
 function leave(){stop();closeMore();closePalette();guide=bar=more=backFocus=null}
 function start(){
   if(!bar)return;
   // The guided comparison is only for the two-channel December prototype.
   if(nov)document.querySelector('#hero [data-rev="dec"]').click();
   backFocus=bar.querySelector('[data-walk-start]');
   if(!backFocus){stage.scrollIntoView?.({block:'nearest'});return}
   if(stage.classList.contains('magnifying'))viewer.toggle('loupe');
   if(stage.classList.contains('large'))full();
   window.closeM1Practice?.();bar.hidden=true;guide.hidden=false;
   show(0);focus(guide.querySelector('[data-step=next]'));
   guide.scrollIntoView?.({block:'start'})
 }
 function show(i){
   if(!Number.isInteger(i)||!steps[i])return;
   current=i;const [title,copy]=steps[i];
   guide.querySelector('b').textContent=(i+1)+' / '+steps.length;
   guide.querySelector('strong').setAttribute('data-ordinal',(i+1)+'/'+steps.length);
   guide.querySelector('strong').textContent=title;
   guide.querySelector('.mbStep span').textContent=copy;
   const prev=guide.querySelector('[data-step=prev]'),next=guide.querySelector('[data-step=next]');
   if(!i&&document.activeElement===prev)focus(next);
   prev.disabled=i===0;
   next.innerHTML=i===steps.length-1?'Xong '+icon('Check'):'Tiếp '+icon('ChevronRight');
   viewer.toggle(i===2||i===3?'explode':'home');
   if(i===0)viewer.cameraView('iso');
   if(i===1){viewer.toggle('closed');viewer.toggle('ghost');viewer.cameraView('top')}
   if(i===2)viewer.cameraView('front');
   if(i===3)viewer.toggle('allWires');
   if(i===4){viewer.toggle('loads');stage.querySelector('#loadPanel [data-r="2"]').click()}
   if(stage.querySelector('[data-do=labels]').getAttribute('aria-pressed')==='false')viewer.toggle('labels');
   viewer.resize?.()
 }
 function arrive(){
   const u=new URL(location.href),linked=u.searchParams.get('tour')==='1';
   if(!requestTour&&!linked)return;
   requestTour=false;
   if(linked){u.searchParams.delete('tour');if(u.protocol!=='file:')history.replaceState(history.state,'',u)}
   start()
 }
 return {attach,choose,build,leave,arrive}
})();
