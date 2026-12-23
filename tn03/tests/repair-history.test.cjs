const assert=require('node:assert/strict');
const test=require('node:test');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const ctx={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../assets/repair-history.js'),'utf8'),ctx);
const {clean,assess,evaluate}=ctx.window.M1History;
const copy=v=>JSON.parse(JSON.stringify(v));
const sig='OPEN/idc/IDC_IN/',out='OPEN/idc/IDC_OUT/';
const uuid=n=>'abcde000-0000-4000-8000-'+String(n).padStart(12,'0');
const row=(idx,cause='loose',signature=sig)=>({id:uuid(idx),signature,cause,confirmed:true,retested:true});
const group=(...labels)=>labels.map((label,i)=>row(i,label));
test('Giữ thứ tự, bỏ nội dung riêng tư và sửa đúng một phiếu cho mỗi mã',()=>{
 const original={...row(1),mail:'private',date:'2026-01-01T01:01:01Z'};
 const correction={...row(1,'cable'),id:uuid(1).toUpperCase()};
 const closed=[original,row(2),correction];
 assert.deepEqual(copy(clean(closed)),[row(1,'cable'),row(2)]);
 assert.equal(original.cause,'loose');
 assert.equal(original.mail,'private');
 assert.equal(evaluate(closed).total,2);
});
test('Từ chối dữ liệu hỏng, quá 100 phiếu và phiếu chưa xác nhận hoặc chưa thử lại',()=>{
 for(const bad of [{id:'abc'},{signature:'OPEN/idc/IDC_IN'},{signature:'OPEN/idc/<script>/'},
                   {signature:'OPEN/idc/IDC_IN/__proto__'},{signature:'OPEN/usb/IDC_IN/'},{signature:'DIP/right//right'},{cause:'constructor'},{cause:'__proto__'},
                   {cause:''},{confirmed:'true'},{confirmed:false},{retested:1},{retested:false}]){
  assert.throws(()=>clean([{...row(1),...bad}]));
 }
 for(const bad of [null,{},[null],new Array(101).fill(row(2))])assert.throws(()=>clean(bad));
 assert.equal(clean(Array.from({length:100},(_,i)=>row(i))).length,100);
});
test('Cần ít nhất ba phiếu cùng nguyên nhân và quá nửa đúng vị trí, loại phiếu đang xét',()=>{
 const two=group('loose','loose');
 const three=[...two,row(2),row(3,'cable',out),row(4,'loose','LINK/usb//')];
 assert.deepEqual(copy(assess(two,sig)),{count:2,votes:2,cause:null});
 assert.deepEqual(copy(assess(three,sig)),{count:3,votes:3,cause:'loose'});
 assert.deepEqual(copy(assess(three,sig,uuid(1).toUpperCase())),{count:2,votes:2,cause:null});
 assert.equal(assess(group('loose','loose','loose','cable','board','connector'),sig).cause,null);
 assert.equal(assess(group('loose','loose','loose','cable','cable','cable'),sig).cause,null);
 assert.equal(assess(group('loose','loose','loose','cable','board'),sig).cause,'loose');
 assert.equal(assess([row(0),row(0),row(0)],sig).cause,null);
});
test('Thử lần lượt chỉ dùng những phiếu trước và tính lại sau khi sửa',()=>{
 const records=group('loose','loose','loose','cable','loose');
 assert.deepEqual(copy(evaluate(records)),{total:5,predicted:2,matched:1});
 assert.deepEqual(copy(evaluate([...records,row(0,'cable')])),{total:5,predicted:0,matched:0});
 assert.deepEqual(copy(evaluate([])),{total:0,predicted:0,matched:0});
});
test('Không dùng lịch sử để đưa gợi ý cho cảnh báo nguy hiểm',()=>{
 for(const s of ['HOT/esp/ESP/','OVER_CURRENT/usb/USB/','OBSERVED/all//','HIGH/power//']){
  const records=Array.from({length:5},(_,i)=>row(i,'intact',s));
  assert.deepEqual(copy(assess(records,s)),{count:0,votes:0,cause:null});
  assert.deepEqual(copy(evaluate(records)),{total:5,predicted:0,matched:0});
 }
});

test('Tương thích vị trí của máy, không suy đoán từ mẫu thiếu hay chỉ có minh họa',()=>{
 for(const s of ['SHORT/load//total','VARIED/fsr//inside','BASE/right//idle','NONE/all//','SCREEN/tft//','LOOSE/idc//']){
  assert.equal(assess([row(0,'cable',s),row(1,'cable',s),row(2,'cable',s)],s).cause,null);
 }
 const api={window:{}};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../assets/faults.js'),'utf8'),api);
 const {locations,targets}=api.window.M1Faults;
 for(const [part,zone] of Object.entries(locations))assert.equal(clean([row(1,'cable','OPEN/'+zone+'/'+part+'/')]).length,1);
 for(const [key,zone] of Object.entries(targets))assert.equal(clean([row(2,'noise',(key==='idle'?'DIP':'STATIC')+'/'+zone+'//'+key)]).length,1);
});
