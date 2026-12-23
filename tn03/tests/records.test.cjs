const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync,existsSync}=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const file=s=>path.join(__dirname,'..',s);
const read=s=>readFileSync(file(s),'utf8');
const cost=read('docs/chi-phi.html'), device=read('docs/thiet-bi.html');

test('Đối chiếu số tiền của 23 đơn và 45 dòng hàng với hồ sơ ngày 22/12',()=>{
 const orders=Array.from(cost.matchAll(/<details id="(D\d\d)" class="order"[^>]*>([\s\S]*?)<\/details>/g));
 const price=s=>Number(s.replace(/[^\d-]/g,''));
 assert.equal(orders.length,23);
 let count=0,paid=0,gross=0;
 orders.forEach(([,code,body],i)=>{
   assert.equal(code,'D'+String(i+1).padStart(2,'0'));
   const [list,delta,net]=Array.from(body.split('<div class="totals">')[1].matchAll(/<b>([^<]+)<\/b>/g),m=>price(m[1]));
   const items=Array.from(body.matchAll(/<b>([^<]+)<\/b><\/li>/g),m=>price(m[1]));
   assert.equal(items.reduce((sum,v)=>sum+v,0),list);
   assert.equal(list+delta,net);
   assert.equal(price(body.match(/<b>([^<]+)<\/b><\/summary>/)[1]),net);
   if(code==='D14')assert.equal(delta,31574);
   assert.match(body,/don-hang\.pdf#page=[2-9]"/);
   paid+=net;gross+=list;count+=items.length;
 });
 assert.equal(count,45);assert.equal(gross,1779464);assert.equal(paid,1569362);
 assert.equal(price(cost.match(/<strong>([^<]+)<\/strong>/)[1]),paid);
});
test('15 ảnh bổ sung cùng trang nguồn trên web, 26 kích thước và tệp gốc',()=>{
 const ctx={};ctx.window=ctx;
 vm.runInNewContext(read('data/gallery.js'),ctx);
 const shots=ctx.PHOTOS_TN03.filter(a=>a.source);
 assert.equal(shots.length,15);
 shots.forEach(({source,file:name},i)=>{
   const id='A'+String(i+1).padStart(2,'0');
   assert.equal(source,'docs/anh-thiet-bi.pdf#page='+(i+2));
   assert.ok(device.includes('id="'+id+'" href="'+source.slice(5)+'"'));
   assert.ok(existsSync(file('assets/photos/'+name)));
 });
 assert.equal(device.match(/class="dim" data-row/g).length,26);
 for(const name of ['docs/anh-thiet-bi.pdf','docs/don-hang.pdf','docs/tien-do-22-12.pdf','docs/lap-rap.pdf','data/chi-phi.xlsx']){
   assert.ok(read('assets/app.js').includes(name));
   assert.ok(existsSync(file(name)));
 }
});
