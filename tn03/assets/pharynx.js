// Same sagittal camera and frame numbers as the 30 fps M1 movie.
// Positions use the 520 x 560 design grid. Marker 3 always follows the epiglottis.
(()=>{
 'use strict';
 const views=[
 ['tho',8,'Đường thở đang mở',[
 ['Khẩu cái mềm',271,169,'Phần mềm ở sau vòm miệng đang hạ xuống. Không khí từ mũi có thể đi vòng ra sau bờ này để xuống họng.'],
 ['Gốc lưỡi',235,275,'Phía sau lưỡi là hầu miệng. Khi hít vào bằng miệng, không khí đi qua khoảng trống này.'],
 ['Nắp thanh quản',268,302,'Nắp thanh quản ở tư thế dựng. Không khí đi qua cửa thanh quản rồi qua khe giữa hai dây thanh.'],
 ['Hầu mũi',350,150,'Đoạn trên cùng của họng nằm sau hốc mũi và phía trên khẩu cái mềm.'],
 ['Khí quản',309,445,'Trong hình, khí quản nằm phía trước, về bên trái thực quản. Các vòng sụn giúp giữ ống này mở.'],
 ['Thực quản',366,445,'Ống dẫn thức ăn nằm sau khí quản và trước cột sống. Vùng cơ thắt trên thường đóng giữa các lần nuốt.']]],
 ['nuot',848/30,'Đường thở được bảo vệ',[
 ['Khẩu cái mềm',294,140,'Khẩu cái mềm nâng lên và áp vào thành sau họng. Lối từ họng lên hốc mũi tạm khép lại.'],
 ['Gốc lưỡi',273,231,'Gốc lưỡi lùi về thành sau họng. Các cơ họng co phối hợp để đưa thức ăn xuống dưới.'],
 ['Nắp thanh quản',269,292,'Nắp thanh quản gập ra sau và xuống dưới. Các nếp thanh âm cũng khép lại để bảo vệ đường thở.'],
 ['Viên thức ăn',333,280,'Khối tím đang qua hạ họng. Hình nhìn nghiêng chiếu đường đi ở hai bên cửa thanh quản lên cùng một mặt phẳng.'],
 ['Xương móng',195,297,'So với lúc thở, xương móng đã lên cao và ra trước. Thanh quản cũng dịch chuyển theo hướng này.'],
 ['Nếp thanh âm',276,344,'Hai nếp thanh âm thật khép từ hai bên. Ô nhìn từ trên trong phim cho thấy khe thanh môn rõ hơn.']]],
 ['xuong',30.8,'Thức ăn qua cơ thắt trên',[
 ['Khẩu cái mềm',294,143,'Sau khi viên thức ăn qua họng, khẩu cái mềm dần hạ xuống để đường qua mũi mở lại.'],
 ['Gốc lưỡi',256,231,'Lưỡi bắt đầu trở về tư thế nghỉ khi khối thức ăn rời họng.'],
 ['Nắp thanh quản',269,293,'Nắp vẫn gập ở khung hình này. Quan sát tiếp trong phim để thấy nắp trở lại tư thế dựng và nhịp thở tiếp tục.'],
 ['Viên thức ăn',365,436,'Khối tím thuôn dài khi đi qua đoạn hẹp ở đầu thực quản. Nó nằm phía sau đường dẫn khí.'],
 ['Khí quản',299,439,'Ống phía trước dẫn không khí đến phổi. Viên thức ăn vẫn nằm bên ngoài ống này.'],
 ['Cơ thắt trên',355,383,'Cơ thắt thực quản trên giãn và thanh quản được kéo ra trước, giúp mở lối cho thức ăn. Vùng này khép lại sau khi thức ăn đi qua.']]]];
 const common=views[0][3];
 const vocal=['Nếp thanh âm',287,376,'Ở cảnh này, hai nếp thanh âm tách nhau. Một dị vật phía trên vẫn có thể cản luồng khí.'];
 const orange=(x,y,detail)=>['Dị vật',x,y,detail];
 views.push(
 ['3d/m1-giai-phau',43.4,'Dị vật bít cửa thanh quản',[
  common[0],common[1],['Nắp thanh quản',259,311,'Nắp đang dựng bên cạnh dị vật. Chính khối màu cam đang chắn lối vào thanh quản.'],
  orange(299,310,'Khối màu cam bít lối vào thanh quản. Khi đường thở tắc hoàn toàn, không khí không qua được để tạo cơn ho hiệu quả.'),
  ['Khí quản',309,445,'Đoạn khí quản bên dưới vẫn mở, nhưng dòng khí bị chặn từ phía trên.'],vocal]],
 ['khe',48,'Vẫn còn khe cho khí đi qua',[
  common[0],common[1],common[2],
  orange(316,307,'Đây là tình huống khác. Dị vật nhỏ hơn, lệch sang một bên. Nếu còn đủ luồng khí, người bị hóc có thể ho.'),
  ['Khí quản',309,445,'Khi ho, không khí đi từ phổi lên khí quản, qua thanh quản và hướng ra miệng.'],vocal]],
 ['ho',55,'Luồng khí đẩy dị vật lên họng',[
  ['Khẩu cái mềm',293,144,'Khẩu cái mềm nâng lên trong cảnh này, giúp hướng luồng khí ra miệng.'],
  ['Gốc lưỡi',235,275,'Dị vật đang di chuyển từ vùng họng về phía miệng, qua phía sau lưỡi.'],
  ['Nắp thanh quản',268,302,'Nắp thanh quản đang dựng. Quan sát phần mở của thanh quản bên dưới khi khí thoát nhanh ra ngoài.'],
  orange(304,239,'Dị vật đang đi lên trong một ví dụ ho có hiệu quả. Ho không phải lúc nào cũng tống được dị vật.'),
  ['Khí quản',309,445,'Sau khi thanh môn mở, khí từ phổi thoát nhanh lên qua khí quản.'],
  ['Nếp thanh âm',287,376,'Khi ho trong ví dụ này, hai nếp thanh âm khép ngắn rồi mở nhanh để khí thoát ra.']]] );
 const names=['Khi thở','Khi nuốt','Vào thực quản','Tắc hoàn toàn','Tắc một phần','Khi ho'];
 function mount(atlas,{media,onTime,documentMode=false,at=0}){
  const intro=documentMode?'<div class="atlasIntro"><h2>Điều gì thay đổi khi thở, nuốt và ho?</h2><span>Chọn số trên hình hoặc tên bên cạnh.</span></div>':'';
  const refs=documentMode?'<sup><a href="#n2">[2]</a> <a href="#n3">[3]</a> <a href="#n5">[5]</a> <a href="#n8">[8]</a></sup>':'';
  atlas.classList.add('m1Atlas');
  atlas.innerHTML=intro+`
   <div class="poses" role="group" aria-label="Chọn thời điểm">${names.map(n=>'<button type="button">'+n+'</button>').join('')}</div>
   <div class="pair">
    <div class="anatomy" role="group" aria-label="Vị trí giải phẫu trên hình"><img id="slice" width="1040" height="1120" alt=""></div>
    <div class="atlasNote"><h3 id="phaseTitle"></h3><div class="markList" role="group" aria-label="Tên các bộ phận"></div>
     <p class="focusNote" id="focusNote" aria-live="polite"></p>
     <div class="atlasPlay"><button type="button" class="jumpLink" id="toFrame"></button>${documentMode?'':'<button type="button" class="atlasAll" data-film="4">Xem từ đầu</button>'}</div>
     ${documentMode?'':'<div class="atlasExtra"><a href="docs/giai-phau-m1.html#doi-chieu" target="_blank" rel="noopener">Xem chậm và tra nguồn ↗</a><button type="button" data-use-m1="plug">Nút xốp trên nộm</button></div>'}
    </div>
   </div>
   <p id="hintAtlas">Hình nhìn nghiêng, mặt hướng sang trái. Số 3 là nắp thanh quản. Màu tím chỉ thức ăn, màu cam chỉ dị vật. ${refs}</p>`;
  const $=id=>atlas.querySelector('#'+id),diagram=atlas.querySelector('.anatomy'),legend=atlas.querySelector('.markList');
  const states=[...atlas.querySelectorAll('.poses button')];
  const pins=[],items=[];
  let state=0;
  for(let i=0;i<6;i++){
   const pin=document.createElement('button'),item=document.createElement('button');
   pin.type=item.type='button';
   pin.innerHTML='<span>'+(i+1)+'</span>';
   pin.onclick=item.onclick=()=>mark(i);
   pins.push(pin);items.push(item);diagram.append(pin);legend.append(item);
  }
  function mark(i){
   $('focusNote').textContent=views[state][3][i][3];
   pins.forEach((p,k)=>[p,items[k]].forEach(b=>b.setAttribute('aria-pressed',String(k===i))));
  }
  function pose(i){
   state=i;
   const [image,time,title,rows]=views[i];
   $('slice').src=media+(image.includes('/')?image:'hau-'+image)+'.webp?v=m1syn22';
   $('slice').alt='Mặt cắt dọc vùng họng. '+title+'.';
   $('phaseTitle').textContent=title;
   const clock='00:'+time.toFixed(2).padStart(5,'0').replace('.',',').replace(/,00$/,'').replace(/(,\d)0$/,'$1');
   $('toFrame').textContent=(documentMode?'Dừng phim ở ':'Xem phim từ ')+clock;
   $('toFrame').onclick=()=>onTime(time);
   states.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
   rows.forEach(([name,x,y],k)=>{
    const p=pins[k],dx=k===3&&i>0?77:0;
    p.style.left=(x+dx)/520*100+'%';p.style.top=y/560*100+'%';
    p.classList.toggle('offsetPin',dx!==0);
    p.setAttribute('aria-label',(k+1)+'. '+name);
    items[k].innerHTML='<b>'+(k+1)+'</b>'+name;
   });
   mark([2,2,3,3,3,3][i]);
  }
  states.forEach((b,i)=>b.onclick=()=>pose(i));
  atlas.hidden=false;
  pose(at>=58?0:at>=54.05?5:at>=46.1?4:at>=36.8?3:at>=33.45?0:at>=29.5?2:at>=14.2?1:0);
 }
 window.M1Atlas={mount};
})();
