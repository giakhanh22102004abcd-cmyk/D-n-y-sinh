// Simulate the USB reader, station UI and monotonic clock in memory.
import worker from './worker/index.js';
import {JSDOM,VirtualConsole} from 'jsdom';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import vm from 'node:vm';
const origin='https://m1.example';
async function load(path){
 const u=new URL(path,origin);
 assert.equal(u.origin,origin);
 const response=await worker.fetch(new Request(u));
 assert.equal(response.status,200,path);
 return response.text()
}
const names={all:'Toàn máy M1',esp:'Bo ESP32-S3',idc:'Cáp dẹt IDC',power:'Đường cấp nguồn',usb:'Cổng USB-C',imu:'Bo quán tính MPU-6050',hx:'Mạch đọc HX711',
 left:'Gối trái F₁',right:'Gối phải F₂',load:'Hai gối đo lực',fsr:'Cảm biến chạm FSR'};
const tick=()=>new Promise(r=>setImmediate(r));
const frame=t=>t+',12,22';
const diag=cmd=>'#M1DIAG,1,'+cmd;
async function station(t,wireFormat='csv3'){
 const path=wireFormat==='demo'?'/tram?kiemtra=dung':'/tram?kiemtra=1#theo-doi';
 const calls=[],errors=[],pulses=[];
 const dom=new JSDOM(await load(path),{url:origin+path,pretendToBeVisual:true,runScripts:'outside-only',virtualConsole:new VirtualConsole().on('jsdomError',err=>errors.push(err))});
 const w=dom.window,d=w.document,$=q=>d.querySelector(q),e=k=>$('#fd-'+k),b=k=>$('[data-fd="'+k+'"]');
 let ms=0,cancelled=0,closed=0,wire;
 Object.defineProperty(w.performance,'now',{value:()=>ms});
 Object.assign(w,{opener:null,TextDecoder,ReadableStream,ResizeObserver:class{observe(){}},scrollTo(){},isSecureContext:true,confirm:()=>true,open:()=>null,
   setInterval(fn,delay){if(delay===120)pulses.push(fn);return 1}
 });
 w.HTMLElement.prototype.scrollIntoView=function(){};
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
 w.HTMLDialogElement.prototype.close=function(){this.open=false};
 w.navigator.serial={requestPort:async()=>({
   async open(){this.readable=new ReadableStream({start(c){wire=c},cancel(){cancelled++}})},
   async close(){if(!this.readable.locked)closed++}
 })};
 w.M1FaultView=()=>({show(zone,mode,part){calls.push([zone,mode,part??''])},destroy(){},reset(){},zoom(){}});
 t.after(()=>w.close());
 for(const script of d.scripts){
  if(script.src.includes('three.min')||script.src.includes('fault-view'))continue;
  new vm.Script(script.src?await load(script.src):script.textContent,{filename:script.src||'station-inline.js'}).runInContext(dom.getInternalVMContext())
 }
 const state=()=>w.Live.health.snapshot();
 function pulse(){
   if(pulses.length)pulses.forEach(fn=>fn());else w.M1FaultPanel.tick();
   if(errors.length)throw errors[0]
 }
 async function settle(){await tick();pulse()}
 const click=k=>{
   const node=b(k);
   assert.ok(node,'Missing button '+k);
   assert.ok(!node.closest('[hidden]')&&!node.disabled,'Button unavailable '+k);
   node.click();if(errors.length)throw errors[0]
 };
 async function connect(){
   click('connect');
   $('#wireFormat').value=wireFormat;
   $('#usbForm').dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
   await settle();assert.equal(state().active,true);
 }
 if(wireFormat!=='demo')await connect();
 const expect=(zone,mode='check',part='')=>{
   assert.equal(e('title').textContent,names[zone],'3D title. Calls: '+JSON.stringify(calls));
   assert.deepEqual(calls.at(-1),[zone,mode,part],'3D target, mode, and connector');
 };
 const interruption=(why,zone)=>{
   const incident=state().interruption;
   assert.equal(incident?.reason??null,why,'interruption reason');
   if(zone)assert.equal(incident.event.zone,zone,'evidence target');
   const panel=e('break');
   assert.ok(panel,'#fd-break is missing');
   assert.equal(!!panel.closest('[hidden]'),why===null,'interruption panel visibility for '+why);
   if(why)assert.ok(panel.textContent.trim(),'missing interruption explanation');
 };
 return {w,$,e,b,click,calls,expect,connect,pulse,state,interruption,
   advance(delta){ms+=delta;pulse()},
   async send(...lines){wire.enqueue(new TextEncoder().encode(lines.join('\r\n')+'\r\n'));await settle()},
   async lost(error=false){if(error)wire.error(Error('Disconnected'));else wire.close();await settle();assert.equal(state().link,'lost');assert.equal(state().active,false);assert.ok(closed)},
   async stop(){click('end');await settle();assert.equal(state().link,'stop');assert.equal(state().active,false);assert.ok(cancelled&&closed)},
   choose(re){
     const node=Array.from(e('events').querySelectorAll('button')).find(b=>re.test(b.textContent));
     assert.ok(node,'Expected a matching event /'+re.source+'/ among '+e('events').textContent);
     click(node.dataset.fd)
   }
 }
}
test('valid frames ⇒ 2100 ms silence ⇒ automatic USB focus ⇒ resume ⇒ unexpected end ⇒ USB focus',async t=>{
 const u=await station(t);
 await u.send(frame(0),frame(5));assert.equal(u.state().count,2);
 u.advance(1999);u.interruption(null);u.expect('all','view');
 u.advance(101);u.expect('usb');u.interruption('GAP','usb');
 const n=u.calls.length;u.advance(500);assert.equal(u.calls.length,n,'no repeated camera reset');
 await u.send(frame(2605));u.expect('all','view');u.interruption(null);
 await u.lost();u.expect('usb');u.interruption('LINK','usb');
 await u.connect();u.interruption(null);u.expect('all','view')
});
test('specific firmware OPEN,IDC_OUT survives stream end and exits whole-machine view',async t=>{
 const u=await station(t);
 await u.send(frame(0),diag('OPEN,IDC_OUT'));u.expect('idc','check','IDC_OUT');
 u.click('whole');u.expect('all','view');
 await u.lost();u.expect('idc','check','IDC_OUT');u.interruption('LINK','idc');
 assert.equal(u.state().interruption.event.part,'IDC_OUT');
 assert.equal(u.state().alerts.some(a=>a.code==='LINK'),true);
 u.click('whole');u.pulse();u.expect('all','view');u.click('whole');u.expect('idc','check','IDC_OUT');
});
test('unexpected read error overrides demo while keeping physical signal separate',async t=>{
 const u=await station(t);
 await u.send(frame(5));u.click('demo');u.expect('idc','unplug');
 await u.lost(true);u.expect('usb');u.interruption('LINK','usb');
 assert.ok(u.e('demo').hidden&&!u.e('scan').hidden);
 assert.equal(new URL(u.w.location.href).searchParams.get('kiemtra'),'1')
});
test('intentional stop is not an interruption',async t=>{
 const u=await station(t);await u.send(frame(0));await u.stop();u.advance(5000);
 u.expect('all','view');u.interruption(null);
 assert.ok(!u.state().alerts.some(a=>a.code==='LINK'||a.code==='GAP'))
});
test('no prior samples ⇒ initial silence and failed connection are not interruptions',async t=>{
 const u=await station(t);
 u.advance(2100);u.interruption(null);assert.equal(u.state().alerts[0].code,'EMPTY');
 await u.lost();u.interruption(null)
});
test('recent power warning takes priority over transport symptom',async t=>{
 const u=await station(t);await u.send(frame(0));u.advance(110);
 await u.send(diag('VDD_MV,2870'));u.advance(2100);
 u.expect('power');u.interruption('GAP','power');assert.equal(u.state().interruption.event.code,'LOW');
 await u.lost();u.expect('power');u.interruption('LINK','power')
});
test('more recent event overrides a different manual selection on a new interruption',async t=>{
 const u=await station(t);
 await u.send(frame(0),diag('NO_ACK,MPU6050'));u.advance(200);
 await u.send(frame(200),diag('OPEN,IDC_OUT'));
 u.choose(/MPU6050|quán tính/i);u.expect('imu','check','MPU6050');
 await u.lost();u.expect('idc','check','IDC_OUT');u.interruption('LINK','idc')
});
test('stale unresolved evidence stays available but does not outrank USB interruption',async t=>{
 const u=await station(t);
 await u.send(frame(0),diag('OPEN,IDC_OUT'));u.advance(1100);await u.send(frame(1100));
 u.advance(1100);await u.send(frame(2200));await u.lost();u.expect('usb');u.interruption('LINK','usb');
 assert.equal(u.state().alerts.some(a=>a.part==='IDC_OUT'),true)
});
test('safety stop interrupts demo, blocks reconnect and keeps overheated part selected',async t=>{
 const u=await station(t);await u.send(frame(0));u.click('demo');u.click('case-power');u.expect('power');
 await u.send(diag('HOT,ESP'),frame(5));
 u.expect('esp','heat','ESP');assert.ok(u.e('demo').hidden&&!u.$('#faultSafety').hidden);
 assert.equal(u.state().count,1);assert.ok(u.w.Live.health.locked());assert.ok(!u.state().active);
 assert.ok(u.b('connect').hidden||u.b('connect').disabled);
 assert.equal(u.state().danger.code,'HOT');u.interruption('HOT','esp')
});
test('non-advancing device clock while samples arrive focuses ESP, clears when time advances',async t=>{
 const u=await station(t);await u.send(frame(0));u.advance(1050);await u.send(frame(0));u.advance(1050);
 await u.send(frame(0));u.expect('esp');u.interruption('CLOCK','esp');
 await u.send(frame(2105));u.expect('all','view');u.interruption(null)
});
test('no new force sample in D5 ⇒ HX711; recovery clears interruption',async t=>{
 const u=await station(t,'d5');
 const row=(time,fresh)=>[time,0,0,0,0,fresh,0,0,0,0,9.81,0,0,0,0,0,0,'Chờ ép'].join(',');
 await u.send(u.w.M1Parser.columns.join(','),row(0,0));
 for(let i=1;i<=2;i++){u.advance(1050);await u.send(row(1050*i,0))}
 u.expect('hx');u.interruption('FRESH','hx');
 await u.send(row(2105,1));u.expect('all','view');u.interruption(null)
});
test('malformed data after valid data flags the decoder until the next valid row',async t=>{
 const u=await station(t);await u.send(frame(0));u.advance(300);await u.send('300,?,5');
 u.interruption(null);u.advance(1800);u.interruption('FORMAT','esp');u.expect('esp');
 await u.send(frame(2100));u.interruption(null);u.expect('all','view')
});
test('missing samples while viewing demo overrides the simulation even before stream close',async t=>{
 const u=await station(t);await u.send(frame(12));
 u.click('demo');u.click('case-heat');u.expect('esp','heat');
 u.advance(2100);u.expect('usb');u.interruption('GAP','usb');
 assert.ok(u.e('demo').hidden&&!u.e('scan').hidden);
 assert.ok(!u.w.Live.health.locked());assert.ok(u.state().active)
});
test('CLEAR invalidates reported cable location before stream loss',async t=>{
 const u=await station(t);
 await u.send(frame(0),diag('OPEN,IDC_OUT'),diag('CLEAR,IDC_OUT'));await u.lost();
 u.interruption('LINK','usb');u.expect('usb')
});
test('unexpected end during quick probe cancels probe and prioritizes transport',async t=>{
 const u=await station(t);await u.send(frame(0));u.click('start');assert.ok(u.state().probe);
 u.advance(350);await u.send(frame(350));await u.lost();
 u.interruption('LINK','usb');u.expect('usb');assert.ok(!u.state().probe)
});
test('demo has a private detector, shows the reported IDC side and yields to a real interruption',async t=>{
 const u=await station(t);
 await u.send(frame(5));u.click('case-dung');
 u.expect('all','view');
 assert.match(u.e('break').textContent,/đang truyền/);
 u.advance(900);await u.send(frame(905));
 u.advance(1100);
 u.expect('idc','check','IDC_OUT');assert.match(u.e('break').textContent,/20 mẫu thử/);
 assert.equal(u.state().count,2);assert.equal(u.state().alerts.length,0);
 u.click('note');assert.match(u.$('#popup').textContent,/MINH HỌA/);u.$('#popup').close();
 u.advance(900);u.expect('usb');u.interruption('GAP','usb');
 assert.ok(u.e('demo').hidden);
 u.click('whole');u.expect('all','view');u.click('locate');u.expect('usb')
});
test('direct demo link needs no USB, replays and leaves live idle',async t=>{
 const u=await station(t,'demo');
 u.expect('all','view');u.advance(2001);u.expect('idc','check','IDC_OUT');
 assert.equal(u.state().kind,'idle');assert.equal(u.state().count,0);
 u.click('note');assert.match(u.$('#popup').textContent,/LINK/);u.$('#popup').close();
 u.click('case-dung');u.expect('all','view');
 u.click('scan');u.advance(5000);u.expect('all','view');u.interruption(null);
 assert.equal(u.state().alerts.length,0)
});
test('CSV · giữ đúng cột theo tiêu đề, bỏ dòng thiếu và khoanh đúng bên cho tới khi có mẫu hợp lệ',async t=>{
 const u=await station(t);
 await u.send('luc2_N,t_ms,luc1_N','0,0,0');
 assert.equal(u.state().count,1);assert.ok(u.e('fields').hidden);
 await u.send(',50,12');u.expect('right','check','F2');u.interruption(null);
 assert.equal(u.state().count,1);assert.equal(u.state().bad,1);
 assert.match(u.e('info').textContent,/luc2_N/);
 assert.equal(u.state().missing[0].optional,false);
 u.advance(2000);u.interruption('FORMAT','right');u.expect('right','check','F2');
 assert.match(u.e('break').textContent,/luc2_N/);
 await u.send('14,2050,');u.expect('left','check','F1');
 await u.send(',2055,');u.expect('load');assert.match(u.e('info').textContent,/luc1_N, luc2_N/);
 await u.send('0,2060,0');u.expect('all','view');u.interruption(null);
 assert.equal(u.state().missing.length,0);assert.equal(u.state().count,2)
});
test('CSV · dòng ngắn hoặc sai kiểu không chỉ nhầm dây, ưu tiên cảnh báo trực tiếp từ bo',async t=>{
 const u=await station(t);
 await u.send(frame(0),'5,24');u.expect('esp');
 assert.match(u.e('info').textContent,/3 cột, nhận 2/);
 assert.equal(u.state().missing.length,0);
 await u.send('10,?,24');u.expect('esp');assert.match(u.e('info').textContent,/luc1_N/);
 await u.send('15,,24',diag('OPEN,IDC_IN'));u.expect('idc','check','IDC_IN');
 u.advance(2000);u.interruption('FORMAT','idc');
 await u.send(diag('CLEAR,IDC_IN'));u.expect('left','check','F1');
 await u.send(diag('VDD_MV,2880'));u.expect('power');
 await u.send(diag('VDD_MV,3300'));u.expect('left','check','F1');
 await u.lost();u.expect('usb');u.interruption('LINK','usb')
});
test('JSON · nhận alias, không đưa dữ liệu thô vào phiếu, xác thực đúng tên và vị trí tại phòng kỹ thuật',async t=>{
 const u=await station(t,'jsonl');
 await u.send('{"t":0,"f1":0,"f2":0}','{"t":5,"f1":null,"f2":3,"device_id":"private"}');
 u.expect('left','check','F1');
 await u.send('{"t":11,"f1":7}');u.expect('right','check','F2');
 const s=u.state(),ticket=u.w.M1Ticket.make(s,s.missing[0],false,'11111111-1111-4111-8111-111111111111');
 assert.doesNotMatch(JSON.stringify(ticket),/private|device_id/);
 const submit=()=>worker.fetch(new Request(origin+'/analyze',{method:'POST',headers:{'content-type':'application/json','x-m1':'review'},body:JSON.stringify({ticket})}));
 const reply=await submit();assert.equal(reply.status,200);
 const {analysis,hint}=await reply.json();
 assert.equal(hint,null);assert.equal(analysis.learn,false);
 assert.equal(analysis.events[0].part,'F2');assert.match(analysis.guide.tech,/luc2_N/);
 ticket.events[0].fields=['luc1_N'];assert.equal((await submit()).status,422);
 ticket.events[0].fields=['private'];assert.equal((await submit()).status,422);
 await u.send('{"luc1_N":0,"luc2_N":0}');u.expect('esp');assert.match(u.e('info').textContent,/t_ms/);
 await u.send('{"t_ms":50,"luc1_N":0,"luc2_N":0}');u.expect('all','view')
});
test('D5 · phân biệt ô tùy chọn trống từ đầu, mất tạm thời và mất kênh trong lúc vẫn có dữ liệu',async t=>{
 const u=await station(t,'d5');
 const row=(time,upper,ax=0,gy=0)=>[time,0,0,0,0,1,'',upper,ax,0,9.81,0,gy,0,'','','','Chờ ép'].join(',');
 await u.send(u.w.M1Parser.columns.join(','),row(0,0));u.expect('all','view');
 assert.ok(!u.e('fields').hidden);assert.match(u.e('fields').textContent,/fsr_trong/);
 assert.ok(!u.state().optional.includes('fsr_len'));
 await u.send(row(5,''));u.advance(1200);await u.send(row(1205,0));
 assert.equal(u.state().alerts.length,0);
 await u.send(row(1210,''));u.advance(1050);await u.send(row(2260,''));u.expect('all','view');
 u.advance(950);await u.send(row(3210,''));
 u.interruption(null);u.expect('fsr','check','FSR_UP');assert.match(u.e('info').textContent,/fsr_len/);
 assert.equal(u.state().missing[0].optional,true);
 assert.equal(u.state().missing.length,1);assert.equal(u.state().bad,0);
 await u.send(row(3220,0,'',''));u.expect('all','view');
 for(let i=1;i<=2;i++){u.advance(1000);await u.send(row(3220+1000*i,0,'',''))}
 u.expect('imu','check','MPU6050');assert.match(u.e('info').textContent,/ax, gy/);
 await u.send(row(5230,0));u.expect('all','view');
 assert.equal(u.state().alerts.length,0)
});
test('Một kênh tổng lực · không suy ra bên trái hoặc phải',async t=>{
 const u=await station(t,'single');
 await u.send('t_ms,luc_N','0,0');u.expect('all','view');
 assert.equal(u.state().optional.length,0);
 await u.send('1,');u.expect('load');assert.match(u.e('info').textContent,/luc_N/);
 assert.doesNotMatch(u.e('info').textContent,/luc[12]_N/);
 await u.send('2,0');u.expect('all','view')
});
test('JSON · ghi nhận trường bỏ hẳn giữa phiên, không suy diễn sau khi mất toàn bộ luồng',async t=>{
 const u=await station(t,'jsonl');
 const sample=(t,more={})=>JSON.stringify({t,f1:0,f2:0,...more});
 await u.send(sample(0,{fsr_duoi:0}),sample(5));
 for(let i=1;i<=2;i++){u.advance(1050);await u.send(sample(i*1050))}
 u.expect('fsr','check','FSR_IN');assert.match(u.e('info').textContent,/fsr_trong/);
 u.advance(2000);u.expect('usb');u.interruption('GAP','usb');
 assert.equal(u.state().missing.length,0);
 await u.send(sample(4200,{fsr_trong:0}));u.expect('all','view');
 await u.send('{"t":4300,"f1":12}',sample(4400));u.expect('all','view');
 assert.equal(u.state().missing.length,0);
 assert.match(u.state().lastRejected.join(' '),/luc2_N/);
 await u.stop();await u.connect();assert.equal(u.state().lastRejected.length,0)
});
test('Thiếu cột ở tiêu đề · giữ lý do đến khi nhận lại tiêu đề và mẫu hợp lệ',async t=>{
 const u=await station(t,'csv3');
 await u.send('t_ms,luc1_N','0,21','5,23');u.expect('right','check','F2');
 assert.equal(u.state().count,0);u.interruption(null);
 await u.send('t_ms,luc1_N,luc2_N',frame(15));u.expect('all','view');
 assert.equal(u.state().count,1)
});
test('Mô phỏng hai trường thiếu · hiển thị và phiếu tách khỏi phiên thật',async t=>{
 const u=await station(t,'demo');
 for(const [sample,field,zone,part] of [['missing','luc2_N','right','F2'],['missingfsr','fsr_len','fsr','FSR_UP']]){
   u.e('examples').value=sample;u.e('examples').dispatchEvent(new u.w.Event('change',{bubbles:true}));
   u.expect(zone,'check',part);
   u.click('note');assert.match(u.$('#popup').textContent,new RegExp(field));
   assert.match(u.$('#popup').textContent,/MINH HỌA/);u.$('#popup').close();
   assert.equal(u.state().missing.length,0)
 }
});
