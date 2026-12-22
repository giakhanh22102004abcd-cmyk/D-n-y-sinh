// Reviews remain in this dialog until the reader chooses how to share them.
(() => {
 if(new URLSearchParams(location.search).get('gk')==='1'){
   window.addEventListener('load',()=>requestAnimationFrame(()=>{
     document.querySelector('.gkCredit').scrollIntoView({block:'center'});
   }),{once:true});
 }
 const topics=['Tổng thể website','Mô phỏng trên nộm','Mô hình 3D và dây mạch','Số liệu và kết nối USB','Video thuyết minh','Hỏi về M1','Tài liệu'];
 const ratings=['Rất khó','Khó','Bình thường','Dễ','Rất dễ'];
 document.getElementById('gkReview').addEventListener('click',()=>{
   modal('Đánh giá website M1',
    '<form><label>Phần bạn muốn góp ý<select name="topic">'+topics.map(t=>'<option>'+t+'</option>').join('')+'</select></label>'+
    '<fieldset><legend>Bạn thấy phần này dễ sử dụng đến mức nào?</legend><div class="scores">'+
    ratings.map((r,i)=>'<label><input type="radio" name="score" value="'+(i+1)+'" aria-label="'+(i+1)+' trên 5, '+r+'" required><span>'+(i+1)+'</span></label>').join('')+
    '</div><div class="ends"><span>Rất khó</span><span>Rất dễ</span></div></fieldset>'+
    '<label>Điều gì nên giữ lại hoặc cải thiện?<textarea name="note" rows="3" maxlength="450" placeholder="Ví dụ, tôi muốn nhìn rõ hơn đầu nối của cáp dẹt."></textarea></label>'+
    '<p>Bạn có thể sao chép góp ý để gửi riêng cho Khánh. Nếu dùng GitHub, bạn cần đăng nhập và xác nhận trước khi đăng công khai. Vui lòng bỏ tên học sinh và dữ liệu cá nhân.</p>'+
    '<div class="actions"><button class="btn" name="copy" type="button">Sao chép góp ý</button><button class="btn blue" type="submit">Mở bản nháp GitHub ↗</button></div><output aria-live="polite"></output></form>', 'gkReview');
   const form=document.querySelector('#popup.gkReview form'),out=form.querySelector('output');
   const summary=()=>{
     const {topic,score,note}=form.elements;
     return ['M1 · '+topic.value,'Mức độ dễ sử dụng '+score.value+'/5 ('+ratings[Number(score.value)-1]+')',note.value.trim()].filter(Boolean).join('\n');
   };
   form.addEventListener('input',()=>{out.textContent=''});
   form.elements.copy.addEventListener('click',async()=>{
     if(!form.reportValidity())return;
     const body=summary();
     try{await navigator.clipboard.writeText(body);out.textContent='Đã sao chép. Bạn có thể dán nội dung vào tin nhắn.'}
     catch{const box=document.createElement('textarea');box.value=body;box.readOnly=true;box.setAttribute('aria-label','Sao chép nội dung này');out.replaceChildren(box);box.select()}
   });
   form.addEventListener('submit',e=>{
     e.preventDefault();
     const url=new URL('https://github.com/giakhanh22102004abcd-cmyk/giakhanh22102004abcd-cmyk.github.io/issues/new');
     url.searchParams.set('title','[M1] Góp ý về '+form.elements.topic.value.toLowerCase());
     url.searchParams.set('body',summary());
     window.open(url.href,'_blank','noopener,noreferrer');
   });
 });
})();
