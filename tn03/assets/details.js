/* Every detail is indexed in its own assembly, in both report editions. */
window.M1Detail=(()=>{
 const list=window.M1_DETAILS;
 const group=i=>list[i].map((o,j)=>({o,j})).filter(({o})=>o[nov?'nov':'dec']);
 const facts=i=>PART_FACTS[nov?'nov':'dec'][i];
 const detailButtons=(i,attribute)=>group(i).map(({o,j})=>'<button '+attribute+'="'+j+'" aria-pressed="false">'+text(o.label)+'</button>').join('');
 function panel(i){
   return '<div class="detailBox" data-assembly="'+i+'"><div class="detailTitle"><button data-do="backfull" class="miniBack" aria-label="Về mô hình">'+icon('ArrowLeft')+'</button><b>Phân tích từng chi tiết</b><button data-parts-index>7 cụm '+icon('Layers')+'</button></div>'+
    '<div class="detailPicks"><button data-piece="-1" aria-pressed="true">Cả cụm</button>'+detailButtons(i,'data-piece')+'</div>'+
    (i>=2?'<button class="traceFromPart" data-circuit="'+M1Circuits.keyFor(i,-1)+'">Soi mạch và thông số '+icon('ChevronRight')+'</button>':'')+
    '<div class="detailText" aria-live="polite">'+intro(i)+'</div></div>'
 }
 function intro(i){
   return '<b>'+text(facts(i).fn)+'</b><div class="detailTip">Chọn tên ở trên hoặc bấm trực tiếp vào vật trên hình 3D. Các phần xung quanh sẽ mờ đi.</div>'
 }
 function index(){
   const sum=list.reduce((n,a,i)=>n+group(i).length,0);
   const blocks=componentNames.map((n,i)=>'<section data-group="'+i+'"><button class="pieceHeading" data-showgroup="'+i+'"><img src="assets/photos/'+parts[i][3]+'.webp" alt=""><span><strong>0'+(i+1)+' &nbsp; '+text(n)+'</strong>'+text(facts(i).fn)+'</span>'+icon('ChevronRight')+'</button>'+
     '<div class="detailPicks">'+detailButtons(i,'data-direct')+'</div></section>').join('');
   modal('7 cụm · '+sum+' mục phân tích · '+(nov?'11':'12')+'/2026','<div class="indexIntro">Chọn từng chi tiết để xem vị trí, nguyên lý, thông số và ảnh đối chiếu.</div><div class="detailIndex">'+blocks+'</div>','wide detailsPopup')
 }
 function choose(i,j,alone=false){
   const dst=stage.querySelector('.detailBox');
   if(!dst||i!==Number(dst.dataset.assembly)||i!==isopart)return;
   const item=list[i][j],f=facts(i),body=dst.querySelector('.detailText');
   const present=viewer.detail(j,alone);
   const trace=dst.querySelector('[data-circuit]');
   if(trace)trace.dataset.circuit=M1Circuits.keyFor(i,j);
   const edition=nov?'11/2026':'12/2026',source=nov?'docs/bc-tn03.pdf#page='+[5,5,6,5,6,6,6][i]:'docs/bao-cao.pdf#page='+[4,5,5,6,9,5,5][i];
   dst.querySelectorAll('[data-piece]').forEach(btn=>btn.setAttribute('aria-pressed',String(+btn.dataset.piece===j)));
   if(!item)body.innerHTML=intro(i);
   else{
     const k=ph(item.photo),photo=photos[k];
     const act=present?'<button data-piece="'+j+'" data-alone="'+(alone?0:1)+'">'+icon(alone?'Layers':'Focus')+(alone?'Đặt lại trong cụm':'Chỉ xem phần này')+'</button>':'<span>Đối chiếu bằng ảnh</span>';
     body.innerHTML='<div class="detailLine"><strong>'+text(item.label)+'</strong>'+act+'</div>'+
      '<div>'+text(item.role)+'</div>'+
      (i===6&&j===0?M1Circuits.summary():'')+
      '<div class="detailSpec"><b>'+edition+'</b> '+text(item[nov?'nov':'dec'])+'</div>'+
      '<div class="detailCompare"><button data-photo="'+k+'" aria-label="Mở ảnh '+text(photo.title)+'"><img alt="'+text(photo.title)+'" src="assets/photos/'+photo.file+'"><span>'+icon('Expand')+' Ảnh gốc</span></button>'+
      '<div><b>Điểm cần chú ý</b>'+text(item.check)+'</div></div>'+
      '<div class="detailCitation"><a href="'+source+'" target="_blank" rel="noopener">'+text(f.source)+' ↗</a>'+
      (i===2&&!nov?'<a href="docs/bao-cao.pdf#page=11" target="_blank" rel="noopener">Bảng 6 · 17 nhịp đo ↗</a>':'')+
      (i===6&&j===0&&!nov?'<a href="docs/bao-cao.pdf#page=9" target="_blank" rel="noopener">Hình 8–9 · Thử Wi-Fi ↗</a>':'')+
      '<details><summary>Vật liệu và chi phí của cụm</summary>'+text(f.material)+' '+text(f.price)+' <a href="docs/bc-tn03.pdf#page=8" target="_blank" rel="noopener">Bảng 4 · Dự toán tháng 11 ↗</a> · <a href="docs/chi-phi.html#don-hang" target="_blank" rel="noopener">Đơn hàng ↗</a> · <a href="docs/lap-rap.pdf#page=2" target="_blank" rel="noopener">Bản vẽ và kích thước ↗</a></details></div>'+
      (i===1?'<button data-bolt="open" class="small">'+icon('Focus')+'Mặt cắt chốt M5 · 11/2026</button>':'')
   }
   if(stage.querySelector('.isopart'))stage.querySelector('.isopart').scrollTop=matchMedia('(max-width:745px)').matches&&item?Math.max(0,dst.offsetTop-6):0
 }
 function open(i,j=-1){
   if(!list[i])return;
   if(!viewer?.detail){
     const item=list[i][j];
     if(!item){showPart(i);return}
     modal(item.label,'<div class="flatFact"><img src="assets/photos/'+item.photo+'.webp" alt="'+text(photos[ph(item.photo)].title)+'"><p>'+text(item.role)+'</p><p>'+text(item[nov?'nov':'dec'])+'</p><p>'+text(item.check)+'</p><p>'+text(facts(i).source)+'</p><button data-parts-index class="small">Quay lại 7 cụm</button></div>');
     return
   }
   isolate(i);if(list[i][j]?.[nov?'nov':'dec'])choose(i,j)
 }
 function pick(i,name){
   const entry=group(i).find(({o})=>new RegExp(o.match,'i').test(name));
   if(!entry)return false;
   choose(i,entry.j);return true
 }
 document.addEventListener('click',ev=>{
   const b=ev.target.closest('button');if(!b)return;
   if(b.hasAttribute('data-parts-index'))index();
   else if(b.hasAttribute('data-showgroup'))open(+b.dataset.showgroup);
   else if(b.hasAttribute('data-direct'))open(+b.closest('[data-group]').dataset.group,+b.dataset.direct);
   else if(b.hasAttribute('data-piece'))choose(isopart,+b.dataset.piece,b.dataset.alone==='1')
 });
 function linked(){
   const code=new URLSearchParams(location.search).get('ct');
   if(!code||route!=='cau-tao')return;
   if(code==='all')index();
   else if(/^[1-7](?:\.[1-9]\d?)?$/.test(code)){
    const [i,j]=code.split('.');open(+i-1,j?+j-1:-1)
   }else return;
   const u=new URL(location.href);u.searchParams.delete('ct');history.replaceState(history.state,'',u)
 }
 function pickPart(i,name){
   const entry=group(i).find(({o})=>new RegExp(o.match,'i').test(name));
   if(!entry)return false;
   open(i,entry.j);return true
 }
 return {panel,open,pick,pickPart,index,linked}
})();
