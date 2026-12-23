// Run with node --test tests/assembly.test.cjs from tn03/.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const api={};
const js=file=>fs.readFileSync(path.join(__dirname,'../assets',file),'utf8');
const T=Function('window',js('vendor/three.min.js')+';return THREE')(api);
for(const k of ['model','box','assembly','mounts','motion'])Function('window',js(k+'.js'))(api);
for(const nov of [false,true])test('M1 tháng '+(nov?11:12)+' · thứ tự ráp và đường về',()=>{
 const model=api.makeM1(T,nov);
 model.add(api.makeController(T,nov));api.enrichM1(T,model,nov);
 const parts=api.rigM1(model,nov);
 const count=k=>parts.filter(p=>p.rig===k).length;
 assert.equal(count('stud'),8); // four heads plus four shafts
 assert.equal(count('nut'),4);
 assert.equal(count('washer'),4);
 assert.equal(count('stopWasher'),4);
 assert.equal(count('readerScrew'),12);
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
   if(pose.guides[1]>0)assert.equal(pose.stopWasher[1],first.stopWasher[1]);
   if(pose.stopWasher[1]>0)assert.equal(pose.beams[1],first.beams[1]);
   if(pose.beams[1]>0)assert.equal(pose.lowerScrew[1],first.lowerScrew[1]);
   if(pose.reader[0]>0)assert.ok(pose.reader[1]>=2.5);
   if(pose.reader[1]>0)assert.ok(Math.abs(pose.readerScrew[1]-pose.reader[1]-11)<1e-7);
   if(pose.readerScrew[1]>0)assert.equal(pose.plate[1],first.plate[1]);
   if(pose.plate[1]>0)assert.equal(pose.upperScrew[1],first.upperScrew[1]);
   if(pose.upperScrew[1]>0)assert.equal(pose.washer[1],first.washer[1]);
   if(pose.reader[0]>0)assert.equal(pose.plate[1],first.plate[1]);
   if(pose.plate[1]>0)assert.equal(pose.washer[1],first.washer[1]);
   if(pose.washer[1]>0)assert.equal(pose.nut[1],first.nut[1]);
   if(pose.nut[1]>0)assert.equal(pose.fsr[1],first.fsr[1]);
   if(pose.pcb[1]>0)assert.equal(pose.lid[1],first.lid[1]);
   assert.equal(pose.pcb[0],pose.case[0]);assert.equal(pose.lid[0],pose.case[0]);
   prev=pose;
 }
});

for(const nov of [false,true])test('M1 tháng '+(nov?11:12)+' · chuyển động của từng trục vít và hai vòng đệm',()=>{
 const model=api.makeM1(T,nov),pace=api.M1Motion;
 model.add(api.makeController(T,nov));api.enrichM1(T,model,nov);
 const pieces=api.rigM1(model,nov).map(({m,rig})=>({m,rig,
   baseX:m.position.x,baseY:m.position.y,baseZ:m.position.z,angle:m.rotation.y
 }));
 const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' ≠ '+b);
 const axis=({baseX,baseZ})=>baseX+':'+baseZ;
 const index=(rig)=>pieces.filter(p=>p.rig===rig).reduce((map,p)=>{
   (map[axis(p)]??=[]).push(p);return map;
 },{});
 const nuts=index('nut'),studs=index('stud'),stop=index('stopWasher'),washers=index('washer');
 const screwSets=['lowerScrew','upperScrew','readerScrew'].map(index);
 const rise=p=>p.m.position.y-p.baseY;
 const turn=p=>(p.m.rotation.y-p.angle)*(Math.cos(p.m.rotation.x)<0?-1:1);
 const draw=(t,a=0)=>{
   const pose=api.m1Pose(t);
   pace.align(t,pose,nov);
   if(a>pace.joint)pace.placeBoards(pose,a);
   pace.apply(pieces,pose,t,nov);
   return pose;
 };
 const hardware=pieces.filter(p=>['stud','nut','readerScrew','lowerScrew','upperScrew','washer','stopWasher'].includes(p.rig));
 const snapshot=t=>{draw(t);return hardware.map(({m})=>[...m.position.toArray(),m.rotation.y])};
 for(const t of [.004,.447,.49,.688,.71,.75,.779]){
   const prior=snapshot(t);draw(1);draw(0,1);assert.deepEqual(snapshot(t),prior);
 }
 const pitch=nov?.8:.72,tip=nov?35:42;
 for(let i=0;i<=600;i++){
   const pose=draw(i/600);
   for(const key of Object.keys(nuts)){
     const [rod,head]=studs[key],[nut]=nuts[key],[top]=washers[key],[ring]=stop[key];
     near(turn(rod),turn(head));near(rise(rod),rise(head));
     near(turn(ring),0);near(turn(top),0);
     assert.ok(rise(ring)+1e-8>=pose.guides[1]);
     assert.ok(rise(nut)+1e-8>=rise(top));
     assert.ok(rise(top)+1e-8>=pose.plate[1]);
     const reach=Math.min(tip-nut.baseY,rise(nut));
     near(turn(nut)-turn(rod),reach/pitch*2*Math.PI);
   }
   for(const set of screwSets)for(const stack of Object.values(set)){
     assert.equal(stack.length,3);
     const lead=stack[0].rig==='readerScrew'?.4:.5;
     const gap=rise(stack[0])-(lead===.4?pose.reader[1]:0);
     const engaged=Math.sign(gap)*Math.min(Math.abs(gap),lead===.4?2.93:3);
     for(const piece of stack){
       near(turn(piece),2*Math.PI*engaged/lead);
       near(rise(piece),rise(stack[0]));
       near(piece.m.position.x,piece.baseX+(lead===.4?pose.reader[0]:0));
       near(piece.m.position.z,piece.baseZ);
     }
   }
 }
 for(const a of [.82,.89,.934,.971,1]){
   const pose=draw(0,a);
   for(const [piece] of Object.values(screwSets[2])){
     near(piece.m.position.x,piece.baseX+pose.reader[0]);
     near(rise(piece),pose.reader[1]+11);
   }
 }
 draw(1);
 for(const part of hardware){near(rise(part),0);near(turn(part),0)}
});
