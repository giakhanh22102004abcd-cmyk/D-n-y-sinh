/* Archive-only review. A displayed peak is a row from IIIa, never a live reading.
   Keep pair selection in integer hundredths to include the exact difference limit. */
(()=>{
 'use strict';
 const archive=window.SAMPLE_TN03,{rows,contactADC,arm,warn}=archive;
 const tabs={cap:'So sánh cặp',loat:'Cả loạt',nhip:'Một nhịp',datluc:'Đặt lực',saiso:'Độ nhạy',phamvi:'Giới hạn'};
 const amount=x=>Math.round(100*x);
 const distance=(a,b)=>Math.abs(amount(a.total)-amount(b.total));
 const get=id=>rows.find(r=>r.id===id);
 const pairId=(a,b)=>a.id+'-'+b.id;
 const all=rows.flatMap((a,i)=>rows.slice(i+1).map(b=>({
  a,b,id:pairId(a,b),delta:distance(a,b),opposite:a.e*b.e<0
 }))).sort((x,y)=>x.delta-y.delta||x.id.localeCompare(y.id));
 const initial=()=>({tab:'cap',one:'R03',limit:archive.x.limit,skip:false,opp:true,
  pair:pairId(...archive.pair),gain:5,probe:'R06',load:52,pos:3,split:0});
 let state=initial(),root,cycle;
 const link=(href,title)=>'<a href="'+href+'" target="_blank" rel="noopener">'+title+' '+icon('ArrowUpRight')+'</a>';
 const pdf=(n,name)=>link('docs/bao-cao.pdf#page='+n,name+' · tr. '+n);
 const tag=(str,v)=>'<span>'+str+'<b>'+v+'</b></span>';
 const opt=(v,title,current)=>'<option value="'+v+'"'+(v===current?' selected':'')+'>'+title+'</option>';
 const selectRow=(id,attr)=>'<label>Nhịp <select data-rv="'+attr+'">'+rows.map(r=>opt(r.id,r.id,id)).join('')+'</select></label>';
 const warnLine=()=>'<p class="rvWarn"><b>'+warn.id+'</b> · Tại đỉnh, F₂ = '+fmt(get(warn.id).f2)+' N. Cảnh báo '+fmt(warn.v)+' N xuất hiện sau đó, khi nhả tay.</p>';
 const side=x=>x<0?'trái':x>0?'phải':'tâm';
 const direction=x=>side(x).replace(/^./,l=>l.toUpperCase())+' '+fmt(Math.abs(x))+' mm';
 // True ±13 mm span in both views, followed by the same centreline.
 function measure(r,caption=''){
  return '<div class="rvReading"><div><b>'+(caption||r.id)+'</b><span>'+fmt(r.total)+' N</span><strong>'+signed(r.e)+' mm</strong></div>'+
   '<div class="rvRail" aria-hidden="true"><i style="left:'+(50+50*r.e/arm)+'%"></i></div></div>'
 }
 const scale='<div class="rvScale"><span>−13 mm · Trái</span><span>0</span><span>Phải · +13 mm</span></div>';
 function chart(first,second,summary,label='Nhịp'){
  return '<div class="rvGraph"><div class="rvCols"><span>'+label+'</span><span>Tổng lực</span><span>Độ lệch eₓ</span></div>'+
   first+second+scale+'<div class="rvSummary">'+summary+'</div></div>'
 }
 function compare(){
  const {limit,skip,opp}=state,n=rows.length-Number(skip);
  const keep=all.filter(p=>!skip||![p.a.id,p.b.id].includes(warn.id));
  const near=keep.filter(p=>p.delta<=limit*100),different=near.filter(p=>p.opposite);
  const options=opp?different:near;
  const p=options.find(x=>x.id===state.pair)||options[0];
  state.pair=p.id;
  cycle=options.map(x=>x.id);
  const {a,b}=p;
  const prompt='<h2>Hai nhịp có tổng lực gần nhau có cùng hướng lệch?</h2>';
  const filters='<div class="rvFilters"><div><b>Chênh tổng lực tối đa</b><div class="rvButtons" role="group" aria-label="Chênh tổng lực tối đa">'+
   [1,2,5,10].map(l=>'<button data-limit="'+l+'" aria-pressed="'+(limit===l)+'">'+l+' N</button>').join('')+'</div></div>'+
   '<label><input type="checkbox" data-rv="skip"'+(skip?' checked':'')+'> Thử bỏ R09</label></div>';
  const total='<div class="rvCounts" role="status" aria-atomic="true">'+tag('Tất cả các cặp',keep.length)+tag('Chênh ≤ '+limit+' N',near.length)+tag('Trong đó trái dấu',different.length)+'</div>';
  const choice='<div class="rvChoice"><label>Cặp nhịp<select data-rv="pair">'+options.map(x=>opt(x.id,x.a.id+' / '+x.b.id+' · '+fmt(x.delta/100)+' N',p.id)).join('')+'</select></label>'+
   '<label><input type="checkbox" data-rv="opp"'+(opp?' checked':'')+'> Chỉ xem cặp trái dấu</label></div>';
  const summary='<b>'+a.id+' lệch '+side(a.e)+', '+b.id+' lệch '+side(b.e)+'.</b> Tổng lực chênh <b>'+fmt(p.delta/100)+' N</b>. Hai vị trí hợp lực cách nhau <b>'+fmt(Math.abs(a.e-b.e))+' mm</b>.';
  const graph=chart(measure(a),measure(b),summary);
  return prompt+'<div class="rvGrid"><div>'+filters+total+choice+
   '<p>'+n+' nhịp cho '+n+' × '+(n-1)+' / 2 = '+keep.length+' cặp. Các cặp có thể dùng chung một nhịp. Mốc 5 N trong báo cáo được chọn sau khi đo.</p></div>'+
   '<div>'+graph+'<div class="rvActions"><button class="rvPrimary" data-rv-compare data-pair-view="'+p.id+'">'+icon('Boxes')+' So sánh 3D</button>'+
   [a,b].map(r=>'<button data-read="'+r.id+'">Xem '+r.id+icon('ChevronRight')+'</button>').join('')+'</div></div></div>'+
   (skip||[a.id,b.id].includes(warn.id)?warnLine():'')+
   '<p class="rvNote">Dấu ◆ chỉ vị trí hợp lực quy đổi trên tấm ép. Hai giá trị trái dấu nằm ở hai phía của tâm tấm. Chưa thể dựa vào đó để chấm kỹ thuật hay chọn lực sơ cứu.</p>'
 }
 // Vertical arrows distinguish the applied load from the two support reactions.
 function beam(r){
  const x=210+145*r.e/arm;
  const arrow=(u,base,tip,size,color)=>'<path d="M'+u+' '+base+'V'+(tip-size/2)+'" stroke="'+color+'" stroke-width="5" stroke-linecap="round"/><path d="M'+u+' '+tip+'l-8 '+(-size)+'h16Z" fill="'+color+'"/>';
  return '<svg class="rvBeam" viewBox="0 0 420 195" role="img" aria-label="Sơ đồ cân bằng lực. Hợp lực '+direction(r.e)+'. Phản lực từ hai gối hướng lên.">'+
   '<g text-anchor="middle" fill="#eaf6ff" font-size="15" font-weight="600"><text x="'+x+'" y="21">F = '+fmt(r.total)+' N</text>'+
   arrow(x,34,76,13,'#ffcf78')+'<rect x="21" y="78" width="378" height="10" rx="3" fill="#b3cde0"/>'+
   '<path d="M210 50V152" stroke="#b3cde0" stroke-width="1.4" stroke-dasharray="4 5"/><text x="210" y="174">Tâm</text>'+
   [r.f1,r.f2].map((v,i)=>{const u=i?355:65;return arrow(u,90+.91*v,90,-Math.min(10,.5*v),'#61ead2')+
    '<text x="'+u+'" y="170">'+(i?'F₂':'F₁')+' '+fmt(v)+' N</text><text fill="#c2d8e9" x="'+u+'" y="190" font-size="13">'+(i?'+':'−')+'13 mm</text>'}).join('')+'</g></svg>'
 }
 function peak(){
  const r=get(state.one),adc=contactADC[r.id],added=amount(r.f1)+amount(r.f2),gap=added-amount(r.total);
  return '<div class="rvLine"><h2>Từ hai phản lực đến vị trí hợp lực</h2>'+selectRow(r.id,'one')+'</div><div class="rvGrid"><div><div class="rvGraph">'+beam(r)+
   '<div class="rvSummary"><b>'+r.id+' · '+direction(r.e)+'</b><br>Gối phải chịu khoảng '+fmt(r.f2*100/r.total,1)+'% tổng tải tại đỉnh.</div></div>'+
   '<p>Chọn F₁ và F₂ cùng lúc tổng lực đạt đỉnh. Chiều dài hai mũi tên xanh biểu diễn phản lực tại hai gối. Mũi tên vàng chỉ đường tác dụng của lực ép.</p></div>'+
   '<div class="rvSteps"><section><h3>1. Số đọc tại đỉnh</h3><p>Hai kênh lực dùng hệ số quy đổi ban đầu. Hai cảm biến chạm bụng ghi <b>'+adc.join(' và ')+' mã ADC</b>. Mã này phản ánh tiếp xúc, không cho biết lực tính bằng N.</p></section>'+
   '<section><h3>2. Cộng hai kênh</h3><strong>'+fmt(r.f1)+' + '+fmt(r.f2)+' = '+fmt(added/100)+' N</strong><p>'+(gap?'Bảng 6 ghi <b>'+fmt(r.total)+' N</b>. Chênh '+fmt(Math.abs(gap)/100)+' N do các cột làm tròn riêng. Giữ tổng trong bảng để tính tiếp.':'Tổng khớp Bảng 6 sau khi làm tròn.')+'</p></section>'+
   '<section><h3>3. Lấy mômen quanh tâm</h3><strong>eₓ = '+arm+' × (F₂ − F₁) / F</strong><p>'+arm+' × ('+fmt(r.f2)+' − '+fmt(r.f1)+') / '+fmt(r.total)+' ≈ <b>'+signed(r.e)+' mm</b></p></section></div></div>'+
   (r.id===warn.id?warnLine():'')+'<p class="rvNote">Giả sử tấm ép gần cân bằng và tải truyền qua hai gối. Cùng một eₓ có thể do nhiều cách đặt lực khác nhau. Vị trí bàn tay cần được đo riêng.</p>'
 }
 function sensitivity(){
  const gain=state.gain;
  return '<div class="rvLine"><h2>Nếu hai kênh có độ nhạy khác nhau?</h2>'+selectRow(state.probe,'probe')+'</div>'+
   '<div class="rvGrid"><div><span class="rvHyp">Giả định để thử độ nhạy</span><p>Giữ F₁, thay đổi F₂ theo tỉ lệ đã chọn rồi tính lại F và eₓ. Khoảng ±10% dùng cho mô phỏng. Sai số thực tế của máy còn chờ kiểm tra.</p>'+
   '<div class="rvSlider"><label for="rvGain">Thay đổi F₂ <output id="rvValue" for="rvGain"></output></label><input id="rvGain" type="range" min="-10" max="10" step="1" value="'+gain+'">'+
   '<div class="rvScale"><span>−10%</span><span>0</span><span>+10%</span></div></div>'+
   '<div class="rvActions"><button data-gain="0">Đặt về 0%</button><button data-gain="5">Thử R06 ở +5%</button></div></div><div data-trial></div></div>'+
   '<p class="rvNote">Trong Bảng 6, '+rows.filter(v=>v.total<98.1).length+'/'+rows.length+' đỉnh thấp hơn 98,1 N (tải tĩnh 10 kg). Mục tiêu sai số ≤ 5% chỉ dự kiến cho tải 10–40 kg. Cần kiểm tra cả dải lực thực đo và đáp ứng khi ép nhanh.</p>'
 }
 function trial(){
  const gain=state.gain,r=get(state.probe);
  const simulate=v=>{
   const left=amount(v.f1)*100,right=amount(v.f2)*(100+gain);
   return {total:(left+right)/10000,e:arm*(right-left)/(left+right),f2:right/10000}
  };
  const s=simulate(r),diff=rows.filter(v=>v.e*simulate(v).e<0).map(v=>v.id);
  const sign=(gain>0?'+':'')+fmt(gain,0)+'%';
  root.querySelector('#rvValue').textContent=sign;
  root.querySelector('#rvGain').setAttribute('aria-valuetext',sign);
  root.querySelector('[data-trial]').innerHTML=chart(measure(r,'Gốc'),measure(s,'Thử'),
    '<b>'+r.id+' · F₂</b> '+fmt(r.f2)+' → '+fmt(s.f2)+' N<br>'+ (diff.length?'<b>'+diff.length+'/'+rows.length+' nhịp đổi phía</b> ('+diff.join(', ')+').':'Không có nhịp nào đổi phía trong '+rows.length+' nhịp.'),'Dữ liệu')+
   '<p>Tính từ hai cột đã làm tròn, dùng đủ chữ số tới bước cuối. Ở 0%, tổng tính lại có thể chênh 0,01 N so với tổng gốc.</p>'
 }
 // Quasistatic idealization. The chosen force is a teaching input and never
 // enters the archive, a USB stream, or scoring. The supports are at ±arm.
 function bench(){
  const {load,pos,split}=state;
  return '<h2>Hai gối đo có xác định được vị trí tay?</h2>'+
   '<div class="rvGrid rvBench"><div><div class="rvGraph">'+
    '<div class="rvExperiment"><b>Thử đặt lực</b><span>Mô phỏng tĩnh</span></div>'+
    '<svg viewBox="0 0 480 255" role="img" class="rvBalance"></svg>'+
    '<div class="rvSummary" data-answer-load></div></div>'+
    '<p class="rvDrag">Kéo mũi tên vàng sang trái hoặc phải. Hai mũi tên xanh chỉ phản lực của gối lên tấm.</p></div>'+
    '<div><div class="rvButtons" role="group" aria-label="Số điểm đặt lực">'+
    ['Một điểm','Hai điểm'].map((name,i)=>'<button data-contact="'+i+'" aria-pressed="'+(split===i)+'">'+name+'</button>').join('')+'</div>'+
    '<div class="rvSlider"><label for="rvLoad">Tổng lực giả định <output for="rvLoad"></output></label><input type="range" id="rvLoad" min="26" max="104" step="1" value="'+load+'">'+
    '<div class="rvScale"><span>26 N</span><span>104 N</span></div></div>'+
    '<div class="rvSlider"><label for="rvPos">Vị trí hợp lực <output for="rvPos"></output></label><input type="range" id="rvPos" min="-10" max="10" step="0.5" value="'+pos+'">'+
    '<div class="rvButtons rvPresets" role="group" aria-label="Đặt nhanh">'+[-10,0,10].map(x=>'<button data-place="'+x+'">'+(x===0?'Tâm':(x<0?'−':'+')+'10 mm')+'</button>').join('')+
    '<button data-place="reset">'+icon('RotateCcw')+' Đặt lại</button></div></div>'+
    '<div class="rvCalc"></div></div></div>'+
    '<p class="rvNote"><b>Cùng số đọc, khác điểm chạm.</b> Thử đổi giữa một và hai điểm. Nếu giữ tổng lực và mômen như nhau, hai gối cho cùng phản lực. Chỉ từ hai số này không suy ra số điểm chạm, diện tích tiếp xúc hay vị trí bàn tay.</p>'+
    '<p>Mô hình giả sử tấm cứng, tải vuông góc, hai gối chịu toàn bộ tải và hệ cân bằng. Các giá trị để minh họa cơ học, chưa dùng để hiệu chuẩn hoặc chọn lực ép trên người. '+pdf(6,'Nguyên lý đo')+'</p>'
 }
 function positionReadout(){
  const {load,pos,split}=state;
  const out=root.querySelector('.rvBalance');
  const points=split?[pos-3,pos+3]:[pos];
  const right=load*(arm+pos)/(2*arm),left=load-right;
  const x=p=>240+p*13,unit=v=>(v>0?'+':'')+fmt(v,Number.isInteger(v)?0:1)+' mm';
  const arrow=(cx,tail,tip,color)=>{
   const head=Math.sign(tail-tip)*Math.min(11,Math.abs(tail-tip)*.63);
   return '<path d="M'+cx+' '+tail+'V'+(tip+head/2)+'" stroke="'+color+'" stroke-width="5" stroke-linecap="round"/>'+
    '<path d="M'+cx+' '+tip+'l-'+Math.min(8,Math.abs(head))+' '+head+'h'+2*Math.min(8,Math.abs(head))+'Z" fill="'+color+'"/>'
  };
  const gold='#ffd37d',green='#81f6d6',center=x(pos);
  const per=load/points.length;
  const explain=points.map(t=>fmt(per,per%1?1:0)+' N tại '+unit(t)).join(' và ');
  out.setAttribute('aria-label',explain+'. Gối trái '+fmt(left)+' N, gối phải '+fmt(right)+' N.');
  const ruler=Array.from({length:2*arm+1},(_,i)=>{
   const h=i===arm||i===0||i===2*arm?13:Math.abs(i-arm)%5===0?9:5;
   return '<path d="M'+x(i-arm)+' 108v'+h+'" stroke="#a4c7d8" stroke-width="1.4"/>'
  }).join('');
  out.innerHTML='<g font-size="16" text-anchor="middle" fill="#efffff" font-weight="600">'+
   '<path d="M240 28V205" stroke="#8bb0c4" stroke-dasharray="5 6"/>'+
   (split?'<path d="M'+center+' 32V105" stroke="'+gold+'" stroke-width="1.7" stroke-dasharray="4 4"/>':'')+
   '<rect x="34" y="95" width="412" height="12" rx="3" fill="#e3f3fa"/>'+ruler+
   [left,right].map((v,i)=>{
    const cx=x(i?arm:-arm);
    return '<path d="M'+cx+' 107l-12 18h24Z" fill="#92b9ce"/>'+
     (v>0?arrow(cx,128+v*.72,128,green):'')+
     '<text x="'+cx+'" y="222" fill="'+green+'" font-size="18">'+(i?'F₂':'F₁')+' '+fmt(v)+' N</text>'+
     '<text x="'+cx+'" y="246" font-size="15">'+(i?'+':'−')+arm+' mm</text>'
   }).join('')+'<text x="240" y="246" fill="#c4dbe6">Tâm</text>'+
   points.map(t=>arrow(x(t),94-.66*per,94,gold)+
    '<text x="'+x(t)+'" y="'+(84-.66*per)+'" fill="'+gold+'">'+fmt(per,per%1?1:0)+' N</text>').join('')+
   '<path d="M'+(center-6)+' 101l6 -6 6 6 -6 6Z" fill="#945907" stroke="#fff" stroke-width="1.3"/>'+
   '<text x="240" y="174" fill="'+gold+'" font-size="18">eₓ = '+unit(pos)+'</text>'+
   '<text x="240" y="199" fill="#bdd4e0" font-size="15">M = '+fmt(load*pos,load*pos%1?1:0)+' N·mm</text></g>';
  const q=s=>root.querySelector(s);
  for(const [name,value,spoken] of [['rvPos',pos,unit(pos)],['rvLoad',load,load+' N']]){
   const el=q('#'+name);el.value=String(value);el.setAttribute('aria-valuetext',spoken);
   q('output[for="'+name+'"]').textContent=spoken
  }
  for(const b of root.querySelectorAll('[data-contact]'))b.setAttribute('aria-pressed',String(+b.dataset.contact===split));
  for(const b of root.querySelectorAll('[data-place]:not([data-place=reset])'))b.setAttribute('aria-pressed',String(+b.dataset.place===pos));
  q('[data-answer-load]').innerHTML='<b>'+(split?'Hai điểm':'Một điểm')+'</b> · '+explain+'.';
  q('.rvCalc').innerHTML='<b>Cân bằng lực và mômen</b><div>F₁ + F₂ = '+fmt(load,0)+' N</div>'+
   '<div>'+arm+' × (F₂ − F₁) = F × eₓ</div><p>Gối phải chịu <b>'+fmt(right*100/load,1)+'%</b> tổng tải. Phép tính dùng các giá trị trước khi làm tròn.</p>'
 }
 function mountBench(){
  const svg=root.querySelector('.rvBalance');
  let drag=null,offset=0;
  const toMM=(e,box)=>((e.clientX-box.left)*480/box.width-240)/13;
  const move=e=>{
   if(e.pointerId!==drag)return;
   const box=svg.getBoundingClientRect();
   if(box.width<=0)return;
   const val=Math.max(-10,Math.min(10,Math.round(2*(toMM(e,box)-offset))/2||0));
   if(state.pos!==val){state.pos=val;positionReadout()}
  };
  svg.addEventListener('pointerdown',e=>{
   if(e.button!==0||drag!==null)return;
   const box=svg.getBoundingClientRect();
   if(box.width<=0)return;
   const p=toMM(e,box),delta=p-state.pos;
   // Keep the point under the finger. Tapping elsewhere moves the resultant.
   offset=state.split&&Math.abs(Math.abs(delta)-3)<1.75?delta:0;
   drag=e.pointerId;svg.setPointerCapture(drag);move(e)
  });
  svg.addEventListener('pointermove',move);
  for(const ev of ['pointercancel','pointerup','lostpointercapture'])svg.addEventListener(ev,e=>{if(drag===e.pointerId)drag=null});
  positionReadout()
 }

 // Display each published peak separately. No interpolation or inference
 // between observations. Each row has its own natural centre at e = 0.
 function runView(){
  const negative=rows.filter(r=>r.e<0).length;
  const positive=rows.filter(r=>r.e>0).length;
  const marks=rows.map((r,i)=>{
   const v=Math.abs(r.e)*50/8;
   return '<button type="button" data-run="'+r.id+'" aria-label="'+r.id+', '+fmt(r.total)+' N, '+direction(r.e)+(r.id===warn.id?', có cờ khi nhả':'')+'" style="--dist:'+v+'%;--side:'+(r.e<0?'#ecb66c':'#65ebd1')+'">'+
    '<span>'+r.id+(r.id===warn.id?' *':'')+'</span><i class="'+(r.e<0?'rvNegative':'')+'"></i><span>'+signed(r.e)+'</span></button>'
  }).join('');
  return '<div class="rvLine"><h2>Hợp lực lệch về đâu trong cả loạt?</h2><div class="rvDistribution">'+negative+' trái · '+positive+' phải</div></div>'+
   '<div class="rvGrid rvSeries"><div class="rvPlot"><div class="rvRunHead"><span>Nhịp</span><span>−8</span><span>0</span><span>+8</span><span>mm</span></div>'+
   '<div class="rvBars" role="group" aria-label="17 đỉnh lực theo thứ tự ghi, di chuyển bằng phím lên và xuống">'+marks+'</div></div>'+
   '<div><div class="rvDetail" aria-live="polite"></div><div class="rvActions">'+
   '<button data-run-shift="-1" aria-label="Nhịp trước">'+icon('ChevronLeft')+'</button><button data-run-shift="1" aria-label="Nhịp sau">'+icon('ChevronRight')+'</button>'+
   '<button class="rvPrimary" data-read>Đọc phép tính</button></div>'+
   '<p><b>R05 đến R17 đều lệch trái.</b> Loạt đo chưa loại trừ chênh lệch độ nhạy hai kênh hoặc độ nghiêng của đế gá. Chưa thể quy nguyên nhân cho người tập.</p>'+
   '<p class="rvNote">Mỗi thanh là một vị trí hợp lực tại đỉnh. Trục hiển thị phóng to từ −8 đến +8 mm. Hai gối thực ở ±13 mm.</p>'+
   '<p>* R09 có cờ khi nhả. Các nhịp thuộc cùng một loạt, không đại diện cho 17 người. '+pdf(12,'Bảng 7')+'</p></div></div>'
 }
 function selectRun(id,focus=false){
  const r=get(id),i=rows.indexOf(r);if(i<0)return;
  state.one=id;
  const q=s=>root.querySelector(s);
  for(const b of root.querySelectorAll('[data-run]')){
   const on=b.dataset.run===id;
   b.tabIndex=on?0:-1;b.setAttribute('aria-pressed',String(on));
   if(on&&focus)b.focus({preventScroll:true})
  }
  const plot=q('.rvPlot'),row=q('[data-run="'+id+'"]');
  if(plot.scrollHeight>plot.clientHeight){
   const rect=plot.getBoundingClientRect(),active=row.getBoundingClientRect();
   const top=rect.top+q('.rvRunHead').offsetHeight;
   if(active.top<top)plot.scrollTop+=active.top-top;
   else if(active.bottom>rect.bottom)plot.scrollTop+=active.bottom-rect.bottom
  }
  q('[data-run-shift="-1"]').disabled=i===0;
  q('[data-run-shift="1"]').disabled=i===rows.length-1;
  q('[data-read]').dataset.read=id;
  q('.rvDetail').innerHTML='<div class="rvLine"><h3>'+id+' · '+direction(r.e)+'</h3><b>'+fmt(r.total)+' N</b></div>'+
   '<div class="rvSplit" aria-hidden="true"><i style="width:'+100*r.f1/(r.f1+r.f2)+'%"></i></div>'+
   '<div class="rvLine"><span>F₁ trái <b>'+fmt(r.f1)+' N</b></span><span>F₂ phải <b>'+fmt(r.f2)+' N</b></span></div>'+
   '<p>Hai vùng chạm bụng ghi '+contactADC[id].join(' và ')+' mã ADC tại đỉnh.</p>'+(id===warn.id?warnLine():'')
 }
 function scope(){
  const item=(title,desc,source)=>'<article><h3>'+title+'</h3><p>'+desc+'</p>'+source+'</article>';
  return '<h2>M1 trả lời được câu hỏi nào?</h2><div class="rvScope">'+
   item('Lực dồn về bên nào?','Hai gối đo phản lực trên nộm. M1 ước tính vị trí hợp lực theo một trục. Chưa đo hướng lực trong không gian, áp lực trong lồng ngực hay lưu lượng khí.',pdf(6,'Nguyên lý'))+
   item('Dị vật mắc ở đâu?','Đoạn phim chọn một vị trí minh họa gần cửa vào thanh quản. Cảm biến chạm ở bụng và lưng không xác định được vị trí tắc, mức độ tắc hay việc dị vật đã thoát ra.',link('docs/giai-phau-m1.html','Mặt cắt và nguồn y học'))+
   item('Lực bao nhiêu là đủ?','17 nhịp liên tiếp trên một nộm người lớn chưa xác lập ngưỡng lực sơ cứu. Không suy ra lực cho trẻ em theo cân nặng. Không ép bụng trẻ dưới 1 tuổi.',link('docs/tai-lieu-tham-khao.html#gioi-han-tuoi','Đối chiếu theo lứa tuổi'))+
   item('AI đã chấm kỹ thuật được chưa?','Cảnh báo R09 do quy tắc kiểm tra tín hiệu. Thời gian chạy cây quyết định mẫu chỉ phản ánh tốc độ xử lý. Muốn chấm kỹ thuật cần dữ liệu có nhãn chuyên môn và kiểm thử trên người tập khác.',pdf(10,'Thử nghiệm vi điều khiển'))+
   '</div><p class="rvNote">Bước kiểm chứng tiếp theo là hiệu chuẩn từng kênh, thử tải tại −10, 0 và +10 mm, rồi tháo và gá lại để kiểm tra độ lặp lại. '+pdf(13,'Kế hoạch')+'</p>'
 }
 function update(focus=''){
  const section=state.tab;
  root.querySelectorAll('[data-review-tab]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.reviewTab===section)));
  const body=root.querySelector('.rvBody');
  body.innerHTML={cap:compare,loat:runView,nhip:peak,datluc:bench,saiso:sensitivity,phamvi:scope}[section]();
  if(section==='saiso')trial();
  if(section==='datluc')mountBench();
  if(section==='loat')selectRun(state.one);
  if(focus)root.querySelector(focus)?.focus({preventScroll:true})
 }
 function changeTab(section){
  state.tab=section;
  root.querySelector('.rvSource').textContent=section==='datluc'?
   'Mô hình cơ học · Tải giả định · Không ghi vào số liệu thực nghiệm':
   'Phụ lục IIIa · 21/12/2026 · 17 nhịp trên nộm người lớn · Hai kênh chờ hiệu chuẩn';
  update('[data-review-tab="'+section+'"]');
  dialog.scrollTop=0
 }
 function open(where){
  if(where!=='back')state=initial();
  if(Object.hasOwn(tabs,where))state.tab=where;
  if(where==='loat')state.one=warn.id;
  if(get(where)){state.tab='nhip';state.one=where}
  modal('Kiểm chứng kết quả M1','<section class="rv"><div class="rvTabs" role="group" aria-label="Chọn nội dung kiểm chứng">'+
   Object.entries(tabs).map(([k,title])=>'<button data-review-tab="'+k+'">'+title+'</button>').join('')+
   '</div><div class="rvSource">Phụ lục IIIa · 21/12/2026 · 17 nhịp trên nộm người lớn · Hai kênh chờ hiệu chuẩn</div>'+
   '<div class="rvBody"></div><div class="rvFoot">'+pdf(11,'Bảng 6')+pdf(12,'Phân tích')+link('docs/phuong-phap.html','Phương pháp')+
   link('docs/kiem-chung-m1.pdf','Phiếu A4')+'<a href="data/bang-6.csv" download>'+icon('Download')+' Bảng 6 CSV</a></div></section>','reviewDialog');
  root=dialog.querySelector('.rv');
  changeTab(state.tab);
  root.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return;
   const {reviewTab,limit,read,gain}=b.dataset;
   if(reviewTab)return changeTab(reviewTab);
   const {contact,place,run,runShift}=b.dataset;
   if(run)return selectRun(run);
   if(runShift)return selectRun(rows[rows.indexOf(get(state.one))+(+runShift)]?.id);
   if(contact!==undefined||place!==undefined){
    if(contact!==undefined)state.split=+contact;
    if(place==='reset')Object.assign(state,{split:0,load:52,pos:3});
    else if(place!==undefined)state.pos=+place;
    return positionReadout()
   }
   if(limit){state.limit=+limit;update('[data-limit="'+limit+'"]')}
   if(read){state.one=read;changeTab('nhip')}
   if(gain!==undefined){state.gain=+gain;if(state.gain===5)state.probe='R06';update('[data-gain="'+gain+'"]')}
  });
  root.addEventListener('change',e=>{
   const {rv}=e.target.dataset;
   if(!['skip','opp','pair','one','probe'].includes(rv))return;
   state[rv]=e.target.type==='checkbox'?e.target.checked:e.target.value;
   update('[data-rv="'+rv+'"]')
  });
  root.addEventListener('input',e=>{
   const el=e.target;
   if(el.id==='rvGain'){state.gain=+el.value;trial()}
   if(el.id==='rvPos'||el.id==='rvLoad'){
    state[el.id==='rvPos'?'pos':'load']=+el.value;positionReadout()
   }
  });
  root.addEventListener('keydown',e=>{
   if(!e.target.hasAttribute('data-run')||e.ctrlKey||e.metaKey||e.altKey)return;
   const delta={ArrowUp:-1,ArrowDown:1,Home:-rows.length,End:rows.length}[e.key];
   if(!delta)return;
   e.preventDefault();e.stopPropagation();
   const i=Math.max(0,Math.min(rows.length-1,rows.indexOf(get(state.one))+delta));
   selectRun(rows[i].id,true);
  })
 }
 window.openM1Review=open;
 window.getM1ReviewPairs=()=>({
  cycle,select:id=>{if(cycle.includes(id))state.pair=id},
  label:'Lọc '+(state.opp?'cặp trái dấu':'cả hai hướng')+', chênh ≤ '+state.limit+' N, '+(state.skip?'bỏ R09.':'giữ R09.')
 });
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-review]');if(b)open(b.dataset.review)
 });
 const url=new URL(location.href),section=url.searchParams.get('kiemchung');
 if(section&&!dialog.open){
  url.searchParams.delete('kiemchung');
  if(url.protocol!=='file:')history.replaceState(history.state,'',url);
  open(section)
 }
})();
