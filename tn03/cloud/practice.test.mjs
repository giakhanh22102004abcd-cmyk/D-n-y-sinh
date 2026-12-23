// The transport must complete a press before playing the anatomical illustration.
// Simulate both clocks independently of GPU performance and video decoding.
import {JSDOM} from 'jsdom';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const source = file => fs.readFileSync(new URL('../'+file, import.meta.url), 'utf8');
async function runSequence(engine,index){
 const dom=new JSDOM('<div id="stage"><canvas id="webgl"></canvas><div class="modes"><button data-epnom></button></div></div>',{url:'https://example.test/tn03/?epnom=1#cau-tao',runScripts:'outside-only'});
 const w=dom.window,d=w.document;
 let queue=new Map(),rid=0,clock=0,lastPose;
 w.requestAnimationFrame=cb=>{queue.set(++rid,cb);return rid};
 w.cancelAnimationFrame=id=>queue.delete(id);
 Object.defineProperty(w.performance,'now',{value:()=>clock});
 w.HTMLCanvasElement.prototype.getContext=()=>null;
 const mp=w.HTMLMediaElement.prototype;
 mp.pause=function(){this.isPlaying=false};
 mp.load=()=>{};
 mp.play=function(){this.isPlaying=true;return Promise.resolve()};
 Object.defineProperty(mp,'ended',{get(){return this.currentTime>=(this.classList.contains('epAirway')?4.5:6)}});
 w.eval(source('data/sample.js'));
 Object.assign(w,{viewer:{spin(){},toggle(){}},dialog:{open:false},route:'cau-tao',icon:()=>'',isopart:-1,THREE:engine,makeM1UsageViewer:(c,f)=>{let guide=f({},{});
    return {pose:t=>lastPose=guide(t),close(){}}},makeM1Lesson:()=>t=>t});
 w.eval(source('assets/ep-nom.js'));
 const button=k=>d.querySelector('[data-ep='+k+']'),go=button('go'),[film,clinical]=d.querySelectorAll('video'),range=d.querySelector('input');
 function seek(t){range.value=t;range.dispatchEvent(new w.Event('input'))}
 async function tick(n){
  for(let j=0;j<n;j++){
   await Promise.resolve();clock+=50;
   for(const el of [film,clinical])if(el.isPlaying)el.currentTime+=.05;
   let callbacks=[...queue.values()];queue.clear();callbacks.forEach(f=>f(clock));await Promise.resolve()
  }
 }
 d.querySelector('[data-ep-row="'+index+'"]').click();
 const peak=index?'69,56 N':'64,62 N';
 assert.equal(clinical.hidden,true);
 assert.equal(+range.max,10.5);
 assert.match(clinical.src,/day-di-vat[.]mp4/);
 assert.equal(+range.value,0);
 assert.equal(film.hidden,!!engine);
 go.click();
 await tick(55);
 if(engine)assert(Math.abs(lastPose-(index?19.75:13.75))<.0001);
 assert.equal(d.querySelector('.epTotal strong').textContent,peak);
 await tick(73);
 assert.equal(clinical.hidden,false);assert.equal(film.hidden,true);assert(clinical.isPlaying);
 assert.equal(d.querySelector('.epTotal strong').textContent,peak);
 go.click();assert(!clinical.isPlaying);assert(!film.isPlaying);
 seek(7.85);assert(Math.abs(clinical.currentTime-1.85)<.0001);
 go.click();await tick(32);
 assert.equal(d.querySelector('.epStatus').textContent,'Dị vật ra khỏi miệng');
 await tick(40);
 assert.equal(go.textContent,'Ép lại');assert.equal(+range.value,10.5);
 go.click();await tick(25);
 assert.equal(clinical.hidden,true);
 assert.equal(d.querySelector('.epTotal strong').textContent,'0,00 N');
 seek(9.4);assert(!clinical.hidden);assert.equal(d.querySelector('.epTotal strong').textContent,peak);
 seek(1.32);assert(clinical.hidden);assert.equal(d.querySelector('.epTotal strong').textContent,'0,00 N');
 seek(5.93);go.click();await tick(4);assert(!clinical.hidden);assert(clinical.isPlaying);assert(clinical.currentTime<.15);
 button('reset').click();assert(!clinical.isPlaying);assert.equal(+range.value,0);
 go.click();await tick(4);button('back').click();assert.equal(queue.size,0);assert.equal(d.querySelector('.epLab'),null);
 w.close()
}
for(const mode of [true,false])for(const index of [0,1]){
 test((mode?'3D':'MP4')+' '+(index?'R10':'R03')+' · nhấn ép, minh họa, tua và phát lại',()=>runSequence(mode,index))
}
