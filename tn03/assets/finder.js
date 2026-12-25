// Search the site's own destinations. No remote calls or stored queries.
(()=>{
 'use strict';
 if(document.getElementById('m1Finder'))return;
 const normal=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
   .replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
 const box=document.createElement('dialog');
 box.id='m1Finder';
 box.setAttribute('aria-label','Tìm trên trang M1');
 box.innerHTML=`
  <div class="mfBar">
   <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.5"/><path d="M16 16l5 5"/></svg>
   <input type="text" role="combobox" aria-label="Tìm trên trang M1" placeholder="Tìm video, mô hình, tài liệu…" aria-controls="mfOptions" aria-expanded="true" aria-autocomplete="list" autocomplete="off" spellcheck="false" enterkeyhint="search" autofocus>
   <button type="button" class="mfClear" hidden>Xóa</button>
   <button type="button" class="mfClose" aria-label="Đóng tìm kiếm">${icon('X')}</button>
  </div>
  <div class="mfStatus" role="status" aria-live="polite"></div>
  <div id="mfOptions" role="listbox" aria-label="Kết quả tìm kiếm"></div>
  <div class="mfEmpty" hidden>Thử một từ ngắn hơn, như “nộm”, “USB” hoặc “báo cáo”.</div>
  <div class="mfKeys" aria-hidden="true"><span><kbd>↑</kbd><kbd>↓</kbd> Chọn</span><span><kbd>Enter</kbd> Mở</span><span><kbd>Esc</kbd> Đóng</span></div>`;
 document.body.append(box);
 const find=selector=>box.querySelector(selector),input=find('input'),list=find('#mfOptions'),
   count=find('.mfStatus'),clear=find('.mfClear'),empty=find('.mfEmpty');
 const index=[],destinations=new Set();
 function add(title,tag,symbol,target,keywords='',options={}){
   if(destinations.has(target)||!title)return;
   destinations.add(target);
   index.push({title,tag,symbol,target,...options,name:normal(title),more:normal(tag+' '+keywords)})
 }
 const entries=[
   ['Giới thiệu dự án M1','Dự án','House','#tong-quan','trang chủ TN03 đo lực ép bụng sơ cứu hóc dị vật tổng quan'],
   ['Phim giới thiệu M1','01:40','Play','#ban-tin','video bản tin y sinh phim tổng quan phim tổng thể 1:40 140 100 giây 1 phút 40 giây lực dồn về bên nào'],
   ['Thực hành trên nộm','Tương tác 3D','Orbit','data-use-m1','mô phỏng 41 giây hướng dẫn cách dùng gá gắn máy kết nối luyện tập từ đầu đến cuối có lời đọc'],
   ['Cấu tạo M1','Mô hình 3D','Layers','#cau-tao','tháo lắp ráp tách lớp linh kiện máy bo mạch cảm biến 7 cụm'],
   ['Ép nộm và xem lực','Tương tác 3D','Hand','practice','nhấn ép dị vật ra khỏi miệng giữ góc nhìn khối thức ăn tím so sánh hai nhịp đo lực r03 r10 chạy số mô phỏng'],
   ['Kết nối USB','Trạm đo','usb','usb','cắm dây cổng máy serial com baud'],
   ['Kiểm tra lỗi M1','Chẩn đoán 3D','Focus','data-fault','quét kiểm tra máy mất kết nối thiếu điện sụt áp nguồn dây sửa hỏng cháy mạch usb'],
   ['Tài liệu dự án','Thư viện','BookOpen','#tai-lieu','hồ sơ tài liệu tham khảo biểu mẫu'],
   ['Phòng video','Dự án','Monitor','#phong-video','xem phim clip trình chiếu'],
   ['Gắn máy, trừ bì và đo lực','01:00','Play','#quy-trinh','video phim quy trình gắn máy cách dùng m1 nộm ép bụng lấy mốc 0 thực hành 60 giây 1 phút 7 bước'],
   ['Cơ chế thở, nuốt và ho','01:35','Play','#giai-phau-m1','video phim giải phẫu vùng họng hầu miệng cổ lưỡi dị vật thanh quản đường thở 1 phút 35 giây 95 giây 23 cảnh'],
   ['Giải phẫu vùng họng','15 mốc 3D','Layers','data-use-m1=throat','mô phỏng mặt cắt thở nuốt ho dị vật hóc đường thở hầu miệng thanh môn khẩu cái lưỡi thanh quản khí quản thực quản cơ cằm dây chằng'],
   ['Xoay nộm 3D','Mô hình','Orbit','data-nom-view=studio','góc nhìn mô hình gắn máy'],
   ['Gắn M1 lên nộm','Mô hình 3D','Box','data-nom-view=gan','gá máy đeo đai dây'],
   ['Gắn ba cảm biến sau lưng','Mô hình 3D','ScanLine','data-nom-view=lung','gắn sau lưng nộm dây vai cảm biến FSR A08'],
   ['Khám phá M1 từng bước','Cấu tạo 3D','Compass','data-walk-start','hướng dẫn góc nhìn tách lớp hai gối đo'],
   ['Ba điểm chạm sau lưng','Mô hình 3D','Focus','data-mount=lung','FSR cảm biến ảnh A08'],
   ['Ảnh thực tế của M1','Thư viện','Images','data-do=gallery','album nguyên mẫu hình ảnh thiết bị'],
   ['Tách lớp linh kiện','Mô hình 3D','Layers','mode:open','tháo rời lắp ráp 7 cụm ốc vít bu lông M5'],
   ['Tách dây và đầu nối','Mô hình 3D','Layers','mode:detach','cáp dẹt IDC đầu nối cảm biến bo mạch đọc màn hình ESP32-S3'],
   ['Soi mạch và thông số','Linh kiện','Cpu','mode:circuit','bo mạch chân cắm cáp dẹt ESP32-S3 tín hiệu'],
   ['Chi tiết 7 cụm','Linh kiện','Boxes','data-parts-index','bu lông ngàm ốc vít đế mica lắp ráp'],
   ['Thử đặt lực trên hai gối','Mô phỏng tĩnh','Hand','data-review=datluc','mômen một điểm hai điểm tải trọng vị trí bàn tay tâm phản lực'],
   ['Đọc cả loạt 17 nhịp','Phụ lục IIIa','ChartColumn','data-review=loat','R09 pha nhả độ lệch FSR 14 trái 3 phải dãy dữ liệu'],
   ['Kiểm chứng 17 nhịp','Bảng 6','ChartColumn','data-review=cap','phản biện hội đồng chọn cặp R03 R10 R09 5 N 136 sai lệch chênh lệch'],
   ['Tính vị trí hợp lực','Số đo gốc','Activity','data-review=nhip','F1 F2 e ADC FSR từng nhịp tín hiệu đỉnh tính mômen'],
   ['Thử thay đổi độ nhạy','Mô phỏng sai số','Activity','data-review=saiso','hiệu chuẩn sai số giới hạn độ nhạy R06'],
   ['Giới hạn của M1','Phản biện','BookOpen','data-review=phamvi','bác sĩ trẻ em lâm sàng giới hạn sơ cứu lực chuẩn AI dị vật'],
   ['So sánh lực hai nhịp 3D','17 nhịp trên nộm','Activity','data-pair-view','R03 R10 hai gối đo chênh lực đối chiếu'],
   ['Xem chuyển động nuốt','Giải phẫu 3D','Layers','data-swallow-direct','lưỡi nắp thanh môn thực quản phim tua chậm'],
   ['Soi chi tiết bằng kính lúp 3×','Cấu tạo 3D','ZoomIn','mode:loupe','phóng to soi linh kiện'],
   ['Lực 3D','Mô hình','Activity','mode:loads','F1 F2 hai gối đo R03 R10'],
   ['Theo dõi trực tiếp','Trạm đo','Activity','#theo-doi','đồ thị theo dõi dữ liệu đo thời gian thực USB'],
   ['Dữ liệu thực nghiệm','Biểu đồ','ChartColumn','#du-lieu','so sánh kết quả đo 17 nhịp R03 R10 độ lệch bảng 6'],
   ['Nhật ký nghiên cứu','Dự án','NotebookPen','#nhat-ky','hành trình quá trình ghi chép'],
   ['Tiến độ dự án','Dự án','ListChecks','#tien-do','công việc mốc thời gian'],
   ['Nhập Excel','Dữ liệu','Upload','data-do=import','tệp bảng tính xlsx tải lên'],
   ['Hỏi về M1','Hỏi đáp','CircleHelp','data-ask','hỗ trợ hỏi đáp câu hỏi chatbot trợ lý'],
   ['Trình chiếu dự án','Thuyết trình','Monitor','data-talk=start','slide trình bày'],
 ];
 entries.forEach(row=>add(...row));
 // docs() is the source for file labels, formats and extra keywords.
 // Parse in an inert template so the library is never mounted a second time.
 let indexed=false;
 function library(){
   if(indexed||typeof docs!=='function')return;
   // Each current hardware card is available without entering the 3D viewer.
   if(typeof decemberParts!=='undefined')decemberParts.forEach(([title,details],i)=>{
     const terms=window.M1_DETAILS?.[i]?.map(part=>part.label).join(' ')||'';
     add(title,'Linh kiện','Box','data-part='+i,details+' '+terms)
   });
   const tmpl=document.createElement('template');
   tmpl.innerHTML=docs();
   for(const a of tmpl.content.querySelectorAll('a.libRow[href],.libRefs a[href]')){
     const href=a.getAttribute('href');
     if(!/^(?:docs\/|data\/|assets\/|luyen-tap\.html|https?:\/\/)/i.test(href)||/\.mp4\b/i.test(href))continue;
     const ref=a.closest('.libRefs');
     const title=href.startsWith('docs/giai-phau-m1.html')?'Nguồn và chú giải vùng họng':
       a.querySelector(ref?'b':'span')?.textContent.trim();
     const tag=ref?'Nguồn tham khảo':a.querySelector('small')?.textContent.trim()||'Tài liệu';
     const group=a.closest('.libGroup');
     const terms=[a.dataset.find,group?.dataset.find,group?.querySelector('summary')?.textContent,
       ref&&a.querySelector('small')?.textContent,href.replace(/[?#].*/,'').split('/').pop()].join(' ');
     const download=a.hasAttribute('download');
     add(title,tag,download?'Download':ref?'BookOpen':'FileText',href,terms,{download,newTab:a.target==='_blank'})
   }
   indexed=true
 }
 let selected=-1,opener;
 function highlight(i,scroll=true){
   if(selected>=0)list.children[selected]?.setAttribute('aria-selected','false');
   const el=list.children[i];selected=el?i:-1;
   if(!el){input.removeAttribute('aria-activedescendant');return}
   input.setAttribute('aria-activedescendant',el.id);el.setAttribute('aria-selected','true');
   if(scroll)el.scrollIntoView({block:'nearest'})
 }
 function search(){
   const query=normal(input.value),words=query.split(' ');
   const score=({name,more})=>{
     if(name===query)return 100;
     if(name.startsWith(query))return 90;
     if((' '+name).includes(' '+query))return 80;
     if((' '+more+' ').includes(' '+query+' '))return 65;
     if(words.length>1&&words.slice(0,-1).some(w=>!(' '+name+' '+more+' ').includes(' '+w+' ')))return -1;
     let rank=0;
     for(const word of words){
       const exact=' '+word+' ',prefix=' '+word;
       if((' '+name+' ').includes(exact))rank+=6;
       else if((' '+more+' ').includes(exact))rank+=4;
       else if((' '+name).includes(prefix))rank+=3;
       else if((' '+more).includes(prefix))rank+=2;
       else return -1
     }
     return rank/words.length
   };
   const rows=query?index.map(row=>[row,score(row)]).filter(([,rank])=>rank>=0)
      .sort((a,b)=>b[1]-a[1]).map(([row])=>row):index.slice(0,8);
   count.textContent=query?(rows.length?rows.length+' kết quả':'Chưa tìm thấy kết quả'):'Truy cập nhanh';
   clear.hidden=!input.value;empty.hidden=!!rows.length;
   list.replaceChildren();selected=-1;
   rows.forEach((row,i)=>{
     const link=row.target.startsWith('#')||row.newTab||row.download||row.target.includes('/')||row.target.endsWith('.html');
     const el=document.createElement(link?'a':'button');
     if(link){
       el.setAttribute('href',row.target);
       if(row.newTab){el.target='_blank';el.rel='noopener noreferrer'}
       if(row.download)el.setAttribute('download','')
     }else{
       el.type='button';
       if(row.target.startsWith('data-')){
         const [name,value='']=row.target.split('=');el.setAttribute(name,value);if(name==='data-swallow-direct'){el.dataset.useM1='throat';el.dataset.neckSwallow=''}
       }
     }
     el.id='mfOption'+i;el.tabIndex=-1;el.setAttribute('role','option');el.setAttribute('aria-selected','false');
     el.innerHTML=icon(row.symbol)+'<strong></strong><small></small>'+icon(row.download?'FileDown':row.newTab?'ArrowUpRight':'ChevronRight');
     el.querySelector('strong').textContent=row.title;el.querySelector('small').textContent=row.tag;
     el.addEventListener('click',()=>{
       box.close();
       if(row.target==='usb'){
         toStation();window.Live.openUSB()
       }else if(row.target==='practice'||row.target.startsWith('mode:')){
         openModel(row.target)
       }else if(row.target===location.hash){
         window.M1FaultPanel?.close(false);window.scrollTo(0,0)
       }
     });
     list.append(el)
   });
   list.scrollTop=0;highlight(0,false)
 }
 function openModel(target){
   const show=()=>{
     const stage=document.getElementById('stage');
     if(target==='mode:circuit'){
       document.querySelector('#hero [data-circuit="esp"]')?.click();
       return
     }
     if(target==='mode:loupe'){
       const loupe=stage.querySelector('[data-do=loupe]');
       if(loupe.hidden&&!stage.classList.contains('flatMode')){
         window.closeM1Practice?.();viewer?.toggle('explode')
       }
       if(!loupe.hidden&&loupe.getAttribute('aria-pressed')!=='true')loupe.click();
       stage.scrollIntoView({block:'nearest'});return
     }
     const button=stage.querySelector(target==='practice'?'[data-epnom]':'.modes [data-do="'+target.slice(5)+'"]');
     if(button&&button.getAttribute('aria-pressed')!=='true')button.click();
     stage.scrollIntoView({block:'nearest'})
   };
   if(location.hash==='#cau-tao')show();
   else{
     window.addEventListener('hashchange',show,{once:true});
     location.hash='cau-tao'
   }
 }
 function open(trigger){
   if(!box.open){
     if(document.querySelector('dialog[open],[role="dialog"][aria-modal="true"]:not([hidden])'))return;
     opener=trigger||document.activeElement;
     if(document.querySelector('#nav.visible'))menu(false);
     library();input.value='';search();box.showModal()
   }
   input.focus();input.select()
 }
 box.addEventListener('close',()=>{
   if(!box.open){
     list.replaceChildren();
     if(opener?.isConnected&&!document.querySelector('dialog[open]')&&document.activeElement===document.body)
       opener.focus({preventScroll:true})
   }
 });
 box.addEventListener('click',event=>{
   if(event.target!==box)return;
   const r=box.getBoundingClientRect();
   if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)box.close()
 });
 find('.mfClose').onclick=()=>box.close();
 clear.onclick=()=>{input.value='';search();input.focus()};
 input.addEventListener('input',search);
 document.addEventListener('click',e=>{
   const trigger=e.target.closest('[data-finder]');
   if(trigger){e.preventDefault();open(trigger)}
 });
 window.addEventListener('keydown',e=>{
   if(e.isComposing||e.keyCode===229)return;
   if((e.metaKey||e.ctrlKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==='k'){
     e.preventDefault();open();return
   }
   if(!box.open)return;
   e.stopPropagation();
   if(e.key==='Escape'){e.preventDefault();box.close();return}
   if(e.target!==input)return;
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){
     e.preventDefault();const n=list.children.length;
     if(n)highlight((selected+(e.key==='ArrowDown'?1:-1)+n)%n)
   }else if(e.key==='Enter'){
     e.preventDefault();list.children[selected]?.click()
   }
 },true)
})();
