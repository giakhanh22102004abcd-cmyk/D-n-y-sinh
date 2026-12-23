// Same sagittal positioning and 520 × 560 coordinates as the film plates.
(()=>{
 'use strict';
 const terms=[
  ["Khẩu cái cứng", "Phần trước của vòm miệng có xương nâng đỡ. Khi nuốt, lưỡi ép thức ăn vào vòm này rồi đẩy ra sau."],
  ["Khẩu cái mềm", "Phần sau của vòm miệng nối tiếp khẩu cái cứng. Khi nuốt, phần này nâng lên, áp vào thành hầu để ngăn thức ăn đi lên mũi."],
  ["Ổ miệng", "Khoang từ môi đến eo họng, nằm dưới khẩu cái và chứa phần trước của lưỡi. Qua eo họng, ổ miệng thông với hầu miệng."],
  ["Lưỡi", "Khối cơ ở sàn miệng giúp gom thức ăn. Khi nuốt, lưỡi áp dần vào khẩu cái từ trước ra sau để đẩy thức ăn vào hầu."],
  ["Hầu miệng", "Đoạn hầu phía sau ổ miệng, từ khẩu cái mềm đến bờ trên nắp thanh môn. Cả không khí và thức ăn đều có thể đi qua đây."],
  ["Cơ cằm lưỡi", "Cơ hình quạt từ mặt trong xương hàm dưới, tỏa vào lưỡi và tới xương móng. Khi hai bên cùng co, cơ giúp đưa lưỡi ra trước và hạ phần giữa lưỡi."],
  ["Rễ lưỡi", "Phần sau của lưỡi tạo nên một phần thành trước hầu miệng. Khi nuốt, rễ lưỡi lùi về phía thành sau hầu, giúp đẩy thức ăn xuống."],
  ["Nắp thanh môn", "Còn gọi là nắp thanh quản, đây là lá sụn đàn hồi nằm sau rễ lưỡi. Khi nuốt, nắp gập ra sau, góp phần che cửa vào thanh quản."],
  ["Dây chằng móng – nắp thanh môn", "Dải mô nối thân xương móng với mặt nắp thanh môn hướng về lưỡi. Một dây chằng khác nối cuống nắp với sụn giáp."],
  ["Hầu thanh quản", "Đoạn hầu nằm sau và hai bên thanh quản. Thức ăn có thể đi hai bên cửa vào thanh quản rồi xuống thực quản."],
  ["Cửa vào thanh quản", "Lối thông từ hầu thanh quản vào thanh quản, ngay sau nắp thanh môn. Khe thanh môn nằm sâu hơn, giữa hai dây thanh thật."],
  ["Sụn giáp", "Hai lá sụn gặp nhau ở phía trước, tạo thành tấm chắn bảo vệ thanh quản. Sụn giáp ở trên sụn nhẫn, phía trong là chỗ bám của cuống nắp thanh môn."],
  ["Sụn nhẫn", "Vòng sụn kín ở đáy thanh quản, hẹp phía trước và rộng phía sau. Phía dưới, sụn nhẫn nối với vòng sụn đầu tiên của khí quản."],
  ["Khí quản", "Ống dẫn khí tiếp nối thanh quản, nằm phía trước thực quản. Xuống ngực, khí quản chia thành hai phế quản chính."],
  ["Thực quản", "Ống cơ nối hầu thanh quản với dạ dày. Ở cổ, thực quản nằm sau khí quản và nhận thức ăn khi cơ thắt phía trên mở ra."]
];
 const xy=[[164,145],[277,168],[125,197],[189,216],[329,233],[177,271],[252,264],[267,280],[243,320],[355,356],[299,298],[239,376],[266,430],[320,505],[376,500]];
 const xyz=[[0,369,-34],[0,362,-67],[0,346,-34],[0,329,-33],[0,333,-91],[0,317,-21],[0,314,-63],[0,305,-70],[0,291,-59],[0,284,-103],[0,287,-84],[0,265,-66],[0,242,-72],[0,222,-85],[0,232,-106]];
 const margin=[[37,94],[483,110],[37,185],[37,300],[483,236],[37,245],[37,328],[483,195],[37,418],[483,356],[483,220],[37,290],[37,392],[37,490],[483,471]];
 const groups=['Ổ miệng và hầu','Lưỡi và nắp thanh môn','Thanh quản và hai ống'];
 function mount(root,{media='media/',doc=false}={}){
  root.classList.add('m1Plate');
  root.innerHTML=(doc?'<h2>15 mốc trên cùng một mặt cắt</h2>':'')+
  '<div class="plColumns"><div class="plDiagram"><div class="plField">'+
  '<img src="'+media+'hau-mieng.webp?v=hong15" width="1040" height="1120" alt="Mặt cắt dọc, mặt hướng sang trái. Viên thức ăn tím ở trên lưỡi. Khí quản ở trước thực quản.">'+
  '<svg viewBox="0 0 520 560" preserveAspectRatio="none" aria-hidden="true"></svg></div>'+
  '<div class="plTools"><span>Trước ← &nbsp; Mặt cắt dọc &nbsp; → Sau</span><button type="button" class="plZoom" aria-pressed="false">Phóng to 2×</button></div></div>'+
  '<div class="plAside"><div class="plGroups" role="group" aria-label="Chọn vùng">'+groups.map((n,i)=>'<button type="button"><span>0'+(i+1)+'</span>'+n+'</button>').join('')+'</div>'+
  '<div class="plRows" role="group" aria-label="Chọn cấu trúc"></div>'+
  '<div class="plDesc" aria-live="polite"><h3></h3><p></p></div>'+
  '<div class="plFoot"><span>Viên thức ăn</span><a href="'+media+'3d/mat-cat-co.svg?v=hong15" target="_blank" rel="noopener">Hình đủ 15 mốc ↗</a><a href="'+(doc?'':'docs/giai-phau-m1.html')+'#moc" '+(doc?'':'target="_blank" rel="noopener"')+'>Đọc chi tiết</a></div></div></div>';
  const q=s=>root.querySelector(s),layers=q('.plField'),svg=q('.plField svg'),zoom=q('.plZoom'),buttons=[...root.querySelectorAll('.plGroups button')];
  let region=0,big=false;
  const list=[],pins=[];
  const text=(s,v)=>q(s).textContent=v;
  for(let i=0;i<terms.length;i++){
   const b=document.createElement('button'),pin=document.createElement('button');
   b.type=pin.type='button';pin.className='plPin';b.innerHTML='<b>'+(i+1)+'</b>'+terms[i][0];
   pin.textContent=i+1;pin.setAttribute('aria-label',terms[i][0]);
   b.onclick=pin.onclick=()=>show(i);
   list.push(b);pins.push(pin);q('.plRows').append(b);layers.append(pin)
  }
  const axis=(x,w)=>big?Math.max(w-2*w,Math.min(0,w/2-x*2)):0;
  function show(i){
   region=i;
   const group=Math.floor(i/5),[fx,fy]=xy[i],dx=axis(fx,520),dy=axis(fy,560),scale=big?2:1;
   buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k===group));
   q('.plField img').style.transform='translate('+dx/520*100+'%,'+dy/560*100+'%) scale('+scale+')';
   let lines='';
   for(let k=0;k<list.length;k++){
    const picked=k===region,other=Math.floor(k/5)!==group;
    list[k].hidden=other;pins[k].hidden=other||(big&&!picked);
    for(const b of [list[k],pins[k]])b.setAttribute('aria-pressed',picked);
    if(pins[k].hidden)continue;
    const x=xy[k][0]*scale+dx,y=xy[k][1]*scale+dy,[left,top]=margin[k],u=big?Math.max(75,Math.min(485,y-90)):top;
    pins[k].style.left=left/520*100+'%';pins[k].style.top=u/560*100+'%';
    const d='M'+left+' '+u+' H'+(left<260?72:448)+' L'+x+' '+y;
    const markup='<g class="'+(picked?'chosen':'quiet')+'"><path d="'+d+'"/><path d="'+d+'"/><circle cx="'+x+'" cy="'+y+'" r="'+(picked?5.4:3.8)+'"/></g>';
    lines=picked?lines+markup:markup+lines
   }
   svg.innerHTML=lines;
   text('.plDesc h3',terms[i][0]);text('.plDesc p',terms[i][1]);
   zoom.textContent=big?'Toàn cảnh':'Phóng to 2×';zoom.setAttribute('aria-pressed',big);
  }
  zoom.onclick=()=>{big=!big;show(region)};
  buttons.forEach((b,k)=>b.onclick=()=>show(k*5));
  show(0);root.hidden=false;
  return {select:show,selected:()=>region}
 }
 window.M1Anatomy={terms,xyz,mount};
})();
