'use strict';
// GPT citations can only point to local project files and known contest references.
function validM1Source(ref){
  if(!Array.isArray(ref)||typeof ref[0]!=='string'||typeof ref[1]!=='string')return false;
  const url=ref[1];
  return /^(?:docs|data)\/[a-z0-9_-][a-z0-9_.-]*(?:#page=\d+)?$/i.test(url)||
    /^docs\/the-le\.html#(?:ho-so|khai-bao|an-danh|tieu-chi|van-ban)$/.test(url)||
    /^docs\/quy-dinh\/(?:tra-cuu-tn03|cv-5455|kh-1562|quy-dinh-3195|qd-3195|tt-84)\.pdf(?:#page=\d+)?$/.test(url);
}
// Bridge between the read-only USB snapshots, the archive guide and opt-in GPT.
window.mountM1Chat=({root,log,input,refLink,photoStrip,emphasize,reply,resetGuide})=>{
  const get=s=>root.querySelector(s), snap=()=>M1Beats.snapshot();
  const n=x=>fmt(x), bname=b=>'U'+String(b.id).padStart(2,'0');
  const fold=q=>q.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
  const box=(k,body)=>'<button type="button" data-m1="'+k+'">'+body+'</button>';
  let session=-1,lastIds=[],lastScope='',remote=null,history=[],task=null,verified=false;
  const foot=get('.askFoot small'),btn=get('#askForm button'),footerLocal='Tra cứu trên máy · Nhịp USB và 17 nhịp báo cáo được lưu riêng.';
  foot.textContent=footerLocal;
  get('.askHead p').textContent='Hồ sơ và dữ liệu USB';
  get('.askChat').insertAdjacentHTML('afterbegin','<section class="m1Strip" aria-label="Nguồn dữ liệu"><div class="m1Tools">'+
   '<button type="button" id="m1Port" data-m1="connect">'+icon('Activity')+'<span>Kết nối USB</span></button>'+
   '<button type="button" id="m1BeatSummary" data-m1="history" aria-haspopup="dialog"></button>'+
   '<button type="button" data-m1="setup" id="m1Mode" aria-haspopup="dialog">'+icon('Compass')+'<span>Bật GPT</span></button></div>'+
   '<div id="m1Now" hidden></div></section>');
  const summary=get('#m1BeatSummary'),now=get('#m1Now');
  const modal=document.createElement('dialog');modal.id='m1Options';modal.setAttribute('aria-labelledby','m1OptionTitle');document.body.append(modal);
  const inside=s=>modal.querySelector(s);
  function dialogPanel(title,body){
    modal.innerHTML='<div class="m1Top"><h3 id="m1OptionTitle">'+title+'</h3><button type="button" data-m1="close" aria-label="Đóng">'+icon('X')+'</button></div><div class="m1Inside">'+body+'</div>';
    modal.showModal()
  }
  function renderState(s=snap()){
    const usb=s.source==='usb',b=s.beats.at(-1);
    if(session!==s.session){
      session=s.session;lastIds=[];lastScope='';history=[];cancel();
      if(modal.open&&inside('.m1History'))modal.close();
    }
    const label=usb?(s.active?(s.status==='stale'?'Mất mẫu':'USB đang đo'):'USB đã dừng'):'Kết nối USB';
    get('#m1Port span').textContent=label;
    get('#m1Port').classList.toggle('isActive',usb&&s.active&&s.status!=='stale');
    summary.textContent=b?bname(b)+' · '+n(b.peak)+' N  ›':usb?'Đã ghi 0 nhịp ›':s.source==='idle'?'Xem cách đo ›':'Nguồn phát lại ›';
    summary.title='Xem từng nhịp USB và cách tách nhịp';
    const review=document.getElementById('m1Review');
    if(review){
      review.hidden=!usb;
      if(usb){
        const note=b?(b.f1==null?'Chỉ có tổng lực.':b.e==null?'Kiểm tra hai kênh trước khi tính độ lệch.':Math.abs(b.e)<.005?'Tải hai bên gần bằng nhau.':'Lực dồn sang '+(b.e>0?'phải':'trái')+' tại đỉnh. Độ lệch quy đổi '+signed(b.e)+' mm.'):'';
        if(!review.firstChild)review.innerHTML='<div><strong></strong><span></span></div><button type="button" class="small" data-ask data-usb-recent>Hỏi về nhịp ép</button>';
        review.querySelector('strong').textContent=b?'Nhịp USB '+bname(b)+'  ·  '+n(b.peak)+' N':'Tách nhịp USB';
        review.querySelector('span').textContent=(b?note+' '+(b.warnings[0]||''):'')+(b&&s.status==='ready'?'':' '+s.note);
      }
    }
    now.hidden=!usb;
    if(usb){
      const side=b?.e==null?'':Math.abs(b.e)<.005?' · Gần tâm':' · '+(b.e>0?'Phải ':'Trái ')+n(Math.abs(b.e))+' mm';
      const info=b?((b.f1==null?'Chỉ tổng lực':'Trái '+n(b.f1)+' N · Phải '+n(b.f2)+' N')+side):'';
      const live=s.status==='ready'&&b?info:s.note;
      now.innerHTML='<span>'+text(live)+(b?.warnings.length?' · Có cảnh báo':'')+'</span>'+(b?box('last','Giải thích '+bname(b)):'')
    }
  }
  function noBeat(s){
    if(s.source!=='usb')return ({sample:'Bạn đang xem 17 đỉnh lưu trong báo cáo.',file:'Bạn đang phát lại một tệp CSV.',viewer:'Bạn đang nhận dữ liệu từ máy khác.'}[s.source]||'Chưa có phiên USB.')+' Hãy kết nối M1 qua USB trên máy tính này để phân tích nhịp mới.';
    if(s.status==='stopped')return 'Phiên USB đã dừng trước khi ghi được một nhịp hoàn chỉnh. Hãy kết nối lại, giữ tấm ép không tải rồi ép và nhả trên nộm.';
    return (s.note||'Hãy giữ tấm ép không tải rồi ép và nhả trên nộm.')+' Chưa có nhịp hoàn chỉnh để phân tích.'
  }
  function historyPanel(){
    const s=snap();
    const list=s.beats.slice().reverse().map(b=>'<button type="button" data-pick="'+b.id+'"><b>'+bname(b)+'</b><span>'+n(b.peak)+' N</span><span>'+(b.e==null?'Thiếu độ lệch':signed(b.e)+' mm')+(b.warnings.length?' · ⚠':'')+'</span>'+icon('ChevronRight')+'</button>').join('');
    dialogPanel('Nhịp ép từ USB','<div class="m1History"><p>'+(list?'Phiên USB '+s.session+' · '+s.count+' nhịp hoàn chỉnh. Chọn một nhịp để phân tích trên máy. Danh sách được chụp khi mở cửa sổ này.':text(noBeat(s)))+'</p>'+
      (list?'<div class="beatList">'+list+'</div>'+ (s.beats.length>1?box('compare','So sánh hai nhịp mới nhất lúc bấm'):''):'')+
      (s.source==='usb'&&s.active?box('connect','Về trạm đo'):box('connect','Mở kết nối USB'))+
      '<p class="m1Hint">Trên máy tính, dùng Chrome hoặc Edge và cáp USB truyền dữ liệu. Chọn tốc độ của bo mạch. Bỏ tay khỏi tấm ép, kiểm tra trừ bì rồi ép và nhả trên nộm.</p>'+
      '<p>Trình duyệt giữ tối đa 100 nhịp gần nhất. Khi đổi nguồn hoặc tải lại trang, danh sách này sẽ mất. Hãy lưu CSV ở trạm đo trước khi đổi nguồn.</p>'+
      '<p>Ứng viên bị bỏ qua '+s.rejected+' · Lỗi bản tin '+s.invalid+' · Gián đoạn '+s.gaps+'.</p>'+
      '<a href="docs/gpt-usb.html#tach-nhip" target="_blank" rel="noopener">Cách tách nhịp và giới hạn</a></div>')
  }
  function optPanel(){
    const endpoint=remote?.url||'http://127.0.0.1:8787';
    const active=remote?'<p class="m1Hint">'+text(remote.model)+' · '+(verified?'GPT đã trả lời trong phiên này.':'Đã kết nối máy chủ. Chưa có phản hồi GPT.')+'</p>'+box('off','Tắt GPT và xóa ngữ cảnh trên máy'):'';
    dialogPanel('Kết nối GPT',active+'<p>Chế độ mặc định tra cứu trên thiết bị. Khi bật GPT, câu hỏi về hồ sơ và tối đa 4 lượt GPT trước sẽ đi qua máy chủ đã chọn đến OpenAI. Có thể phát sinh phí API.</p>'+
      '<form id="m1Enable"><label>Máy chủ do bạn tin cậy<input name="url" value="'+text(endpoint)+'" type="url" required autocomplete="off"></label>'+
      '<label>Mã kết nối M1<input name="access" type="password" minlength="16" maxlength="200" autocomplete="off" required placeholder="Mã do máy chủ M1 cấp"></label>'+
      '<p class="m1Hint">Không nhập khóa OpenAI tại đây. Không gửi tên học sinh, bệnh án hoặc thông tin cá nhân.</p>'+
      '<p>Nhịp USB được phân tích trên máy. Chỉ khi bạn bấm gửi đúng mã nhịp, GPT mới nhận câu hỏi và tóm tắt nhịp đó.</p>'+
      '<div role="status" id="m1Connection"></div><button class="m1Confirm" type="submit">Kết nối và bật GPT</button></form>'+
      '<a target="_blank" rel="noopener" href="docs/gpt-usb.html">Cách lấy mã và chạy máy chủ GPT</a>');
    inside('#m1Enable').onsubmit=enable;
  }
  const codes={code:'Mã kết nối M1 chưa đúng.',setup:'Máy chủ chưa được cấu hình khóa hoặc mã truy cập.',rate:'Máy chủ đang bận. Thử lại sau một phút.',quota:'OpenAI đang giới hạn yêu cầu. Hãy kiểm tra hạn mức API.',api_key:'Máy chủ cần kiểm tra quyền truy cập API OpenAI.',input:'Hãy rút gọn câu hỏi và bỏ thông tin bí mật.',timeout:'GPT chưa phản hồi kịp.',origin:'Máy chủ chưa cho phép tên miền này.',upstream:'Máy chủ chưa nhận được câu trả lời hợp lệ từ OpenAI.',incomplete:'GPT chưa trả lời xong. Hãy thử câu hỏi ngắn hơn.'};
  async function post(config,path,payload,signal){
    const result=await fetch(config.url+path,{method:'POST',redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal,
      headers:{'Authorization':'Bearer '+config.code,'Content-Type':'application/json'},body:JSON.stringify(payload)});
    const data=await result.json();
    if(!result.ok)throw Error(codes[data.error]?data.error:'upstream');
    return data
  }
  function modeChanged(){
    cancel();history=[];verified=false;
    get('#m1Mode span').textContent=remote?'GPT bật':'Bật GPT';get('#m1Mode').classList.toggle('isActive',!!remote);
    foot.textContent=remote?'GPT · USB chỉ gửi khi bạn chọn mã nhịp · Kiểm tra lại số liệu gốc':footerLocal;
  }
  async function enable(e){
    e.preventDefault();
    const form=e.currentTarget,el=inside('#m1Connection'),button=form.querySelector('button');
    const code=form.elements.access.value.trim();
    if(/^sk-|^bearer /i.test(code)||/[\s\x00-\x1f]/.test(code)){form.elements.access.value='';el.textContent='Dùng mã kết nối M1 do máy chủ cấp, không dùng khóa API.';return}
    let url;
    try{
      const u=new URL(form.elements.url.value);
      if(u.username||u.password||u.pathname!=='/'||u.search||u.hash||u.hostname==='api.openai.com'||
        (u.protocol!=='https:'&&!['http://127.0.0.1:8787','http://localhost:8787'].includes(u.origin)))throw Error();
      url=u.origin
    }catch{el.textContent='Nhập địa chỉ gốc HTTPS hoặc http://127.0.0.1:8787';return}
    button.disabled=true;el.textContent='Đang kiểm tra máy chủ M1…';
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),9000);
    try{
      const c={url,code},r=await post(c,'/health',{},controller.signal);
      if(!r.ready||typeof r.model!=='string')throw Error('setup');
      if(!modal.open||!el.isConnected)return;
      remote={...c,model:r.model};modeChanged();modal.close();
      foot.textContent='Đã nối máy chủ · Gửi câu hỏi để thử GPT · USB chỉ gửi khi bạn chọn mã nhịp';
    }catch(err){el.textContent=codes[err.message]||'Chưa kết nối được. Hãy khởi động máy chủ, cho phép truy cập mạng cục bộ hoặc mở địa chỉ trên máy trình chiếu.'}
    finally{button.disabled=false;clearTimeout(timer)}
  }
  modal.addEventListener('close',()=>{if(!modal.open)modal.replaceChildren()});
  modal.addEventListener('keydown',e=>e.stopPropagation());
  function cancel(){
    if(task){const old=task;task=null;old.abort.abort();old.slot.textContent='Đã dừng yêu cầu GPT.'}
    btn.disabled=false;input.readOnly=false;
  }
  function clear(){
    cancel();lastIds=[];lastScope='';history=[];
  }
  function create(query){
    get('#askMatches').hidden=true;input.value='';get('.askSide').classList.remove('expanded');
    if(!log.querySelector('.askExchange'))log.replaceChildren();
    if(log.childElementCount>=30)log.firstElementChild.remove();
    const m=document.createElement('div');m.className='askExchange';
    m.innerHTML='<div class="askUser">'+text(query)+'</div>';log.append(m);
    return m
  }
  function locate(m){log.scrollTop=m.offsetTop-10}
  function selected(q,s){
    if(/\b(the le|quy che|du thi|khai bao|cong nghe so|ho so|han nop|giam khao|tieu chi cham|nhat ky nghien cuu|poster|an danh|thong tu|cong van)\b/.test(q))return null;
    if(/\br\s*\d+|bang 6|bang 7|17 nhip|bao cao|phu luc|lo do cu/.test(q))return null;
    const usb=/vua (nay|roi)|dang ep|nhip ep (nay|hien tai)|nhung nhip gan day|nhat ky usb|luc ep (nay|vua|gan nhat)|\bu\s*\d+\b|nhip (ep )?(vua|moi|nay|gan nhat|cuoi|dang|truoc|dau)|vua (do|ep|an|ghi|xong)|lan (ep |an |do )?(vua|nay|moi|truoc)|phien (usb|nay|do hien tai)|so lieu (hien tai|dang do|truc tiep)|luc (vua|hien tai|dang|bay gio)|du lieu (dang do|truc tiep|vua|hien tai)|phan tich (du lieu |luc )?usb|nhip usb/.test(q);
    const context=lastScope==='usb'&&/^(con |vay )?(vi sao|tai sao|giai thich|lay tu dau|minh chung|so nay|no |so voi|canh bao|tinh |ben |lech |bao nhieu|y nghia|nhip |so sanh|luc |trai hay|kenh |nhieu hon|dung hay|de hieu|noi ro|nguon|ket qua)/.test(q);
    if(/(cach|lam sao|huong dan|thu tuc|khong the|loi|khong).*(ket noi|cam usb)|ket noi (m1|usb|may)|chon (cong|baud)/.test(q))return null;
    if(!usb&&!context&&!(s.source==='usb'&&/tren may|phien nay|vua nay|luc ep bao nhieu|nghieng ben nao|nhip (so |thu )?\d+|phan tich|ket qua do|do lech bao nhieu|may nhip|bao nhieu nhip|so sanh hai nhip|hai nhip gan nhat/.test(q)))return null;
    let ids=[...q.matchAll(/\b(?:u\s*|nhip (?:usb |so |thu )?)(\d+)\b/g)].map(m=>+m[1]);
    const pair=q.match(/\bnhip (?:so |thu |usb )?(\d+) (?:va|voi|vs|so voi) (?:so |thu )?(\d+)\b/);
    if(ids.length===1&&pair)ids.push(+pair[2]);
    if(ids.length>2)return [];
    const prev=/nhip (ep )?truoc|lan (ep )?truoc/.test(q),compare=/so sanh|so voi|chenh|khac nhau|hai nhip|2 nhip/.test(q);
    if(!ids.length&&context&&!usb&&!compare&&lastIds.length)ids=lastIds.slice();
    if(compare&&ids.length<2){
      const second=ids[0]||(prev&&lastIds.length?lastIds.at(-1):s.count);
      ids=[second-1,second]
    }else if(!ids.length)ids=[prev?s.count-1:s.count];
    const list=ids.map(id=>s.beats.find(b=>b.id===id));return list.every(Boolean)?list:[]
  }
  function one(b){
    const dual=b.f1!==null&&b.f2!==null,offset=b.e!=null;
    const side=offset?(Math.abs(b.e)<.005?'gần tâm':n(Math.abs(b.e))+' mm về '+(b.e>0?'phải':'trái')):'';
    const total='<div class="beatHeader"><b>'+bname(b)+' · Đỉnh tổng lực</b><strong>'+n(b.peak)+' N</strong></div>';
    const info=offset?'<div class="askBar"><i style="width:'+(b.f1/(b.f1+b.f2)*100)+'%"></i></div>':'';
    const split=dual?'<div class="beatSide"><span>Trái '+n(b.f1)+' N</span><span>Phải '+n(b.f2)+' N</span></div>':'';
    const reason=offset?'Vị trí hợp lực quy đổi '+side+'. '+(Math.abs(b.e)<.005?'Hai bên gần bằng nhau.':'Gối '+(b.e>0?'phải':'trái')+' nhận nhiều lực hơn tại đỉnh.'):
      dual?'Chưa đủ căn cứ tính độ lệch tại đỉnh.':'Máy chỉ gửi tổng lực. Chưa thể xác định lực từng bên hoặc độ lệch.';
    return '<div class="usbResult">'+total+info+split+'</div><p>'+text(reason)+'</p>'+
     b.warnings.map(w=>'<p class="beatWarning">'+text(w)+'</p>').join('')+
     '<details><summary>Thời điểm và cách tính '+bname(b)+'</summary><p>Bắt đầu '+n(b.start)+' ms · Đỉnh '+n(b.t)+' ms · Nhả '+n(b.end)+' ms theo đồng hồ máy. Khoảng ép quan sát được '+n(b.end-b.start)+' ms.</p>'+
     (offset?'<p>Hai gối cách tâm 13 mm. Từ hai lực cùng thời điểm, eₓ = 13 × ('+n(b.f2)+' − '+n(b.f1)+') / ('+n(b.f2)+' + '+n(b.f1)+') ≈ '+signed(b.e)+' mm. Phép tính dùng số trước khi làm tròn.</p>':'')+'</details>'
  }
  function localBeats(m,s,beats){
    const [a,b]=beats;
    const compare=b?'<p>'+bname(b)+' có tổng lực đỉnh '+(a.peak===b.peak?'bằng '+bname(a):(b.peak>a.peak?'cao hơn ':'thấp hơn ')+bname(a)+' khoảng '+n(Math.abs(b.peak-a.peak))+' N')+'. '+(a.e!=null&&b.e!=null?'Hai vị trí hợp lực cách nhau '+n(Math.abs(a.e-b.e))+' mm.':'')+'</p>':'';
    const state=s.status==='stale'?'Mất mẫu · nhịp cuối đã lưu':s.active?'Đã ghi':'Phiên đã dừng';
    const content=a?compare+beats.map(one).join('')+
      '<p class="m1Hint">Nguồn số đo là phiên USB '+s.session+' trên máy này. Chỉ mô tả lực quan sát trên nộm. Chưa thể kết luận về vị trí tay, độ an toàn hay kỹ năng.</p>'+
      '<div class="askRefs">'+refLink(['Cách tách nhịp','docs/gpt-usb.html#tach-nhip'])+(a.e!=null?refLink(['Công thức · IIIa','docs/bao-cao.pdf#page=6']):'')+'</div>':
      '<p>'+text(s.beats.length?'Chưa có mã nhịp này trong danh sách giữ lại. Hãy chọn một hoặc hai nhịp đã ghi.':noBeat(s))+'</p>';
    m.insertAdjacentHTML('beforeend','<article data-answer="usb"><div class="askTag">USB · '+(a?state+' · '+s.count+' nhịp':'Chưa có nhịp phù hợp')+'</div>'+content+'</article>'+
     '<div class="askDeep">'+box('history','Xem nhịp USB')+(s.beats.length>=2?box('compare','So sánh 2 nhịp cuối'):'')+box('connect',s.source==='usb'?'Trạm đo':'Kết nối USB')+'</div>');
  }

  async function generate(m,q,beats,archive){
    const slot=document.createElement('article');slot.className='gptReply';slot.dataset.answer='gpt';
    slot.innerHTML='<div class="askTag">Đang chờ GPT… '+box('cancel','Dừng')+'</div>';m.append(slot);
    const ticket={abort:new AbortController(),slot};task=ticket;btn.disabled=true;input.readOnly=true;
    const timer=setTimeout(()=>ticket.abort.abort(),36000);
    const scope=beats?'usb':'archive',data={question:q,history:history.filter(h=>h.scope===scope).map(({q,a})=>({q,a}))};
    if(beats){
      data.share=true;data.usb=beats.map(({id,peak,t,f1,f2,e,warnings})=>({id,peak,t,f1,f2,e,warnings}));
      // New measurements always replace older USB answers. Do not recycle old numeric results.
      data.history=[];
    }
    try{
      const r=await post(remote,'/ask',data,ticket.abort.signal);
      if(task!==ticket)return;
      if(!r.answer||typeof r.answer!=='string'||!Array.isArray(r.refs))throw Error('upstream');
      const refs=r.refs.filter(validM1Source).slice(0,3);
      slot.innerHTML='<div class="askTag">GPT · '+text(remote.model)+(beats?' · '+beats.map(bname).join(' / '):' · Hồ sơ TN03')+'</div>'+
       '<p class="gptText">'+emphasize(r.answer)+'</p><div class="askRefs"><b>Đối chiếu</b>'+refs.map(x=>refLink(x)).join('')+(!refs.length?refLink(['Xem hồ sơ','#tai-lieu']):'')+'</div>'+
       (beats?photoStrip(['z04','z07']):archive?.images?photoStrip(archive.images):'')+
       '<small>GPT có thể nhầm. Kiểm tra số đo và nguồn trước khi sử dụng.</small>';
      if(r.next&&typeof r.next==='string'&&r.next.length<=300){
        const ask=document.createElement('button');ask.type='button';ask.className='m1Next';ask.textContent=r.next;
        ask.onclick=()=>{input.value=r.next;input.focus()};slot.append(ask);
      }
      if(!beats)history=[...history,{q,a:r.answer.slice(0,1300),scope}].slice(-4);
      verified=true;foot.textContent='GPT · USB chỉ gửi khi bạn chọn mã nhịp · Kiểm tra lại số liệu gốc';
    }catch(err){
      if(task!==ticket)return;
      const reason=err.name==='AbortError'?codes.timeout:codes[err.message]||'Mất kết nối với máy chủ M1.';
      slot.dataset.answer='fallback';slot.innerHTML='<p class="beatWarning">'+text(reason)+' '+(beats?'Vẫn xem được kết quả USB trên máy.':'Dưới đây là kết quả tra cứu trên máy.')+'</p>';
      if(!beats){
        if(archive){
          slot.insertAdjacentHTML('beforeend','<div class="askTag">TRA CỨU TRÊN MÁY</div><p>'+emphasize(archive.answer)+'</p>'+ (archive.images?photoStrip(archive.images):'')+'<div class="askRefs">'+archive.refs.map(r=>refLink(r)).join('')+'</div>');
        }else slot.insertAdjacentHTML('beforeend','<p>Hồ sơ chưa đủ thông tin cho câu hỏi này. Bạn có thể chọn câu gợi ý theo chủ đề.</p>');
      }
    }finally{
      clearTimeout(timer);
      if(task===ticket){task=null;btn.disabled=false;input.readOnly=false;if(innerWidth>740)input.focus({preventScroll:true})}
    }
  }
  function handle(query,local){
    if(task)return true;
    const q=fold(query),s=snap(),picked=selected(q,s);
    if(/sk-(?:proj-)?[a-z0-9_-]{12,}/i.test(query)||remote&&query.includes(remote.code)){
      const m=create('Đã ẩn nội dung nhạy cảm');m.insertAdjacentHTML('beforeend','<p>Không gửi khóa hoặc mã kết nối vào cuộc trò chuyện. Hãy đặt lại câu hỏi.</p>');locate(m);return true;
    }
    if(/\b(quet loi|kiem tra loi|thieu dien|khong du dien|dien ap|mat nguon|sut ap|dien yeu|nguon yeu|brownout|chay (chip|bo|mach)|mui khet|bo nong|qua nhiet|co khoi|thieu day|long giac|t(uo|o)t giac|chua cam|dut day|ho mach)\b/.test(q)){
      const m=create(query),state=Live.health.snapshot(),hazard=state.danger||/chay|khet|nong|nhiet|khoi/.test(q);
      const signal=state.alerts.map(a=>a.summary).join(' ');
      const lead=signal||(!state.active?'Chưa có phiên USB trực tiếp.':'Chưa có cảnh báo trong dữ liệu nhận được.');
      const power=state.voltage?'VDD33 '+M1Faults.mvText(state.voltage.mv)+(state.voltage.stale?' (số đo cũ).':'.'):'Chưa nhận được số đo VDD33.';
      const note=hazard?'Nếu đang nóng bất thường, có khói hoặc mùi khét, dừng sử dụng ngay. Không chạm vào bo. Chỉ ngắt nguồn nếu an toàn. Nếu có khói hoặc lửa, rời nơi nguy hiểm và gọi 114 tại Việt Nam. Không cấp điện thử lại trước khi kỹ thuật viên xác nhận an toàn.':
       power+' Mất dữ liệu USB có thể do cáp, nguồn hoặc chương trình. Dữ liệu lực không xác định được giắc nào tuột hay chip nào cháy. Xem vùng cần kiểm tra trên mô hình sau khi ngắt nguồn.';
      resetGuide();lastScope='';lastIds=[];
      m.insertAdjacentHTML('beforeend','<div class="askTag">Kiểm tra M1 · Trên máy</div><p>'+text(lead)+'</p><p>'+text(note)+'</p><div class="actions">'+box('fault','Khoanh vùng trên M1 3D')+'<a href="docs/kiem-tra-loi.html" target="_blank" rel="noopener">Xem căn cứ</a></div>');locate(m);return true
    }
    if(!picked&&!remote){lastScope='archive';lastIds=[];return false}
    const m=create(query);
    if(picked){
      resetGuide();lastScope='usb';lastIds=picked.map(b=>b.id);localBeats(m,s,picked);
      if(remote&&picked.length){
        const send=document.createElement('button'),config=remote;
        const refused=picked.some(b=>b.f1!=null&&Math.abs(b.f1+b.f2-b.peak)>.020001);
        const names=picked.map(bname).join(' và ');
        send.type='button';send.className='sendBeat';
        send.textContent=refused?'Có sai khác ở đỉnh. Chỉ phân tích trên máy.':'Gửi '+names+' cho GPT';
        send.disabled=refused;
        send.addEventListener('click',()=>{
          if(task)return;
          if(remote!==config||session!==s.session||picked.some(b=>!snap().beats.some(b2=>b===b2))){
            send.textContent='Phiên đã đổi. Hãy chọn lại nhịp.';send.disabled=true;return
          }
          send.remove();generate(m,query,picked,null);m.querySelector('.gptReply').scrollIntoView({block:'nearest'});
        });
        const sharing=document.createElement('div');sharing.className='usbShare';
        if(!refused)sharing.textContent='Chỉ gửi câu hỏi này, mốc đỉnh, số đo và cảnh báo của '+names+'.';
        sharing.append(send);m.append(sharing);
      }
    }else{
      lastScope='archive';lastIds=[];generate(m,query,null,local());
    }
    locate(m);return true;
  }
  function controls(e){
    const el=e.target.closest('[data-m1],[data-pick]');if(!el)return;
    e.stopPropagation();e.preventDefault();
    const k=el.dataset.m1;
    if(k==='fault'){modal.close();root.close();M1FaultPanel.open();return}
    if(k==='history'){historyPanel();return}
    if(k==='setup'){optPanel();return}
    if(k==='close'){modal.close();return}
    if(k==='off'){remote=null;modeChanged();modal.close();return}
    if(k==='cancel'){cancel();return}
    if(k==='connect'){
      modal.close();root.close();toStation();
      const s=snap();if(!s.active)Live.openUSB();
      return
    }
    if(task)return;
    if(el.dataset.pick||k==='last'||k==='compare'){
      modal.close();
      const s=snap(),last=s.beats.at(-1);
      const id=el.dataset.pick||last?.id;
      reply(k==='compare'?'So sánh hai nhịp USB cuối':'Phân tích nhịp USB U'+String(id).padStart(2,'0'));
    }
  }
  root.addEventListener('click',controls,true);modal.addEventListener('click',controls);
  window.addEventListener('m1beats',ev=>renderState(ev.detail));
  window.addEventListener('m1mounted',()=>renderState());
  window.addEventListener('click',e=>{
    if(e.target.closest('[data-usb-recent]')&&root.open&&!task)reply('Phân tích nhịp vừa rồi');
  });
  renderState();
  return {handle,clear,archive:()=>{lastScope='archive';lastIds=[];cancel()},get online(){return !!remote}};
};

