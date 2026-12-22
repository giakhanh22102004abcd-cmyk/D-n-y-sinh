// Run with node --test tests/assembly.test.cjs from tn03/.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const api={};
const js=file=>fs.readFileSync(path.join(__dirname,'../assets',file),'utf8');
const T=Function('window',js('vendor/three.min.js')+';return THREE')(api);
for(const k of ['model','box','assembly'])Function('window',js(k+'.js'))(api);
for(const nov of [false,true])test('M1 tháng '+(nov?11:12)+' · thứ tự ráp và đường về',()=>{
 const model=api.makeM1(T,nov);
 model.add(api.makeController(T,nov));api.enrichM1(T,model,nov);
 const parts=api.rigM1(model,nov);
 const count=k=>parts.filter(p=>p.rig===k).length;
 assert.equal(count('stud'),8); // four heads plus four shafts
 assert.equal(count('nut'),4);
 assert.equal(count('washer'),4);
 assert.equal(count('upperScrew'),12);
 assert.equal(count('lowerScrew'),12);
 const first=api.m1Pose(0),last=api.m1Pose(1);
 for(const {rig,m} of parts){
  assert.ok(first[rig],m.name);
  assert.ok(last[rig].every(x=>x===0),m.name);
  if(m.name==='Mạch đọc')assert.equal(rig,'reader');
  if(m.name==='Bo quán tính')assert.equal(rig,'imu');
  if(m.name==='Đai ốc lục giác')assert.equal(rig,'nut');
 }
 let prev=first;
 for(let k=1;k<=1000;k++){
   const pose=api.m1Pose(k/1000);
   assert.ok(pose.base.every(x=>x===0));
   for(const [rig,delta] of Object.entries(pose))for(let n=0;n<3;n++)
     assert.ok(Math.abs(delta[n])<=Math.abs(prev[rig][n])+1e-8,rig);
   if(pose.stud[1]<0)assert.equal(pose.guides[1],first.guides[1]);
   if(pose.guides[1]>0)assert.equal(pose.beams[1],first.beams[1]);
   if(pose.reader[0]>0)assert.equal(pose.plate[1],first.plate[1]);
   if(pose.plate[1]>0)assert.equal(pose.washer[1],first.washer[1]);
   if(pose.washer[1]>0)assert.equal(pose.nut[1],first.nut[1]);
   if(pose.nut[1]>0)assert.equal(pose.fsr[1],first.fsr[1]);
   if(pose.pcb[1]>0)assert.equal(pose.lid[1],first.lid[1]);
   assert.equal(pose.pcb[0],pose.case[0]);assert.equal(pose.lid[0],pose.case[0]);
   prev=pose;
 }
});
