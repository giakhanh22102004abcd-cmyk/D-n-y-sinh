// Same sagittal camera and frame numbers as the 30 fps M1 movie.
// Positions use the 576 x 560 design grid. Keep the same landmark number across each view.
(()=>{
 'use strict';
 const views=[
 ['tho',8,'Đường thở đang mở',[
 ['Khẩu cái mềm',271,169,'Phần sau của vòm miệng nối tiếp khẩu cái cứng. Khi thở, bờ tự do của khẩu cái mềm hướng xuống phía họng.'],
 ['Rễ lưỡi',251,264,'Phía sau lưỡi là hầu miệng. Khi hít vào bằng miệng, không khí đi qua khoảng trống này.'],
 ['Nắp thanh môn',264,294,'Nắp thanh môn ở tư thế dựng. Khi hít vào, hai dây thanh tách ra. Không khí qua cửa vào thanh quản, qua khe thanh môn rồi xuống khí quản.'],
 ['Khẩu cái cứng',164,145,'Lần theo khối xương phía trên chân răng đến phần vòm mỏng hơn ở phía sau. Khẩu cái cứng ngăn ổ miệng với khoang mũi.'],
 ['Khí quản',309,445,'Khí quản nằm trước thực quản. Vì mặt hướng sang trái, phía trước cơ thể nằm bên trái hình. Các vòng sụn giúp giữ khí quản mở.'],
 ['Thực quản',369,445,'Ống dẫn thức ăn nằm sau khí quản. Thực quản tiếp nối với hầu thanh quản.']]],
 ['nuot',848/30,'Đường thở được bảo vệ',[
 ['Khẩu cái mềm',294,140,'Khẩu cái mềm nâng lên, phối hợp với thành hầu để khép đường lên hầu mũi.'],
 ['Rễ lưỡi',273,231,'Rễ lưỡi lùi về thành sau họng. Các cơ họng co phối hợp để đưa thức ăn xuống dưới.'],
 ['Nắp thanh môn',277,302,'Nắp gập ra sau và xuống dưới nên đầu nắp nhìn ngắn và tròn. Hai dây thanh khép lại, tiền đình thanh quản cũng khép. Các động tác này phối hợp bảo vệ đường thở.'],
 ['Viên thức ăn',333,280,'Viên tím qua hầu thanh quản. Thức ăn có thể đi hai bên cửa vào thanh quản. Hình nhìn nghiêng chồng hai bên lên nhau nên không cho biết bên nào nhận nhiều hơn.'],
 ['Sụn giáp',217,340,'Khi nuốt, sụn giáp di chuyển lên trên và ra trước cùng thanh quản.'],
 ['Hầu thanh quản',341,345,'Đoạn hầu ở sau và hai bên thanh quản dẫn thức ăn xuống thực quản.']]],
 ['xuong',30.8,'Thức ăn vào thực quản',[
 ['Khẩu cái mềm',294,143,'Sau khi viên thức ăn qua họng, khẩu cái mềm dần hạ xuống về tư thế nghỉ.'],
 ['Rễ lưỡi',256,231,'Lưỡi bắt đầu trở về tư thế nghỉ khi khối thức ăn rời họng.'],
 ['Nắp thanh môn',277,302,'Nắp vẫn gập ở khung hình này. Quan sát tiếp trong phim để thấy nắp trở lại tư thế dựng và nhịp thở tiếp tục.'],
 ['Viên thức ăn',365,436,'Viên tím đi sau sụn nhẫn vào thực quản. Cơ thắt thực quản trên giãn, đồng thời thanh quản dịch lên và ra trước, giúp mở lối vào thực quản.'],
 ['Khí quản',299,439,'Ống phía trước dẫn không khí đến phổi. Viên thức ăn vẫn nằm bên ngoài ống này.'],
 ['Hầu thanh quản',342,350,'Phần thấp của hầu thanh quản tiếp nối với thực quản ở phía sau sụn nhẫn.']]]];
 const common=views[0][3];
 const inlet=['Cửa vào thanh quản',281,332,'Lối từ hầu vào thanh quản nằm ngay dưới dị vật trong hình. Nếu lối này bị bít kín, không khí không thể đi qua.'];
 const obstruction=(x,y,detail)=>['Dị vật',x,y,detail];
 views.push(
 ['3d/m1-giai-phau',43.4,'Dị vật bít cửa vào thanh quản',[
  common[0],common[1],['Nắp thanh môn',261,315,'Nắp đang dựng bên cạnh dị vật. Khối thức ăn màu tím đang chắn lối vào thanh quản.'],
  obstruction(299,310,'Khối thức ăn màu tím bít lối vào thanh quản. Khi đường thở tắc hoàn toàn, không khí không qua được để tạo cơn ho hiệu quả.'),
  ['Khí quản',309,445,'Đoạn khí quản bên dưới vẫn mở, nhưng dòng khí bị chặn từ phía trên.'],inlet]],
 ['khe',48,'Vẫn còn khe cho khí đi qua',[
  common[0],common[1],['Nắp thanh môn',264,294,'Nắp thanh môn ở tư thế dựng. Khe bên cạnh khối tím là khoảng còn lại giữa dị vật và thành đường thở.'],
  obstruction(316,307,'Dị vật chỉ che một phần cửa vào thanh quản. Nếu còn đủ luồng khí, người bị hóc có thể ho. Hình này không cho biết mức độ tắc trên người thật.'),
  ['Khí quản',309,445,'Khi ho, không khí đi từ phổi lên khí quản, qua thanh quản và hướng ra miệng.'],['Cửa vào thanh quản',295,318,'Trong tình huống này vẫn còn một khe hở bên cạnh dị vật để không khí đi qua.']]],
 ['ho',55,'Luồng khí đẩy dị vật lên họng',[
  ['Khẩu cái mềm',293,144,'Khẩu cái mềm nâng lên trong cảnh này, giúp hướng luồng khí ra miệng.'],
  ['Rễ lưỡi',251,264,'Dị vật đang di chuyển từ vùng họng về phía miệng, qua phía sau lưỡi.'],
  ['Nắp thanh môn',264,294,'Nắp thanh môn đang dựng. Quan sát phần mở của thanh quản bên dưới khi khí thoát nhanh ra ngoài.'],
  obstruction(304,239,'Dị vật đang đi lên trong một ví dụ ho có hiệu quả. Ho không phải lúc nào cũng tống được dị vật.'),
  ['Khí quản',309,445,'Trong một cơn ho điển hình, hai dây thanh khép lại khi áp suất trong lồng ngực tăng. Lúc khe thanh môn mở nhanh, khí từ phổi thoát ra qua khí quản và thanh quản.'],
  ['Cửa vào thanh quản',299,314,'Khi ho có hiệu quả, luồng khí từ khí quản đi lên qua thanh quản và hầu rồi thoát ra miệng.']]] );
 const names=['Khi thở','Khi nuốt','Vào thực quản','Tắc hoàn toàn','Tắc một phần','Khi ho'];
 function mount(atlas,{media,onTime,documentMode=false,at=0}){
  const intro=documentMode?'<div class="atlasIntro"><h2>Điều gì thay đổi khi thở, nuốt và ho?</h2><span>Chọn số trên hình hoặc tên bên cạnh.</span></div>':'';
  const refs=documentMode?'<sup><a href="#n2">[2]</a> <a href="#n3">[3]</a> <a href="#n5">[5]</a> <a href="#n6">[6]</a> <a href="#n7">[7]</a> <a href="#n8">[8]</a></sup>':'';
  atlas.classList.add('m1Atlas');
  atlas.innerHTML=intro+`
   <div class="poses" role="group" aria-label="Chọn thời điểm">${names.map(n=>'<button type="button">'+n+'</button>').join('')}</div>
   <div class="pair">
    <div class="anatomy" role="group" aria-label="Vị trí giải phẫu trên hình"><img id="slice" width="1152" height="1120" alt=""></div>
    <div class="atlasNote"><h3 id="phaseTitle"></h3><div class="markList" role="group" aria-label="Tên các bộ phận"></div>
     <p class="focusNote" id="focusNote" aria-live="polite"></p>
     <div class="atlasPlay"><button type="button" class="jumpLink" id="toFrame"></button>${documentMode?'':'<button type="button" class="atlasAll" data-film="4">Xem từ đầu</button>'}</div>
     ${documentMode?'':'<div class="atlasExtra"><a href="docs/giai-phau-m1.html?v=studio50#doi-chieu" target="_blank" rel="noopener">Xem chậm và tra nguồn ↗</a><button type="button" data-nom-view="studio">M1 trên nộm</button></div>'}
    </div>
   </div>
   <p id="hintAtlas">Mặt hướng sang trái. Số 1–15 chỉ các cấu trúc giải phẫu. Màu tím chỉ khối thức ăn. A là viên thức ăn khi nuốt. B là dị vật trong tình huống hóc riêng. ${refs}</p>`;
  const $=id=>atlas.querySelector('#'+id),diagram=atlas.querySelector('.anatomy'),legend=atlas.querySelector('.markList');
  const states=[...atlas.querySelectorAll('.poses button')];
  const pins=[],items=[];
  const labels=window.M1Anatomy.terms.map(t=>t[0]);
  const extra=['Viên thức ăn','Dị vật'];
  const positions=[
    [[520,113],[48,225],[48,334],[48,91],[48,462],[520,449]],
    [[522,112],[46,183],[46,295],[522,258],[46,397],[522,402]],
    [[522,112],[46,183],[46,295],[522,483],[46,457],[522,332]],
    [[520,115],[46,185],[46,303],[520,269],[46,481],[520,433]],
    [[520,115],[46,185],[46,303],[520,269],[46,481],[520,433]],
    [[520,100],[46,192],[46,312],[520,247],[46,481],[520,423]]
  ];
  const lines=document.createElementNS('http://www.w3.org/2000/svg','svg');
  lines.setAttribute('aria-hidden','true');lines.setAttribute('viewBox','0 0 576 560');
  diagram.append(lines);
  let state=0;
  for(let i=0;i<6;i++){
   const pin=document.createElement('button'),item=document.createElement('button');
   pin.type=item.type='button';
   pin.innerHTML='<span>'+(i+1)+'</span>';
   pin.onclick=item.onclick=()=>mark(i);
   pins.push(pin);items.push(item);diagram.append(pin);legend.append(item);
  }
  function mark(i){
   Array.from(lines.children).forEach((g,k)=>g.classList.toggle('focus',k===i));
   $('focusNote').textContent=views[state][3][i][3];
   pins.forEach((p,k)=>[p,items[k]].forEach(b=>b.setAttribute('aria-pressed',String(k===i))));
  }
  function pose(i){
   state=i;
   const [image,bodyTime,title,rows]=views[i],time=bodyTime+7;
   $('slice').src=media+(image.includes('/')?image:'hau-'+image)+'.webp?v=nap45';
   $('slice').alt='Mặt cắt dọc vùng họng. '+title+'.';
   $('phaseTitle').textContent=title;
   const clock=String(Math.floor(time/60)).padStart(2,'0')+':'+(time%60).toFixed(2).padStart(5,'0').replace('.',',').replace(/,00$/,'').replace(/(,\d)0$/,'$1');
   $('toFrame').textContent=(documentMode?'Dừng phim ở ':'Xem phim từ ')+clock;
   $('toFrame').onclick=()=>onTime(time);
   states.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
   lines.innerHTML=rows.map(([name,x,y],k)=>{
    const p=pins[k],[u,v]=positions[i][k],idx=labels.indexOf(name);
    const key=idx<0?String.fromCharCode(65+extra.indexOf(name)):String(idx+1);
    p.style.left=u/576*100+'%';p.style.top=v/560*100+'%';
    p.setAttribute('aria-label',key+'. '+name);
    p.firstElementChild.textContent=key;
    const color=idx<0?'#7826e4':M1Anatomy.shade(idx);
    p.style.setProperty('--mc',color);items[k].style.setProperty('--mc',color);
    items[k].innerHTML='<b>'+key+'</b>'+name;
    const d='M'+u+' '+v+' H'+(u>288?486:82)+' L'+x+' '+y;
    return '<g><path d="'+d+'"/><path d="'+d+'"/><circle cx="'+x+'" cy="'+y+'" r="4"/></g>'
   }).join('');
   mark([2,2,3,3,3,3][i]);
  }
  states.forEach((b,i)=>b.onclick=()=>pose(i));
  atlas.hidden=false;
  at-=7;
  pose(at>=58?0:at>=54.05?5:at>=46.1?4:at>=36.8?3:at>=33.45?0:at>=29.5?2:at>=14.2?1:0);
 }
 window.M1Atlas={mount};
})();
