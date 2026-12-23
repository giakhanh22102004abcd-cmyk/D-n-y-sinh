const {test}=require('node:test');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const api={},js=k=>fs.readFileSync(path.join(__dirname,'../assets',k+'.js'),'utf8');
const T=Function('window',js('vendor/three.min')+';return THREE')(api);
for(const k of ['model','box','assembly','mounts','motion','harness','detach','circuits'])
  Function('window','document',js(k))(api,{addEventListener(){}});
const cfg=api.M1Circuits;
// These are conductor counts in the illustration, not GPIO assignments.
const leads={esp:5,load:6,fsr:4,imu:4,hx:3,idc:10,tft:7,pressure:4};
function assembled(nov){
 const model=api.makeM1(T,nov);
 model.add(api.makeController(T,nov));api.enrichM1(T,model,nov);
 const pieces=api.rigM1(model,nov).map(({m,i,rig})=>({
   m,i,rig,corners:Array.from({length:8},()=>new T.Vector3()),
   baseX:m.position.x,baseY:m.position.y,baseZ:m.position.z,angle:m.rotation.y
 }));
 const route=api.linkM1Wires(T,pieces),rack=api.M1CableRack(T,pieces,new T.Scene());
 const pose=api.m1Pose(1,true);
 api.M1Motion.align(1,pose,nov);api.M1Motion.apply(pieces,pose,1,nov);
 route(pose);rack.spread(0);
 return pieces;
}
// Check the actual vertices after routing. The saved paths precede the
// November height adjustment and can differ from the final tube geometry.
function checkRing(m,end,anchor,label){
 const {attributes:{position},parameters:{radius,radialSegments:r}}=m.geometry;
 const start=end?position.count-r-1:0;
 for(let i=0;i<r;i++){
   const point=new T.Vector3().fromBufferAttribute(position,start+i).add(m.position);
   assert.ok(Math.abs(point.distanceTo(anchor)-radius)<1e-4,label);
 }
}
for(const nov of [false,true])test('Soi mạch · hai đầu từng dây tháng '+(nov?11:12),()=>{
 const pieces=assembled(nov),usedPins=new Set();
 const matches=(list,[name,,segments])=>list.filter(({m})=>
   m.name===name&&(!segments||m.geometry.parameters.tubularSegments===segments));
 for(const key of [...Object.keys(leads),'usb','alert']){
   const {from,to}=cfg.paths[key],all=pieces.filter(p=>cfg.visible(key,p));
   const pair=cfg.anchors(key,pieces,T,-1);
   if(!nov&&key==='pressure'){assert.equal(pair,null);continue}
   assert.ok(pair&&Number.isFinite(pair.a.distanceTo(pair.b))&&pair.a.distanceTo(pair.b)>0,key);
   assert.ok(matches(all,from).length&&matches(all,to).length,key);
   if(key==='usb'||key==='alert')continue; // only component markers are documented
   const total=leads[key];
   assert.equal(matches(all,from).length,total,key);
   assert.equal(matches(all,to).length,total,key);
   for(let n=0;n<total;n++){
     const counts={},label=key+' #'+(n+1);
     const selected=all.filter(p=>cfg.strand(key,p,n,counts));
     const {a,b}=cfg.anchors(key,pieces,T,n);
     const first=matches(selected,from),last=matches(selected,to);
     assert.equal(first.length,1,label);assert.equal(last.length,1,label);
     assert.ok(first[0]===matches(all,from)[n],label);
     assert.equal(first[0].m.material.color.getHex(),last[0].m.material.color.getHex(),label);
     checkRing(first[0].m,from[1],a,label);checkRing(last[0].m,to[1],b,label);
     if(key==='idc')assert.equal(matches(selected,['Cáp dẹt']).length,3,label);
     if(!['esp','pressure','tft'].includes(key))continue;
     const tip=key==='tft'?a:b;
     const pin=matches(selected,['Chân ESP32-S3']).find(({m})=>
       Math.hypot(tip.x-m.position.x,tip.z-m.position.z)<.01);
     assert.ok(pin&&!usedPins.has(pin),label);
     assert.ok(Math.abs(tip.y-pin.m.position.y-pin.m.geometry.parameters.height/2)<.3,label);
     usedPins.add(pin);
   }
 }
});
