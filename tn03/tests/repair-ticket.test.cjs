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
