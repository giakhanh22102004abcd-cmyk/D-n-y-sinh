// node tests/beats.test.cjs
const assert=require('node:assert/strict');
const fs=require('fs');
const vm=require('vm');
let wall=0,serial=0;
const scheduled=new Map(),events=[];
const ctx={window:{dispatchEvent(e){assert.equal(e.type,'m1beats');events.push(e.detail)}},
 CustomEvent:class {constructor(type,{detail}){this.type=type;this.detail=detail}},
 performance:{now:()=>wall},
 clearTimeout:k=>scheduled.delete(k),
 setTimeout(fn,delay){scheduled.set(++serial,{at:wall+delay,fn});return serial}
};
function advance(ms){
 wall+=ms;
 for(const [k,job] of scheduled)if(job.at<=wall){scheduled.delete(k);job.fn()}
}
vm.runInNewContext(fs.readFileSync(__dirname+'/../assets/beats.js','utf8'),ctx);
const {snapshot:S,attach}=ctx.window.M1Beats;
const input=attach();
assert.equal(S().source,'idle');assert.equal(attach(),null);
let t=0;
const begin=(mono=false)=>{t=0;input.begin('usb',mono)};
function send(a,b,extra={},dt=10){
 const f=S().mono?{t,luc_N:a}:{t,f1:a,f2:b};
 input.frame({...f,...extra});t+=dt;
}
function repeat(n,a=0,b=0,extra={},dt=10){for(let i=0;i<n;i++)send(a,b,extra,dt)}
function arm(mono=false){begin(mono);repeat(20);assert.equal(S().status,'ready')}
function stroke(){repeat(6,13,7);repeat(8)}
// Initial loaded state must not generate a phantom or self-tare.
begin();repeat(80,20,30);repeat(12);assert.equal(S().count,0);assert.equal(S().baseline,null);
repeat(10);assert.equal(S().status,'ready');assert.equal(S().baseline,0);
// Repeated noise oscillations and isolated impulses never count.
const transitions=events.length;
for(let i=0;i<1000;i++)send(Math.sin(i)*.48,Math.cos(i)*.6);
assert.equal(events.length,transitions);
send(200,0);repeat(11);assert.equal(S().count,0);assert.equal(S().rejected,1);
// A short dip must not split a stroke. The independent maxima are not simultaneous.
const start=t;
repeat(5,31,3);const at=t;send(19.48,45.14);repeat(4);repeat(8,1,48);const end=t;
repeat(6);assert.equal(S().count,0);assert.equal(S().status,'pressing');repeat(2);
let x=S().beats[0];
assert.equal(S().count,1);
assert.deepEqual([x.id,x.start,x.end,x.t,x.peak,x.f1,x.f2,x.e.toFixed(2),x.warnings.length],[1,start,end,at,64.62,19.48,45.14,'5.16',0]);
assert(Object.isFrozen(x)&&Object.isFrozen(x.warnings));
S().beats.pop();assert.equal(S().beats.length,1);
// The observed peak can be rounded independently. e always divides by the two-channel sum.
repeat(8,51.62,17.95,{luc_N:69.56});send(.13,-1.02);repeat(7);
x=S().beats.at(-1);
assert.equal(x.peak,69.56);assert(Math.abs(x.e-13*(17.95-51.62)/(17.95+51.62))<1e-10);assert(x.warnings.some(w=>w.includes('−0,9')));
repeat(8,4,6,{luc_N:47});repeat(8);
x=S().beats.at(-1);
assert.equal(x.e,null);assert(x.warnings.some(w=>w.includes('0,02')));
repeat(8,-.25,50);repeat(8);
x=S().beats.at(-1);assert.equal(x.e,null);assert(x.warnings.some(w=>w.includes('âm')));
repeat(8,0,10);repeat(8);assert.equal(S().beats.at(-1).e,13);
repeat(8,10,0);repeat(8);assert.equal(S().beats.at(-1).e,-13);
// Explicitly stale D5 readings may neither establish baseline, inflate a peak nor close it.
begin();repeat(20,0,0,{co_mau_moi:0});assert.equal(S().baseline,null);repeat(21);
repeat(8,30,22,{co_mau_moi:1});repeat(9,0,0,{co_mau_moi:0});assert.equal(S().count,0);
send(50,50,{co_mau_moi:0});repeat(8);assert.equal(S().beats[0].peak,52);assert.equal(S().duplicates,30);
send(0,0,{},0);send(0,0);assert.equal(S().duplicates,31);
// Repeated malformed records, stale channel flags and inconsistent device time cancel a partial.
for(const corrupt of [
 ()=>input.invalid(),()=>send(2,NaN),()=>send(5,3,{co_mau_moi:2}),()=>send(3,1,{luc_N:Infinity}),
 ()=>{t=1;send(2,3)},()=>{t+=1000;send(0,0)},()=>{t-=10;send(10,7)},
 ()=>repeat(40,0,0,{co_mau_moi:0})
]){
 arm();repeat(6,12,5);corrupt();repeat(20);
 assert.equal(S().count,0);assert.equal(S().rejected,1);
 assert.equal(S().invalid+S().gaps,1);
 stroke();assert.equal(S().count,1);
}
arm();repeat(7,2,4);advance(1000);send(0,0,{co_mau_moi:0});advance(1001);
assert.equal(S().status,'stale');assert.equal(S().rejected,1);
repeat(20);assert.equal(S().count,0);stroke();assert.equal(S().count,1);
// Sparse observations must not silently imply a continuous maximum.
arm();repeat(4,5,6);t+=55;repeat(4,6,7);repeat(8);assert(S().beats[0].warnings.some(w=>w.includes('mẫu')));
// The baseline affects detection, never the reported absolute force.
begin(true);repeat(20,.6);repeat(8,4);repeat(10,.6);assert.equal(S().count,0);
repeat(6,25);repeat(8,.6);
x=S().beats[0];assert.deepEqual([x.peak,x.baseline,x.f1,x.f2,x.e],[25,.6,null,null,null]);
begin();input.single();repeat(20);repeat(6,32);repeat(8);assert.equal(S().beats[0].peak,32);
assert.equal(S().mono,true);
arm();repeat(1080,32,33);repeat(20);assert.equal(S().count,0);assert.equal(S().rejected,1);
// Bounded retention, no fake final beat on disconnect, no writes after stop.
arm();for(let i=0;i<108;i++)stroke();
assert.deepEqual([S().count,S().beats.length,S().dropped,S().beats[0].id,S().beats.at(-1).id],[108,100,8,9,108]);
repeat(8,6,7);input.stop();input.stop();repeat(50);advance(4000);
assert.deepEqual([S().active,S().count,S().rejected,S().status,scheduled.size],[false,108,1,'stopped',0]);
let session=S().session;
for(const source of ['sample','viewer','file']){
 input.begin(source,false);assert.equal(S().session,++session);repeat(50);stroke();input.invalid();
 assert.deepEqual([S().status,S().count,S().samples,S().invalid,S().beats.length],['excluded',0,0,0,0]);
 input.stop();
}
console.log('OK · baseline, noise, time, peaks, simultaneous channels, D5, gaps, invalids, release, stop, mono, bounded history and source separation.');
