// December two-support model. Keep original rounded table values separate.
(()=>{
 const rows=window.SAMPLE_TN03.rows;
 const dec=(v,n=2)=>v.toLocaleString('vi-VN',{minimumFractionDigits:n,maximumFractionDigits:n});
 const panel=document.createElement('dialog');
 panel.id='m1EvidenceLab';panel.setAttribute('aria-labelledby','rvTitle');
 panel.innerHTML=`<div class="rvHead"><div><small>TN03　/　M1 · THÁNG 12/2026</small><h2 id="rvTitle">Cơ học và giải phẫu</h2></div><button aria-label="Đóng giải thích" data-dismiss>×</button></div>
 <div class="rvSwitch"><button data-page="0">Cân bằng lực</button><button data-page="1">Đường thở và nuốt</button></div>
 <section class="rvBody"><div>
 <label>Chọn nhịp từ Bảng 6　<select aria-label="Nhịp khảo sát">${rows.map((r,i)=>'<option value="'+i+'">'+r.id+'</option>').join('')}</select></label>
 <div class="rvPlot"></div>
 <p>Sơ đồ quy ước, không theo tỉ lệ hình học. Xét lực tác dụng lên tấm ép. Mũi tên hướng lên là phản lực của gối lên tấm. Mũi tên hướng xuống trong mô hình so sánh biểu diễn tải tấm truyền xuống từng gối.</p>
 </div><div><h3>Từ hai gối đo đến hợp lực</h3><div class="rvMath" aria-live="polite"></div>
 <p><b>Giả thiết.</b> Tấm cứng, gần cân bằng tại thời điểm xét. Giả sử đã trừ bì, bỏ qua quán tính, ma sát và tải qua các liên kết khác. Hai phản lực song song, cách tâm 13 mm mỗi bên.</p>
 <p class="rvLimit">eₓ là độ lệch ngang tương đương trên trục hai gối. Hai tải đối xứng và một tải ở tâm có thể cùng cho eₓ = 0. Không suy ra vị trí bàn tay, góc ép hay áp suất trong đường thở. Khi tổng lực gần 0, phép chia rất nhạy với nhiễu.</p>
 <a target="_blank" rel="noopener" href="docs/phuong-phap.html#2-cách-suy-ra-vị-trí-hợp-lực">Phương pháp tính ↗</a>　<a href="docs/bao-cao.pdf#page=11" target="_blank" rel="noopener">Bảng 6 ↗</a></div></section>
 <section class="rvBody" hidden><div><div class="rvStates"></div>
 <div class="rvSlice"><img width="576" height="560" alt=""><i></i></div>
 <p class="rvKey"></p></div>
 <div><h3 id="rvName"></h3><p class="rvText"></p>
 <p><b>Phân biệt hai đường.</b> Khí đi qua thanh quản vào khí quản. Thức ăn qua hầu vào thực quản ở phía sau. Cửa vào thanh quản nằm cao hơn thanh môn, nơi có hai nếp thanh âm.</p>
 <p class="rvLimit"><b>Giới hạn của M1.</b> Ép bụng có thể làm tăng áp suất trong lồng ngực. Mức tăng phụ thuộc vào điều kiện thực hiện. M1 đo lực trên nộm, không đo áp suất hay lưu lượng khí. Chuyển động của dị vật là kịch bản dựng sẵn. Không dùng số đo để dự đoán khả năng khai thông đường thở hay suy ra lực an toàn cho người.</p>
 <a href="docs/giai-phau-m1.html#doi-chieu" target="_blank" rel="noopener">Tra mốc giải phẫu ↗</a>　<a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC2597750/" target="_blank" rel="noopener">Matsuo &amp; Palmer, 2008 ↗</a>　<a href="docs/giai-phau-m1.html#nguon" target="_blank" rel="noopener">Nguồn y khoa ↗</a>　<a target="_blank" rel="noopener" href="https://pubmed.ncbi.nlm.nih.gov/28404809/">Pavitt và cộng sự, 2017 ↗</a>
 </div></section>`;
 document.body.append(panel);
 const get=s=>panel.querySelector(s),all=s=>[...panel.querySelectorAll(s)],select=get('select');
 function calculate(){
  const r=rows[+select.value],sum=r.f1+r.f2,m=13*(r.f2-r.f1),x=m/sum,c=240+x*12;
  const arrow=(a,b,end,color)=>`<path stroke="${color}" stroke-width="5" d="M${a} ${b}V${end}"/><path fill="${color}" d="M${a-9} ${end}h18l-9 ${b>end?-8:8}Z"/>`;
  get('.rvPlot').innerHTML=`<svg viewBox="0 0 480 300" role="img" aria-label="Tấm ép chịu tải xuống tại e x và hai phản lực hướng lên, chiều dương sang phải">
   <g fill="#effaff" text-anchor="middle" font-size="16" font-weight="600">
   <text x="240" y="25">Tải quy đổi · ${dec(sum)} N</text>
   <path d="M240 38V232" stroke="#a7bdcc" stroke-dasharray="4 4"/>
   <rect x="38" y="125" width="404" height="18" rx="5" fill="#a4c4d7"/>
   ${arrow(c,117-sum*.79,117,'#f7fcff')}
   ${arrow(84,151+r.f1*.79,151,'#ffbb5f')}${arrow(396,151+r.f2*.79,151,'#53f0d6')}
   <text x="84" y="224" fill="#ffcd89">F₁ · ${dec(r.f1)} N</text><text x="396" y="224" fill="#53f0d6">F₂ · ${dec(r.f2)} N</text>
   <path d="M84 234v14m156-14v14m156-14v14M84 241h312" stroke="#b5ccdc"/>
   <text x="84" y="270">−13 mm</text><text x="240" y="270">O</text><text x="396" y="270">+13 mm</text>
   <text x="240" y="292" font-size="13">Trục x · chiều dương sang phải →</text></g></svg>`;
  get('.rvMath').innerHTML=`<b>F = F₁ + F₂ = ${dec(sum)} N</b>
  <span>Mômen của hai phản lực quanh O, quy ước ngược chiều kim đồng hồ là dương</span><b>M = 13 × (F₂ − F₁) = ${dec(m)} N·mm</b>
  <b>M − F × eₓ = 0</b><b>eₓ = M / F = ${x>0?'+':''}${dec(x)} mm</b>
  <span>${r.id} · Bảng 6 ghi ${dec(r.total)} N và ${dec(r.e)} mm. ${Math.abs(sum-r.total)>.005?'Tổng từ hai số hiển thị chênh 0,01 N. Giữ nguyên số báo cáo.':''}</span>`;
 }
 const states=[
 ['Thở','hau-tho',309,445,'Khí quản','Khi thở, đường dẫn khí mở. Khí quản nằm trước thực quản. Các vòng sụn giúp duy trì lòng khí quản.'],
 ['Nuốt','hau-nuot',277,302,'Nắp thanh môn','Trong pha hầu, thanh quản nâng lên và ra trước, các nếp thanh âm khép lại và nắp thanh môn gập xuống. Nhiều cơ chế phối hợp để bảo vệ đường thở.'],
 ['Thức ăn','hau-xuong',365,436,'Viên thức ăn vào thực quản','Thức ăn đi qua hầu, vòng hai bên cửa vào thanh quản rồi vào thực quản. Hình chiếu nghiêng không cho thấy đầy đủ hai đường đi bên.'],
 ['Tắc một phần','hau-khe',316,307,'Dị vật còn chừa khe','Dị vật che một phần cửa vào thanh quản. Nếu còn đủ luồng khí, người bị hóc có thể ho. Không thể định lượng luồng khí từ diện tích khe trên hình.'],
 ['Tắc hoàn toàn','3d/m1-giai-phau',299,310,'Dị vật bít cửa vào thanh quản','Ở tình huống minh họa này, dị vật nằm tại cửa vào thanh quản. Khí quản phía dưới có thể vẫn mở nhưng dòng khí qua chỗ tắc bị chặn. Đây là một vị trí tắc có thể gặp.']
 ];
 const buttons=get('.rvStates');
 buttons.innerHTML=states.map(s=>'<button>'+s[0]+'</button>').join('');
 function slice(i){
  const [,file,x,y,name,note]=states[i];
  const img=get('img');img.src='media/'+file+'.webp?v=nap45';img.alt='Mặt cắt dọc vùng đầu cổ. '+name;
  const ring=get('.rvSlice i');ring.style.left=x/576*100+'%';ring.style.top=y/560*100+'%';
  get('.rvKey').textContent='Trước ←   Mặt cắt dọc minh họa   → Sau';
  get('#rvName').textContent=name;get('.rvText').textContent=note;
  all('.rvStates button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 }
 function page(i){
  all('.rvBody').forEach((s,j)=>s.hidden=i!==j);
  all('[data-page]').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  if(i===1&&!get('img').hasAttribute('src'))slice(0);
  panel.scrollTop=0;
 }
 select.onchange=calculate;
 all('[data-page]').forEach((b,i)=>b.onclick=()=>page(i));
 all('.rvStates button').forEach((b,i)=>b.onclick=()=>slice(i));
 get('[data-dismiss]').onclick=()=>panel.close();
 function show(i,id){
  select.value=String(Math.max(0,rows.findIndex(r=>r.id===id)));
  calculate();if(i===1)slice(4);page(i);panel.showModal();
 }
 document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-review-m1]');if(!btn)return;
  show(+btn.dataset.reviewM1,btn.closest('#duoM1')?rows[+document.querySelector('#duoM1 select').value].id:btn.dataset.peak||'R03');
 });
 window.addEventListener('hashchange',()=>panel.close());
 const deep=new URLSearchParams(location.search).get('giaithich');
 if(['co-hoc','giai-phau'].includes(deep))show(deep==='co-hoc'?0:1,'R03');
})();
