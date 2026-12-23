const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const w={};
for(const name of ['faults','repair-guide','repair-ticket','repair-history'])Function('window',fs.readFileSync(path.join(__dirname,'../assets/'+name+'.js'),'utf8'))(w);
const T=w.M1Ticket,id='88888888-2222-4111-a333-123456789abc';
function usb(...lines){
 const d=w.M1Faults.create(()=>0);d.begin('usb');
 for(const l of lines)d.line('#M1DIAG,1,'+l);
 return T.make(d.snapshot(),null,false,id)
}
test('Dữ liệu chuyển giao không chứa giá trị thô, ghi chú hay định danh thiết bị',()=>{
 const a=usb('OPEN,IDC_IN'),b=T.analyze(a);
 assert.equal(b.signature,'OPEN/idc/IDC_IN/');assert.equal(b.learn,true);
 for(const x of [{...a,device:'M1'},{...a,events:[{...a.events[0],key:'raw'}]},{...a,events:[{...a.events[0],zone:'esp'}]},{...a,events:[{code:'HIGH',zone:'power'}]}])assert.throws(()=>T.analyze(x));
 assert.match(T.note(a),/phía mạch đọc/)
});
test('Tách riêng phiếu mô phỏng, số đo cũ và nhiều cảnh báo',()=>{
 for(const [code,zone] of [['LOW','power'],['LOOSE','idc'],['DIP','right'],['STATIC','left'],['HOT','esp'],['NO_ACK','pressure']]){
  const t=T.make(null,{code,zone},true,id);
  assert.equal(T.analyze(t).learn,false);assert.match(T.note(t),/MINH HỌA/);
 }
 const t=usb('VDD_MV,2890');assert.equal(T.analyze(t).guide.level,'tech');
 t.voltage.stale=true;assert.equal(T.analyze(t).learn,false);
 const a=T.analyze(usb('OPEN,IDC_OUT','NO_ACK,MPU6050'));
 assert.equal(a.events.length,2);assert.equal(a.learn,false)
});
test('Một phiếu gồm nhiều lỗi luôn ưu tiên cảnh báo nguy hiểm và cấm học',()=>{
 for(const end of ['HOT,HX711','OVER_CURRENT,TFT','VDD_MV,3900']){
  const t=usb('OPEN,IDC_IN',end),a=T.analyze(t);
  assert.equal(a.learn,false);assert.equal(a.guide.level,'stop');assert.match(T.note(t),/114/)
 }
});
test('Nhật ký tiêu chuẩn không có VDD33 không bị gán sụt áp',()=>{
 const t=usb();assert.equal(t.voltage,null);assert.equal(T.analyze(t).guide.level,'watch');assert.equal(T.analyze(t).learn,false)
});

function stopped(steps){
 let ms=0;
 const d=w.M1Faults.create(()=>ms);
 d.begin('usb');d.frame({t:0,f1:1,f2:2});
 for(const step of steps){
  if(typeof step==='number'){ms+=step;d.frame({t:ms,f1:1,f2:2})}
  else d.line('#M1DIAG,1,'+step);
 }
 d.stop('lost');
 const s=d.snapshot();
 return T.make(s,null,false,id)
}
test('Phiếu giữ đúng giắc hoặc nguồn theo thứ tự cảnh báo trên trạm',()=>{
 const t=stopped(['VDD_MV,2870',100,'OPEN,IDC_OUT']);
 const a=T.analyze(t);
 assert.equal(a.events[0].part,'IDC_OUT');assert.equal(a.location,'Cáp dẹt IDC');
 assert.equal(a.guide.level,'tech');assert.equal(a.learn,false);
 assert.equal(a.events[1].code,'LOW');
 assert.equal(T.analyze(stopped(['OPEN,IDC_OUT',100,'VDD_MV,2870'])).events[0].code,'LOW');
 const old={...t};delete old.focus;
 assert.equal(T.analyze(old).events[0].code,'LOW');
});
test('Vùng mất USB hiện tại và cảnh báo kỹ thuật cũ được trình bày riêng',()=>{
 for(const line of ['OPEN,IDC_IN','VDD_MV,2870']){
  const t=stopped([line,1400,1400]),a=T.analyze(t);
  assert.equal(a.events[0].code,'LINK');assert.equal(a.guide.level,'tech');
  assert.equal(a.location,'Cổng USB-C');assert.equal(a.learn,false);
  assert.match(a.caution,/kỹ thuật viên/);assert.match(T.note(t),/Còn cảnh báo/);
 }
});
test('Chỉ cho đánh dấu sự kiện có trong phiếu và luôn ưu tiên dừng an toàn',()=>{
 const t=stopped(['OPEN,F1',100,'OPEN,IDC_IN']);
 for(const focus of ['voltage',0,'',null,'untrusted'])assert.throws(()=>T.analyze({...t,focus}));
 const hot={code:'HOT',part:'ESP',zone:'esp'};
 const cases=[{...t,events:[...t.events,hot]}, {...t,voltage:{mv:3650,stale:true}}];
 for(const ticket of cases){
  const a=T.analyze(ticket);assert.equal(a.guide.level,'stop');assert.equal(a.caution,'');
  assert.ok(['HOT','HIGH'].includes(a.events[0].code));
 }
});
