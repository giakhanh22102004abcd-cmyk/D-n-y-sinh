// Synthetic USB frames. The browser clock is independent of t_ms on the board.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const api={};
for(const file of ['protocol','faults']){
  Function('window',fs.readFileSync(path.join(__dirname,'../assets',file+'.js'),'utf8'))(api);
}
const {create,inspectLine}=api.M1Faults;
function setup(mono=false){
  let time=0;
  const d=create(()=>time);
  d.begin('usb',mono);
  return {
    d,read:d.snapshot,advance(ms){time+=ms},
    codes:()=>d.snapshot().alerts.map(a=>a.code),
    send:(row={})=>d.frame({t:time,...(mono?{luc_N:0}:{f1:0,f2:0}),...row})
  };
}
function probe(key,row,mono=false){
  const {d,read,send,advance}=setup(mono);
  assert.ok(d.start(key));
  assert.equal(d.start(key),false);
  for(let i=0;i<10;i++){send(row(i));advance(500)}
  const {result,alerts}=read();
  assert.equal(result.key,key);
  // A channel probe can coincide with an independent link or timing alert.
  assert.deepEqual(alerts.filter(a=>a.source==='probe').map(a=>a.code),result.level==='check'?[result.code]:[]);
  return result;
}

test('USB · chờ mẫu đầu, sai định dạng, mất mẫu và phục hồi',()=>{
  const {d,read,advance,codes,send}=setup();
  assert.equal(read().waiting,true);
  advance(1999);assert.deepEqual(codes(),[]);
  advance(1);assert.deepEqual(codes(),['EMPTY']);
  d.invalid();assert.deepEqual(codes(),['FORMAT']);
  send();assert.deepEqual(codes(),[]);assert.equal(read().bad,1);
  advance(2000);assert.deepEqual(codes(),['GAP']);
  send();assert.deepEqual(codes(),[]);
  d.stop();advance(5000);assert.deepEqual(codes(),[]);
  d.begin('usb');d.stop('lost');assert.deepEqual(codes(),['LINK']);
  d.failed('failed');assert.deepEqual(codes(),['PORT']);
  d.begin('usb');assert.deepEqual(codes(),[]);
});

test('USB · không lấy cảnh báo từ phát lại, CSV hay điện thoại',()=>{
  const {d,read,advance,codes,send}=setup();
  for(const source of ['sample','file','viewer','idle']){
    d.begin('usb');send({ax:0});d.invalid();
    d.line('#M1DIAG,1,OPEN,F2');d.line('#M1DIAG,1,VDD_MV,2800');
    assert.ok(d.start('imu'));
    d.begin(source);send();d.invalid();advance(6000);
    assert.equal(d.line('#M1DIAG,1,HOT,ESP'),false);
    assert.equal(d.start('imu'),false);
    const s=read();
    assert.deepEqual([s.kind,s.count,s.bad,s.active,s.probe,s.result,s.voltage,s.seen],
      [source,0,0,false,null,null,null,[]]);
    assert.deepEqual(codes(),[]);
    d.begin('usb');assert.deepEqual(codes(),[]);
  }
});

test('D5 · cờ HX711 lặp xen kẽ, áp suất 0 và trạng thái chấm không báo hỏng',()=>{
  const {d,read,advance,codes}=setup();
  const parser=new api.M1Parser('d5');
  for(let i=0;i<600;i++){
    d.frame(parser.parse([i*5,0,0,0,0,Number(i%3===0),0,0,0,0,9.81,0,0,0,0,0,0,'HOT'].join(',')));
    advance(5);
  }
  assert.equal(read().count,600);assert.ok(read().seen.includes('ap_suat'));
  assert.deepEqual(codes(),[]);
  for(let i=0;i<=4;i++){
    if(i)advance(500);
    d.frame({t:3000+i*500,f1:0,f2:0,co_mau_moi:0});
  }
  assert.deepEqual(codes(),['FRESH']);
  assert.equal(read().alerts[0].zone,'hx');
  d.frame({t:5005,f1:0,f2:0,co_mau_moi:1});
  assert.deepEqual(codes(),[]);
});

test('Dấu thời gian lặp, lùi và thông báo sụt áp từ ESP32',()=>{
  const {d,advance,send,codes}=setup();
  for(let i=0;i<5;i++){send({t:30});advance(500)}
  assert.deepEqual(codes(),['CLOCK']);
  send({t:0});assert.deepEqual(codes(),['RESET']);
  d.rescan();assert.deepEqual(codes(),[]);
  send({t:70});send({t:1});
  assert.equal(d.line('E (412) brownout: Brownout detector was triggered'),true);
  d.rescan();assert.deepEqual(codes(),['BROWN']);
  assert.equal(d.locked(),false);
});

test('Thử trong 5 giây · chỉ đánh giá phần đã đo, không kết luận hở dây',()=>{
  const {d,read,advance,send,codes}=setup();
  assert.ok(d.start('left'));
  for(let i=0;i<10;i++){send({f2:i});advance(450)}
  advance(499);assert.equal(read().result,null);
  advance(1);
  assert.deepEqual(codes(),['STATIC']);assert.equal(read().result.zone,'left');
  d.rescan();assert.deepEqual(codes(),[]);
  assert.equal(probe('right',i=>({f2:i})).code,'VARIED');
  assert.equal(probe('inside',i=>({fsr_trong:i,co_mau_moi:0})).code,'VARIED');
  assert.equal(probe('up',()=>({fsr_len:0})).code,'STATIC');
  assert.equal(probe('imu',i=>({ax:0,ay:0,az:9.81,gx:0,gy:0,gz:i})).code,'VARIED');
  assert.equal(probe('total',i=>({luc_N:i}),true).code,'VARIED');
  assert.equal(d.start('total'),false);
  d.single();assert.equal(d.start('right'),false);assert.ok(d.start('total'));
  d.cancel();assert.equal(read().probe,null);
});

test('Thử thiếu dữ liệu, mất mẫu hoặc ngắt giữa chừng chỉ trả về SHORT',()=>{
  for(const [key,row] of [
    ['inside',()=>({})],
    ['imu',i=>({ax:i,ay:0,az:9.81,gx:0,gy:0})],
    ['left',i=>({f1:i,co_mau_moi:0})],
    ['right',i=>({t:1,f2:i})],
    ['right',i=>({t:i*5,f2:i})],
    ['left',i=>({t:i*500+(i>=5?5000:0),f1:i})],
    ['right',i=>({t:(i%5)*500,f2:i})]
  ])assert.equal(probe(key,row).code,'SHORT');
  const {d,send,read,advance}=setup();
  assert.ok(d.start('right'));send();advance(800);d.stop();
  assert.equal(read().result.code,'SHORT');
  d.begin('usb');assert.equal(read().result,null);
});

test('Không tải · chỉ đếm F₂ dưới −0,9 N trên mẫu mới',()=>{
  assert.equal(probe('idle',()=>({f2:-.9,f1:-1.02})).code,'BASE');
  const dip=probe('idle',i=>({f2:i===3?-1.02:0}));
  assert.deepEqual([dip.code,dip.dips,dip.zone],['DIP',1,'right']);
  const {d,send,advance,read}=setup();
  d.start('idle');
  for(let i=0;i<20;i++){
    send({f2:i%2?-1.2:0,co_mau_moi:i%2?0:1});
    advance(250);
  }
  assert.deepEqual([read().result.count,read().result.code],[10,'BASE']);
});

test('Bản tin chẩn đoán riêng · nhận đúng giắc và chỉ xóa đúng vị trí',()=>{
  const {d,read,codes}=setup();
  assert.ok(d.line('#M1DIAG,1,OPEN,IDC_IN'));
  assert.ok(d.line('#M1DIAG,1,OPEN,IDC_OUT'));
  assert.ok(d.line('#M1DIAG,1,NO_ACK,MPU6050'));
  d.rescan();d.line('#M1DIAG,1,CLEAR,IDC_IN');
  assert.deepEqual(read().alerts.map(a=>[a.code,a.part,a.zone,a.source]),[
    ['OPEN','IDC_OUT','idc','firmware'],['NO_ACK','MPU6050','imu','firmware']
  ]);
  d.line('#M1DIAG,1,CLEAR,IDC_OUT');d.line('#M1DIAG,1,CLEAR,MPU6050');
  assert.deepEqual(codes(),[]);assert.equal(read().count,0);
});

test('Bản tin không đúng định dạng không tạo cảnh báo hoặc mở khóa',()=>{
  const {d,read,codes}=setup();
  for(const line of [null,'','HOT','# HOT,ESP','Brownout detector was triggered?','0,1,2',
    '#M1DIAG,1,HOT,ESP'+' '.repeat(193)])assert.equal(inspectLine(line),null);
  for(const line of ['#M1DIAG,2,HOT,ESP','#M1DIAG,1,HOT,FAKE','#M1DIAG,1,OPEN,__proto__',
    '#M1DIAG,1,HOT,ESP,<img>','#M1DIAG,1,VDD_MV,3.7','#M1DIAG,1,VDD_MV,0100']){
    assert.ok(d.line(line));
  }
  assert.deepEqual(codes(),[]);assert.equal(read().unknown,6);assert.equal(d.locked(),false);
});

test('Nguồn VDD33 · giới hạn, giá trị cũ và khóa quá áp',()=>{
  const {d,read,advance,codes}=setup();
  d.line('#M1DIAG,1,VDD_MV,2999');assert.deepEqual(codes(),['LOW']);
  for(const mv of [3000,3300,3600]){
    d.line('#M1DIAG,1,VDD_MV,'+mv);
    assert.deepEqual(read().voltage,{mv,stale:false});assert.deepEqual(codes(),[]);
  }
  advance(2000);assert.equal(read().voltage.stale,true);
  d.line('#M1DIAG,1,VDD_MV,3601');assert.ok(d.locked());
  assert.equal(read().danger.code,'HIGH');
  d.line('#M1DIAG,1,VDD_MV,3300');assert.ok(d.locked());
});

test('Khóa an toàn · quá nhiệt, quá dòng và dấu hiệu do người vận hành báo',()=>{
  for(const code of ['HOT','OVER_CURRENT','OBSERVED']){
    const {d,read,send}=setup();
    assert.ok(d.start('left'));send();
    if(code==='OBSERVED')d.manualStop('esp');
    else d.line('#M1DIAG,1,'+code+',ESP');
    assert.equal(read().probe,null);
    d.line('#M1DIAG,1,CLEAR,ESP');d.rescan();d.acknowledge();
    assert.equal(d.start('imu'),false);
    assert.equal(read().danger.code,code);assert.equal(read().danger.level,'danger');
    assert.equal(read().danger.zone,'esp');
    d.stop();d.begin('file');assert.ok(d.locked());
    d.acknowledge();assert.equal(d.locked(),false);assert.equal(read().kind,'idle');
  }
});
