// A single six-second sample drives the view, force display and manikin.
// Model time and the video clock can be exercised without a physical GPU.
import {JSDOM} from 'jsdom';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const source = file => fs.readFileSync(new URL('../'+file, import.meta.url), 'utf8');
async function runSequence(engine,index){
 const dom=new JSDOM('<div id="stage"><canvas id="webgl"></canvas><div class="modes"><button data-epnom></button></div></div>',{url:'https://example.test/tn03/?epnom=1#cau-tao',runScripts:'outside-only'});
 const w=dom.window,d=w.document;
 const queue=new Map(),models={};
 let rid=0,clock=0,lastPose,zoom=1,resets=0;
 w.requestAnimationFrame=cb=>{queue.set(++rid,cb);return rid};
 w.cancelAnimationFrame=id=>queue.delete(id);
 Object.defineProperty(w.performance,'now',{value:()=>clock});
 w.HTMLCanvasElement.prototype.getContext=()=>null;
 const mp=w.HTMLMediaElement.prototype;
 mp.pause=function(){this.isPlaying=false};
 mp.load=()=>{};
 mp.play=function(){this.isPlaying=true;return Promise.resolve()};
 Object.defineProperty(mp,'ended',{get(){return this.currentTime>=6}});
 w.eval(source('data/sample.js'));
 Object.assign(w,{viewer:{spin(){},toggle(){}},dialog:{open:false},route:'cau-tao',icon:()=>'',isopart:-1,THREE:engine,
  makeM1UsageViewer:(c,f)=>{
   const guide=f({},models);
   return {
    pose(t,reset){if(reset){resets++;zoom=1}lastPose=guide(t)},
    zoom(factor){zoom*=factor},close(){}
   }
  },makeM1Lesson:()=>t=>t});
 w.eval(source('assets/press-airway.js'));
 w.eval(source('assets/ep-nom.js'));
 const button=k=>d.querySelector('[data-ep='+k+']'),go=button('go'),film=d.querySelector('.epFrame video'),range=d.querySelector('.epTransport input');
 const text=sel=>d.querySelector(sel).textContent;
 function seek(t){range.value=t;range.dispatchEvent(new w.Event('input'))}
 async function tick(n){
  for(let j=0;j<n;j++){
   await Promise.resolve();clock+=50;
   if(film.isPlaying)film.currentTime+=.05;
   const callbacks=[...queue.values()];queue.clear();callbacks.forEach(f=>f(clock));await Promise.resolve()
  }
 }
 const airway=d.querySelector('.epSection .m1Airway');
 const expectAirway=(time,caption)=>{
  assert.equal(+airway.dataset.frame,Math.max(0,Math.min(59,Math.round((time-1.27)*30))));
  assert.equal(text('.m1Airway strong'),caption);
  assert.equal(d.querySelectorAll('.epLab video').length,1);
  assert.equal(airway.hidden,false);
 };
 assert.equal(airway.querySelector('img').src,'https://example.test/tn03/media/hau-ep.webp?v=dualview');
 expectAirway(0,'Dị vật ở cửa vào thanh quản');
 for(const [at,caption] of [[1.46,'Khí đẩy dị vật lên'],[1.75,'Dị vật qua hầu'],[2.08,'Dị vật qua ổ miệng'],[2.25,'Dị vật qua môi'],[3.7,'Đường thở đã thông'],[1.73,'Dị vật qua hầu']]){
  seek(at);expectAirway(at,caption)
 }
 const choose=n=>d.querySelector('[data-ep-row="'+n+'"]').click();
 choose(index);expectAirway(0,'Dị vật ở cửa vào thanh quản');
 const peak=index?'69,56 N':'64,62 N',offset=index?17:11;
 assert.equal(d.querySelectorAll('.epFrame video').length,1);
 assert.equal(d.querySelector('.epFrame .epStatus'),null);
 assert.equal(+range.max,6);assert.equal(+range.value,0);
 assert.equal(film.hidden,engine);
 if(engine)button('zoom').click();
 else assert.equal(film.getAttribute('src'),'media/ep-nom'+(index?'-r10':'')+'.mp4?v=mouthsync');
 go.click();await tick(44);
 assert.equal(text('.epStatus'),'Ép tấm M1');
 assert.notEqual(text('.epTotal strong'),peak);
 await tick(4);expectAirway(2.4,'Dị vật qua môi');
 assert.equal(text('.epStatus'),'Dị vật ra khỏi miệng');
 assert.notEqual(text('.epTotal strong'),peak);
 assert.equal(film.hidden,engine);
 if(engine){
  assert(Math.abs(lastPose-(offset+2.4))<.0001);
  assert.equal(models.pressReading.id,index?'R10':'R03');
  assert(!models.pressReading.peak);
 }
 await tick(7);
 assert.equal(text('.epTotal strong'),peak);
 assert.equal(text('.epLeft b'),index?'51,62 N':'19,48 N');
 assert.equal(text('.epRight b'),index?'17,95 N':'45,14 N');
 if(engine)assert(models.pressReading.peak);
 go.click();assert(!film.isPlaying);assert.equal(queue.size,0);
 seek(4.1);expectAirway(4.1,'Đường thở đã thông');assert.equal(text('.epStatus'),'Nhả tay');
 seek(2.32);expectAirway(2.32,'Dị vật qua môi');assert.equal(text('.epStatus'),'Dị vật ra khỏi miệng');
 if(engine)assert.equal(lastPose,offset+2.32);
 else assert.equal(film.currentTime,2.32);
 go.click();await tick(78);
 assert.equal(go.textContent,'Ép lại');assert.equal(+range.value,6);expectAirway(6,'Đường thở đã thông');
 assert.equal(text('.epTotal strong'),peak);
 assert.equal(text('.epStatus'),index?'R10 · Lệch trái':'R03 · Lệch phải');
 assert.equal(film.hidden,engine);
 if(engine)assert(lastPose<offset+6&&lastPose>offset+5.99);
 go.click();await tick(25);
 assert.equal(text('.epTotal strong'),'0,00 N');
 choose(1-index);expectAirway(0,'Dị vật ở cửa vào thanh quản');assert.equal(+range.value,0);
 seek(2.7);assert.equal(text('.epTotal strong'),index?'64,62 N':'69,56 N');
 if(engine){
  assert.equal(resets,0);assert.equal(zoom,.8);
  button('focus').click();assert.equal(resets,1);assert.equal(zoom,1);
 }else assert.equal(film.getAttribute('src'),'media/ep-nom'+(index?'':'-r10')+'.mp4?v=mouthsync');
 button('reset').click();assert(!film.isPlaying);assert.equal(+range.value,0);
 go.click();await tick(4);button('back').click();
 assert.equal(queue.size,0);assert.equal(d.querySelector('.epLab'),null);assert.equal(airway.isConnected,false);
 w.close()
}
for(const mode of [true,false])for(const index of [0,1]){
 test((mode?'3D':'MP4')+' '+(index?'R10':'R03')+' · một góc nhìn, dị vật ra khi ép, tua và phát lại',()=>runSequence(mode,index))
}
