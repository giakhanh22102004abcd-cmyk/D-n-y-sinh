const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { createHash } = require('node:crypto');
const file = path => readFileSync(join(__dirname, '..', path));
const text = path => file(path).toString('utf8');

test('Văn bản gốc khớp bản cung cấp và liên kết từ hồ sơ', () => {
 const html=text('docs/the-le.html');
 for (const name of ['cv-5455','kh-1562','quy-dinh-3195','qd-3195','tt-84','tra-cuu-tn03']){
  assert.ok(html.includes('quy-dinh/'+name+'.pdf'));
  assert.equal(file('docs/quy-dinh/'+name+'.pdf').subarray(0,5).toString(),'%PDF-');
 }
 const pdf=Buffer.concat([0,1].map(i=>file('cloud/originals/tt-84.part'+i)));
 assert.equal(createHash('sha256').update(pdf).digest('hex'),'13a8c5087e952da6be98266678e7eff60b2ed56a2e27a29facf4c13b73290346');
});
test('Tóm tắt đối chiếu số liệu gốc và hạn nộp',()=>{
 const html=text('docs/the-le.html');
 assert.ok(html.includes('2026-12-24T17:00:00+07:00'));
 const summary=html.match(/<blockquote id="abstract">([\s\S]+?)<\/blockquote>/)[1].replace(/<[^>]+>/g,' ');
 assert.ok(summary.split(/\s+/).length<=300);
 const rows=text('data/bang-6.csv').trim().split(/\r?\n/).slice(1);
 assert.equal(rows.length,17);
 for(const id of ['R03','R10']){
  const [,,,force,offset]=rows.find(s=>s.startsWith(id+',')).split(',');
  for(const v of [force,offset.replace('-','')]) assert.ok(summary.includes(v.replace('.',',')));
 }
 assert.ok(summary.includes('17 nhịp')&&!summary.includes('17 người'));
 for(const hash of ['ho-so','doi-chieu','tom-tat','khai-bao','an-danh','tieu-chi','van-ban']){
   assert.ok(html.includes('id="'+hash+'"'));
   assert.ok(text('assets/app.js').includes('the-le.html#'+hash));
 }
});
