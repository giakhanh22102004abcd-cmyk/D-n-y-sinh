'use strict';
// Vietnamese conversational retrieval, fully local. Quantities always use the archived table.
window.makeM1Guide = function({all,byid,orig,readRows,fmt,adc}) {
  const memory = {items:[],ids:[],last:null,part:null};
  function fold(s) {
    return String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d')
      .replace(/wi[- ]fi/g,'wifi').replace(/(\d)[.,](?=\d)/g,'$1_').replace(/[^a-z0-9_]+/g,' ').trim()
      .replace(/\b(khongg?|ko|kgong|hok|khg|hem|k)\b/g,'khong')
      .replace(/\b(nghien cuu khoa hoc|du an nay|de tai nay)\b/g,'de tai')
      .replace(/\b(u s b|usbb)\b/g,'usb').replace(/\b(vi ti|vi tri tri)\b/g,'vi tri')
      .replace(/\b(cam b[ie]+n|cambien|cam bienn|cam biem)\b/g,'cam bien')
      .replace(/\b(load ?cell|loadcel|cam bien tai)\b/g,'goi do')
      .replace(/\b(gia thannh|gia tien)\b/g,'chi phi').replace(/\bph[âa]n tram\b/g,'ti le')
      .replace(/\b(xem|coi|ngam nhin)\b/g,'xem')
      .replace(/\b(sao vay|the nao|lam sao|nhu the nao)\b/g,'the nao')
      .replace(/\bluc toi da\b/g,'luc cuc dai')
      .replace(/\b(nguoi ta|tui|toi|em|con cho|bua nay|thua thay co|xin phep|cho hoi|cho minh|giup minh|minh muon|a oi|anh chi|anh oi|chi oi|cac em|cho em|cho toi|vay ban)\b/g,' ')
      .replace(/\br\s+0?(\d{1,3})\b/g,'r$1').replace(/\br0(\d)\b/g,'r$1')
      .replace(/\s+/g,' ').trim();
  }
  const stop=new Set('m1 tn03 a anh chi cac nhung minh toi em bac thay co ban nhe nho voi vay oi hay giup no duoc cho xin hoi ve gi minh the nao la mot ra la nay thi do da vay nhung lam cai trong chi nhu o va cua co khong danh ten nao nua khi dang qua de sao vi tai toi dau cu the ngay de tu la gi ay khoan rat rang ay nhi may xem chi cung na chu hay nao roi ma nhieu phai giup biet muon choi thi do chi ngay co luon nhung la kieu tu nhom nghien cuu'.split(' '));
  const words=s=>[...new Set(s.split(' ').filter(k=>k&&!stop.has(k)))];
  const freq=new Map(),lex=new Set(),index=[];
  for (const item of all) {
    const forms=[item.q,...item.keys].map(fold).filter(Boolean);
    const tokens=forms.map(words);
    for(const k of new Set(tokens.flat())){lex.add(k);freq.set(k,(freq.get(k)||0)+1)}
    index.push({item,forms,tokens});
  }
  const weight=t=>1+Math.log((all.length+1)/(1+(freq.get(t)||0)));
  const total=list=>list.reduce((s,t)=>s+weight(t),0);
  function oneChange(a,b){
    if(a.length>b.length)return oneChange(b,a);
    if(a.length<4||b.length-a.length>1||a[0]!==b[0])return false;
    let i=0;while(i<a.length&&a[i]===b[i])i++;
    return (a.length===b.length && (a.slice(i+1)===b.slice(i+1)||
      (a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2))))||
      (b.length===a.length+1&&a.slice(i)===b.slice(i+1));
  }
  function ranked(raw){
    const q=fold(raw);if(!q)return [];
    const ts=words(q).map(w=>{
      if(lex.has(w)||w.length<4||/\d/.test(w))return w;
      const similar=[...lex].filter(k=>oneChange(w,k));
      return similar.length===1?similar[0]:w
    });
    const sw=total(ts);
    return index.map(({item,forms,tokens})=>{
      let score=0;
      tokens.forEach((ks,j)=>{
        const literal=forms[j];
        if(literal===q){score=Math.max(score,j===0?4:3);return}
        if(!ks.length||!sw)return;
        const common=ks.filter(k=>ts.includes(k));if(!common.length)return;
        const hit=total(common),p=hit/sw,r=hit/total(ks);
        const whole=(' '+q+' ').includes(' '+literal+' ')&&literal.length>4;
        if(common.length===1&&!whole&&(p<.32||common[0].length<2))return;
        const n=.6*p+.32*r+(whole?.2:0)+Math.min(.12,.04*common.length);
        score=Math.max(score,n)
      });
      return {item,score}
    }).sort((a,b)=>b.score-a.score)
  }
  // More specific expressions must win over incidental words such as "giá" in "đánh giá".
  const intents=[
    [/\b(36 diem|12 diem|6 muc tai|sau muc tai|kiem tra sai so|muc tai chuan)\b/,'m16'],
    [/\b(145|140|canh de|kich thuoc de)\b/,'c4'],
    [/\b(khong (co |mang )?(may|thiet bi|m1|phan cung)|phat lai|phat 17|trinh dien thu|demo khong|chua co may)\b/,'u12'],
    [/\b(cai nay la|may nay co tac dung|may (tro )?giup|m1 giup|de tai noi|lam gi vay|che ra.*lam gi|co ich gi|de tai nay lam gi|cong dung|dung (vao|de) viec gi)\b/,'start'],
    [/\b(nguoi that|tren nguoi|an toan|benh nhan|cuu nguoi|cap cuu|luc chuan|nguong luc|tren tre|tre em|bao nhieu n la dung)\b/,'limits'],
    [/\b(giay (chung nhan|xac nhan)|benh vien|kiem dinh|chung nhan|kiem chung doc lap|ai xac (minh|nhan)|thay thuoc|bac si|chuyen gia|nghiem thu|duoc cong nhan|duoc cap phep)\b/,'proof'],
    [/\b(tac gia|ai (da )?(lam|tao ra|sang che|che tao|thuc hien|thiet ke|phat trien|sang tao)|ten truong|ten nhom|cua ai)\b/,'author'],
    [/\b(gen ?2|the he (hai|2)|bon ray|vien bi|buong thu|huong phat trien)\b/,'gen'],
    [/\b(hoa don|chung tu|du toan.*dau|gia.*(o dau|lay tu dau)|bang gia goc|thuc chi|gia thuc mua|da mua chua)\b/,'c16'],
    [/\b(268|19 12|lo(at)? (du lieu |do )?cu|gop.*nhip)\b/,'m13'],
    [/\b(r55|124_11|125_31|461 dong)\b/,'m12'],
    [/\b(r56|735 (dong|ban tin)|so sanh.*ma adc|adc.*manh hon)\b/,'m14'],
    [/\b(doi tuong (do|thu)|co mau|bao nhieu (nguoi|ban|hoc sinh|sinh vien)|17 (nhip|lan).*(du |du$|it |tham gia|thieu|nguoi|mau))\b/,'sample'],
    [/\b(14 (tren )?17|82_4|7_8|14 (nhip|lan)|dat tay sai|deu dat|lech trai.*(dung|sai))\b/,'m8'],
    [/\b(136|26 cap|8 cap|5 n|chon cap|cap khac|nhung cap|cap nao khac|chi (chon|lua)|cherry pick)\b/,'pairs'],
    [/\b(2 mm|hai (mili ?met|mm)|sai so vi tri|chinh xac.*mm)\b/,'m17'],
    [/\b(36 diem|12 diem|6 muc tai|kiem tra sai so|muc tai chuan)\b/,'m16'],
    [/\b(tru bi.*hieu chuan|hieu chuan.*tru bi|hieu chuan (roi|chua)|hieu chuan la gi|can hieu chuan)\b/,'m15'],
    [/\b(hai chieu|tang.*giam tai|tai tang.*giam)\b/,'x11'],
    [/\b(do lap lai|do phan tan|sai so.*lap lai)\b/,'x9'],
    [/\b(ai (cua|du doan|dang|hoc|nhan|phan|tren|da|do)|tri tue nhan tao|huan luyen (ai|mo hinh)|cay quyet dinh|do tre|phan loai|micro ?giay|1000 luot|nhan dien loi|hoc may)\b|^ai$/,'m18'],
    [/\b(chia nhom|sinh vien.*tap|danh gia.*(ky nang|hieu qua|nguoi hoc|sinh vien|tien bo)|tien bo|hieu qua.*(dao tao|hoc|huan luyen)|huan luyen nguoi)\b/,'m19'],
    [/\b(hoi thi|ngay thi|thi ngay nao|lich thi|han nop|tong duyet|tien do|lich chuan bi)\b/,'schedule'],
    [/\b(wifi.*usb|usb.*wifi)\b/,'c13'],
    [/\b(wifi|48 (lan|xuong|ve)|sut am|nhieu am|0_527|0_236|mat tin hieu.*wifi)\b/,'m10'],
    [/\b(200 hz|5_998|5998|200 (dong|mau|ban tin)|tan so lay mau|toc do.*(lay mau|cam bien)|5 ms)\b/,'m11'],
    [/\b(hx ?711|80 mau|bo chuyen doi)\b/,'c7'],
    [/\b(trung vi|79_95)\b/,'x12'],
    [/\b(trung binh|80_12|nhip nao.*nhat|manh nhat|yeu nhat|lon nhat|nho nhat|thap nhat|cao nhat|gia tri trung binh)\b/,'mean'],
    [/\b(tung kenh.*dinh|dinh rieng|dinh.*(cung luc|khac nhau)|cao nhat.*cong|cong.*(dinh|cao nhat)|cung thoi diem)\b/,'m3'],
    [/\b(dinh.*(bao lau|thoi diem|thoi gian)|moi nhip.*bao lau|tan so ep|toc do ep)\b/,'x7'],
    [/\b(17 diem|do thi.*diem|duong noi|duong cong)\b/,'x6'],
    [/\b(nguon tham khao|cong trinh|bai bao|co so khoa hoc|tai lieu tham khao|du[a]? tren nghien cuu|trich dan|tai lieu y)\b/,'refs'],
    [/\b(du lieu goc|so lieu.*(lay|tu dau|do that|tu sinh|o dau|that hay)|du lieu.*(lay|tu dau|gia lap|o dau|that hay)|ket qua.*(lay|tu dau|o dau)|ai do|nguon so|nguon du lieu|nguon goc|thu thap|da do that)\b/,'origin'],
    [/\b(co (anh|hinh|phim)|anh (goc|chup|that|may)|hinh (anh|that|chup)|canh quay|video (goc|that|thuc te)|xem (anh|hinh|may that)|phim that)\b/,'photos'],
    [/\b(thu nghiem thuc te|da (lap|chay|thu) (chua|that)|co may that|nguyen mau chua)\b/,'c17'],
    [/\b(ko co may|khong (co |mang )?(may|thiet bi|m1|phan cung)|phat lai|phat 17|trinh dien thu|demo khong|chua co may)\b/,'u12'],
    [/\b(offline|mat (mang|internet)|khong (can |co )?(internet|mang)|ngoai tuyen)\b/,'u13'],
    [/\b(dien thoai|iphone|android|ipad|ghep doi|di dong)\b/,'u10'],
    [/\b(dung (im|yen|hinh)|khong (nhan|chay|hien|len|thay|ra so|cap nhat|co so|co du lieu|ket noi duoc)|mat tin hieu|treo|loi usb|usb.*loi|loi ket noi|do thi bi do|duong thang|khong nhay)\b/,'u7'],
    [/\b(baud|921600|toc do (truyen|cong)|115200)\b/,'u3'],
    [/\b(cong nao|cong (com|uart)|uart|otg|cap nao|day nao|chon (cong|com)|so com)\b/,'u2'],
    [/\b(dinh dang|11 cot|18 cot|json|d5|gui.*(gi|the nao)|du lieu dau vao)\b/,'u6'],
    [/\b(luu.*(csv|phien|du lieu)|doc lai|xuat (file|csv)|mo lai|luu o dau)\b/,'u9'],
    [/\b(excel|tep csv|doc csv|file csv|bang tinh)\b/,'x14'],
    [/\b(slide|trinh chieu|thuyet trinh|may chieu|phim tat|mo mic|chieu len)\b/,'u11'],
    [/\b(mui ten|luc 3d|cap nhat 3d)\b/,'u8'],
    [/\b(thang 11.*(12|ban moi)|thang 12.*(11|ban cu)|hai (ban|phien ban)|ban cu.*(moi|khac)|m1 thay doi)\b/,'c3'],
    [/\b(mot kenh|1 kenh|hai kenh.*chon|chon.*kenh|chi co tong luc)\b/,'u5'],
    [/\b(ket noi|cam day|cam cap|noi may|truyen du lieu|usb|ghep may|noi voi|theo doi truc tiep)\b/,'u1'],
    [/\b(khong tai.*(rung|dao dong)|nhieu nen|troi nen)\b/,'x10'],
    [/\b(chua ep|chua an|khong ep|tay.*nhac|khong tai|con luc|ve khong|ve 0)\b/,'u4'],
    [/\b(tru bi|gan len|lap vao|cach lap|ga (len|vao)|deo (len|vao|the nao)|gan vao nom)\b/,'c12'],
    [/\b(145|140|canh de|kich thuoc de)\b/,'c4'],
    [/\b(50 ?kg|100 ?kg|tram ky|t[a]?i danh dinh|chiu duoc|chiu tai)\b/,'c6'],
    [/\b(mach do.*(ong|mau do|khi)|mau do.*ong|cam bien ap suat|mps20n0040d|hx710b|bo(n)? chan|ong dan khi)\b/,'c10'],
    [/\b(mpu ?6050|con quay|gia toc|cam bien goc)\b/,'c9'],
    [/\b(do lun|goc day|goc nghieng)\b/,'x13'],
    [/\b(luc.*ap suat|ap suat.*luc|ap suat la gi)\b/,'x3'],
    [/\b(adc|ma so cham|ma cam bien)\b/,'x2'],
    [/\b(goi.*mang|mang.*goi|cam bien cham.*cam bien luc|cam bien luc.*cam bien cham)\b/,'x1'],
    [/\b(chi.*(1|mot) cam bien|dung (1|mot) cam bien|tai sao.*(hai|2) cam bien|thanh truot|bao hoa|bi ket|phuong an dau)\b/,'c2'],
    [/\b(mieng tron|vung cham|5 vung|nam vung|cho cham|fsr|mang cam bien|tiep xuc|cam bien cham)\b/,'c8'],
    [/\b(may (cai )?cam bien|so luong cam bien|bao nhieu (loai )?cam bien|cam bien nao)\b/,'sensors'],
    [/\b(bu long|oc vit|ngam|m5|ong chan|chot chan|hanh trinh)\b/,'c5'],
    [/\b(hop.*(roi|ngoai|tach)|tach.*hop|man hinh.*roi)\b/,'c11'],
    [/\b(bo xu ly|chip|vi dieu khien|esp32|hop dieu khien|man hinh|tft)\b/,'pt6'],
    [/\b(de mica|day dai|tam de|loai day deo)\b/,'pt0'],
    [/\b(cap det|mach doc|mach tin hieu|dau noi)\b/,'pt5'],
    [/\b(goi.*(la gi|ke dau)|nom la gi|ma no canh|mot nhip|nhip ep la gi|nhip tinh)\b/,'terms'],
    [/\b(cau tao|cau truc|gom (co |nhung )?(gi|mon|phan|bo)|linh kien|bo phan|ben trong|tach lop|thao (ra|no)|mo hinh 3d|3d|xoay|rap lai)\b/,'hardware'],
    [/\b(hai loai dau|dau am|lech am.*luc am|luc am|am la gi)\b/,'x4'],
    [/\b(hop luc la gi|vi tri (tay|ban tay)|tam ap luc)\b/,'x5'],
    [/\b(13 mm|he so 13|so 13|cong thuc|tinh do lech|tinh ex|mo ?men|bieu thuc)\b/,'calc'],
    [/\b(f1|f2|chu n|don vi|newton|niuton la gi|mm la gi|ky hieu|giai nghia)\b/,'units'],
    [/\b(bat ra|nut bat|gan them|loi ich|tinh moi|diem moi|khac.*nom|vi sao can|tai sao (can|phai) dung)\b/,'c1'],
    [/\b(ben nao|nang hon|biet.*(trai|phai|lech)|tai don|nguyen ly|quy trinh|cach do|hoat dong|co che|do (the nao|kieu gi|ra sao)|van hanh|cach dung)\b/,'method'],
    [/\b(ket qua|ket luan|tim ra|thu duoc gi|phat hien gi|chot lai|thanh qua|y nghia|co gi moi)\b/,'result'],
    [/\b(so lieu|nguon|o dau ra|lay o dau|tu dau ra|dua vao dau|minh chung|bang chung|kiem chung|chung minh)\b/,'origin'],
    [/\b(han che|diem yeu|gioi han|chua lam|thieu gi|rui ro|chua chung minh)\b/,'limits'],
    [/\b(hieu chuan|sai so|kiem tra do chinh xac|do dung|do chinh xac)\b/,'c18'],
    [/\b(phim|video|tu hoc|hoc (the nao|tu dau)|hoc tren|phan bien|tim hieu sau|doc the nao)\b/,'learn'],
    [/\b(khong biet gi|chua biet|lan dau|nguoi moi|de hieu|don gian|gioi thieu|tom tat|bat dau tu dau|de tai gi|de tai la gi|de tai.*lam gi|may nay la gi|m1 (la|do|lam|dung lam) gi|dung (de )?lam gi|thiet bi (nay )?la gi|day la gi|chao|hello)\b/,'start']
  ];

  // Resolve references in ordinary Vietnamese and keep hardware and experimental contexts separate.
  const partTerms=[
    /\b(de mica|tam de|day dai|dai deo)\b/,/\b(ngam|chot|bu long|oc vit|m5)\b/,
    /\b(goi do|hai goi|cam bien luc|dam do|dam nhom|50 ?kg)\b/,/\b(tam ep|mat ep|tam mica)\b/,
    /\b(fsr|mang|vung cham|cam bien cham)\b/,/\b(mach doc|cap det|hx ?711)\b/,/\b(bo dieu khien|hop dieu khien|man hinh|esp32|tft)\b/
  ];
  const forPart=id=>({c4:0,c5:1,c6:2,c7:5,c8:4,c11:6,c15:2,m14:4,m1:2,x2:4})[id]??(/^pt[0-6]$/.test(id)?Number(id[2]):null);
  const costLines=[5,5,0,5,2,1,6];
  const money=n=>n.toLocaleString('vi-VN')+' đồng';
  // Amounts are per order, including mixed baskets. The photo and PDF page identify the evidence.
  const purchases={
    D01: ['Dây điện đôi đỏ đen', 23466, 'M01', 2],
    D02: ['Hai cuộn dây xoắn bọc cáp', 69110, 'M02', 2],
    D03: ['Đầu chuyển USB-C', 42407, 'M03', 2],
    D04: ['Đầu cắm, ốc vít và còi', 136000, 'M04', 3],
    D05: ['Điện trở, chân cắm và transistor', 46828, 'M05', 3],
    D06: ['Tấm cao su đặc', 28000, 'M06', 4],
    D07: ['Ống, đầu nối chữ T và màng PTFE', 61000, 'M06', 4],
    D08: ['Bo ESP32-S3 N16R8', 131040, 'M07', 4],
    D09: ['Bu lông và vòng đệm inox', 108800, 'M08', 5],
    D10: ['Cặp cảm biến lực 50 kg', 54000, 'M09', 5],
    D11: ['Ống co nhiệt trong suốt', 34874, 'M10', 6],
    D12: ['Bu lông đầu côn M3', 5206, 'M10', 6],
    D13: ['Chân đế cao su', 10269, 'M10', 6],
    D15: ['Diode, bảng mạch và dây nối', 53210, 'M11', 7],
    D16: ['Cảm biến MPU6050', 46481, 'M12', 8],
    D17: ['Máy phân tích logic', 133957, 'M12', 8],
    D18: ['Cảm biến áp suất HX710B', 32499, 'M13', 8],
    D19: ['Loadcell 5 kg và mạch HX711', 35749, 'M13', 8],
    D20: ['Cảm biến FSR-402', 94100, 'M13', 8],
    D21: ['Mô-tơ rung và FSR-402', 90900, 'M14', 9],
    D22: ['Hai nhíp và bo ESP32-S3', 241553, 'M15', 9],
    D23: ['Phụ kiện inox M2', 40839, 'M15', 9]
  };
  function orderAnswer(code){
    if(code==='D14')return byid.d14;
    if(!Object.hasOwn(purchases,code))return null;
    const [product,paid,photo,page]=purchases[code];
    return {...byid.orders,id:'orderLine',tag:'Đơn hàng  /  TN03',q:'Đơn '+code,
      answer:code+' · '+product+'. Số tiền thực trả cho cả đơn là '+money(paid)+'.',
      why:'Đơn có thể gồm nhiều món. Muốn xem quy cách và cách chia tiền cho từng món, hãy tra mã '+code+' ở trang Linh kiện trong bảng Excel.',
      fact:'Ảnh '+photo+' ghi tiền của đơn '+code+'. Cần kiểm đếm trên máy mới biết phần nào đã lắp vào M1.',
      source:['Ảnh '+photo+' · tr. '+page,'docs/don-hang.pdf#page='+page],
      refs:[['Bảng kê 23 đơn','docs/chi-phi.html#don-hang'],['Chi tiết chi phí · Excel','data/chi-phi.xlsx']],
      next:['orders','missingCost','c16'],images:[]}
  }
  const devicePhotos=[
    ["Hộp trên giá đỡ", "Ảnh mờ, chưa rõ khớp giữa hộp và giá."],
    ["Cạnh hộp có cổng USB-C", "Lỗ khoét chưa gọn, có keo."],
    ["Mặt trước hộp, nút nhấn", "Chưa quay cho thấy nhấn thì máy làm gì."],
    ["Dây ra phía sau hộp", "Chưa có kẹp giữ dây, dễ kéo vào mối hàn."],
    ["Toàn bộ nộm", "Thiếu sáng, phông nền rối."],
    ["Dây đi qua vai", "Dây có thể bị kéo khi nộm xoay."],
    ["Hai đai nhìn bên hông", "Độ căng mỗi lần đeo chưa được ghi lại."],
    ["Ba điểm chạm sau lưng", "Khi vỗ giữa, vùng dưới cũng có tín hiệu nhỏ (267 so với 2.593)."],
    ["Cụm đo trước bụng", "Vải bọc che mất cơ cấu."],
    ["Mép khung, vít và khe đai", "Có mạch nhỏ hở sát khung."],
    ["Đệm và đầu nối dưới", "Dây sát vùng tay ép."],
    ["Khe giữa hai tấm", "Ảnh tĩnh không cho biết khe thay đổi khi ép."],
    ["Các lớp của cụm bụng", "Chưa biết tấm có chạm chỗ nào khi nhả."],
    ["Bó dây từ cụm bụng", "Chưa tách dây lực khỏi dây khác."],
    ["Màn hình và nút", "Màn hình tắt, chưa thấy số."]
  ];
  function photoAnswer(index){
    const [name,note]=devicePhotos[index-1];
    const code='A'+String(index).padStart(2,'0');
    return {...byid.photoSet,q:'Ảnh '+code,images:[],answer:'Ảnh '+code+' · '+name+'. '+note,
      source:['Ảnh '+code+' · tr. '+(index+1),'docs/anh-thiet-bi.pdf#page='+(index+1)],
      fact:'Các ảnh ghi lại nguyên mẫu. Cần đo trực tiếp để xác nhận kích thước thực tế.'}
  }
  function documents(q,prev){
    const amount=q.replace(/(\d)[_ ](?=\d{3}\b|\d{3}_)/g,'$1');
    const photo=q.match(/\ba(0[1-9]|1[0-5])\b/);
    if(photo)return photoAnswer(+photo[1]);
    const code=q.match(/\b(?:don (?:so )?|d\s?)(\d{1,2})\b/);
    if(code&&/\bd\d{2}\b|don|tien|chi phi|mua|gia |chung tu/.test(q)){
      // D5 alone is also the name of the 18-column serial protocol.
      const order=orderAnswer('D'+code[1].padStart(2,'0'));
      if(order)return order
    }
    if(/\b(31574|49074|17500|vit inox m4|anh m11)\b/.test(amount))return byid.d14;
    if(/\b(gen ?2|943000|943k|943 nghin)\b/.test(amount)&&/943|gia|chi phi|tien|du toan|dien tu|mua|don hang/.test(q))return byid.genCost;
    if(/\b(235900|1333462|dung cu dung (chung|lai)|tien dung cu|chi phi dung cu|chi phi nghien cuu|tru dung cu|phan bo dung cu)\b/.test(amount))return byid.toolsCost;
    if(/\b(can kiem dem|thieu bao nhieu (fsr|hx ?711))\b/.test(q))return byid.missingCost;
    if(/\b(thieu|bo sung|con can|chua co|chua thay|chua du)\b/.test(q)&&
       (/chung tu|hoa don|minh chung mua|bang chung mua|khoan|trong don|chi phi|don hang|gia thanh|bang ke|anh don/.test(q)||['orders','missingCost','toolsCost','d14','c16','c14','orderLine'].includes(prev?.id)&&/thieu gi|bo sung gi/.test(q)))return byid.missingCost;
    if(/\b(hoa don|chung tu mua|ten cua hang|nha cung cap)\b/.test(q))return byid.c16;
    if(/du toan/.test(q)&&/thuc te|thuc tra|da chi|da mua|thuc chi/.test(q))return byid.c14;
    if(/\b(780000|780 nghin|780k|gia (lam|thanh|che tao)|gia (mot|1|tron) bo|gia cua (mot|1) bo|chi phi (mot|1) bo|vuot du toan|lam them (mot|1) bo)\b/.test(amount))return byid.c14;
    if(/\b(1569362|1779464|210102|23 don|45 dong hang|15 anh (mua|don)|tien da (tra|mua|chi)|chi phi da chi|tong (so )?tien mua|don hang|don mua|lich su mua|bang ke|thuc (tra|chi)|da (tra|chi|mua) bao nhieu|chi phi (thuc te|mua|thang 12)|bang chi phi)\b/.test(amount))return byid.orders;
    if(/\b(anh thiet bi|anh lap rap|anh bo day|anh tren nom|anh may tren nom)\b/.test(q))return byid.photoSet;
    if(/\b(phieu cat|kich thuoc thuc te|kich thuoc thiet ke|140|145|hai tam mica|ban ve mica|tam ep 120|mica 120)\b/.test(q)||
       /\b(tam de|de mica|tam ep|mat ep|mica)\b/.test(q)&&/kich thuoc|day (bao nhieu|may|\d)|rong|dai bao nhieu|so do thuc|do thuc te/.test(q))return byid.c4;
    return null
  }
  function price(q,part){
    if(/\b(gen ?2|buong thu|bon ray)\b/.test(q))return byid.gen;
    if(/\b(hoa don|noi mua|chung tu|du toan.*dau|o dau|gia thuc|thuc mua|gia that)\b/.test(q))return byid.c16;
    let which=part==null?-1:costLines[part];
    if(/mica|petg|ptfe|co khi|vat tu/.test(q))which=5;
    if(/mpu ?6050|cam bien quan tinh/.test(q))which=3;
    if(/(hx710|ap suat|mps20)/.test(q))which=4;
    if(/tft|man hinh/.test(q))which=7;
    if(/(day dai|vo hop|phu kien|cap det)/.test(q))which=8;
    if(/(tong cong|tat ca|tron bo|nguyen bo|lam may|ca bo|gia may|ca may|mot bo|tron goi)/.test(q)||which<0)return byid.c14;
    const line=PART_FACTS.costs[which],ref=byid.c14;
    const grouped=which===5||which===8;
    const title=grouped?'Dự toán cả nhóm '+line.label.toLowerCase()+' là '+money(line.amount)+'. Chưa có giá tách riêng cho chi tiết này.':
      line.label+' được dự toán '+money(line.amount)+' ('+line.scope+').';
    return {...ref,id:'costLine',simple:grouped?'Bảng dự toán gộp nhiều món vào một khoản. Chưa thể biết riêng món này hết bao nhiêu.':'Dự toán ghi '+money(line.amount)+' cho mục này trong bản dự toán. Để xem số đã trả, mở bảng kê đơn hàng.',q:'Dự toán tháng 11 · '+line.label,part,topic:ref.id,proofKey:which===3?'c9':which===4?'c10':part!=null?'pt'+part:ref.id,costName:which===3?'mpu6050':which===4?'ap suat':which===7?'tft':which===8?'phu kien':'',
      answer:'Dự toán tháng 11. '+title,
      why: grouped?line.scope+'. Khoản này chỉ được cộng một lần vào tổng dự toán 780.000 đồng.':line.scope+'. Đây là chi phí dự kiến của cấu hình tháng 11.',
      fact:'Bảng 4, dòng '+(which+1)+'. Ảnh đơn hàng ghi tiền theo từng đơn và có thể bao gồm nhiều món.',
      source:['BC-TN03 · Bảng 4','docs/bc-tn03.pdf#page=8'],next:['orders','c16','c14']};
  }
  const ord={mot:1,hai:2,ba:3,bon:4,tu:4,nam:5,sau:6,bay:7,tam:8,chin:9,muoi:10};
  const numbers='(?:\\d{1,3}|muoi (?:mot|hai|ba|bon|tu|lam|sau|bay)|'+Object.keys(ord).join('|')+')';
  const toInt=n=>n.startsWith('muoi ')?10+(n==='muoi lam'?5:ord[n.slice(5)]):ord[n]||Number(n);
  function identify(q){
    const nums=[];
    const re=new RegExp('\\b(?:r(\\d{1,3})|(?:nhip|lan ep|lan an|lan nhan) (?:thu |so |ma )?('+numbers+'))\\b','g');
    for(const m of q.matchAll(re)){
      if(m[2]&&/^(mot|hai|ba|sau|tu|nam)$/.test(m[2])&&!/ (thu|so) /.test(m[0]))continue;
      const id=toInt(m[1]||m[2]);nums.push(id);
      const rest=q.slice(m.index+m[0].length);
      const companion=rest.match(new RegExp('^ (?:va |voi |vs |so voi |hay |con |so |thu |ben )+(?:nhip |so |thu )?('+numbers+')\\b'));
      if(companion)nums.push(toInt(companion[1]));
    }
    const m=q.match(/\b(?:so sanh |doi chieu )(\d{1,2}) (?:va |voi |vs |so voi )(\d{1,2})\b/);
    if(m)nums.push(+m[1],+m[2]);
    if(!nums.length&&memory.ids.length&&/^(con |the |vay |so voi |so sanh voi )+(\d{1,2})(?: thi sao| sao| nua)?$/.test(q))nums.push(+q.match(/\d+/)[0]);
    return [...new Set(nums)];
  }
  const outOfRange={id:'outside',answer:'Bảng 6 chỉ có 17 nhịp từ R01 đến R17. Hãy chọn một hoặc hai mã trong khoảng đó.',why:'R55 và R56 thuộc các lần ghi khác. Không dùng chúng để so cặp với loạt này.',refs:[['Bảng 6 · IIIa','docs/bao-cao.pdf#page=11']],next:['pair','m12','m14']};
  function rows(ids,query=''){
    const item=readRows(ids),[a,b]=item.rows;
    const ratio=(r)=>fmt(100*r.f2/r.total,1)+'%';
    item.fact=b?'Phần tải gối phải của '+a.id+' là '+ratio(a)+', còn '+b.id+' là '+ratio(b)+'. Tỉ lệ tính tại đỉnh của từng nhịp.':
     a.id+' có lực trái '+fmt(a.f1)+' N và lực phải '+fmt(a.f2)+' N tại cùng đỉnh. Tổng lực gốc là '+fmt(a.total)+' N.';
    if(/adc|vung cham|tiep xuc|bung/.test(query)){
      item.answer=item.rows.map(r=>r.id+' có mã ADC hai vùng bụng lần lượt là '+adc[r.id].join(' và ')+'.').join(' ')+' Đây là tín hiệu tiếp xúc, không quy đổi trực tiếp thành lực.';
      item.next=['x2','m14','x1'];
    }else if(!b&&/ben (trai|phai)|goi (trai|phai)|f1|f2|luc (trai|phai)/.test(query)){
      const left=/trai|f1/.test(query);
      item.answer='Ở '+a.id+', gối '+(left?'trái':'phải')+' chịu '+fmt(left?a.f1:a.f2)+' N, tương đương '+fmt(100*(left?a.f1:a.f2)/a.total,1)+'% tổng lực '+fmt(a.total)+' N.';
    }else if(b&&/manh hon|cao hon|lon hon|yeu hon/.test(query)){
      item.answer=(a.total>b.total?a.id:b.id)+' có tổng lực lớn hơn. '+item.answer;
    }
    if(/adc|vung cham|tiep xuc|bung/.test(query))item.images=byid.x2.images;
    if(ids.includes(9))item.next=['m9','calc','origin'];
    if(ids.includes(10))item.next=['m5','calc','pairs'];
    if(!b&&ids.length===1)item.next=[ids[0]===9?'m9':ids[0]===10?'m5':'calc','units','pairs'];
    if(/adc|vung cham|tiep xuc|bung/.test(query))item.next=['x2','m14','x1'];
    return item
  }
  function recap(prev,kind){
    const related=prev.base||prev;
    const tag=related.id==='rows'?related.rows.map(r=>r.id).join(' và '):related.q;
    const src=related.source||related.refs[0];
    let answer=related.why,why=related.fact;
    if(kind==='source'){
      answer='Bạn có thể đối chiếu ở '+src[0]+'. '+related.fact;
      why=related.why;
    }else if(kind==='photo'){
      answer=related.contest?'Mục này dẫn đến văn bản để đối chiếu. Chọn liên kết bên dưới để đọc trực tiếp.':related.images?.length?related.images.map(id=>PHOTOS_TN03[ph(id)]?.note||'').join(' '):'Mở '+src[0]+' để xem ảnh của '+related.q.toLowerCase()+'.';
      why=(related.id==='orderLine'||!related.images?.length)?related.fact:'Ảnh dùng để đối chiếu hình dạng và vị trí. Để kiểm tra số liệu, mở '+src[0]+'.';
    }else if(kind==='simple'){
      const simple={
        start:'Hãy hình dung một tấm ván đặt trên hai chiếc cân. Ép gần bên nào thì cân bên đó nhận nhiều lực hơn. M1 cho người học nhìn thấy sự chênh lệch đó khi tập trên nộm.',
        rows:'Đọc hai thanh màu như hai chiếc cân. Đoạn nào dài hơn thì bên đó nhận nhiều lực hơn. Độ lệch cho biết lực tổng hợp ở bên nào so với tâm.',
        calc:'Hai gối như hai đầu bập bênh. Nếu hai bên bằng nhau, điểm cân bằng ở giữa. Bên nào chịu nhiều lực hơn, vị trí hợp lực tiến về bên ấy.',
        m10:'Khi chưa ai ấn, máy đáng lẽ đọc gần 0. Số lần xuất hiện giá trị âm bất thường giảm sau khi tắt Wi-Fi. Cần thử lại mới biết chắc vì sao.',
        result:'Hai lần ấn gần mạnh như nhau vẫn có thể dồn lực sang hai bên khác nhau. Chỉ nhìn tổng lực sẽ bỏ qua sự khác biệt đó.'};
      answer=simple[related.id]||related.simple||related.fact;why=related.why;
    }
    return {...related,base:related,id:'detail',answer,why,tag,detail:kind,fact:kind==='source'||answer===related.fact?related.answer:related.fact};
  }
  function aggregate(q){
    const side=/phai|duong/.test(q)?1:-1;
    const chosen=orig.filter(r=>r.e*side>0);
    return {...byid.m8, id:'distribution',proofKey:'m8',
     answer:chosen.length+' trong 17 nhịp lệch '+(side===1?'phải':'trái')+' theo quy ước dấu của báo cáo. Các mã là '+chosen.map(r=>r.id).join(', ')+'.',
     why:'Chọn các dòng có độ lệch '+(side===1?'dương':'âm')+' ở cột ex_mm trong Bảng 6. Chưa thể quy tất cả độ lệch cho tư thế tay vì đế và độ nhạy từng kênh có thể ảnh hưởng.',refs:[['Bảng 6 · IIIa','docs/bao-cao.pdf#page=11'],...byid.m8.refs]};
  }
  // Prefer explicit contest questions over unrelated numbers and the on-device AI.
  const contestTopics=[
    [/\b(the le|quy che|quy dinh)( cuoc thi| du thi)?( (nam hoc|nam) [\d ]+)? (o dau|co o dau|xem o dau|tim o dau|dau)\b/,'rules'],
    [/\b(ket qua sau (khi|ngay) ket thuc|do (them|tiep)|chot (du lieu|so lieu|nghien cuu)|ngay ket thuc|ket thuc nghien cuu|thoi gian nghien cuu|du lieu sau|so lieu sau|du lieu den|so lieu den|12 thang|15 ngay truoc)\b/,'cutoff'],
    [/\b(da nop|da du (dieu kien|ho so)|co duoc (du )?thi|ho so (co |con )?thieu|rui ro.*(thi nghiem|phe duyet))\b/,'dossier'],
    [/\b((han|ngay|khi nao|bao gio|may gio|lich) (cuoi |chot |phai |het |du |thi |de )?(nop|thi|to chuc|khai mac)|nop (bai|ho so|du an|truoc|ngay|luc|muon|khi|vao|o dau|den|bao gio)|thi (khi nao|bao gio|o dau|ngay nao|luc nao|tu ngay|vao ngay)|tong duyet|dia diem thi|24 12|28 12|0?8 0?1|10 0?1 2027|thoi gian dang ky|deadline)\b/,'schedule'],
    [/\b(an danh|ma qr|logo|ro mat|dau ten|an ten|ten truong)\b/,'anonymity'],
    [/\b(ai|cong cu so|phan mem).*(khai bao|lap trinh|tao anh|tao hinh|soan bao cao|lam poster)\b/,'declaration'],
    [/\b(poster|bao cao).*(1 \w?s|microgiay|cay quyet dinh|thoi gian xu ly|do chinh xac ai|ai phat hien)\b/,'m18'],
    [/\b(poster|duong dan (web|tren)|nguon (hinh|do thi))\b/,'anonymity'],
    [/\b(iiia|iiib|300 chu|15 trang|bao cao (tom tat|dai|(?:co )?(?:may|bao nhieu) trang)|trang bao cao|gioi han bao cao)\b/,'report'],
    [/\b(phu luc vi|chat ?gpt|codex|duoc (su )?dung ai|ai (co the |co duoc )?(su dung|tu lam|lam thay|lam do an)|(?:quy dinh|quy che|the le).* ai|cong nghe so|cau lenh ai|khai (bao )?(viec |su dung |dung )?(ai|cong cu|cong nghe)|khai bao|giau ai|dung ai.*(lap trinh|viet|tao hinh|mo phong|ho so|thi|duoc khong)|ai.*(co can khai|phai khai|can khai|duoc phep|bi cam))\b/,'declaration'],
    [/\b(gia khanh|gk|ai (da )?(lam|dung|phat trien|thiet ke|viet) (trang |phan )?(web|website|video|mo hinh 3d)|ai ho tro|nguoi (giup|ho tro|viet code|viet phan mem)|nho nguoi khac|ghi ho tro|ho tro ky thuat|lam thay|tu thuc hien|cot loi|liem chinh|co duoc nho|chuyen gia ho tro)\b/,'support'],
    [/\b(nhat ky nghien cuu|nhat ky du thi|xac nhan nhat ky|nhat ky.*\b(ky|xac nhan)|ky lui ngay|xac nhan (dinh ky|hang thang|moi thang)|phu luc v|chuyen tiep|30 0?9 2026)\b/,'journal'],
    [/\b((du an |thi |de tai |lam |tn03 |thi theo )(ca nhan|tap the|nhom)|ca nhan hay|nhom hay (ca nhan|mot nguoi)|nhom (hay|hoac) (1 nguoi|1 hoc sinh|mot hoc sinh)|tn03 co (may|bao nhieu) (nguoi|hoc sinh)|linh vuc|thanh vien|tac gia (tn03|la ai|du an|de tai|m1)|ai (da )?(lam|thuc hien) (tn03|du an|de tai|m1)|bao nhieu hoc sinh (lam|thuc hien|du thi|tham gia du an))\b/,'author'],
    [/\b(cham diem ai|ai cham diem|do chinh xac (ai|cua ai))\b/,'m18'],
    [/\b(tieu chi (cham|danh gia du an)|thang diem|cham (diem|thi|du an|the nao)|giam khao|20 tieu chi|di quoc gia|vong chon)\b/,'grading'],
    [/\b(dieu kien (du |tham gia )?thi|lop may|hoc luc|ren luyen|hoc sinh nao duoc|doi tuong du thi)\b/,'eligibility'],
    [/\b(ho so (du thi|thi|can|gom|da|phai|tn03)|da nop|du ho so|giay to|ho so$|cam ket|du dieu kien|phe duyet|so trang bao cao)\b/,'dossier'],
    [/\b(the le|quy che|quy dinh (cuoc thi|du thi|cap tinh|thi)|van ban goc|3195|5455|1562|(?:tt|thong tu) ?84|cuoc thi|thi khkt)\b/,'rules']
  ];
  // Resolve clinical scope before interpreting a rhythm number as a data
  // request. Folding removes “em” from “trẻ em” and merges “học” with “hóc”.
  function airwayTopic(q,prev){
    const choking=/\b(bi hoc|bi sac|hoc di vat|hoc thuc an|tac duong tho|nghet tho|mac di vat)\b/.test(q);
    const signs=/\b(ho yeu|khong (the )?(tho|ho) (duoc|noi)|khong (the )?(tho|ho)$|khong (the )?ho hieu qua|tim tai|kho tho)\b/.test(q)||
       /\bkhong (the )?noi (duoc|noi)\b/.test(q)&&!/\b(usb|wifi|cap|cong|mach|may|m1|ket noi|day|dau|esp|tft)\b/.test(q);
    if(signs||/\b(tac duong tho nang|tac nghen nang|bi hoc phai lam sao)\b/.test(q)||
       /\b(dau hieu|trieu chung|nhan biet|nhan ra|lam sao.*biet).*\b(tac|hoc$|hoc di vat|bi hoc|mac di vat|nghet tho)\b/.test(q)||
       choking&&/\b(dau hieu|trieu chung|nhan biet|lam gi|the nao|xu ly|xu tri|dang|cap cuu|ho duoc|khong noi|thi sao|nguy hiem)\b/.test(q))return 'signs';
    if(/\b(tre (nho|con|so sinh|duoi|tren \d+|bi hoc|mot tuoi|\d+)|so sinh|nhu nhi|be \d+|duoi (mot|1) tuoi|tre va nguoi lon)\b/.test(q)||
       /^(con |voi |cho )?tre( thi sao| khong| sao)?$/.test(q)||/\b(cho|tren|voi|nom|o|dung|ap dung) tre( |$)/.test(q)&&!/\b(nhu cho tre|do tre)\b/.test(q))return 'ageScope';
    if(/\b420 *n\b/.test(q))return 'c6';
    const force=/\b(luc( ep)?|ep bung|ep bao nhieu|ep the nao|ep manh|niuton|newton|bao nhieu n|\d+(_\d+)? *n|r\d+)\b/.test(q);
    if(force&&/\b(la du|thi du|co du|da du|co dat|du (luc|manh|de|khong|chua)|the nao la dung|la dung|can thiet|can bao nhieu|bao nhieu la (dat|chuan|dung|du|tot)|phai ep|an toan|nguong (ep|luc)|luc chuan|de cuu|de (day|tong|lay|giai phong))\b/.test(q)||
       /^(can |phai )?(ep (bung )?(bao nhieu|may|manh bao nhieu)( n| niuton| newton| kg| luc)?|luc ep (bung )?bao nhieu|bao nhieu n|mot lan ep can luc bao nhieu)$/.test(q)||
       /\b(ap suat (trong )?duong tho|luc bao nhieu (cho|de)|bao nhieu (n|niuton|newton) (cho|de))\b/.test(q)&&!/\b(cam bien|ong|mach)\b/.test(q))return 'm20';
    if(/\b(nguoi lon|nguoi truong thanh|do tuoi phu hop|lua tuoi|phu nu co thai|mang thai)\b/.test(q)&&!choking)return 'ageScope';
    if(/\b(ai|gpt)\b.*\b(tren web|trong web|cua web|hoi dap|chat bot|tro ly)\b/.test(q)&&!/\b(khai bao|lam web|viet web|thiet ke|ho tro)\b/.test(q))return 'webAI';
    if(!/\b(khai bao|quy dinh|the le|phai khai|khai ai)\b/.test(q)&&(
       /\b(ai|tri tue nhan tao)\b.*\b(cham (dung|sai|diem|dong tac|thao tac|ky thuat|ky nang|duoc|cho nguoi tap)|chan doan|phat hien (hoc|di vat|loi)|danh gia (ky nang|nguoi tap|duoc|dung sai|thao tac)|du doan|phan loai|nhan dien|huan luyen|hoc tu)\b/.test(q)||
       /\b(canh bao (do|tu) ai|chuc nang ai|xai ai|ai co (tu )?hoc)\b/.test(q)))return 'm18';
    if(/\b(mo phong hay that|mo phong (3d )?.*(do that|minh chung|ket qua do|do truc tiep tu nguoi)|minh hoa hay that|canh 3d co that|minh hoa va ket qua|minh hoa hay ket qua|di vat (bat|bay|vang|ra)|tong di vat|giai phong di vat)\b/.test(q)||
       /\b(di vat|thuc an)\b/.test(q)&&/\b(day|tong ra|bat ra|thoat ra|ra duoc|mo phong|kiem chung|chung minh|bang chung|do that|that khong|hieu qua|r\d+)\b/.test(q)&&!/\b(ho (manh |co the )?day|khi ho)\b/.test(q))return 'modelEvidence';
    if(/\b(nap thanh mon|khi nuot|nuot .*sac|nuot .*duong tho|khep day thanh|khau cai mem|nuot (thi sao|the nao|ra sao|co che|dien ra|la gi)|co che nuot|nuot$)\b/.test(q))return 'swallow';
    if(choking||/\b(noi mac|vi tri mac|di vat (mac|nam|ket|o dau)|mac o dau|thuc an mac|di vat.*(vi tri|o dau)|(do|phat hien|nhan biet) (duoc )?hoc|vi sao (lai )?hoc$|tac (hoan toan|mot phan))\b/.test(q))return 'throat';

    if(/\bluc cuc dai\b/.test(q)&&!/\b(r\d+|cam bien|goi do|chiu tai)\b/.test(q))return 'mean';
    if(prev&&['rows','result','mean','m7','throat','modelEvidence','ageScope'].includes(prev.id)&&/^(vay |the )?(co |da )?du (luc |manh )?(khong|chua)$/.test(q))return 'm20';
  }
  function resolve(raw){
    const q=fold(raw),prev=memory.last;
    if(!q)return null;
    const exact=index.find(i=>i.forms[0]===q)?.item;
    if(exact)return exact;
    const topic=airwayTopic(q,prev);
    if(topic)return byid[topic];
    if(/\b(bo|loai|giu|khong tinh|khong lay|khong giu|tinh ca) (di |ca |nhip |luon ){0,2}r9\b|\br9.*\b(bo di|loai ra|khong tinh)\b|\b(doi|thay|giam|ha|chon|moc|loc|chenh|nguong).*\b2 *n\b/.test(q))return byid.filterCheck;
    if(/\b(98_1 *n|do nhay hai kenh|sai so (luc|do luc|5 *$)|15 (tren |trong )?17 dinh|dai (do |kiem tra )?luc|hieu chuan (the nao|xong chua|o muc nao|den dau))\b/.test(q))return byid.calibrationCheck;
    if(/\b(an toan|tren nguoi|nguoi that|benh nhan|nguong ep|cap cuu|hoi suc|cuu nguoi|tre em|lam tren nguoi|ep bao nhieu.*(dung|du))\b/.test(q))return byid.limits;
    if(/\b(dien thoai cua|mat khau|dia chi nha|so dien thoai|sac pin|pin dung|dung luong pin|dung duoc.*tieng|khoi luong (ca|may|bo|hop|cua)|nang.*(gam|gram|kg|ky|bao nhieu)|giai (may|nhat|thuong|nhi|ba|khuyen khich)|du bao thoi tiet|du bao gia|bao hanh|mua o dau|dat mua|bao gio ban|ten nguoi tap)\b/.test(q))return null;
    for(const [rx,id] of contestTopics)if(rx.test(q))return byid[id];
    const record=documents(q,prev);
    if(record)return record;
    if(/\b(dung ai|tich hop ai|co ai khong|dung tri tue nhan tao|ung dung ai|ai tren may|ai co chinh xac|ai la gi|may hoc|mo hinh ai)\b/.test(q)&&!/(ai .*kiem chung|ai .*xac nhan|ai thuc hien|ai lam)/.test(q))return byid.m18;
    if(/\b(co so (ly thuyet|ly luan|tham khao)|tham khao (o dau|tu dau)|bai bao khoa hoc|nen tang khoa hoc|tai lieu nen)\b/.test(q))return byid.refs;
    if(/\b((khong|chua|loi) (the )?(ket noi|noi duoc) (usb|cong|may|m1|duoc)|usb (khong|chua) (ket noi|nhan)|ko ket noi)\b/.test(q))return byid.u7;
    if(/\b(y nghia|gia tri|tac dung) (cua )?(de tai|nghien cuu|du an|m1|thiet bi|may nay)|\b(du an|de tai|m1) (co )?(y nghia gi|mang lai gi|co ich gi|giup duoc gi|giai quyet van de gi)\b/.test(q))return byid.c1;
    if(/\b(ai .*(kiem chung|xac nhan|kiem tra|tham dinh|cong nhan)|ai kiem chung|co ai kiem|kiem chung boi|kiem chung.*boi ai|co so nao xac nhan|ai da chung minh)\b/.test(q))return byid.proof;
    if(/\b(dieu tri|chua benh|chua hoc|chan doan|dung ngoai doi|tren nguoi|nguoi bi hoc|benh nhan)\b/.test(q))return byid.limits;
    if(/\b(khi nao|luc nao|ngay nao|thoi gian nao|tu bao gio|bao gio|hom nao)\b/.test(q)&&/tien hanh|thuc hien|ghi lai|thuc nghiem|thu nghiem|do dac|da do|thu thap/.test(q))return byid.origin;
    if(/\b(nguyen ly do|m1 hoat dong|trinh tu hoat dong|van hanh nhu the nao|may lam viec|m1 van hanh|cach thuc hoat dong|nguyen tac hoat dong)\b/.test(q)&&!/usb|gia|wifi|cam bien|ket noi/.test(q))return byid.method;
    if(/\b(ket qua|so lieu|lieu|du lieu|thong so|so do|luc) (moi nhat|hien tai|dang do|luc nay|ngay bay gio|truc tiep|vua do|vua nhap|toi vua nhap|tu may that bay gio)\b/.test(q))return {...byid.u1,id:'live',answer:'Mình chỉ tra cứu 17 đỉnh lực đã lưu trong Bảng 6. Để xem số đang đo, bạn hãy mở mục Theo dõi và kiểm tra kết nối với M1.',why:'Dữ liệu từ USB hay từ tệp Excel bạn vừa nhập không được đưa vào câu trả lời trong khung chat.',fact:'Bảng 6 ghi tại đỉnh của 17 lần ép trên nộm ngày 21/12/2026. Các giá trị này giữ nguyên trong phần hỏi đáp.',source:['Bảng 6 · IIIa','docs/bao-cao.pdf#page=11'],refs:[['Theo dõi','#theo-doi'],...byid.u1.refs],next:['u1','u5','u9'],simple:'Bấm Theo dõi để xem số trực tiếp. Mình chỉ đọc lại số liệu đã lưu trong báo cáo.'};
    if(/\b(du an (nay )?(la |ve )?gi|m1 la (mot )?(may|thiet bi|cai may|san pham|bo dung cu)|ten de tai|noi ve cai gi|no dung de lam gi|may nay de lam gi|day la cai gi|chua hieu gi|noi so qua|m1 (la sao|nghia la gi)|gioi thieu ngan)\b/.test(q))return byid.start;
    if(/\b(m1 do (duoc )?gi|no do (duoc )?gi|may (nay )?do (duoc )?gi|hoat dong the nao|hoat dong ra sao)\b/.test(q))return byid.method;
    if(/\b((can|phai|lai|sao) (can )?(do |gan |dung )?(ca )?(hai|2) (ben|goi|kenh)|chi (co |biet )?tong luc.*(du|biet)|vi sao.*do (trai|phai))\b/.test(q)&&!/cung luc|thoi diem|chon/.test(q))return byid.m1;
    if(/\br(?:55|56)\b/.test(q)&&/\br(?!55\b|56\b)\d+\b/.test(q))return outOfRange;
    if(/\b(r55|r56)\b/.test(q))return byid[/\br55\b/.test(q)?'m12':'m14'];
    if(/69_57|lam tron|0_01 n|tinh nham|cong.*(khong khop|sai|thieu)/.test(q))return byid.m5;
    if((/\br9\b|nhip (so |thu )?(9|chin)\b/.test(q)||memory.ids.includes(9))&&/canh bao|bat thuong|bao do|to do|nha tay|giu lai|loi gi|tai sao giu|sut am|sai ket qua/.test(q))return byid.m9;
    if(/(136|26 cap|8 cap|cap khac|cap nao khac|nhung cap|chi chon|ngoai .*r\d)/.test(q))return byid.pairs;
    if(/\b((tat ca |ca )?17 nhip|17 lan ep)\b/.test(q)&&/tu dau|nguon|do that|may tinh tu/.test(q))return byid.origin;
    if(/(nhung nhip|nhip nao|may nhip|bao nhieu nhip|liet ke|bao nhieu lan).*(lech|don).*(trai|phai|am|duong)/.test(q)&&!/nhat/.test(q))return aggregate(q);
    if(/\b(trung vi|gia tri o giua)\b/.test(q))return byid.x12;
    if(/\b(bao nhieu nguoi|so nguoi|nguoi tham gia|ban tham gia|so hoc vien)\b/.test(q))return byid.sample;
    if(/\b(da kiem chung|co ai xac nhan|ai da xac nhan|co ai kiem tra|co ai da chung minh|ai da do|ai xac minh)\b/.test(q))return /ai da do/.test(q)?byid.origin:byid.proof;
    if(/(tai sao|vi sao|co phai|chi co|chi la).*(chi |chon |lay |dung |ngoai )?r3.*r10/.test(q)&&/chi |chon |lay |ngoai |con cap/.test(q))return byid.m6;
    let ids=identify(q);
    if(ids.length){
      if(ids.length>2||ids.some(id=>!(id>=1&&id<=17)))return outOfRange;
      if(ids.length===1&&memory.ids.length===1&&!memory.ids.includes(ids[0])&&/so voi|so sanh|doi chieu|khac gi|chenh nhau/.test(q))ids.unshift(memory.ids[0]);
      return rows(ids,q)
    }
    const part=/\bgoi\b/.test(q)&&!/\b(goi ten|ke dau|goi la|goi bang|goi dien|tron goi|goi vat tu|goi phu kien|goi co khi)\b/.test(q)&&/\b(gia|tien|bao nhieu dong)\b/.test(q)?2:partTerms.findIndex(r=>r.test(q));
    const lastPart=memory.part;
    if(/(so lieu|du lieu|con so|ket qua).*(tren may that|ngoai thuc te|mo phong|that (hay|khong)|co that|tu tao|tu dung)/.test(q))return byid.origin;
    if(/\b(so lieu|du lieu|con so|ket qua).*(tu dau|lay o dau|nguon nao|ai do|cua ai)\b/.test(q)&&(!prev||['start','method','terms','hardware','learn','author','photos','sensors','c1'].includes(prev.id)))return byid.origin;
    if(/\b((xem |co |cho |xin |coi |tim )(anh|hinh)|hinh anh|anh that|anh chup|anh can canh|can canh|anh cua|^anh|^hinh)\b/.test(q)&&part>=0&&!/chi phi|bao nhieu|gia |gia$|ket noi|tai sao|phan biet|khac gi|trai|phai/.test(q)&&!/anh chi|anh oi/.test(q))return byid['pt'+part];
    if(/\b(m1|may nay|thiet bi).*(lam (bang|tu)|vat lieu|chat lieu)\b/.test(q)&&part<0)return byid.hardware;
    if(/\b(hoa don|gia mua thuc|thuc chi|gia that|bang gia goc|gia.*dau ra)\b/.test(q))return byid.c16;
    if(!/tham gia|danh gia|gia toc|gia tri/.test(q)&&(/\b(chi phi|gia (tung|ban|bao|ca|cua|may|mot|nhieu|thanh|the nao|ra sao|tam|khoang|la|tien|du kien|hien tai)|gia$|bao nhieu (tien|dong)|tien lam|het (nhi[e]?u|may|bao nhieu)|du toan|780_?000|780 nghin|780k|kinh phi|ton kem|dat khong|bao nhieu tien|ton bao nhieu)\b/.test(q)||/^gia (?!tri|su|dinh)/.test(q)||(/\b(bao nhieu|may tien|nhieu khong)\b/.test(q)&&/\b(gia|tien|giam gia)\b/.test(q)&&!/gia tri|danh gia|tham gia|tien bo|gia toc/.test(q)))){
      if(/gia tung|gia linh kien|bang gia|gia vat tu|tung mon/.test(q))return byid.u14;
      if(/(may|tron bo|tong cong|thiet bi|m1|du an|ca bo|bo nay|de tai)/.test(q)&&part<0&&!/mpu|mps|ap suat/.test(q))return price(q,null);
      const partName=part<0&&!/mpu|ap suat|mps|hx710/.test(q)&&prev?.costName;
      return price(partName?q+' '+partName:q,part>=0?part:lastPart);
    }
    const targetPart=part>=0?part:lastPart;
    if(targetPart!=null&&/\b(lam bang|lam tu|vat lieu|chat lieu|kich thuoc|thong so|do day|dai bao nhieu|rong bao nhieu|day bao nhieu)\b/.test(q)&&!/140|145|gen 2|thang 11|gia |chi phi|nguon|muc tieu/.test(q)){
      const record=PART_FACTS.dec[targetPart],base=byid['pt'+targetPart];
      const material=/lam bang|lam tu|vat lieu|chat lieu/.test(q);
      return {...base,answer:material?record.material:record.spec,why:(material?record.spec:record.material)+' '+record.build,tag:base.q.split(' có cấu tạo')[0]+' · '+(material?'Vật liệu':'Thông số')};
    }
    if(/\b(100 diem|lay mau.*do thi)\b/.test(q))return byid.x6;
    if(/\bp[123]\b/.test(q))return byid.x8;
    if(/cham.*luc|bi (to )?do|bao loi|canh bao|1_02/.test(q)&&!/usb|man hinh|wifi|sang|cam bien/.test(q)&&/1_02|canh bao.*nha|nhip loi/.test(q))return byid.m9;
    if(/\b(4_94|11_45|69_9|25_8|64_62|69_56)\b/.test(q))return rows([3,10],q);
    if(prev){
      if(/^(tai sao|vi sao|cach tinh|giai thich|the nao|sao|sao the|tai sao the nao|vi sao the nao)( lai| the| nua| vay| a| nhi)?$/.test(q))return recap(prev,'why');
      if(/^(con |vay |the )?(anh|hinh|hinh anh|anh dau|hinh dau|co anh khong|co hinh khong|cho xem anh|co anh that khong)( nua| vay| a)?$/.test(q))return recap(prev,'photo');
      if(memory.ids.length&&/^(vay |con |the |no |nhip do |nhip nay )*((ben |goi )?nao (chiu|nhan|lon|nang|nhieu|manh)|bao nhieu (n|mm)|(nghieng|lech|don) (sang |ve )?(dau|phia nao|ben nao)|ben nao (chiu )?nhieu|may phan tram|ti le bao nhieu)/.test(q))return rows(memory.ids,q);
      if(/(nguon|tai lieu|can cu|chung minh)/.test(q)&&/du toan|hoa don|bang gia/.test(q))return byid.c16;
      if(/(co tinh.*nom|tinh.*than nom|bao gom.*nom|co gom.*nom)/.test(q))return byid.c14;
      if(/(thu.*bao nhieu.*lan|lap.*lan|nguyen nhan|do dau|co chac)/.test(q)&&['m10','c13'].includes(prev.id))return byid.m10;
      if(/(hieu chuan|sai so)/.test(q)&&prev.id==='m17')return byid.m16;
      if(memory.ids.length&&/^(con |the |vay )?(ben (trai|phai)|goi (trai|phai)|vung cham|ma adc|f1|f2|tong luc|luc (trai|phai)|hai nhip (do|nay)|nh[i]?p nay)\b/.test(q))return rows(memory.ids,q);
      if(/\b((anh|hinh) (that|chup|do|cua no|cua phan|can canh|minh hoa|dau)|hinh anh|xem (anh|hinh)|co hinh|cho.* anh)\b/.test(q)&&part<0&&!/o dau.*gia/.test(q))return recap(prev,'photo');
      if(/(de hieu hon|don gian hon|noi lai|van chua hieu|vi du (khac|de hieu)|nhu cho tre|nhu hoc sinh)/.test(q))return recap(prev,'simple');
      if(lastPart!=null&&/(lam bang|vat lieu|kich thuoc|chat lieu|cau tao cua no|to the nao|thong so|gan o dau|nam o dau|co tac dung gi)/.test(q)&&part<0)return byid['pt'+lastPart];
      if(!/wifi|usb|adc|268|136|82_4|13 mm|69_57|14 17|hieu chuan|giay|bao nhieu nguoi|bao nhieu ban|kiem dinh|benh vien|ket noi|do lech chuan|khong tai|gen 2|an toan|phan loai|tham khao/.test(q)&&part<0){
        if(/(nguon|minh chung|bang chung|o trang nao|trang may|tai lieu nao|bang nao|lay.*dau|tu dau|dua (tren|vao) dau|dau ra|xac thuc|co that khong|so lieu dau|xem o dau|doi chieu o dau)/.test(q))return recap(prev,'source');
        if(/(noi (ro|ky|sau)|giai thich (them|ky|ro|sau)|chi tiet hon|dao sau|sau hon|lam ro|phan tich them|tinh (the nao|sao|ra|kieu gi|nhu nao)|tinh.*bang cach nao|tinh nhu the nao|cach nao tinh|so nay tinh|cach tinh|tai sao (lai|nhu|the|vay)|vi sao vay|co y nghia gi|nghia la sao|ke them)/.test(q)||/^(the |vay )?(vi sao|tai sao|sao|them|giai thich|ro hon|chi tiet|do la gi|vi du|con gi nua|the nao|tai sao the nao|sao the|giai thich di)( vay| the| nua)?$/.test(q))return recap(prev,'why');
      }
      if(/^(con )?(tiep|tiep theo|hoi tiep|cau tiep theo|ke tiep|roi sao nua)$/.test(q))return byid[prev.next.find(k=>!memory.items.includes(k))||prev.next[0]];
    }
    if(/\b(so lieu cua (no|may)|sau khi.*thu.*ket qua|ket qua thuc nghiem|nhom da lam duoc gi|lam duoc gi roi|ket qua dat duoc|co ket qua gi)\b/.test(q))return byid.result;
    if(/(chi phi|tien|gia).*linh kien/.test(q))return byid.c15;
    if(/(dinh.*(cung luc|khac nhau)|cao nhat.*cong|cong.*(dinh|cao nhat)|cung thoi diem)/.test(q))return byid.m3;
    if(/(luc am.*lech am|lech am.*luc am)/.test(q))return byid.x4;
    if(/(la de tai gi|chua biet gi|khong biet gi|moi vao trang|de tai (nay )?noi ve|m1 la gi|gioi thieu de tai)/.test(q)&&part<0&&!/hieu chuan|dinh|chot|tai sao/.test(q))return byid.start;
    if(/(goi|cam bien|goi do|thiet bi|bo phan|chi tiet).*(chat lieu|lam (tu|bang)|kich thuoc|thong so|vat lieu)/.test(q)&&part>=0)return byid['pt'+part];
    if(/(khong co may|khong mang may|khong co thiet bi)/.test(q))return byid.u12;
    if(/(cam bien.*do luc|bo phan nao do luc|goi do.*la gi|goi de ke dau)/.test(q)&&!/fsr|mang|vung cham|50 kg/.test(q))return byid.pt2;
    if(/^(m1|may|may nay|thiet bi nay|du an|de tai|day) (co |la |dung )?(tac dung gi|lam gi|cai gi|gi|de lam gi|de lam chi|de lam j|la j|j|sao|the nao|ve gi|nghien cuu gi)( vay| a| nhi| the| vay a)?$/.test(q))return byid.start;
    if(/(hieu qua|danh gia).*hoc|sinh vien.*(nhom|hoc|thuc hanh)/.test(q))return byid.m19;
    if(/(benh vien nao|kiem dinh|kiem chung doc lap)/.test(q))return byid.proof;
    if(/\b\d{3,}\b/.test(q)&&!/(921600|115200|780000|2026|2027|1000|268|136|200|120|711|6050|480|320|5998|461|402|780|450|330|140|145|100|735)/.test(q))return null;
    if(/\b(tinh moi|gi moi|loi ich|khac gi).*(nom|truoc|thuong|cu)\b/.test(q))return byid.c1;
    if(/(ket noi|cap|usb|cong com).*(loi|khong (thay|co|ra|nhan|hien)|dung yen|dung im)|do thi.*(treo|khong nhay|dung im|dung yen)/.test(q))return byid.u7;
    if(/(goi.*mang|mang.*goi|phan biet.*(fsr|goi do|mieng tron))/.test(q))return byid.x1;
    if(/(ket noi|usb).*(wifi)|wifi.*(ket noi|usb)/.test(q))return byid.c13;
    if(/(may tinh|ket noi|so lieu|theo doi).*dien thoai/.test(q))return byid.u10;
    if(/(lap|gan) .*tren nom|lap.*vao nom/.test(q)&&!/bat ra|them thiet bi/.test(q))return byid.c12;
    if(/\b(tam ep|tam mica)\b/.test(q)&&/kich thuoc|day bao|lam bang|chuc nang/.test(q))return byid.pt3;
    if(/(nut bat|bat ra|gan them|nhan biet.*nom)/.test(q))return byid.c1;
    if(/(hai (mili ?met|mm)|2 mm|sai so vi tri)/.test(q))return byid.m17;
    if(/^(m1|tn03|chao|hi|hello)$/.test(q))return byid.start;
    if(q==="gia tri"||q==="gia tri nay"||q==="tin hieu"||q==="cam bien"||q==="vi tri")return null;
    const rankedList=ranked(raw);
    if(rankedList[0]?.score>=3)return rankedList[0].item;
    for (const [rx,id] of intents)if(rx.test(q))return byid[id];
    if(part>=0)return byid['pt'+part];
    if(rankedList[0]?.score>=.64&&rankedList[0]?.score-rankedList[1]?.score>.015)return rankedList[0].item;
    return null
  }
  function remember(item){
    if(!item||item.id==='outside')return;
    const base=item.base||item;
    memory.last=base;
    memory.items=[base.id,...memory.items].slice(0,6);
    if(base.ids)memory.ids=base.ids;
    else if(['result','m4','calc'].includes(base.id))memory.ids=[3,10];
    else if(base.id==='m9')memory.ids=[9];
    else if(!['m5','pairs','units','origin','proof'].includes(base.id))memory.ids=[];
    memory.part=base.part??forPart(base.id)
  }
  function reset(){memory.items=[];memory.ids=[];memory.last=null;memory.part=null}
  return {resolve,ranked,remember,reset,rows,recap,memory};
};

