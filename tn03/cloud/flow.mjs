import worker from './worker/index.js';
import {JSDOM,VirtualConsole} from 'jsdom';
import assert from 'node:assert/strict';
import vm from 'node:vm';
let fakePostback,readUSB;
async function setup(path){
 const fetch=(s,p)=>worker.fetch(new Request(new URL(s,'https://m1.example'),p));
 const dom=new JSDOM(await(await fetch(path)).text(),{url:'https://m1.example'+path,pretendToBeVisual:true,runScripts:'outside-only',virtualConsole:new VirtualConsole().on('jsdomError',e=>console.log('DOM ERROR',e.message))});
 const w=dom.window,doc=w.document;
 Object.assign(w,{opener:null,fetch,TextDecoder,ReadableStream,ResizeObserver:class{observe(){}},scrollTo(){},isSecureContext:true,confirm:()=>true,open:()=>fakePostback});
 w.HTMLElement.prototype.scrollIntoView=function(){};w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false};
 w.navigator.serial={requestPort:async()=>({readable:new ReadableStream({start(c){readUSB=line=>c.enqueue(new TextEncoder().encode(line+'\n'))}}),open:async()=>{},close:async()=>{}})};
 w.M1FaultView=()=>null;
 for(const script of doc.scripts){
  if(script.src.includes('three.min')||script.src.includes('fault-view'))continue;
  const src=script.src?await(await fetch(script.src)).text():script.textContent;
  new vm.Script(src,{filename:script.src||'ui.js'}).runInContext(dom.getInternalVMContext())
 }
 return w
}
const wait=()=>new Promise(r=>setTimeout(r,180));
const main=await setup('/tram?kiemtra=idc#theo-doi'),$=s=>main.document.querySelector(s),click=k=>$('[data-fd="'+k+'"]').click();
let ticket=null;
fakePostback={postMessage(msg){ticket=msg.ticket}};
function review(){
 ticket=null;$('#fd-room').click();
 main.dispatchEvent(new main.MessageEvent('message',{source:fakePostback,data:'ready-for-m1',origin:main.location.origin}));
 assert.ok(ticket);return ticket
}
assert.ok($('#fd-info').textContent.includes('cáp dẹt'));
click('note');assert.ok($('#popup').textContent.includes('MINH HỌA'));$('#popup').close();
for(let k of ['idc','power','heat','imu','fsr','right','left','hx','alert','pressure','tft','usb','brown']){
 if(['idc','power','heat'].includes(k))click('case-'+k);
 else{$('#fd-examples').value=k;$('#fd-examples').dispatchEvent(new main.Event('change',{bubbles:true}))}
 assert.equal(main.M1Ticket.analyze(review()).mode,'demo')
}
console.log('13 demo tickets OK');
click('scan');click('connect');$('#usbForm').dispatchEvent(new main.Event('submit',{bubbles:true,cancelable:true}));await wait();
readUSB('5,1,2\n#M1DIAG,1,OPEN,IDC_OUT');await wait();
const real=review();assert.equal(real.events[0].part,'IDC_OUT');assert.equal(real.samples,1);assert.equal(real.mode,'usb');
const cloud=await setup('/?nhan=1'),doc=cloud.document,get=k=>doc.getElementById(k);
get('file').click=()=>{};Object.defineProperty(get('file'),'files',{value:[{size:500,text:async()=>JSON.stringify(real)}]});
await get('file').onchange({target:get('file')});
assert.match(get('preview').textContent,/giắc IDC/);
await get('submit').onclick();assert.equal(get('feedback').hidden,false);
for(const cause of ['cable','loose']){
 get('cause').value=cause;get('confirmed').checked=get('retest').checked=true;get('feedback').onsubmit({preventDefault(){}});
 const a=JSON.parse(cloud.localStorage.getItem('tn03.closed.1'));assert.equal(a.length,1);assert.equal(a[0].cause,cause)
}
console.log('USB to transfer, receipt, review, cloud verdict, feedback correction OK');
readUSB('#M1DIAG,1,HOT,ESP');await wait();const emergency=review();assert.equal(main.M1Ticket.analyze(emergency).guide.level,'stop');assert.ok(!main.Live.health.snapshot().active);
assert.equal(get('synthetic').textContent,'10/10');console.log('Heat protection, server checks OK');main.close();cloud.close()
