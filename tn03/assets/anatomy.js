// Same sagittal positioning and 576 × 560 coordinates as the film plates.
(()=>{
 'use strict';
 const terms=[
  [
    "Khẩu cái cứng",
    "Phần xương ở phía trước vòm miệng, do mỏm khẩu cái của hai xương hàm trên và mảnh ngang của hai xương khẩu cái tạo nên. Lưỡi tựa vào đây khi đẩy thức ăn ra sau."
  ],
  [
    "Khẩu cái mềm",
    "Phần di động ở sau khẩu cái cứng. Khi nuốt, khẩu cái mềm nâng lên và phối hợp với thành hầu để khép đường lên hầu mũi."
  ],
  [
    "Ổ miệng",
    "Khoang từ môi đến eo họng, nằm dưới khẩu cái và chứa phần trước của lưỡi. Qua eo họng, ổ miệng thông với hầu miệng."
  ],
  [
    "Lưỡi",
    "Khối cơ ở sàn miệng giúp gom thức ăn. Khi nuốt, lưỡi áp dần vào khẩu cái từ trước ra sau để đẩy thức ăn vào hầu."
  ],
  [
    "Hầu miệng",
    "Đoạn hầu phía sau ổ miệng, từ khẩu cái mềm đến bờ trên nắp thanh môn. Cả không khí và thức ăn đều có thể đi qua đây."
  ],
  [
    "Cơ cằm lưỡi",
    "Từ gai cằm trên ở mặt trong xương hàm dưới, các thớ cơ tỏa hình quạt vào lưỡi và tới xương móng. Cơ giúp đưa lưỡi ra trước và hạ phần giữa lưỡi."
  ],
  [
    "Rễ lưỡi",
    "Phần sau của lưỡi tạo nên một phần thành trước hầu miệng. Khi nuốt, rễ lưỡi lùi về phía thành sau hầu, giúp đẩy thức ăn xuống."
  ],
  [
    "Nắp thanh môn",
    "Lá sụn đàn hồi sau rễ lưỡi. Khi nuốt, nắp gập ra sau và xuống dưới. Hai dây thanh và tiền đình thanh quản cùng khép để bảo vệ đường thở."
  ],
  [
    "Dây chằng móng – nắp thanh môn",
    "Dải mô nối thân xương móng với mặt trước của nắp thanh môn, phía hướng về rễ lưỡi."
  ],
  [
    "Hầu thanh quản",
    "Phần hầu ở sau và hai bên thanh quản. Thức ăn có thể đi qua các ngách ở hai bên cửa vào thanh quản để xuống thực quản."
  ],
  [
    "Cửa vào thanh quản",
    "Lối từ hầu thanh quản vào tiền đình thanh quản. Nắp thanh môn tạo bờ trước của cửa này. Khe thanh môn nằm sâu hơn, giữa hai dây thanh ở phía trước và hai sụn phễu ở phía sau."
  ],
  [
    "Sụn giáp",
    "Hai lá sụn gặp nhau phía trước, che chở thanh quản. Dây chằng giáp – nắp thanh môn nối cuống nắp thanh môn với mặt trong sụn giáp."
  ],
  [
    "Sụn nhẫn",
    "Vòng sụn kín ở đáy thanh quản, hẹp phía trước và rộng phía sau. Phía dưới, sụn nhẫn nối với vòng sụn đầu tiên của khí quản."
  ],
  [
    "Khí quản",
    "Ống dẫn khí tiếp nối thanh quản dưới sụn nhẫn, nằm trước thực quản ở cổ. Các vòng sụn hình chữ C hở phía sau giúp giữ lòng khí quản mở."
  ],
  [
    "Thực quản",
    "Ống cơ nối tiếp hầu thanh quản ở ngang bờ dưới sụn nhẫn. Ở cổ, thực quản nằm sau khí quản. Khi nuốt, cơ thắt thực quản trên giãn để thức ăn đi qua."
  ]
];
 const xy=[[164,145],[277,168],[136,199],[189,216],[329,233],[164,288],[252,264],[264,294],[243,320],[355,356],[299,298],[239,376],[266,430],[320,505],[376,500]];
 const xyz=[[6.7, 376.0, -20.3], [6.7, 368.3, -58.0], [0.0, 358.0, -11.0], [10.7, 352.3, -28.7], [-4.0, 346.7, -75.3], [14.1, 328.3, -20.3], [10.0, 336.3, -49.7], [11.9, 326.3, -53.7], [10.7, 317.7, -46.7], [-4.0, 305.7, -84.0], [-1.7, 325.0, -65.3], [8.7, 299.0, -45.3], [8.7, 281.0, -54.3], [1.3, 256.0, -72.3], [-2.7, 257.7, -91.0]];
 const margin=[[37,94],[539,110],[37,185],[37,300],[539,236],[37,245],[37,328],[539,195],[37,418],[539,356],[539,220],[37,290],[37,392],[37,490],[539,471]];
 const groups=['Ổ miệng và hầu','Lưỡi và nắp thanh môn','Thanh quản và hai ống'];
 const shade=i=>i<5?'#065e55':i<10?'#a24b30':'#175b78';
 const anchors=[[1, -1, 266], [3, -1, 405], [4, -1, 541], [6, -1, 673], [9, -1, 812], [12, -1, 956], [13, -1, 1078], [14, -1, 1198], [2, 1, 280], [5, 1, 427], [7, 1, 568], [8, 1, 706], [11, 1, 847], [10, 1, 1004], [15, 1, 1180]];
 function mount(root,{media='media/',doc=false}={}){
  root.classList.add('m1Plate');
  root.innerHTML=(doc?'<h2>15 mốc trên cùng một mặt cắt</h2>':'')+
  '<div class="plColumns"><div class="plDiagram"><div class="plField">'+
  '<img src="'+media+'hau-mieng.webp?v=nap45" width="1152" height="1120" alt="Mặt cắt dọc, mặt hướng sang trái. Viên thức ăn tím trên lưỡi, dưới khẩu cái cứng. Khí quản ở trước thực quản.">'+
  '<svg viewBox="0 0 576 560" preserveAspectRatio="none" aria-hidden="true"></svg></div>'+
  '<div class="plTools"><span>Trước ← &nbsp; Mặt cắt dọc &nbsp; → Sau</span><button type="button" class="plZoom" aria-pressed="false">Phóng to 2×</button></div></div>'+
  '<div class="plAside"><div class="plGroups" role="group" aria-label="Chọn vùng">'+groups.map((n,i)=>'<button type="button"><span>0'+(i+1)+'</span>'+n+'</button>').join('')+'</div>'+
  '<div class="plRows" role="group" aria-label="Chọn cấu trúc"></div>'+
  '<div class="plDesc" aria-live="polite"><h3></h3><p></p></div>'+
  '<div class="plFoot"><span>Viên thức ăn</span><a href="'+media+'3d/mat-cat-co.svg?v=nap45" target="_blank" rel="noopener">Hình đủ 15 mốc ↗</a><a href="'+(doc?'':'docs/giai-phau-m1.html?v=studio50')+'#moc" '+(doc?'':'target="_blank" rel="noopener"')+'>Đọc chi tiết</a></div></div></div>';
  const all=document.createElement('div');
  all.className='goldAtlas';
  all.innerHTML='<div class="goldScroll"><div class="goldImage"><img width="2048" height="1540" src="'+media+'3d/mat-cat-co.svg?v=nap45" alt="Miệng, hầu và thanh quản. Mặt cắt dọc hướng sang trái, có 15 mốc. Lưỡi đỡ khối thức ăn màu tím. Khí quản ở trước thực quản."></div></div>'+
    '<div class="goldTools"><span>Chọn tên trên hình để xem gần.</span><button type="button" class="goldEnlarge" aria-pressed="false">Phóng to</button><a target="_blank" rel="noopener" href="'+media+'3d/mat-cat-co.svg?v=nap45">Mở hình gốc ↗</a></div>';
  root.prepend(all);
  const diagram=root.querySelector('.plColumns');
  const goBack=document.createElement('button');goBack.type='button';goBack.className='goldBack';goBack.textContent='← Hình đủ 15 mốc';
  diagram.querySelector('.plFoot a').replaceWith(goBack);
  function overview(){all.hidden=false;diagram.hidden=true}
  function detail(i){diagram.hidden=false;all.hidden=true;show(i)}
  for(const [k,side,y] of anchors){
    const hot=document.createElement('button');
    hot.type='button';hot.className='goldTarget';hot.setAttribute('aria-label',k+'. '+terms[k-1][0]);
    hot.style.setProperty('--mc',shade(k-1));hot.style.left=side<0?'1.3%':'76.4%';hot.style.top=(y/1540*100)+'%';
    hot.onclick=()=>{detail(k-1);if(!doc)root.closest('dialog').scrollTop=0;list[k-1].focus({preventScroll:true})};
    all.querySelector('.goldImage').append(hot)
  }
  const enlarge=all.querySelector('.goldEnlarge');
  enlarge.onclick=()=>{
   const big=all.classList.toggle('expanded');enlarge.textContent=big?'Thu nhỏ':'Phóng to';enlarge.setAttribute('aria-pressed',big);
   const sc=all.querySelector('.goldScroll');sc.scrollLeft=(sc.scrollWidth-sc.clientWidth)/2
  };
  goBack.onclick=()=>{overview();all.querySelector('.goldTarget').focus({preventScroll:true})};
  const q=s=>root.querySelector(s),layers=q('.plField'),svg=q('.plField svg'),zoom=q('.plZoom'),buttons=[...root.querySelectorAll('.plGroups button')];
  let region=0,big=false;
  const list=[],pins=[];
  const text=(s,v)=>q(s).textContent=v;
  for(let i=0;i<terms.length;i++){
   const b=document.createElement('button'),pin=document.createElement('button');
   b.type=pin.type='button';pin.className='plPin';b.innerHTML='<b>'+(i+1)+'</b>'+terms[i][0];
   pin.textContent=i+1;pin.setAttribute('aria-label',terms[i][0]);
   for(const el of [pin,b])el.style.setProperty('--mc',shade(i));
   b.onclick=pin.onclick=()=>show(i);
   list.push(b);pins.push(pin);q('.plRows').append(b);layers.append(pin)
  }
  const axis=(x,w)=>big?Math.max(w-2*w,Math.min(0,w/2-x*2)):0;
  function show(i){
   region=i;
   const group=Math.floor(i/5),[fx,fy]=xy[i],dx=axis(fx,576),dy=axis(fy,560),scale=big?2:1;
   buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k===group));
   q('.plField img').style.transform='translate('+dx/576*100+'%,'+dy/560*100+'%) scale('+scale+')';
   let lines='';
   for(let k=0;k<list.length;k++){
    const picked=k===region,other=Math.floor(k/5)!==group;
    list[k].hidden=other;pins[k].hidden=other||(big&&!picked);
    for(const b of [list[k],pins[k]])b.setAttribute('aria-pressed',picked);
    if(pins[k].hidden)continue;
    const x=xy[k][0]*scale+dx,y=xy[k][1]*scale+dy,[left,top]=margin[k],u=big?Math.max(75,Math.min(485,y-90)):top;
    pins[k].style.left=left/576*100+'%';pins[k].style.top=u/560*100+'%';
    const d='M'+left+' '+u+' H'+(left<288?72:504)+' L'+x+' '+y;
    const markup='<g class="'+(picked?'chosen':'quiet')+'"><path d="'+d+'"/><path d="'+d+'"/><circle cx="'+x+'" cy="'+y+'" r="'+(picked?5.4:3.8)+'"/></g>';
    lines=picked?lines+markup:markup+lines
   }
   svg.innerHTML=lines;
   text('.plDesc h3',terms[i][0]);text('.plDesc p',terms[i][1]);
   zoom.textContent=big?'Toàn cảnh':'Phóng to 2×';zoom.setAttribute('aria-pressed',big);
  }
  zoom.onclick=()=>{big=!big;show(region)};
  buttons.forEach((b,k)=>b.onclick=()=>show(k*5));
  show(0);overview();root.hidden=false;
  return {select:show,overview,selected:()=>region,
   locate(i){
    if(!Number.isInteger(i)||!terms[i])return;
    big=true;detail(i)
   }
  }
 }
 window.M1Anatomy={terms,xyz,mount,shade};
})();
