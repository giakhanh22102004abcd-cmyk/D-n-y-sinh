// node --test tests/diagnostics.integration.cjs
// Exercise the real USB read loop with an in-memory port, never physical hardware.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const flush=()=>new Promise(resolve=>setImmediate(resolve));
const encoder=new TextEncoder();
function fixture(){
  const fields={},stats={requests:0,opens:0,closes:0,cancels:0,writes:0};
  let wire,clock=0;
  const port={
    async open(){
      stats.opens++;
      this.readable=new ReadableStream({start(c){wire=c},cancel(){stats.cancels++}});
      this.writable=new WritableStream({write(){stats.writes++}});
    },
    async close(){
      // live.js catches errors in close(), so increment only if the lock was released.
      if(!this.readable.locked)stats.closes++;
    }
  };
  const serial={async requestPort(){stats.requests++;return port}};
  const env={
    console,TextDecoder,performance:{now:()=>clock},setInterval(){},clearTimeout,
    setTimeout(...args){return setTimeout(...args).unref()},
    Event,CustomEvent,ResizeObserver:class{},isSecureContext:true,navigator:{serial},
    addEventListener(){},dispatchEvent(){},notify(){},confirm:()=>true,icon:()=>'',ICONS:{},
    document:{hidden:false,addEventListener(){},getElementById:k=>fields[k]},
    dialog:{open:false,close(){this.open=false}},
    modal(){
      env.dialog.open=true;
      fields.usbForm={};fields.wireFormat={value:'auto'};fields.baud={value:'921600'};
    }
  };
  env.window=env;
  vm.createContext(env);
  for(const name of ['protocol','beats','faults','live']){
    const file=path.join(__dirname,'../assets',name+'.js');
    vm.runInContext(fs.readFileSync(file,'utf8'),env,{filename:file});
  }
  const {Live,M1Parser,M1Beats}=env,health=Live.health;
  assert.ok(health,'Live.health is required for diagnostic monitoring');
  const read=()=>health.snapshot();
  const codes=()=>Array.from(read().alerts,a=>a.code);
  async function connect(mode='auto'){
    Live.openUSB();
    assert.ok(env.dialog.open);
    fields.wireFormat.value=mode;
    fields.usbForm.onsubmit({preventDefault(){}});
    await flush();
  }
  async function send(rows,size=11){
    const bytes=encoder.encode(rows.join('\r\n')+'\r\n');
    for(let i=0;i<bytes.length;i+=size)wire.enqueue(bytes.slice(i,i+size));
    await flush();
  }
  function closed(){
    assert.equal(read().active,false);
    assert.equal(M1Beats.snapshot().active,false);
    assert.equal(stats.opens,stats.closes);
    assert.equal(stats.writes,0);
  }
  return {
    Live,health,read,codes,connect,send,closed,stats,port,serial,header:M1Parser.columns.join(','),
    beats:M1Beats.snapshot,advance(ms){clock+=ms},
    async lost(error){if(error)wire.error(error);else wire.close();await flush()},
    async stop(){Live.end();await flush()}
  };
}

test('USB D5 · tách dòng chẩn đoán khỏi lực và giữ cảnh báo đúng giắc',async()=>{
  const u=fixture();
  await u.connect('d5');
  assert.equal(u.read().kind,'usb');
  assert.ok(u.read().waiting);
  const row=(time,fresh)=>[time,0,0,0,0,fresh,0,0,0,0,9.81,0,0,0,0,0,0,'Chờ ép'].join(',');
  // Split inside diagnostics, CRLF and Unicode characters.
  await u.send([u.header,row(0,1),row(5,0),'#M1DIAG,1,OPEN,IDC_IN',row(10,1)],3);
  assert.deepEqual(u.codes(),['OPEN']);
  const alert=u.read().alerts[0];
  assert.equal(alert.zone,'idc');assert.equal(alert.part,'IDC_IN');
  assert.equal(u.read().count,3);
  assert.equal(u.beats().samples,2);
  assert.equal(u.beats().duplicates,1);
  await u.send(['#M1DIAG,1,CLEAR,IDC_OUT']);
  assert.deepEqual(u.codes(),['OPEN']);
  await u.send(['#M1DIAG,1,CLEAR,IDC_IN','Brownout detector was triggered',row(15,1)]);
  assert.deepEqual(u.codes(),['BROWN']);
  assert.equal(u.read().count,4);
  assert.equal(u.read().bad,0);
  assert.equal(u.beats().invalid,0);
  await u.stop();u.closed();
  await u.connect();
  await u.send(['t_ms,luc_N','0,18.12']);
  assert.ok(u.read().mono);
  assert.equal(u.read().count,1);
  assert.deepEqual(u.codes(),[]);
  await u.stop();u.closed();
});

test('USB · quá nhiệt dừng luồng ngay trong khối dữ liệu và khóa kết nối lại',async()=>{
  const u=fixture();
  await u.connect();
  await u.send(['0,2,3','#M1DIAG,1,HOT,ESP','5,100,100','#M1DIAG,1,CLEAR,ESP'],1024);
  u.closed();
  assert.equal(u.stats.cancels,1);
  assert.equal(u.read().count,1);
  assert.equal(u.beats().samples,1);
  assert.equal(u.read().danger.code,'HOT');assert.equal(u.read().danger.zone,'esp');
  assert.ok(u.health.locked());
  assert.ok(!u.codes().includes('LINK'));
  u.Live.openUSB();await flush();
  assert.equal(u.stats.requests,1);
  u.health.acknowledge();
  assert.equal(u.health.locked(),false);
  await u.connect();assert.equal(u.stats.opens,2);
  await u.send(['0,2,3']);
  assert.deepEqual(u.codes(),[]);
  await u.stop();u.closed();
});

test('USB · cổng im lặng, dòng sai, phục hồi và mất kết nối ngoài dự kiến',async()=>{
  const u=fixture();
  await u.connect('csv3');
  u.advance(2100);assert.deepEqual(u.codes(),['EMPTY']);
  await u.send(['0,?,12']);assert.deepEqual(u.codes(),['FORMAT']);
  await u.send(['5,18,22']);assert.deepEqual(u.codes(),[]);
  u.advance(2100);assert.deepEqual(u.codes(),['GAP']);
  await u.lost();u.closed();assert.deepEqual(u.codes(),['LINK']);
  await u.connect();await u.lost(new Error('Disconnected'));
  u.closed();assert.deepEqual(u.codes(),['LINK']);
  await u.connect();await u.stop();u.closed();
  assert.deepEqual(u.codes(),[]);
  assert.equal(u.stats.cancels,1);
});

test('USB · hủy bộ chọn cổng khác với lỗi mở cổng',async()=>{
  const u=fixture();
  u.serial.requestPort=async()=>{throw Object.assign(Error('Cancelled'),{name:'NotFoundError'})};
  await u.connect();u.closed();
  assert.deepEqual(u.codes(),[]);
  u.serial.requestPort=async()=>({async open(){throw Error('Busy')}});
  await u.connect();u.closed();
  assert.deepEqual(u.codes(),['PORT']);
  assert.equal(u.stats.opens,0);
});

test('USB · báo mùi khét trong khi chọn hoặc mở cổng phải chặn đọc',async()=>{
  for(const step of ['select','open']){
    const u=fixture();
    let resolve;
    const wait=new Promise(done=>{resolve=done});
    if(step==='select')u.serial.requestPort=async()=>{await wait;return u.port};
    else {
      const open=u.port.open.bind(u.port);
      u.port.open=async()=>{await wait;await open()};
    }
    await u.connect();
    u.health.manualStop('esp');
    resolve();await flush();
    assert.equal(u.stats.opens,step==='select'?0:1);
    assert.ok(u.health.locked());
    assert.equal(u.read().kind,'idle');
    assert.deepEqual(u.codes(),['OBSERVED']);
    u.closed();
  }
});
