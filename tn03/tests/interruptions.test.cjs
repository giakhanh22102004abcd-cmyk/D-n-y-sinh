// Deterministic simulated USB input. No physical fault or part replacement is inferred.
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const api={};
for(const name of ['faults','repair-guide','repair-ticket'])
  Function('window',fs.readFileSync(path.join(__dirname,'../assets/'+name+'.js'),'utf8'))(api);
function station(){
  let clock=0;
  const d=api.M1Faults.create(()=>clock);
  d.begin('usb');
  return {
    d,wait(ms){clock+=ms},line:s=>d.line('#M1DIAG,1,'+s),
    sample:(extra={})=>d.frame({t:clock,f1:0,f2:0,...extra}),
    focus(reason,code=reason,part){
      const {alerts,interruption:i}=d.snapshot();
      if(!reason)return assert.equal(i,null);
      assert.ok(i&&alerts.includes(i.event),'The selected event must belong to this snapshot.');
      assert.deepEqual([i.reason,i.event.code,i.event.part],[reason,code,part]);
      return i;
    }
  }
}

test('Dừng có chủ đích, chưa từng nhận mẫu và phát lại không tạo sự cố đang chạy',()=>{
  const {d,sample,wait,focus}=station();
  wait(3000);focus();d.invalid();focus();d.stop('lost');focus();
  d.begin('usb');sample();d.stop();wait(9000);focus();
  d.manualStop('usb');focus();assert.ok(d.locked());d.acknowledge();
  for(const kind of ['sample','file','viewer','idle']){
    d.begin(kind);sample();d.stop('lost');focus();
  }
});

test('Mất dữ liệu đang chạy · chốt thời gian và số mẫu, tự bỏ khi nhận lại dữ liệu',()=>{
  const {d,sample,wait,focus}=station();
  sample();wait(100);sample();wait(1999);focus();
  wait(1);
  const {at,last,count,deviceTime}=focus('GAP');
  assert.deepEqual([at,last,count,deviceTime],[2100,100,2,100]);
  wait(6000);assert.equal(focus('GAP').at,at);
  sample({t:100});focus();
  wait(10);d.invalid();focus();wait(1990);focus('FORMAT');
  sample();focus();wait(40);d.stop('lost');wait(10000);
  const end=focus('LINK');
  assert.deepEqual([end.at,end.last,end.count,end.event.zone],[10140,10100,4,'usb']);
  d.begin('usb');focus();sample({t:42});wait(2000);focus('GAP');
  sample({t:42});focus();
});

test('Chỉ tự chọn cảnh báo từ bo gần lúc dừng, tôn trọng CLEAR và điện áp đã hồi phục',()=>{
  const {d,sample,wait,focus,line}=station();
  line('OPEN,IDC_IN');wait(2100);sample();wait(2100);focus('GAP');
  assert.ok(d.snapshot().alerts.some(e=>e.part==='IDC_IN'));
  line('OPEN,IDC_OUT');focus('GAP','OPEN','IDC_OUT');
  line('NO_ACK,MPU6050');focus('GAP','NO_ACK','MPU6050');
  line('OPEN,IDC_OUT');focus('GAP','OPEN','IDC_OUT');
  line('CLEAR,IDC_OUT');focus('GAP','NO_ACK','MPU6050');
  line('CLEAR,MPU6050');focus('GAP');
  line('VDD_MV,2870');focus('GAP','LOW');
  line('VDD_MV,3310');focus('GAP');
  d.line('Brownout detector was triggered');
  d.stop('lost');wait(8000);
  assert.equal(focus('LINK','BROWN').event.zone,'power');
  d.begin('usb');sample();focus();
});

test('Đúng nhánh khi bo báo trước lúc mất USB, phiếu vẫn dùng định dạng M1/1',()=>{
  for(const part of ['IDC_IN','IDC_OUT','F1','F2','FSR_IN','FSR_UP','HX711','TFT','USB']){
    const {d,sample,wait,focus,line}=station();
    sample();wait(20);line('OPEN,'+part);wait(80);sample();wait(100);
    d.stop('lost');
    const i=focus('LINK','OPEN',part);
    assert.equal(i.event.zone,api.M1Faults.locations[part]);
    const ticket=api.M1Ticket.make(d.snapshot(),i.event,false,'abad0000-2222-4111-a333-123456789abc');
    assert.equal(ticket.format,'M1/1');
    assert.equal('interruption' in ticket,false);
    assert.deepEqual(api.M1Ticket.analyze(ticket).events.map(e=>e.code),['OPEN','LINK']);
  }
});

test('Không bỏ mất cờ HX711 và đồng hồ đứng khi luồng dừng giữa hai lượt cập nhật',()=>{
  for(const frozen of [true,false]){
    const {d,sample,wait,focus,line}=station();
    const code=frozen?'CLOCK':'FRESH';
    for(let i=0;i<7;i++){
      if(i)wait(500);
      sample({co_mau_moi:0,...(frozen?{t:200}:{})});
    }
    const initial=focus(code);
    assert.deepEqual([initial.at,initial.last,initial.count,initial.deviceTime],[2000,2000,5,frozen?200:2000]);
    wait(2800);focus('GAP',code);d.stop('lost');
    assert.equal(focus('LINK',code).at,initial.at);
    d.begin('usb');
    for(let i=0;i<5;i++){wait(500);sample({co_mau_moi:0})}
    line('NO_ACK,HX711');focus('FRESH','NO_ACK','HX711');
    sample({co_mau_moi:1});focus();
    d.stop('lost');focus('LINK','NO_ACK','HX711');
  }
});

test('Cảnh báo an toàn luôn ưu tiên, kể cả khi phát hiện sau khi đã mất mẫu',()=>{
  const {d,sample,wait,focus,line}=station();
  sample();line('OPEN,IDC_IN');wait(2500);focus('GAP','OPEN','IDC_IN');
  wait(60000);line('NO_ACK,MPU6050');focus('GAP','OPEN','IDC_IN');
  line('HOT,ESP');d.stop();focus('HOT','HOT','ESP');
  d.acknowledge();focus();
  d.begin('usb');sample();d.manualStop('hx');d.stop();
  assert.equal(focus('OBSERVED').event.zone,'hx');
});

test('Giữ đúng đầu IDC khi bo lặp cảnh báo, bỏ khi có CLEAR',()=>{
  const {d,sample,wait,focus,line}=station();
  sample();line('OPEN,IDC_IN');wait(200);line('OPEN,IDC_OUT');wait(2000);
  focus('GAP','OPEN','IDC_OUT');wait(5000);line('OPEN,IDC_OUT');
  focus('GAP','OPEN','IDC_OUT');
  const s=d.snapshot();
  const t=api.M1Ticket.make(s,s.interruption.event,false,'abad0000-2222-4111-a333-123456789abc');
  assert.equal(api.M1Ticket.analyze(t).events[0].part,'IDC_OUT');
  line('CLEAR,IDC_OUT');focus('GAP','OPEN','IDC_IN');
  line('CLEAR,IDC_IN');focus('GAP')
});

test('Cảnh báo nguy hiểm dùng thời điểm và số mẫu khi ngừng đọc, kể cả sau lần dừng trước',()=>{
  const {d,sample,wait,focus,line}=station();
  sample({t:100});wait(6000);line('HOT,HX711');d.stop();wait(3000);
  const hot=focus('HOT','HOT','HX711');
  assert.deepEqual([hot.at,hot.last,hot.count,hot.deviceTime],[6000,0,1,100]);
  d.acknowledge();d.begin('usb');
  for(let i=0;i<6;i++){sample({t:42});wait(500)}
  assert.equal(focus('CLOCK').count,5);
  line('VDD_MV,3700');d.stop();wait(1500);
  const high=focus('HIGH');
  assert.deepEqual([high.at,high.last,high.count,high.deviceTime],[12000,11500,6,42]);
});

test('Không cần màn hình cập nhật để ghi nhớ đúng thứ tự cảnh báo trước khi mất mẫu',()=>{
  const {sample,wait,focus,line}=station();
  sample();line('OPEN,IDC_IN');wait(200);line('OPEN,IDC_OUT');
  wait(6500);line('OPEN,IDC_OUT');line('OPEN,IDC_IN');
  // First panel read occurs after both reports have been repeated.
  focus('GAP','OPEN','IDC_OUT');
  line('CLEAR,IDC_OUT');focus('GAP','OPEN','IDC_IN');
  line('CLEAR,IDC_IN');line('OPEN,IDC_OUT');focus('GAP');
  sample();focus();wait(2000);focus('GAP','OPEN','IDC_OUT');
});

test('Ghi nhận lại vị trí khi cổng thực sự ngắt sau thời gian dài không có mẫu',()=>{
  for(const elapsed of [1999,2000,2001]){
    const {d,sample,wait,focus,line}=station();
    sample();line('OPEN,IDC_IN');wait(60000);
    line('NO_ACK,MPU6050');wait(elapsed);
    focus('GAP','OPEN','IDC_IN');
    d.stop('lost');wait(3000);
    if(elapsed<=2000)focus('LINK','NO_ACK','MPU6050');
    else focus('LINK','OPEN','IDC_IN');
  }
});

test('Khi điện áp hồi phục, bản tin thấp cũ không được dùng để khoanh vùng lại',()=>{
  const {d,sample,wait,focus,line}=station();
  sample();line('VDD_MV,2800');wait(6200);line('VDD_MV,2900');
  focus('GAP','LOW');line('VDD_MV,3300');focus('GAP');
  line('VDD_MV,2999');focus('GAP');
  line('VDD_MV,3300');d.stop('lost');focus('LINK');
});
