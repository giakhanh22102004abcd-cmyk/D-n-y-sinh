// Shared with the film. Progress t=0 separated, t=1 assembled.
// Offsets are for viewing. They are not fabrication dimensions.
window.rigM1=function(model,nov=false){
 const parts=[];
 for(const [i,g] of model.children.entries()){
   let layer=['base','guides','beams','plate','fsr','reader','case'][i];
   for(const m of g.children){
     const n=m.name;
     if(i===5){
       if(n==='Bo quán tính')layer='imu';
       if(n==='Dây tín hiệu')layer='leads';
       if(n.startsWith('Đảo hàn mạ thiếc, đường'))layer='reader';
     }
     if(i===6){
       if(n.startsWith('Bo mạch điều khiển')||n.startsWith('Bo mạch đục lỗ'))layer='pcb';
       if(n==='Nắp màn hình')layer='lid';
       if(n==='Bó dây bọc đen')layer='loom';
       if(n==='Cáp dẹt')layer='ribbon';
       if(n.startsWith('MPS20'))layer='case';
     }
     let rig=m.userData.rig||layer;
     if(i===5&&n==='Mối hàn bo quán tính')rig='imu';
     if(i===5&&n==='Dây tín hiệu bo quán tính')rig='leads';
     if(i===6){
       if(n==='Dây TFT')rig='pcb';
       if(n==='Khe cáp'||n==='Miệng khe cáp')rig='case';
     }
     parts.push({i,m,rig});
   }
 }
 return parts;
};
window.m1Pose=function(t,whole=true){
 const left=(a,b)=>{const r=Math.max(0,Math.min(1,(t-a)/(b-a)));return 1-r*r*(3-2*r)};
 const up=y=>[0,y,0],slot=left(.24,.38);
 // Insert from underneath, slide the reader into the clear gap between the
 // two right posts, then seat the acrylic before its upper hardware.
 const x=left(.42,.5),press=left(.50,.65);
 const dx=whole?73*left(.96,1):0;
 return {
   base:up(0),stud:up(-57*left(0,.115)),
   guides:up(51*left(.115,.24)),beams:up(105*slot),
   lowerScrew:up(-32*left(.35,.395)),
   reader:[69*x,84*left(.38,.422),0],
   imu:up(153*press),plate:up(153*press),
   upperScrew:up(169*left(.65,.707)),washer:up(172*left(.65,.712)),
   nut:up(186*left(.712,.78)),fsr:up(218*left(.78,.89)),leads:up(0),
   case:[dx,0,0],pcb:[dx,61*left(.89,.928),0],lid:[dx,107*left(.928,.96),0],
   loom:[dx,0,0],ribbon:[dx*.60+69*x*.4,37*left(.38,.422),-12*left(.43,.5)]
 };
};
