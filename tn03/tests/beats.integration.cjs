// node tests/beats.integration.cjs
// In-memory Web Serial stream + real parser/live code. No physical USB or network.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const run=()=>new Promise(r=>setImmediate(r));
let wire,opens=0,closes=0,writes=0,viewer;
const evt={},fields={};
const ctx={console,TextDecoder,performance,clearTimeout,setTimeout,setInterval(){},
 ICONS:{},icon:()=>'',isSecureContext:true,ResizeObserver:class{},
 CustomEvent:class{constructor(type,o){this.type=type;this.detail=o.detail}},
 addEventListener(){},dispatchEvent(){},confirm:()=>true,notify:()=>{},
 document:{hidden:false,addEventListener(k,f){evt[k]=f},getElementById(id){return fields[id]}},
 dialog:{open:false,close(){this.open=false}},
 modal(){ctx.dialog.open=true;fields.usbForm={};fields.baud={value:921600};fields.wireFormat={value:'auto'}},
 M1Peer:{init(x){viewer=x}},
 navigator:{serial:{async requestPort(){return {
  async open(){opens++;this.readable=new ReadableStream({start(c){wire=c}});this.writable=new WritableStream({write(){writes++}})},
  async close(){assert.equal(this.readable.locked,false);closes++}
 }}}}
};
ctx.window=ctx;
vm.createContext(ctx);
for(const f of ['protocol','beats','live'])vm.runInContext(fs.readFileSync(__dirname+'/../assets/'+f+'.js','utf8'),ctx);
const S=ctx.M1Beats.snapshot;
const action=key=>evt.click({target:{closest:()=>({dataset:{live:key}})}});
async function port(mode){
 const previously=opens;
 ctx.Live.openUSB();assert(ctx.dialog.open);fields.wireFormat.value=mode;
 fields.usbForm.onsubmit({preventDefault(){}});await run();
 assert.equal(S().source,'usb');assert(S().active);assert.equal(opens,previously+1);
 ctx.Live.openUSB();assert(!ctx.dialog.open);assert(S().active);
}
async function send(lines){
 const bytes=new TextEncoder().encode(lines.join('\r\n')+'\r\n');
 for(let i=0;i<bytes.length;i+=29)wire.enqueue(bytes.slice(i,i+29));
 await run();
}
function pulse(origin,mode){
 const rows=[];
 for(let k=0;k<=54;k++){
  const t=origin+k*10,f1=k>21&&k<42?20:0,f2=k===30?44.62:f1;
  const csv=[t,f1,f2];
  if(mode==='d5')csv.push(f1+f2,0,+(k%2===0),0,0,0,0,0,0,0,0,0,0,0,'Tín hiệu mới');
  if(mode==='jsonl')rows.push(JSON.stringify({t_ms:t,luc1_N:f1,luc2_N:f2}));
  else if(mode==='auto'||mode==='single')rows.push([t,f1+f2].join(','));
  else rows.push(csv.join(','));
 }
 return rows;
}
(async()=>{
 assert.equal(S().source,'idle');
 // Remote values never enter the detection stream.
 viewer.onState({connected:true,role:'viewer'});
 for(let i=0;i<70;i++)viewer.onFrame({t:i*10,f1:i>20&&i<41?12:0,f2:0});
 assert.equal(S().source,'viewer');assert.equal(S().count,0);assert.equal(S().samples,0);
 viewer.onState({connected:false,role:null});assert(!S().active);
 for(const mode of ['auto','single','d5','csv3','jsonl']){
   await port(mode);
   if(mode==='auto')await send(['t_ms,luc_N']);
   if(mode==='d5')await send([ctx.M1Parser.columns.join(',')]);
   if(mode==='csv3')await send(['t_ms,luc1_N,luc2_N']);
   await send(pulse(0,mode));
   assert.equal(S().count,1,mode+' '+JSON.stringify(S()));
   const b=S().beats[0];
   assert.equal(b.t,300);assert.equal(b.peak,64.62);
   if(mode==='auto'||mode==='single')assert(S().mono&&b.f1===null&&b.f2===null&&b.e===null);
   else assert(b.f1===20&&b.f2===44.62&&b.e>0);
   if(mode==='d5')assert.equal(S().duplicates,27);
   // A malformed row followed by a release invalidates a partial. The next pulse counts.
   const data=pulse(550,mode);data.splice(38,0,'9,??');
   await send(data);assert.equal(S().count,1);assert.equal(S().invalid,1);
   await send(pulse(1100,mode));assert.equal(S().count,2);
   await send(pulse(1650,mode).slice(0,31));assert.equal(S().status,'pressing');
   if(mode==='auto')wire.close();else if(mode==='jsonl')wire.error(Error('disconnected'));else action('end');
   await run();assert.equal(S().status,'stopped');assert.equal(S().count,2);assert.equal(S().rejected,2);assert.equal(closes,opens);
 }
 ctx.SAMPLE_TN03={rows:[{id:'R03',f1:19.48,f2:45.14,total:64.62,e:5.16}]};
 action('demo');await run();
 assert.equal(S().source,'sample');assert.equal(S().count,0);assert.equal(S().samples,0);
 assert.equal(writes,0);assert.equal(opens,closes);
 console.log('OK · 5 serial sessions (auto total header, explicit total, D5, CSV3, JSONL), release locks after stop/EOF/error, viewer + demo excluded.');
})().catch(e=>{console.error(e);process.exitCode=1});
