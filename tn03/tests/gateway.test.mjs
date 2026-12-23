// Self-contained request/response tests. Never call the network.
import assert from 'node:assert/strict';
import {gateway} from '../bridge/handler.mjs';
import {readFileSync} from 'node:fs';
import {table,sources} from '../bridge/evidence.mjs';
import vm from 'node:vm';
import {randomUUID} from 'node:crypto';
const env={OPENAI_API_KEY:randomUUID(),M1_ACCESS_CODE:randomUUID()};
const origin='https://giakhanh22102004abcd-cmyk.github.io';
let seen=[],sim='ok';
const app=gateway({call:async(url,opts)=>{
  assert.equal(url,'https://api.openai.com/v1/responses');
  assert.equal(opts.headers.Authorization,'Bearer '+env.OPENAI_API_KEY);
  const body=JSON.parse(opts.body);assert(!opts.body.includes(env.M1_ACCESS_CODE));
  assert.strictEqual(body.store,false);assert.strictEqual(body.text.format.strict,true);
  assert(body.instructions.includes('trước 17 giờ ngày 24/12/2026'));
  assert(body.text.format.schema.properties.citations.items.enum.includes('S25'));
  seen.push(JSON.parse(body.input));
  if(sim==='fail')return Response.json({error:env.OPENAI_API_KEY},{status:401});
  if(sim==='bad')return Response.json({status:'incomplete'});
  const response={answer:'Câu trả lời thử',citations:sim==='rules'?['S20','S26']:['S8','S8','https://invalid.example/'],next:'Hỏi tiếp?'};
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
assert.deepEqual(sources.map(s=>s.id),Array.from({length:29},(_,i)=>'S'+(i+1)));
const script=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const exercise=JSON.parse(script('luyen-tap.html').match(/id="bank">(.+?)<\/script>/)[1]);
assert.equal(exercise.qa.length,36);
assert.equal(exercise.kwords.length,exercise.qa.length);
assert.match(exercise.qa[5][1],/Đặng Gia Khánh.*ChatGPT\/Codex/);
assert.match(exercise.qa[5][2],/trường xác nhận/);
const ctx={};ctx.window=ctx;
vm.runInNewContext(script('assets/m1-chat.js'),ctx);
for(const {title,link} of sources)assert(ctx.validM1Source([title,link]),link);
for(const bad of ['https://example.org','docs/../another.html','docs/the-le.html#fake','docs/quy-dinh/unknown.pdf','docs/quy-dinh/cv-5455.pdf?redirect=x','docs/quy-dinh/../a.pdf'])assert(!ctx.validM1Source(['',bad]),bad);
// Exercise the same local question index, evidence overrides and follow-ups as the website.
for(const name of ['data/sample','data/parts','data/knowledge','data/ask-extra','data/ask-proof','assets/ask-engine'])vm.runInNewContext(script(name+'.js'),ctx);
ctx.fmt=n=>String(n);ctx.signed=ctx.fmt;
ctx.decemberParts=ctx.PART_FACTS.dec.map((_,i)=>['Bộ phận '+i]);
ctx.studyParts=ctx.PART_FACTS.dec.map(()=>({photos:['setup']}));
vm.runInNewContext(script('assets/ask.js').split('// CHAT UI')[0]+'Object.assign(window,{guide,topics,byid,complete});})();',ctx);
for(const [,ids] of ctx.topics)for(const id of ids)assert(ctx.byid[id],id);
for(const item of ctx.M1_EXTRA.filter(i=>i.contest)){
  const answer=ctx.complete(ctx.guide.resolve(item.q));
  assert.equal(answer.id,item.id);
  assert.equal(answer.next.length,item.next.length);
  assert(ctx.guide.recap(answer,'source').answer.includes(item.fact));
  for(const ref of answer.refs)if(ref[1].startsWith('docs/'))assert(ctx.validM1Source(ref),ref[1]);
}
for(const [q,id] of [
  ['Ai làm poster bằng AI có phải khai?','declaration'],['Tác giả là ai?','author'],['Báo cáo IIIa có bao nhiêu trang?','report'],
  ['M1 đã đủ điều kiện thi chưa?','dossier'],['IIIb giới hạn gì?','report'],['xác nhận nhật ký bao nhiêu lần?','journal'],
  ['Thể lệ cuộc thi ở đâu?','rules'],['Quyết định 3195','rules'],['khi nào thi?','schedule'],['Hạn nộp hồ sơ?','schedule'],
  ['Khi nào kết thúc nghiên cứu?','cutoff'],['Có được đo thêm không?','cutoff'],['TN03 có đủ hồ sơ chưa?','dossier'],
  ['Dùng ChatGPT có phải khai không?','declaration'],['AI phải khai báo không?','declaration'],['Nhật ký nghiên cứu','journal'],
  ['Cá nhân hay nhóm?','author'],['Ai làm web?','support'],['Ai hỗ trợ kỹ thuật?','support'],['Hỗ trợ giải phẫu','support'],['Ai hỗ trợ phần giải phẫu?','support'],['Poster có để QR không','anonymity'],
  ['giám khảo chấm điểm thế nào?','grading'],['điều kiện dự thi','eligibility'],['AI trên máy','m18'],['Ai kiểm chứng?','proof'],
  ['R03 và R10','rows'],['An toàn trên người?','limits'],['D14','d14'],['100 điểm trên đồ thị','x6'],
])assert.equal(ctx.guide.resolve(q)?.id,id,q);
for(const phrase of ['khối thức ăn màu tím','phim giải phẫu','đường đi của thức ăn','viên màu tím','M1 có phát hiện dị vật không']){
  const answer=ctx.complete(ctx.guide.resolve(phrase));
  assert.equal(answer.id,'throat',phrase);
  assert.match(answer.fact,/không phát hiện dị vật/);
  for(const link of ['#giai-phau-m1','?use=throat#cau-tao','docs/giai-phau-m1.html#doi-chieu']){
    assert(answer.refs.some(r=>r[1]===link),link);
  }
}
const lesson=ctx.complete(ctx.guide.resolve('phim quy trình'));
assert.equal(lesson.id,'learn');
assert.match(lesson.why,/00:35/);
assert.match(lesson.fact,/01:11/);
for(const film of ['#quy-trinh','#giai-phau-m1','#ban-tin'])assert(lesson.refs.some(r=>r[1]===film),film);
assert.match(sources.find(s=>s.id==='S29').text,/95 giây, 23 cảnh.*00:49.*00:53.*01:05/);
assert.match(ctx.byid.author.answer,/cá nhân.*nhà trường/);
assert.match(ctx.byid.schedule.answer,/trước 17 giờ ngày 24\/12\/2026.*08\/01 đến 10\/01\/2027/);
assert.match(ctx.byid.declaration.fact,/trước 30\/09\/2026/);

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
sim='rules';
const rules=await send({question:'Hạn nộp và khai báo người hỗ trợ?'});
assert.deepEqual(rules.refs.map(ref=>ref[1]),['docs/quy-dinh/cv-5455.pdf#page=1','docs/the-le.html#khai-bao']);
sim='fail';await send(q,502);sim='bad';await send(q,502);
sim='ok';while(seen.length<12)await send(q);await send(q,429);
console.log('OK · contest guidance, local questions, allowed links, archive, health, authentication, origins, consent, privacy, mono, dual, citations, failure handling and throttling.');

