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
     // The lower stop washer sits directly on the sleeve. The washer
     // already tagged by the model belongs between the top plate and nut.
     if(i===1&&n==='Vòng đệm thép'&&!m.userData.rig)rig='stopWasher';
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
 const up=y=>[0,y,0],slot=left(.24,.38),press=left(.50,.65);
 // Keep the board clear of its four posts during the horizontal pass.
 // On removal, free the screws first, lift 2.5 mm, slide through the
 // opening between the right posts, then raise the board outside the deck.
 const x=left(.444,.466),lift=left(.421,.444);
 const board=[69*x,81.5*lift+2.5*left(.466,.475),0],dx=whole?73*left(.96,1):0;
 return {
   base:up(0),stud:up(-57*left(0,.115)),
   guides:up(51*left(.115,.18)),stopWasher:up(71*left(.18,.24)),beams:up(105*slot),
   lowerScrew:up(-32*left(.38,.421)),
   reader:board,readerScrew:[board[0],board[1]+11*left(.475,.50),0],
   imu:up(153*press),plate:up(153*press),
   upperScrew:up(191*left(.65,.695)),washer:up(172*left(.695,.712)),
   nut:up(186*left(.712,.78)),fsr:up(218*left(.78,.89)),leads:up(0),
   case:[dx,0,0],pcb:[dx,61*left(.89,.928),0],lid:[dx,107*left(.928,.96),0],
   loom:[dx,0,0],ribbon:[dx*.60+69*x*.4,37*lift,-12*x]
 };
};
