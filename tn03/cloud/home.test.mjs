// Exercise the published HTML and its keyboard bindings without leaving the test DOM.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {JSDOM,VirtualConsole} from 'jsdom';
import worker from './worker/index.js';

const home='https://m1.example/tn03/';
const origin='https://m1.example';
async function load(path,init){
  const url=new URL(path,origin);
  assert.equal(url.origin,origin);
  const response=await worker.fetch(new Request(url,init));
  assert.equal(response.status,200,url.pathname);
  return response;
}
async function page(t,path){
  const errors=[];
  const dom=new JSDOM(await (await load(path)).text(),{
    url:origin+path,pretendToBeVisual:true,runScripts:'outside-only',
    virtualConsole:new VirtualConsole().on('jsdomError',err=>errors.push(err))
  });
  const w=dom.window,doc=w.document;
  t.after(()=>w.close());
  Object.assign(w,{fetch:load,opener:null,TextDecoder,ReadableStream,
    ResizeObserver:class{observe(){}},scrollTo(){},M1FaultView:()=>null});
  w.HTMLElement.prototype.scrollIntoView=function(){};
  for(const script of doc.scripts){
    if(/\/(three\.min|fault-view)\.js$/.test(script.src))continue;
    const source=script.src?await (await load(script.src)).text():script.textContent;
    new vm.Script(source,{filename:script.src||path}).runInContext(dom.getInternalVMContext());
  }
  await new Promise(r=>setImmediate(r));
  return {w,doc,errors};
}

for(const path of ['/tram?kiemtra=1#theo-doi','/phong-ky-thuat','/docs/kiem-tra-loi.html','/docs/du-lieu-kiem-tra.html']){
  test('Trang chủ TN03 và phím Alt+H · '+path,async t=>{
    const {w,doc,errors}=await page(t,path);
    const links=[...doc.querySelectorAll('header a[data-home]')];
    assert.equal(links.length,2);
    for(const a of links)assert.equal(a.href,home);
    const textLink=links.find(a=>a.textContent.includes('Trang chủ'));
    assert.ok(textLink);
    assert.ok(links.some(a=>a!==textLink&&a.querySelector('img,svg')));
    assert.equal(links.filter(a=>a.getAttribute('aria-keyshortcuts')==='Alt+H').length,1);
    let clicks=0;
    for(const link of links)link.addEventListener('click',ev=>{ev.preventDefault();clicks++});
    function press(options={},target=doc.body,expected=0,prevented=false){
      const e=new w.KeyboardEvent('keydown',{
        key:'h',code:'KeyH',altKey:true,bubbles:true,cancelable:true,...options
      });
      if(prevented)e.preventDefault();
      const before=clicks;
      target.dispatchEvent(e);
      if(errors.length)throw errors[0];
      const label=target.tagName+' '+JSON.stringify(options)+(prevented?' defaultPrevented':'');
      assert.equal(clicks-before,expected,label);
      assert.equal(e.defaultPrevented,prevented||expected===1,label);
    }
    press({},doc.body,1);
    assert.equal(textLink.target,'_self');
    press({key:'h',code:''},doc.body,1);
    for(const opts of [{altKey:false},{key:'j',code:'KeyJ'},{repeat:true},{ctrlKey:true},
        {metaKey:true},{shiftKey:true,key:'H'},{isComposing:true}])press(opts);
    press({},doc.body,0,true);
    const controls=doc.createElement('div');
    controls.innerHTML='<input><textarea></textarea><select></select><div contenteditable="true"><span></span></div>';
    doc.body.append(controls);
    for(const field of controls.querySelectorAll('input,textarea,select,[contenteditable],span')){
      field.focus();
      press({},field);
    }
    controls.remove();
    const modal=doc.createElement('dialog');
    modal.open=true;
    doc.body.append(modal);
    press({},doc.body);
    modal.remove();
    press({},doc.body,1);
  });
}

test('Trang chủ giữ thẻ trạm khi đang đo và sau khi ngắt USB',async t=>{
 const {doc,w}=await page(t,'/tram?kiemtra=1#theo-doi');
 const a=doc.querySelector('.m1Home'),logo=doc.querySelector('.m1Brand');
 for(const link of [a,logo])link.addEventListener('click',e=>e.preventDefault());
 a.click();
 assert.equal(a.target,'_self');
 const health=w.Live.health;
 health.begin('usb');health.frame({t:5,f1:12,f2:3});
 for(const link of [a,logo]){link.click();assert.equal(link.target,'_blank')}
 assert.equal(health.snapshot().active,true);
 health.stop('lost');
 doc.dispatchEvent(new w.KeyboardEvent('keydown',{altKey:true,key:'h',code:'KeyH',bubbles:true,cancelable:true}));
 assert.equal(a.target,'_blank');
 assert.equal(health.snapshot().count,1);
});

test('Trang chính giữ menu TN03 và phòng video, kiểm tra máy mở ở thẻ riêng',async()=>{
 const res=await worker.fetch(new Request(origin+'/?mach=hx'));
 assert.equal(res.status,302);
 assert.equal(res.headers.get('Location'),'/tn03/?mach=hx');
 const dom=new JSDOM(await (await load('/tn03/')).text(),{url:home});
 const d=dom.window.document;
 assert.deepEqual([...d.querySelectorAll('#nav a')].map(a=>a.hash), ['#tong-quan','#phong-video','#cau-tao','#theo-doi','#du-lieu','#nhat-ky','#tai-lieu','#tien-do']);
 assert.equal(d.querySelectorAll('#nav a:not(.mobileProgress)').length,7);
 assert.ok(d.querySelector('a[href="#phong-video"]'));
 const station=d.querySelector('.cloudStation');
 assert.equal(station.target,'_blank');
 assert.equal(new URL(station.href).pathname,'/tram');
 assert.match(await (await load('/tn03/assets/app.js')).text(),/Kiểm tra máy/);
 dom.window.close();
});

test('Video hỗ trợ tua, yêu cầu HEAD và khoảng byte không hợp lệ',async()=>{
 const path=home+'media/m1-bantin.mp4';
 const head=await load(path,{method:'HEAD'});
 const size=Number(head.headers.get('Content-Length'));
 assert.ok(size>10000);
 assert.equal(head.headers.get('Content-Type'),'video/mp4');
 const env={BUCKET:{async get(key,{range}){
  assert.match(key,/^tn03\/[0-9a-f]{64}$/);
  return {body:new Uint8Array(range.length)};
 }}};
 for(const [range,start,end] of [['0-199',0,199],['-27',size-27,size-1],[(size-11)+'-',size-11,size-1]]){
  const r=await worker.fetch(new Request(path,{headers:{Range:'bytes='+range}}),env);
  assert.equal(r.status,206);
  assert.equal(r.headers.get('Content-Range'),'bytes '+start+'-'+end+'/'+size);
  assert.equal((await r.arrayBuffer()).byteLength,end-start+1);
 }
 const past=await worker.fetch(new Request(path,{headers:{Range:'bytes='+size+'-'}}),env);
 assert.equal(past.status,416);
 assert.equal(past.headers.get('Content-Range'),'bytes */'+size);
});

test('Âm thanh dự phòng theo cảnh, tốc độ và trạng thái tắt tiếng của cả năm phim',async t=>{
 const dom=new JSDOM('<dialog open></dialog>',{url:home,runScripts:'outside-only'});
 const w=dom.window,dialog=w.document.querySelector('dialog');
 t.after(()=>w.close());
 const $=sel=>dialog.querySelector(sel);
 Object.assign(w,{dialog,$});
 const proto=w.HTMLMediaElement.prototype;
 Object.defineProperties(proto,{
  paused:{get(){return !this.running}},readyState:{get(){return 4}}
 });
 proto.play=function(){this.running=true;this.dispatchEvent(new w.Event('playing'));return Promise.resolve()};
 proto.pause=function(){this.running=false;this.dispatchEvent(new w.Event('pause'))};
 proto.load=function(){};
 const js=await (await load('/tn03/assets/project.js')).text();
 new vm.Script(js).runInContext(dom.getInternalVMContext());
 for(const id of ['m1-bantin','chot','nguyen-mau','quy-trinh','giai-phau-m1']){
  const url='media/thuyet-minh/'+id+'.mp3';
  const head=await load('/tn03/'+url,{method:'HEAD'});
  assert.equal(head.headers.get('content-type'),'audio/mpeg');
  assert.ok(Number(head.headers.get('content-length'))>10000);
  dialog.innerHTML='<video src="media/'+id+'.mp4"></video><audio id="filmVoice"></audio>'+
    '<button class="filmMute"></button><button id="filmRecover"></button><p id="filmSoundStatus"></p><a data-voice-link></a>';
  const v=$('video'),a=$('audio'),track=w.filmSound(v,url);
  await v.play();
  v.currentTime=5;
  $('#filmRecover').click();
  assert.ok(v.muted&&!a.muted&&!a.paused);
  assert.equal(a.currentTime,5);
  assert.equal(a.src,home+url);
  v.playbackRate=1.25;track.speed();
  assert.equal(a.playbackRate,1.25);
  v.currentTime=10;v.dispatchEvent(new w.Event('seeked'));
  assert.equal(a.currentTime,10);
  $('.filmMute').click();assert.ok(track.silent());
  $('.filmMute').click();assert.ok(!track.silent());
  v.dispatchEvent(new w.Event('waiting'));assert.ok(a.paused);
  v.dispatchEvent(new w.Event('playing'));assert.ok(!a.paused);
  $('[data-voice-link]').click();assert.ok(v.paused&&a.paused);
  await v.play();a.dispatchEvent(new w.Event('error'));
  assert.ok(!v.muted&&a.paused);
  track.dispose();v.pause()
 }
});
