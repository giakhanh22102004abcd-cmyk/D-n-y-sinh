/* Inspection cards use the same seven assembly indices as the 3D scene. */
window.M1Inspect=(()=>{
 const m=window.PART_FACTS,currency=n=>n.toLocaleString('vi-VN')+' đ';
 const images=[['z13','z05','z01'],['z03','z05','z07'],['z04','z03','z07'],['z07','z02','z05'],['z02','z07','z06'],['z08','z09','z14','z10','z24'],['z15','z18','z23','z16','z12']];
 const ref=(href,body)=>'<a class="partRef" target="_blank" rel="noopener" href="'+href+'">'+body+' '+icon('ExternalLink')+'</a>';
 const renderPhotos=i=>{
   const src=[...new Set([parts[i][3],...images[i]])],a=src.map(f=>[ph(f),f]).filter(v=>v[0]>=0);
   return '<div class="inspectPhotos">'+a.slice(0,4).map(([k,f],j)=>'<button type="button" title="'+text(photos[k].title)+'" aria-label="'+text(photos[k].title)+'" data-photo="'+k+'"><img src="assets/photos/'+f+'.webp" alt="'+text(photos[k].title)+'">'+(j?'':'<span>'+icon('Expand')+'</span>')+'</button>').join('')+'</div><div class="photoCredit">'+(nov?'Ảnh đối chiếu · Xem cấu hình gốc trong BC-TN03':'Ảnh nguyên mẫu · Bấm ảnh để xem toàn khung')+'</div>'
 };
 function panel(i,solo){
   const f=(nov?m.nov:m.dec)[i],price=nov?'Dự toán tháng 11':'Chi phí tháng 12';
   const go=(j,name,ico)=>'<button class="stepPart" aria-label="'+name+'" '+(solo?'data-isolate':'data-part')+'="'+((j+7)%7)+'">'+icon(ico)+'</button>';
   const h='<div class="inspectTop"><div class="row">'+go(i-1,'Bộ phận trước','ChevronLeft')+'<b>0'+(i+1)+' / 07 &nbsp; · &nbsp; '+(nov?'11':'12')+'/2026</b>'+go(i+1,'Bộ phận tiếp','ChevronRight')+'</div>'+
     '<h3>'+text(parts[i][0])+'</h3><div class="inspectSpec">'+text(parts[i][1])+'</div>'+
     '<div class="partButtons">'+(solo?'<button class="small" data-do="backfull">'+icon('Layers')+'Về mô hình</button><button class="small" data-assemble>'+icon('Box')+'Ráp lại</button>':viewer?.isolate?'<button class="small blue" data-isolate="'+i+'">'+icon('Box')+'Xem riêng 3D</button>':'')+'<button class="small" data-costs>'+icon('Table2')+'Dự toán</button></div></div>';
   const feature=i===1?'<button data-bolt="open" class="small">'+icon('Focus')+'Xem chốt M5 × 35 · 11/2026</button>':'';
   const priceNote=nov?'':'<div class="compNote">Tham khảo bản tháng 11</div><div>'+text(m.nov[i].price)+'</div>';
   const sourceLink=nov?'docs/bc-tn03.pdf#page=5':'docs/bao-cao.pdf#page=2';
   return '<section class="partSheet" style="--tone:'+shades[i]+'">'+h+'<div class="partData">'+(solo?M1Detail.panel(i):'<button class="small" data-parts-index>'+icon('Layers')+'Phân tích từng chi tiết</button>')+(!nov&&(solo||!viewer?.isolate)?lessonPanel(i):renderPhotos(i))+
    '<p class="taskOfPart">'+text(f.fn)+'</p>'+feature+
    '<div class="inspectCost"><b>'+price+'</b><div>'+text(f.price)+'</div>'+(nov?'':ref('docs/chi-phi.html#don-hang','Tra 23 đơn hàng'))+priceNote+'</div>'+
    [['Cấu tạo',f.build],['Vật liệu',f.material],['Thông số',f.spec]].map(([k,v])=>'<section><h4>'+k+'</h4><div>'+text(v)+'</div></section>').join('')+
    '<div class="sourceLines">'+text(f.source)+'<div>'+ref(sourceLink,nov?'Đọc BC-TN03':'Đọc Phụ lục IIIa')+' '+sourcesFor(i)+(nov?'':' '+ref('docs/thiet-bi.html','Ảnh và kích thước'))+'</div></div></div></section>';
 }
 function table(){
   const n=[2,1,2,1,1,1,1,1,1];
   const subtotal=(from,to)=>m.costs.slice(from,to).reduce((s,c)=>s+c.amount,0);
   return '<div class="costBox"><div class="costIntro"><div><small>DỰ TOÁN LINH KIỆN &nbsp; / &nbsp; 11.2026</small><h3>'+currency(subtotal(0,9))+'</h3></div><div>Cơ khí và cảm biến <b>'+currency(subtotal(0,6))+'</b></div><div>Điều khiển và hiển thị <b>'+currency(subtotal(6,9))+'</b></div></div>'+
   '<p>Tổng tiền đã trả là <b>1.569.362 đ</b> cho 23 đơn, gồm cả dụng cụ và vật tư mua theo gói. Cần kiểm đếm linh kiện đã lắp để tính giá một bộ M1. '+ref('docs/chi-phi.html','Xem chi phí và chứng từ')+'</p><p>Dưới đây là 9 khoản dự toán tháng 11, chưa gồm thân nộm.</p>'+
   '<div class="bom">'+m.costs.map((v,i)=>
    (i===0||i===6?'<h4>'+(i===0?'01 &nbsp; Cơ khí và cảm biến':'02 &nbsp; Điều khiển và hiển thị')+'</h4>':'')+
    '<div><span><b>'+text(v.label)+'</b><small>'+text(v.scope)+'</small></span><span class="priceQty">'+n[i]+' × '+currency(v.amount/n[i])+'</span><b>'+currency(v.amount)+'</b></div>').join('')+'</div>'+
    '<div class="costSource">'+text(m.costSource)+'</div><div class="partButtons">'+ref('docs/bc-tn03.pdf#page=8','Bảng 4 · BC-TN03')+
    '<a class="link" href="data/du-toan.csv" download>'+icon('Download')+' Tải CSV</a></div></div>'
 }
 function costs(){
   const was=dialog.open?dialog.querySelector('[data-part-current]')?.dataset.partCurrent:null;
   modal('Chi phí mua hàng và dự toán',(was!=null?'<button class="small" data-part="'+was+'">'+icon('ArrowLeft')+'Trở về chi tiết</button>':'')+table(),'wide')
 }
 function rail(){
   const bar=$('.partRail');
   bar.innerHTML='<button class="railTitle" data-parts-index>'+icon('Layers')+' Phân tích 7 cụm</button>'+componentNames.map((n,i)=>'<button type="button" data-isolate="'+i+'" style="--tone:'+shades[i]+'"><span class="miniImg"><img src="assets/photos/'+parts[i][3]+'.webp" alt=""></span><span><i>0'+(i+1)+'</i> '+n+'</span></button>').join('')+'<button class="railMoney" data-costs>'+icon('Table2')+' Dự toán</button>';
 }
 document.addEventListener('click',e=>{
   if(e.target.closest('.layersIndex'))return modal('Chọn một trong 7 cụm','<div class="partDrawer">'+componentNames.map((name,i)=>'<button data-isolate="'+i+'"><img src="assets/photos/'+parts[i][3]+'.webp" alt=""><span>0'+(i+1)+' &nbsp; '+text(parts[i][0])+'</span>'+icon('ChevronRight')+'</button>').join('')+'</div>');
   if(e.target.closest('[data-costs]'))return costs();
   if(e.target.closest('[data-assemble]')){
     if(dialog.open)dialog.close();isolate(-1);viewer.toggle('whole')
   }
 });
 return {panel,rail,table,costs}
})();
