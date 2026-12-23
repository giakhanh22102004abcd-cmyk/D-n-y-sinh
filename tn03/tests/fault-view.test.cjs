// Exercise the shipped geometry and camera projection without a GPU.
const assert=require('node:assert/strict'),test=require('node:test');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
function scene(width,height){
 const tags=[],events={};let draw,observer,world,camera;
 const ctx=new Proxy({
  clearRect(){tags.length=0},measureText(s){return {width:s.length*8}},
  roundRect(x,y,w,h){tags.push({x,y,w,h})},
  fillText(name){tags.at(-1).name=name}
 },{get:(o,k)=>o[k]||(()=>{})});
 const document={addEventListener(){},createElement(){return {style:{},setAttribute(){},remove(){},
   getContext:()=>ctx,addEventListener(k,f){events[k]=f}}}};
 const w={document,console,AbortController,requestAnimationFrame(f){draw=f;return 1},cancelAnimationFrame(){},
    ResizeObserver:class{constructor(cb){observer=cb}observe(){}disconnect(){}}};
 w.window=w;vm.createContext(w);
 for(const n of ['vendor/three.min','mounts','box','model','assembly','circuits','fault-view']){
  vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../assets',n+'.js'),'utf8'),w,{filename:n});
 }
 const T=w.THREE={...w.THREE,RoomEnvironment:null,WebGLRenderer:class{
  setSize(){}setPixelRatio(){}dispose(){}render(s,c){world=s;camera=c;s.updateMatrixWorld(true)}
 }};
 const host={clientWidth:width,clientHeight:height,append(){}};
 const view=w.M1FaultView(host);assert.ok(view);
 return {view,T,tags,
  resize(x,y){host.clientWidth=x;host.clientHeight=y;observer()},
  render(zone,part){
    if(zone)view.show(zone,zone==='all'?'view':'check',part);
    draw();
    for(const t of tags){
      assert.ok(t.x>=0&&t.y>=0&&t.x+t.w<=host.clientWidth&&t.y+t.h<=host.clientHeight,t.name);
      for(const a of tags)if(a!==t)assert.ok(a.y+a.h<=t.y||t.y+t.h<=a.y,'label collision');
    }
    return tags.map(t=>t.name).sort();
  },
  key(key){events.keydown({key,preventDefault(){}})},
  meshes(name){const list=[];world.traverseVisible(m=>{if(m.name===name)list.push(m)});return list},
  screen(p){const q=p.clone().project(camera);return [(1+q.x)*host.clientWidth/2,(1-q.y)*host.clientHeight/2]}
 }
}
test('USB-C · hai ổ thoáng, nhãn tránh vỏ ESP32 khi đổi cỡ, xoay và phóng to',()=>{
 const a=scene(752,454);
 for(const [w,h] of [[752,454],[340,245],[420,290],[1024,500]]){
  a.resize(w,h);
  assert.deepEqual(a.render('usb'),['ESP32-S3','Hai cổng USB-C']);
  const sockets=a.meshes('Ổ USB'),idc=a.meshes('Giắc cáp dẹt')[0],cover=a.meshes('Vỏ chắn nhiễu ESP32-S3')[0];
  assert.equal(sockets.length,2);
  assert.ok(sockets[0].position.distanceTo(sockets[1].position)>8.48);
  for(const socket of sockets){
    const p=socket.worldToLocal(idc.position.clone());
    assert.ok(p.x>6.1,'IDC behind both openings');
  }
  for(let i=0;i<12;i++){
    const [x,y]=a.screen(cover.position);
    for(const t of a.tags)assert.ok(x<t.x||x>t.x+t.w||y<t.y||y>t.y+t.h);
    a.key('ArrowLeft');a.render();
  }
  a.view.zoom(2.25);a.render();
  a.view.setLabels(false);assert.deepEqual(a.render(),[]);
  a.view.setLabels(true);a.view.reset();assert.equal(a.render().length,2);
 }
 a.view.destroy();
});
test('IDC chỉ đúng đầu báo lỗi · FSR hiện cả hai đầu của nhánh cần kiểm tra',()=>{
 const a=scene(665,350);
 assert.deepEqual(a.render('idc','IDC_IN'),['Phía mạch đọc']);
 assert.deepEqual(a.render('idc','IDC_OUT'),['Phía hộp điều khiển']);
 for(const [part,name,sign] of [['FSR_IN','Đuôi FSR trong',1],['FSR_UP','Đuôi FSR trên',-1]]){
   assert.deepEqual(a.render('fsr',part),['Giắc mạch đọc',name]);
   const wires=a.meshes('Dây nối FSR');
   assert.equal(wires.length,2,part);
   assert.equal(a.meshes('Màng FSR').length,1,part);
   for(const wire of wires){
     const path=wire.geometry.parameters.path;
     assert.equal(Math.sign(path.getPoint(0).z),sign,part);
     assert.equal(Math.sign(path.getPoint(1).z),sign,part);
   }
 }
 assert.deepEqual(a.render('fsr'),['FSR trong','FSR trên']);
 assert.equal(a.meshes('Dây nối FSR').length,4);
 assert.equal(a.render('idc').length,2);
 for(const z of ['all','power','hx','left','right','load','esp','imu','tft','alert','pressure'])assert.equal(a.render(z).length,2,z);
 a.view.destroy();
});
test('Khoanh vùng lỗi · hiện đủ chân đỡ của bo đang soi',()=>{
 const a=scene(752,454);
 for(const [zone,onReader,onController] of [['all',4,20],['usb',0,20],['hx',4,0],['left',4,0],['right',4,0],['tft',0,20],['pressure',0,20],['all',4,20]]){
   a.render(zone);
   assert.equal(a.meshes('Trụ đỡ mạch đọc · minh họa').length,onReader,zone);
   assert.equal(a.meshes('Đỡ mạch').length,onController,zone);
 }
});
