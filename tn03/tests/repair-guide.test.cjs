const assert=require('node:assert/strict');
const test=require('node:test');
const vm=require('node:vm');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const ctx={window:{}};
for (const src of ['faults.js','repair-guide.js']){
 vm.runInNewContext(readFileSync(join(__dirname,'../assets',src),'utf8'),ctx);
}
const {M1Faults:F,M1Repair:{guide}}=ctx.window;
const inspect=(tag,part)=>F.inspectLine('#M1DIAG,1,'+tag+','+part);
function check(e,level){
 const out=guide(e);
 assert.equal(out.level,level);
 for(const key of ['headline','tech','replace','reason'])assert.ok(out[key]?.trim(),key);
 assert.ok(out.basic.length>0&&out.basic.length<=3);
 assert.ok(out.basic.every(s=>typeof s==='string'&&s.trim()));
 assert.match(out.replace,/kỹ thuật viên xác nhận|căn cứ thay/);
 assert.doesNotMatch(JSON.stringify(out),/undefined|\[object Object\]|<script>/);
 return out
}
test('M1 · cảnh báo nguy hiểm luôn ưu tiên dừng máy và gọi 114 nếu có khói, lửa',()=>{
 const d=F.create(()=>0);d.manualStop('all');
 for(const e of [d.snapshot().danger,inspect('VDD_MV',3601),inspect('HOT','TFT'),inspect('OVER_CURRENT','USB'),
                  {code:'LINK',zone:'usb',level:'danger'},['Bo nóng','HOT','esp']]){
  const out=check(e,'stop'),s=out.basic.join(' ');
  assert.match(s,/114/);assert.match(s,/Chỉ ngắt nguồn nếu an toàn/);assert.match(s,/Không cấp điện lại/);
  assert.doesNotMatch(s,/cắm chắc|kiểm tra dây|thử lại/i);
 }
});
test('M1 · mất USB, lỗi dữ liệu và sụt áp có hướng xử lý riêng',()=>{
 for(const code of ['EMPTY','LINK','GAP']) {
  const out=check({code,zone:'usb'},'basic');
  assert.match(out.basic[0],/ngắt mọi nguồn/);
  assert.match(out.basic[1],/để máy tắt/);
  assert.match(out.basic[2],/cáp truyền dữ liệu/);
 }
 assert.match(check({code:'PORT'},'basic').headline,/quyền/);
 assert.match(check({code:'FORMAT'},'basic').tech,/baud/);
 for(const e of [inspect('VDD_MV',2999),F.inspectLine('Brownout detector was triggered')]){
  const out=check(e,'tech');
  assert.match(out.tech,/VDD33/);
  assert.match(out.basic.join(' '),/Không tăng điện áp/);
 }
 check(inspect('VDD_MV',3000),'watch');
 check(inspect('VDD_MV',3600),'watch');
});
test('M1 · chuyển đúng vị trí cho kỹ thuật viên, tránh khuyên mở hộp',()=>{
 for(const part of Object.keys(F.locations)){
  for(const tag of ['NO_ACK','OPEN']){
   const out=check(inspect(tag,part),'tech');
   assert.match(out.basic.join(' '),/Không mở hộp/);
  }
 }
 for(const [part,label] of [['IDC_IN','phía mạch đọc'],['IDC_OUT','phía hộp'],['FSR_IN','phía trong'],['FSR_UP','phía trên'],['F1','trái'],['F2','phải']]){
  assert.ok(guide(inspect('OPEN',part)).tech.includes(label));
 }
 assert.match(check(['Giắc chưa cắm','LOOSE','idc'],'tech').replace,/gài lại/);
 assert.match(check({code:'SCREEN',zone:'tft'},'tech').replace,/màn hình TFT/);
 for(const code of ['CLOCK','FRESH','RESET'])check({code,zone:'esp'},'tech');
});
test('M1 · thử trên nộm không khẳng định thiết bị hoàn toàn an toàn',()=>{
 for(const [key,zone] of Object.entries(F.targets)){
  for(const code of ['STATIC','SHORT'])assert.match(check({code,zone,key},'basic').basic.join(' '),/5 giây/);
 }
 assert.match(check({code:'DIP',zone:'right',key:'idle'},'basic').basic.join(' '),/Không tải/);
 for(const e of [null,undefined,{code:'BASE'},{code:'VARIED'},{code:'__proto__',zone:'constructor',part:'<script>'}])check(e,'watch');
});
