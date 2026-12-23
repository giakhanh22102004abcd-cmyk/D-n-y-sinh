import worker from './worker/index.js';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const call=(path,params={})=>worker.fetch(new Request('https://m1.local/'+path,params));
const check=await(await call('check')).json();
assert.equal(check.ok,true);
const api={},src=await(await call('shared.js')).text();vm.runInNewContext(src,{window:api});
const entry=await call('');
assert.equal(entry.status,302);
assert.equal(entry.headers.get('location'),'/tn03/');
const html=await(await call('phong-ky-thuat')).text();
new vm.Script(html.split('<script>')[1].split('</script>')[0]);
const submit=async(ticket,history=[])=>call('analyze',{method:'POST',headers:{'content-type':'application/json','x-m1':'review'},body:JSON.stringify({ticket,history})});
const ticket=api.M1Ticket.make(null,{code:'OPEN',zone:'idc'},true,'22222222-2222-4222-8222-222222222222');
const history=Array.from({length:4},(_,i)=>({id:'33333333-3333-4333-8333-33333333333'+i,signature:'OPEN/idc/IDC_IN/',cause:'loose',confirmed:true,retested:true}));
const read=async t=>{let r=await submit(t,history);assert.equal(r.status,200);return r.json()};
assert.equal((await read(ticket)).hint,null);
ticket.mode='usb';assert.equal((await read(ticket)).hint.cause,'loose');
assert.equal((await submit({...ticket,raw:'ignored'})).status,422);
assert.equal((await submit({...ticket,id:'x'.repeat(50000)})).status,413);
ticket.voltage={mv:3800,stale:false};
const urgent=await read(ticket);
assert.equal(urgent.hint,null);assert.equal(urgent.analysis.guide.level,'stop');
console.log('OK',check.peaks,check.tested.length,check.history);
for(const file of ['tn03/','tram','docs/du-lieu-kiem-tra.html','docs/kiem-tra-loi.html']){
 const page=await(await call(file)).text();
 for(const x of page.matchAll(/(?:src|href)="([^"]+)"/g)){
  if(x[1].includes("'")||x[1].startsWith('data:'))continue;const url=new URL(x[1],'https://m1.local/'+file);
  if(url.hostname==='m1.local'){
   const res=await call(url.pathname.slice(1),{method:url.pathname.startsWith('/tn03/')&&/\.(mp4|webp|png|glb|pdf|jpe?g|mp3)$/i.test(url.pathname)?'HEAD':'GET'});assert.equal(res.status,200,x[1]);
   if(url.pathname.endsWith('.js'))new vm.Script(await res.text())
  }
 }
 for(const src of page.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(src[1])
}
console.log('Trạm đo · Tài nguyên và các trang nội bộ đạt');
