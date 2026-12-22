// Self-contained request/response tests. Never call the network.
import assert from 'node:assert/strict';
import {gateway} from '../bridge/handler.mjs';
import {readFileSync} from 'node:fs';
import {table,sources} from '../bridge/evidence.mjs';
import {randomUUID} from 'node:crypto';
const env={OPENAI_API_KEY:randomUUID(),M1_ACCESS_CODE:randomUUID()};
const origin='https://giakhanh22102004abcd-cmyk.github.io';
let seen=[],sim='ok';
const app=gateway({call:async(url,opts)=>{
  assert.equal(url,'https://api.openai.com/v1/responses');
  assert.equal(opts.headers.Authorization,'Bearer '+env.OPENAI_API_KEY);
  const body=JSON.parse(opts.body);assert(!opts.body.includes(env.M1_ACCESS_CODE));
  assert.strictEqual(body.store,false);assert.strictEqual(body.text.format.strict,true);
  seen.push(JSON.parse(body.input));
  if(sim==='fail')return Response.json({error:env.OPENAI_API_KEY},{status:401});
  if(sim==='bad')return Response.json({status:'incomplete'});
  const response={answer:'Câu trả lời thử',citations:['S8','S8','https://invalid.example/'],next:'Hỏi tiếp?'};
  return Response.json({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify(response)}]}]});
}});
async function send(body={},status=200,path='/ask',extra={}){
 const req=new Request('https://example.org'+path,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',Authorization:'Bearer '+env.M1_ACCESS_CODE,...extra},body:JSON.stringify(body)});
 const r=await app(req,env),text=await r.text();
 assert.equal(r.status,status,text);assert(!text.includes(env.OPENAI_API_KEY));
 return JSON.parse(text)
}
const csv=readFileSync(new URL('../data/bang-6.csv',import.meta.url),'utf8').trim().split(/\r?\n/).slice(1);
assert.equal(table.length,17);
for(const [i,row] of table.entries()){
 const [id,f1,f2,total,e,a,b]=csv[i].split(',');
 assert.deepEqual(row,{id,f1:+f1,f2:+f2,total:+total,e:+e,adc1:+a,adc2:+b});
}
assert.equal(new Set(sources.map(s=>s.id)).size,18);
await send({},200,'/health');
await send({},401,'/ask',{Authorization:'Bearer wrong'});
await send({},403,'/ask',{Origin:'https://invalid.example'});
await send({question:'x'.repeat(30000)},400);
const q={question:'Lực lệch về bên nào?',history:[{q:'Trước',a:'Sau'}]};
const data={...q,usb:[{id:7,t:250,peak:60,f1:20,f2:40,e:-444,warnings:[],raw:'do not send'}]};
await send(data,400);
await send({...q,share:true,usb:[{...data.usb[0],warnings:['unexpected raw string']}]},400);
assert.equal(seen.length,0);
const first=await send(q);
assert.equal(first.refs.length,1);assert.equal(seen[0].previous.length,1);assert(!seen[0].USB);
const second=await send({...data,share:true});
assert.deepEqual(second.usb,['U07']);assert.deepEqual(seen[1].previous,[]);
assert.equal(seen[1].USB[0].exMm,4.33);assert(!seen[1].USB[0].raw);
await send({...q,share:true,usb:[{id:1,t:420,peak:87,f1:null,f2:null,warnings:[]}]});
assert(!('exMm' in seen[2].USB[0]));
sim='fail';await send(q,502);sim='bad';await send(q,502);
sim='ok';while(seen.length<12)await send(q);await send(q,429);
console.log('OK · archive, health, authentication, origins, consent, privacy, mono, dual, citations, failure handling and throttling.');

