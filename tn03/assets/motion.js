// Shared, reversible assembly. The camera, captions and hardware are all
// sampled from a single slider position. No angle accumulates between frames.
window.M1Motion = (() => {
  const joint=.8, tau=2*Math.PI;
  const clamp=n=>Math.max(0,Math.min(1,n));
  const ease=n=>(n=clamp(n),n*n*(3-2*n));
  // Assembly order. The first column is the endpoint in m1Pose, the second
  // allocates more screen time to thread engagement than to free travel.
  function sequence(rows){
    const total=rows.reduce((sum,row)=>sum+row[1],0);
    let start=0,time=0;
    return rows.map(([end,weight,rig,group,fit,remove,fitEn,removeEn],index)=>{
      const first=time/total;
      time+=weight;
      const stage={index,start,end,first,last:time/total,rig,group,fit,remove,fitEn,removeEn};
      start=end;
      return stage;
    });
  }
  const stages=sequence([
    [.115,.52,'stud',1,'Luồn bu lông','Rút bu lông','Insert bolts','Remove bolts'],
    [.18,.46,'guides',1,'Lắp ngàm, ống','Nhấc ngàm, ống','Fit guides','Lift guides'],
    [.24,.33,'stopWasher',1,'Đặt vòng chặn','Nhấc vòng chặn','Fit stop rings','Lift stop rings'],
    [.38,.48,'beams',2,'Đặt hai dầm','Nhấc hai dầm','Fit load cells','Lift load cells'],
    [.421,1.2,'lowerScrew',2,'Siết vít dưới','Tháo vít dưới','Fit base screws','Undo base screws'],
    [.475,.69,'reader',5,'Đặt mạch đọc','Rút mạch đọc','Seat reader','Lift reader'],
    [.5,1.24,'readerScrew',5,'Siết vít mạch','Tháo vít mạch','Secure reader','Release reader'],
    [.65,.56,'plate',3,'Hạ tấm ép','Nâng tấm ép','Seat plate','Lift plate'],
    [.695,1.2,'upperScrew',2,'Siết vít trên','Tháo vít trên','Fit top screws','Undo top screws'],
    [.712,.4,'washer',1,'Đặt vòng đệm','Nhấc vòng đệm','Fit washers','Lift washers'],
    [.78,1.95,'nut',1,'Siết đai ốc','Tháo đai ốc','Tighten nuts','Loosen nuts'],
    [.89,.45,'fsr',4,'Đặt màng FSR','Nhấc màng FSR','Fit FSRs','Lift FSRs'],
    [.928,.45,'pcb',6,'Đặt bo vào hộp','Nhấc bo mạch','Insert board','Lift board'],
    [.96,.43,'lid',6,'Gắn màn TFT','Tách màn TFT','Fit display','Lift display'],
    [1,.32,'case',6,'Đưa hộp vào','Tách hộp ra','Place housing','Separate case']
  ]);
  const byRig=Object.fromEntries(stages.map(s=>[s.rig,s]));
  function advance(value,target,seconds){
    if(value===target||!(seconds>0))return value;
    const [body,leads]=target>value?[14.4,5.4]:[10.68,2.1];
    const stamp=p=>body*Math.min(p,joint)/joint+leads*Math.max(0,p-joint)/(1-joint);
    const remaining=stamp(target)-stamp(value);
    if(Math.abs(remaining)<=seconds+1e-9)return target;
    const now=stamp(value)+Math.sign(remaining)*seconds;
    return now<=body?now/body*joint:joint+(now-body)/leads*(1-joint);
  }
  function stageAt(list,u,opening=false){
    return list.find(s=>opening ? u<=s.last+1e-10 : u<s.last-1e-10)||list.at(-1);
  }
  function pose(value){
    if(value>=joint)return 0;
    if(value<=0)return 1;
    const u=1-value/joint,s=stageAt(stages,u);
    return s.start+(s.end-s.start)*clamp((u-s.first)/(s.last-s.first));
  }

  // Lengths in the rendered model, not manufacturing specifications. The
  // threaded take-up in a blind beam bore is illustrative. The remainder
  // clears the unthreaded holes. M5 nut travel = stud tip minus washer top.
  const drive={
    lowerScrew:{travel:-32,lead:.5,depth:3,approach:.24},
    upperScrew:{travel:191,lead:.5,depth:3,approach:.29},
    readerScrew:{travel:11,lead:.4,depth:2.93,approach:.2},
    nut:{travel:186,lead:.72,depth:8.2,approach:.22}
  };
  const m5={...drive.nut,lead:.8,depth:7.65};
  const fastener=(rig,nov)=>nov&&rig==='nut'?m5:drive[rig];
  // The first and last part of the rotation ease in and out; the centre
  // is uniform. Actual angle is always derived from travel, never eased twice.
  function feed(progress){
    const u=clamp(progress),edge=.16;
    if(u<edge)return u*u/(2*edge*(1-edge));
    if(u>1-edge)return 1-(1-u)*(1-u)/(2*edge*(1-edge));
    return (u-edge/2)/(1-edge);
  }
  function remaining(spec,u,travel=spec.travel){
    const {depth,approach}=spec;
    if(u<=0)return travel;
    if(u>=1)return 0;
    const gap=u<approach?depth+(Math.abs(travel)-depth)*(1-ease(u/approach)):
      depth*(1-feed((u-approach)/(1-approach)));
    return Math.sign(travel)*gap;
  }
  function turn(rig,distance,nov=false){
    const spec=fastener(rig,nov);
    if(!spec)return 0;
    const threads=clamp(Math.abs(distance)/spec.depth)*spec.depth/spec.lead;
    return Math.sign(spec.travel)*tau*threads;
  }
  // Hold the bolt for the initial turns; hold the nut on its last quarter
  // turn and finish from underneath. Nut angle minus bolt angle therefore
  // always equals 2π × axial displacement / pitch, including when reversed.
  function angleFor(rig,y,nov){
    const turnAngle=turn(rig==='stud'?'nut':rig,y,nov);
    if(rig!=='stud'&&rig!=='nut')return turnAngle;
    // Blend the hand-off over one eighth-turn instead of abruptly
    // stopping the nut at full angular speed.
    const limit=tau/4,blend=tau/16;
    const held=turnAngle<limit-blend?turnAngle:turnAngle>limit+blend?limit:
      turnAngle-(turnAngle-limit+blend)**2/(4*blend);
    return rig==='stud'?-held:turnAngle-held;
  }
  const diagonalDelay=.045;
  function fraction(rig,t,corner=0){
    const s=byRig[rig];
    const u=clamp((t-s.start)/(s.end-s.start));
    return corner<0?u:clamp((u-diagonalDelay*corner)/(1-3*diagonalDelay));
  }
  // Canonical (unstaggered) pose for harnesses, exports and single parts.
  function align(t,p,nov=false){
    for(const rig of Object.keys(drive)){
      if(!p[rig])continue;
      const offset=rig==='readerScrew'?p.reader[1]:0;
      p[rig][1]=offset+remaining(fastener(rig,nov),fraction(rig,t,-1));
    }
  }

  // A dark witness stripe on a single facet of each fastener. It is part
  // of the lit metal mesh, gets occluded with the head, and never floats
  // above the model. Isolate geometry so identical non-rotating fittings
  // using the same material or buffers are left untouched.
  const finishes=new WeakMap();
  function witness(mesh){
    const src=mesh.geometry;
    if(!src||!mesh.material||Array.isArray(mesh.material))return;
    let marked=finishes.get(src);
    if(!marked){
      const g=src.clone(),pos=g.attributes.position;
      const color=g.attributes.color||new pos.constructor(new Float32Array(pos.count*3).fill(1),3);
      if(!g.boundingBox)g.computeBoundingBox();
      const {min,max}=g.boundingBox;
      const underside=min.y<-.5 && max.y<.1;
      const outer=Math.max(max.x,max.z,-min.x,-min.z);
      // All turned heads in these models have four vertices per facet.
      for(let i=0;i+3<pos.count;i+=4){
        let x=0,z=0,y=0;
        for(let j=i;j<i+4;j++){x+=pos.getX(j);z+=pos.getZ(j);y+=pos.getY(j)}
        if(Math.hypot(x,z)<1.9*outer||Math.abs(Math.atan2(x,z)-.38)>.18)continue;
        if(underside?y>min.y*2.55:y<max.y*2.55)continue;
        for(let j=i;j<i+4;j++)color.setXYZ(j,.08,.15,.22);
      }
      g.setAttribute('color',color);
      const material=mesh.material.clone();
      material.vertexColors=true;
      marked={geometry:g,material};
      finishes.set(src,marked);finishes.set(g,marked);
    }
    mesh.geometry=marked.geometry;mesh.material=marked.material;
  }
  function cornerOf(rig,x,z){
    const right=x>(rig==='readerScrew'?53:0);
    const front=z>(rig==='upperScrew'?26:rig==='lowerScrew'?-26:0);
    return right?(front?2:1):(front?0:3);
  }
  // Compute one transform per fastener, not per mesh. A head, its recess
  // and the shaft must never drift apart even if the shaft is flipped over.
  const slides={stud:-57,stopWasher:71,washer:172};
  const movingHardware=[...Object.keys(slides),...Object.keys(drive)];
  function apply(pieces,p,t,nov=false){
    const frames={};
    for(const rig of movingHardware){
      if(!p[rig])continue;
      frames[rig]=Array.from({length:4},(_,corner)=>{
        const u=fraction(rig,t,corner),spec=fastener(rig,nov);
        const travel=spec?remaining(spec,u):slides[rig]*(1-ease(u));
        const y=rig==='readerScrew'?p.reader[1]+travel:travel;
        const angle=rig==='stud'?angleFor(rig,remaining(fastener('nut',nov),fraction('nut',t,corner)),nov):
          spec?angleFor(rig,travel,nov):0;
        return {y,angle};
      });
    }
    for(const part of pieces){
      const {m,rig,baseX,baseY,baseZ}=part;
      const [x,y,z]=p[rig];
      const frame=frames[rig]?.[cornerOf(rig,baseX,baseZ)];
      m.position.set(baseX+x,baseY+(frame?frame.y:y),baseZ+z);
      if(!frame)continue;
      if(part.angle==null)part.angle=m.rotation.y;
      if(!part.m1Finish){
        if(rig==='nut'||m.name==='Đầu bu lông'||m.name==='Vít lục giác chìm'||m.name==='Đầu vít mạch đọc')witness(m);
        part.m1Finish=true;
      }
      m.rotation.y=part.angle+(Math.cos(m.rotation.x)<0?-1:1)*frame.angle;
    }
  }
  // Move one row at a time, from
  // the FSR pair down to the short leads, then in reverse on reconnect.
  const wireStep = p => clamp((p - joint) / (1 - joint)) * 6;
  function cables(value) {
    const stage = wireStep(value);
    return Array.from({length:6}, (_,i) => ease((stage-i-.04)/.91));
  }
  const wireIndex = p => Math.min(5, Math.floor(wireStep(p)));
  const clearance = p => wireStep(p)/6;
  // Open the middle column before the first pair of leads passes the TFT.
  // After the ribbon is free, move the reader through the aisle between
  // rows 3 and 4, then up the side of the rack. Rewind on the same path.
  const column = p => ease(wireStep(p) / .72);
  const rowOffset = i => i<3 ? 13 : -18;
  function placeBoards(offsets, position) {
    const step = wireStep(position),box = column(position);
    for (const id of ['case','pcb','lid','loom']) offsets[id][0] += 212*box;
    offsets.ribbon[0] += 87*box;
    offsets.ribbon[1] += 9*box;
    const across = ease((step-3.96)/.78);
    const up = ease((step-4.72)/.62);
    const seat = ease((step-5.28)/.65);
    for(const id of ['reader','readerScrew']){
      if(!offsets[id])continue;
      offsets[id][0] += 224*across + 90*seat;
      offsets[id][1] += 7*box + 135*up;
    }
  }
  // Joining leads stops at the mechanical break. Only an explicit assembly
  // action continues from the fully open rack through the break to zero.
  function scrubTarget(before, after) {
    if (after<=0) return 1;
    if (after>=1) return 0;
    if (after>before) return 1;
    return after>joint ? joint : 0;
  }
  function controls(value, target, moving, english=false) {
    const wireZone = value>joint && value<1;
    const resume = value<=0 ? 1 : value>=1 || target===value ? 0 : target;
    const connect = value>joint && (!moving || target===1);
    const t=(vi,en)=>english?en:vi;
    const title = moving ? t('Tạm dừng','Pause') : resume===joint ? t('Tiếp tục nối dây','Resume connection') :
      resume===0 ? (value>=joint ? t('Ráp lại','Assemble') : t('Tiếp tục ráp máy','Resume assembly')) :
      (value>=joint ? t('Tiếp tục tách dây','Resume unplugging') : t('Tiếp tục tách lớp','Resume disassembly'));
    const paused = !moving && value>0 && value<1 && value!==joint;
    const status = paused ? (wireZone ? t('Dừng · ','Paused · ')+(english?wiresEn:wires)[wireIndex(value)] : t('Đã tạm dừng','Paused')) : '';
    return {resume,connect,title,paused,status};
  }
  const wires = ['FSR','Bo phụ','Gối đo','Cáp dẹt','Màn TFT','Dây bo'];
  const wiresEn = ['FSR','IMU','Load cells','Ribbon','Display','Board'];
  function describe(stage,u,opening,en,cut=false){
    const {index,rig,group}=stage;
    const local=clamp((u-stage.first)/(stage.last-stage.first));
    const corner=cut||!movingHardware.includes(rig)?-1:Math.min(3,Math.floor(local*4));
    const spec=drive[rig];
    const turning=!!spec&&local>spec.approach*(cut?1:1-3*diagonalDelay)&&local<1;
    const label=en?(opening?stage.removeEn:stage.fitEn):(opening?stage.remove:stage.fit);
    return {index,rig,group,corner,turning,label,progress:opening?1-local:local};
  }
  function phase(value,target,english=false){
    const opening=value<target;
    if(value>joint||(value===joint&&opening)){
      const i=wireIndex(value),local=clamp(wireStep(value)-i),names=english?wiresEn:wires;
      const label=opening?(i+1)+'/6 · '+names[i]:(english?'Plug ':'Nối ')+names[i];
      return {index:stages.length+i,rig:'wire',group:[4,5,2,5,6,6][i],label,progress:opening?local:1-local,corner:-1,turning:false};
    }
    const u=clamp(1-value/joint);
    return describe(stageAt(stages,u,opening),u,opening,english);
  }
  const caption=(value,target,en=false)=>phase(value,target,en).label;

  // M5 cutaway. With the sleeve held still, moving the base and captive
  // bolt together shows how the sleeve slips over the exposed shaft.
  const cutaway=sequence([
    [.17,.85,'bolt',1,'Luồn bu lông','Rút bu lông','Insert bolt','Withdraw bolt'],
    [.3,.54,'sleeve',1,'Lắp ống PETG','Tách ống PETG','Fit sleeve','Free sleeve'],
    [.41,.38,'stopWasher',1,'Đặt vòng chặn','Nhấc vòng chặn','Fit stop ring','Lift stop ring'],
    [.55,.55,'plate',3,'Hạ tấm ép','Nâng tấm ép','Seat plate','Lift plate'],
    [.65,.46,'nutWasher',1,'Đặt vòng đệm','Nhấc vòng đệm','Fit washer','Lift washer'],
    [1,2.5,'nut',1,'Siết đai ốc','Tháo đai ốc','Tighten nut','Loosen nut']
  ]);
  function boltPhase(value,target,en=false){
    const u=1-clamp(value),opening=target>value;
    return describe(stageAt(cutaway,u,opening),u,opening,en,true);
  }
  function advanceBolt(value,target,dt){
    if(value===target||!(dt>0))return value;
    const step=dt/(target>value?7.15:5.28);
    return Math.abs(target-value)<=step+1e-10?target:value+Math.sign(target-value)*step;
  }
  function applyBolt(parts,value){
    const u=1-clamp(value),gaps={};
    for(const s of cutaway)gaps[s.rig]=clamp((u-s.first)/(s.last-s.first));
    const nut=remaining(m5,gaps.nut,20);
    for(const part of parts){
      const {m,baseY}=part,{kind,dy}=m.userData;
      if(kind==='nut'||kind==='bolt'){
        if(part.angle==null){
          part.angle=m.rotation.y;
          if(kind==='nut'||m.name==='Đầu lục giác')witness(m);
        }
        m.rotation.y=part.angle+angleFor(kind==='bolt'?'stud':kind,nut,true);
      }
      let y=dy*(1-ease(gaps[kind]??1));
      if(kind==='base')y=dy*(1-ease(gaps.sleeve));
      if(kind==='bolt')y=(dy+8)*(1-ease(gaps.bolt))-8*(1-ease(gaps.sleeve));
      if(kind==='nut')y=nut;
      m.position.y=baseY+y;
    }
  }
  return {joint,turn,align,apply,stages,phase,advanceBolt,applyBolt,boltPhase,column,rowOffset,advance,pose,
    clearance,cables,caption,wireIndex,placeBoards,scrubTarget,controls};
})();
