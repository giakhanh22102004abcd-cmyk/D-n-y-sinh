// Hộp điều khiển ngoài theo ảnh 14–19, 23. Kích thước và đường dây minh họa.
// Dựng tại gốc chung với M1, đơn vị mm. Nắp được đặt nghiêng để thấy cả mạch và TFT.
window.makeController = function makeController(T,nov=false) {
  const g = new T.Group();
  g.name = '07 · Hộp điều khiển ngoài và màn hình TFT';
  g.userData.travel = 0;
  // November §3.1.2. Closed SideDock envelope, with the lid shown propped open.
  // Nominal depth is 25.77 mm body + 8.23 mm display assembly. The cable is shortened.
  const w=nov?109:110,depth=nov?72:68,lift=nov?4.92:0;
  if(nov)g.name='07 · SideDock 05, TFT 3,5 inch và cảm biến áp suất';
  const yaw = .39, c = Math.cos(yaw), s = Math.sin(yaw);
  const tilt = -.42, ct = Math.cos(tilt), st = Math.sin(tilt);
  const base = (x,y,z) => [157 + c*x + s*z, y, -25 - s*x + c*z];
  const lid = (x,y,z) => base(x,16+lift + ct*y - st*z,(nov?-34:-32) + st*y + ct*z);
  const world = (x,y,z) => [x,y,z];
  const pbr = (color,metalness=.08,roughness=.49,lit=0) =>
    new T.MeshStandardMaterial({color,metalness,roughness,emissive:lit ? color : 0,emissiveIntensity:lit});
  const shell=pbr(0x21334c), rim=pbr(0x466e95,.18), black=pbr(0x0b121d,.06,.59);
  const dark=pbr(0x152934), green=pbr(0x087c39,.19), red=pbr(0xc62b2c,.12);
  const silver=pbr(0xe1e7ee,.78,.31), steel=pbr(0xb4c2d2,.75,.36), brass=pbr(0xf5bb43,.65,.28);
  const cable=pbr(0xc0c9d3,.1,.59), stripe=pbr(0xf23854,.1,.53);
  const signal=[0xea2720,0xf68c13,0xffd018,0x15be68,0x169aeb,0x9061ec,0xe1e7ea].map(a=>pbr(a));
  const glass=pbr(0x041527,.12,.21,.11);
  glass.envMapIntensity=.13;
  const ice=pbr(0xc9eeff,.02,.39,.66), mint=pbr(0x25ded1,.02,.45,.66);
  // These centres are shared by plated pads, pin metalwork and wire paths.
  // They illustrate the mechanical seating only, not the firmware pinout.
  const header=i=>-32.14+2.54*i,tftPin=i=>16.49+2.54*i;
  // Photos z15, z19 and z23: the IDC lies along the long side of the S3,
  // perpendicular to the USB sockets. Keep the complete route on this axis.
  const idcX=-5.5,idcZ=18.9,core=i=>idcX+(i-4.5)*1.5;
  const usbZ=4.95,usbY=12.3,usbFace=-38.28;
  const parts = new Map(), both = [-1,1], half = Math.PI/2;
  function geo(key,fn) {
    const k=key.join('/');
    if (!parts.has(k)) parts.set(k,fn());
    return parts.get(k);
  }
  function mesh(at,shape,mat,x,y,z,name) {
    const obj = new T.Mesh(shape,mat);
    obj.position.set(...at(x,y,z));
    obj.rotation.set(at===lid ? tilt : 0,at===world ? 0 : yaw,0,'YXZ');
    obj.name=name; obj.castShadow = obj.receiveShadow = !mat.emissiveIntensity;
    g.add(obj);
    return obj;
  }
  function box(at,mat,x,y,z,w,h,d,r,name) {
    const b=geo(['box',w,h,d,r],()=>r ? new T.RoundedBoxGeometry(w,h,d,2,r) : new T.BoxGeometry(w,h,d));
    return mesh(at,b,mat,x,y,z,name);
  }
  function pin(at,mat,x,y,z,r,len,name,n=16) {
    const m=mesh(at,geo(['pin',r,len,n],()=>new T.CylinderGeometry(r,r,len,n)),mat,x,y,z,name);
    if(at===lid) m.rotateX(half);
    return m;
  }
  function lead(mat,points,r,name,n=20) {
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    mesh(world,new T.TubeGeometry(curve,n,r,7,false),mat,0,0,0,name);
  }
  function outline(p,w,h,r) {
    const a=w/2,b=h/2;
    p.moveTo(-a+r,-b);p.lineTo(a-r,-b);p.quadraticCurveTo(a,-b,a,-b+r);
    p.lineTo(a,b-r);p.quadraticCurveTo(a,b,a-r,b);p.lineTo(-a+r,b);
    p.quadraticCurveTo(-a,b,-a,b-r);p.lineTo(-a,-b+r);p.quadraticCurveTo(-a,-b,-a+r,-b);
    return p;
  }
  function frame(at,mat,w,h,t,r,depth,y,z,name) {
    const outer=outline(new T.Shape(),w,h,r);
    outer.holes.push(outline(new T.Path(),w-2*t,h-2*t,Math.max(.6,r-t)));
    const geom=new T.ExtrudeGeometry(outer,{depth,bevelEnabled:false,curveSegments:6});
    if(at===base) geom.rotateX(-half);
    if(name==='Thành hộp'){
      // Keep the radiused corners and make two unobstructed passages:
      // USB on the short side, ribbon on the long side.
      const xs=geom.attributes.position,keep=[];
      for(let j=0;j<xs.count;j+=3){
        const x=xs.getX(j),z=xs.getZ(j);
        if((Math.abs(x+w/2)<.001||Math.abs(x+w/2-t)<.001)&&
          Math.abs(xs.getX(j+1)-x)<.001&&Math.abs(xs.getX(j+2)-x)<.001)continue;
        if((Math.abs(z-h/2)<.001||Math.abs(z-h/2+t)<.001)&&
          Math.abs(xs.getZ(j+1)-z)<.001&&Math.abs(xs.getZ(j+2)-z)<.001)continue;
        keep.push(j,j+1,j+2);
      }
      geom.clearGroups();geom.setIndex(keep);
      function around(end,left,right,bottom,top,panel){
        for(const [a,b,lo,hi] of [[-end,left,y,y+depth],[right,end,y,y+depth],
          [left,right,y,bottom],[left,right,top,y+depth]])panel((a+b)/2,(lo+hi)/2,b-a,hi-lo);
      }
      around(h/2-r,-11.8,11.8,usbY-3,usbY+3,(z,Y,l,H)=>
        box(base,mat,-w/2+t/2,Y,z,t,H,l,0,'Thành hộp'));
      around(w/2-r,idcX-10,idcX+10,5.8,12,(x,Y,l,H)=>
        box(base,mat,x,Y,h/2-t/2,l,H,t,0,'Vách khe IDC'));
    }
    return mesh(at,geom,mat,0,y,z,name);
  }
  // Small, texture-free lettering stays visible in the exported GLB.
  const glyphs={
    M:[17,27,21,21,17,17,17],T:[31,4,4,4,4,4,4],N:[17,25,25,21,19,19,17],
    E:[31,16,16,30,16,16,31],S:[15,16,16,14,1,1,30],P:[30,17,17,30,16,16,16],
    0:[14,17,17,17,17,17,14],1:[4,12,4,4,4,4,14],
    2:[14,17,1,2,4,8,31],3:[30,1,1,14,1,1,30],'-':[0,0,0,14,0,0,0]
  };
  function lettering(at,mat,word,x,y,z,size) {
    const shapes=[];
    [...word].forEach((ch,i)=>glyphs[ch].forEach((line,j)=>{
      for(let k=0;k<5;k++){
        if(!(line&(16>>k)))continue;
        const left=k;
        while(k<4 && (line&(16>>(k+1))))k++;
        const a=(i*6+left)*size,b=(i*6+k+1)*size,v=(6-j)*size;
        const sh=new T.Shape();
        sh.moveTo(a,v);sh.lineTo(b,v);sh.lineTo(b,v+size);sh.lineTo(a,v+size);sh.lineTo(a,v);
        shapes.push(sh);
      }
    }));
    const geom=new T.ExtrudeGeometry(shapes,{depth:.025,bevelEnabled:false});
    if(at===base)geom.rotateX(-half);
    mesh(at,geom,mat,x,y,z,word);
  }

  // Hollow case, four threaded inserts and the controller board.
  const floor = new T.ExtrudeGeometry(outline(new T.Shape(),w-.2,depth-.2,5.15),{depth:3,bevelEnabled:false,curveSegments:6});
  mesh(base,floor.rotateX(-half),shell,0,-3.5,0,'Đáy hộp');
  frame(base,shell,w,depth,2.6,5.2,18.9+lift,-2.1,0,'Thành hộp');
  frame(base,rim,w,depth,2.6,5.2,.55,16.8+lift,0,'Vành hộp');
  const mounts=m1Artwork(T,g,base,'Miệng ống ren và lỗ mồi ở bốn trụ');
  for(const a of both)for(const b of both){
    const x=a*49.5,z=b*28.5;
    pin(base,shell,x,8.05+lift/2,z,4.45,17.4+lift,'Trụ bắt nắp');
    const h=16.75+lift;
    mounts.turn(x,z,h,[[2.66,-.08,0x84683c],[2.55,.42,0xe0a249],[2.36,.59,0xffda80],
      [1.62,.59,0xffce6f],[1.34,.42,0x825220],[1.34,.24,0xd59944],[1.30,.04,0x422819]],24);
    mounts.dot(x,z,h+.045,1.36,0x090e16,24);
  }
  mounts.finish().userData.rig='case';
  const pcb=nov?'Bo mạch đục lỗ 50 × 70 mm':'Bo mạch điều khiển';
  box(base,green,-10,5.6,0,nov?70:72,1.8,nov?50:51,.75,pcb);
  for(const a of both)for(const b of both) {
    const x=-10+32*a,z=21*b;
    // Illustrated locating feet run from the floor's upper face (-0.5)
    // to the underside of the controller board (4.7). Leave the studs
    // seated on the floor when the PCB is lifted in the assembly view.
    const foot=(mat,y,r,height,n=24)=>{
      const m=pin(base,mat,x,y,z,r,height,'Đỡ mạch',n);
      m.userData.rig='case';m.userData.boardSupport=true;
    };
    foot(black,-.16,3.47,.68);
    foot(steel,.37,3.25,.38);
    foot(brass,2.36,2.68,3.6,6);
    foot(black,4.32,2.84,.32);
    foot(silver,4.59,2.65,.22);
    pin(base,silver,x,5.59,z,1.04,1.82,'Thân vít mạch');
    pin(base,silver,x,6.95,z,2.1,1.05,'Vít mạch');

  }
  // Photo z23. Tinned pads surround the much darker DevKit and its RF can.
  const mask=m1Artwork(T,g,base,'Trạm hàn và ký hiệu trên bo điều khiển');
  for(let j=-9;j<=9;j++)for(let i=-13;i<=13;i++){
    const x=-10+i*2.54,z=j*2.54;
    if((Math.abs(z)<13&&x>-38&&x<20)||(Math.abs(x-idcX)<10.5&&Math.abs(z-idcZ)<4))continue;
    if(Math.abs(Math.abs(x+10)-32)<3&&Math.abs(Math.abs(z)-21)<3)continue;
    mask.via(x,z,6.55,.78,(i+j)%4===0?0xcba972:0xa3b7ad);
  }
  for(const a of both){
    mask.line(-43,23.84*a,23,23.84*a,6.54,.17,0xbdd7cb);
    for(let i=-1;i<=1;i++){
      const z=a*(17+i*2.54);
      mask.route([[-34,z],[-20+i,z],[-16+i,z-4*a],[14+i,z-4*a],[19+i,z+1*a]],6.525,.32,0x207f60);
    }
  }
  // Underside in local board coordinates. Skip areas occupied by the four feet,
  // header rows and cable socket. These are illustrative pads, not a netlist.
  const under=m1Artwork(T,g,(x,y,z)=>base(x,4.7-y,-z),'Mặt hàn của bo điều khiển');
  for(let j=-9;j<=9;j++)for(let i=-13;i<=13;i++){
    const x=-10+i*2.54,z=j*2.54;
    if(Math.abs(Math.abs(x+10)-32)<3.6&&Math.abs(Math.abs(z)-21)<3.6)continue;
    if((Math.abs(Math.abs(z)-10.6)<1.94&&x>-34&&x<18)||
      (Math.abs(x-idcX)<7&&Math.abs(z-idcZ)<3.1))continue;
    under.via(x,-z,.048,.79,(i+j)%5?0xb9c8be:0xd6b578);
  }
  for(const a of both){
    for(const b of both)mask.drive(-10+32*a,21*b,7.475,2);
    for(let i=0;i<20;i++)under.solder(header(i),10.6*a,.90);
    for(let j=-2;j<=2;j++)under.solder(idcX+j*2.54,-idcZ+a*1.27,.95);
  }
  under.finish().userData.rig='pcb';
  const sockets=m1Artwork(T,g,base,'Cổ tiếp điểm ESP32-S3 và giắc cáp dẹt');
  for(let k=0;k<5;k++){
    const x=header(2*k),to=core(2*k),dx=to-x,level=4-k;
    const paint=signal[[0,2,1,3,4][k]];
    sockets.collar(x,10.6,11.34,.61,paint);
    sockets.collar(to,idcZ,11.16,.61,paint);
    // Stagger the loops above the board in the same order at both ends.
    lead(paint,[base(x,12.52,10.6),base(x,14.4,10.6),
      base(x+.27*dx,16.3+level*1.1,12.3+level*.87),
      base(x+.72*dx,16.4+level*1.1,15.36+level*.88),
      base(to,14.22,idcZ),base(to,12.36,idcZ)],.61,'Dây nhảy đến giắc cáp',44);
  }
  // Perfboard traces, parallel pin headers and the S3 radio shield.
  for(const a of both) {
    box(base,black,-8,7.95,a*10.6,51,2.9,2.5,.4,'Hàng chân cắm');
    for(let j=0;j<20;j++){
      const x=header(j);
      mask.dot(x,10.6*a,10.928,.9,0xccb483);
      mask.line(x,11.9*a,x+1.2,11.9*a,10.95,.17,0xe4e7de);
      if(j<11)mask.line(x-.44,8.68*a,x+.44,8.68*a,10.92,.28,0xc4c7bf);
    }
    for(let j=0;j<20;j++)pin(base,brass,header(j),11.45,a*10.6,.68,1.8,'Chân ESP32-S3',8);
  }
  box(base,dark,-9,10.12,0,56,1.5,25,.7,'ESP32-S3');
  box(base,silver,3.7,12.37,0,19,3,16.5,.52,'Vỏ chắn nhiễu ESP32-S3');
  lettering(base,shell,'ESP32-S3',-3.7,13.9,1.1,.31);
  mask.text('N16R8',.2,3.1,13.91,.34,0x39404a);
  mask.text('WIFI  BT',-1.7,-4.65,13.91,.27,0x39404a);
  mask.route([[13.28,-5.5],[14,-5.5],[14,6],[15,6],[15,-5.5],[16,-5.5],[16,6],[17,6],[17,-5.5],[18,-5.5],[18,6]],10.99,.48,0x8b7360);
  pin(base,brass,11.5,14,-6.09,1.12,.57,'Đầu anten đồng trục');
  pin(base,black,11.5,14.34,-6.09,.65,.2,'Điện môi đầu anten');
  pin(base,brass,11.5,14.47,-6.09,.23,.13,'Tâm đầu anten');
  for(const a of both)for(let i=0;i<13;i++){
    const x=-4.6+i*1.38;
    mask.line(x,a*8.27,x,a*9.27,11.04,.71,0xd1cfbc);
    mask.line(x,a*8.27,x,a*8.79,11.07,.36,0x918779);
  }
  for(const a of both)for(let i=-3;i<=3;i++){
    mask.line(-15.1+i*.9,.7+a*3.35,-15.1+i*.9,.7+a*4.3,11.14,.53,0xb4b8bd);
    mask.line(-15.1+a*3.35,.7+i*.9,-15.1+a*4.3,.7+i*.9,11.14,.53,0xb4b8bd);
  }
  mask.dot(-17.35,-1.68,12.59,.46,0xb8c5c6);
  mask.text('USB',-16.66,.3,12.59,.23,0xacb5bc);
  box(base,black,-15.1,11.72,.7,7,1.65,7,.4,'IC');
  // Draw a rounded metal sleeve around a recessed tongue. A solid rounded
  // box placed behind a black decal obscures the opening at shallow angles.
  const sleeve=outline(new T.Shape(),8.48,2.9,1.38);
  sleeve.holes.push(outline(new T.Path(),7.84,2.26,1.07));
  const shellUSB=new T.ExtrudeGeometry(sleeve,{depth:6.1,bevelEnabled:false,curveSegments:8}).rotateY(half).center();
  // Keep the inspection anchor on the opening, not at the rear of the sleeve.
  const liner=new T.ExtrudeGeometry(outline(new T.Shape(),7.87,2.29,1.08),
    {depth:5.47,bevelEnabled:false,curveSegments:8}).rotateY(half).translate(.63,0,0);
  for(const a of both) {
    box(base,steel,-27.4,11.55,a*6.6,4.4,1.4,3.9,.3,'Nút nhấn');
    pin(base,black,-27.4,12.7,a*6.6,1.43,1.13,'Nút nhấn');
    mesh(base,shellUSB,silver,usbFace+3.05,usbY,a*usbZ,'Cổng USB');
    mesh(base,liner,black,usbFace,usbY,a*usbZ,'Ổ USB');
    for(let i=0;i<4;i++)box(base,silver,-18+i*3.15,11.37,a*6.9,1.4,.9,1.93,0,'Linh kiện');
  }
  mask.text('BOOT',-29.47,3.06,10.94,.27);mask.text('RST',-28.8,-3.68,10.94,.27);
  mask.finish();
  for(const a of both){
    box(base,rim,usbFace+.42,usbY,a*usbZ,.62,.56,6.1,.13,'Lưỡi cổng USB-C');
    for(let i=0;i<12;i++)box(base,brass,usbFace+.29,usbY+.24,a*usbZ+(i-5.5)*.48,.44,.14,.24,0,'Tiếp điểm USB-C');
  }
  box(base,ice,-22,11.5,0,2.9,1.28,2.9,.18,'LED trên bo');
  box(base,black,idcX,8.8,idcZ,19,4.65,6,.58,'Giắc cáp dẹt');
  // The cable traverses a genuine opening, not a dark patch in a solid wall.
  function slot(mat,thickness,width,height,border,label){
    const outline2D=outline(new T.Shape(),width,height,1.12);
    outline2D.holes.push(outline(new T.Path(),width-2*border,height-2*border,.55));
    const geometry=new T.ExtrudeGeometry(outline2D,{depth:thickness,bevelEnabled:false,curveSegments:4});
    mesh(base,geometry,mat,idcX,8.9,depth/2-1.3-thickness/2,label).userData.rig='case';
  }
  slot(rim,4.5,20,6.2,1.29,'Khe cáp');
  slot(black,5.12,17.52,3.69,.52,'Miệng khe cáp');
  const inlet=depth/2+1.26;
  for(let i=0;i<10;i++){
    const x=core(i);
    lead(i?cable:stripe,[base(x,8.9,inlet),base(x,8.9,30),base(x,8.9,25),base(x,8.9,idcZ+2.7)],.74,'Cáp dẹt trong hộp',24);
    box(base,i?silver:stripe,x,11.22,idcZ,.67,.35,2.6,0,'Răng ép IDC');
  }
  for(const a of both)box(base,rim,idcX+a*8.47,11.54,idcZ,1.35,1.13,5.1,.28,'Lẫy giữ cáp');
  // The detached lid is propped behind the case. Its rear includes the red TFT PCB.
  box(lid,shell,0,34,0,w,depth,7.2,3.3,'Nắp màn hình');
  box(lid,red,0,34,-4.32,91,56,1.6,.69,'Mạch TFT');
  box(lid,steel,14,24,-6,16,14,2,.46,'Khe thẻ sau TFT');
  box(lid,black,-40.2,33,-6.1,4.2,36,2.27,.37,'Chân màn hình');
  for(let i=0;i<14;i++)box(lid,brass,-40,tftPin(i),-8.1,1.1,.77,2.2,0,'Chân TFT');
  for(const a of both)for(const b of both){
    const x=49.5*a,y=34+28.5*b;
    pin(lid,rim,x,y,3.66,2.75,.36,'Vị trí vít nắp');
    pin(lid,black,x,y,3.89,1.8,.2,'Lỗ vít nắp');
    pin(lid,silver,42*a,34+24.5*b,-5.43,1.72,.8,'Bắt mạch TFT');
  }
  frame(lid,rim,82,54,2.6,2.9,1.36,34,3.3,'Khung TFT');
  box(lid,black,0,34,3.72,78,50,1,.48,'Viền kính');
  box(lid,glass,0,34,4.13,75,48,.76,.35,'Màn hình TFT');
  // Rear solder mask and microSD shell, as seen from z18.
  const back=m1Artwork(T,g,(x,y,z)=>lid(-x,-z,-y),'Đường mạch và chữ in lưng TFT');
  for(const a of both)for(const b of both){
    const x=42*a,z=-34+24.5*b;
    back.turn(x,z,5.12,[[2.23,-.02,0x6a2424],[2.14,.11,0xb59164],[1.69,.11,0xd8d5c1]],18);
    back.drive(x,z,5.83,1.72);
    // Reverse side of the lid has empty pilot holes while propped open.
    const u=49.5*a,v=-34+28.5*b;
    back.turn(u,v,3.6,[[2.60,-.09,0x22344b],[2.39,.24,0x526883],[1.74,.24,0x354e68],[1.38,.055,0x111721]],20);
    back.dot(u,v,3.649,1.46,0x080e17,18);
  }
  for(let i=0;i<14;i++)back.solder(37.65,-16.49-i*2.54,.74,5.12);
  for(let i=0;i<8;i++)back.solder(-8-i*1.72,-32.55,.61,5.12);
  for(const a of both)for(let i=0;i<4;i++)back.solder(18+a*5.02,-33.11-i*1.27,.46,5.12);
  back.text('3.5 TFT SPI 480X320',-27,-58.24,5.2,.63);
  back.text('V1.0',25,-58.24,5.2,.54);
  back.text('SD',-17,-13.24,5.2,.5);
  for(let i=0;i<14;i++){
    const y=-16.49-i*2.54;
    back.route([[38,y],[34-i*.56,y],[28-i*.56,y+6],[18-i*.65,y+6]],5.17,.38,0x852325);
    back.dot(18-i*.65,y+6,5.2,.42,0xb68d76);
  }
  for(let i=0;i<8;i++){
    back.route([[-20+i*1.72,-30],[-20+i*1.72,-41+i*.54],[-15+i*1.72,-46+i*.54],[4+i*1.72,-46+i*.54]],5.17,.32,0x8d2725);
    box(lid,brass,8+i*1.72,31.4,-5.62,.75,2.1,.71,0,'Chân ổ thẻ');
  }
  back.finish();
  box(lid,black,14,17.04,-6.27,14,.35,.98,0,'Miệng khe thẻ');
  for(const a of both)box(lid,silver,14+a*6.9,23.76,-7.1,.74,13,.35,0,'Nẹp giữ thẻ');
  box(lid,black,-18,35,-5.98,6.8,5.2,1.54,.31,'IC bo hiển thị');
  for(const a of both)for(let i=0;i<4;i++)box(lid,silver,-18+a*4.1,33.11+i*1.27,-5.46,1.8,.61,.54,0,'Chân IC TFT');
  // Standby only. Neither readings nor signal indicators are shown on this mock-up.
  lettering(lid,mint,'M1',-11.55,30.2,4.63,2.1);
  lettering(lid,ice,'TN03',-10.35,18.8,4.63,.9);
  const bezel=m1Artwork(T,g,(x,y,z)=>lid(x,-z,y),'Đường viền hiển thị, màn hình chờ M1');
  for(const a of both){
    for(const b of both){
      const x=a*33,y=-34+b*19;
      bezel.route([[x-a*6,y],[x,y],[x,y-b*5]],4.58,.42,0x59e5da);
    }
    bezel.line(a*17,-21.8,a*30,-21.8,4.58,.36,0x4b879e);
  }
  bezel.finish();
  // Seven independent conductors at either mouth of the display loom.
  // The centre and the six outer cores lie inside both strain reliefs.
  const rear=m1Artwork(T,g,(x,h,z)=>lid(x,z,-h),'Cổ tiếp điểm sau màn hình TFT');
  const pack=i=>[[2.02,0],[1.01,-1.74],[1.01,1.74],[0,0],[-1.01,-1.74],[-1.01,1.74],[-2.02,0]][i];
  for(let i=0;i<7;i++) {
    const x=header(2+2*i),y=tftPin(i),paint=signal[i],reverse=signal[6-i];
    sockets.collar(x,-10.6,11.34,.68,paint);
    rear.collar(-40,y,8.12,.64,reverse);
    const [h,d]=pack(i);
    lead(paint,[base(x,12.55,-10.6),base(x,14.52,-10.6),
      base(x+3,19.9+(6-i)*1.14,-12.4-(6-i)*1.33),
      base(13,17.46+(6-i)*1.92,-13.6-(6-i)*.77),
      base(19,16.94+(6-i)*1.96,-16.5),base(25.5,20.4+(3-i)*1.13+h*.86,-16.5+d),
      base(30,16+h,-16.5+d),base(32.7,16+h,-16.5+d)],.68,'Dây TFT',44);
    const [v,w]=pack(6-i);
    lead(reverse,[lid(-40,y,-9.35),lid(-40,y,-11.08),
      lid(-37,y,-13.9),lid(-32,21+(i-3)*2.18,-14+.34*w),lid(-28,21+(i-3)*1.06+v*.8,-14+w),lid(-24.8,21+v,-14+w),
      lid(-21.8,21+v,-14+w)],.64,'Dây phía sau TFT',28);
  }
  sockets.finish().userData.rig='pcb';
  rear.finish().userData.rig='lid';
  // Vertical bore (+Y) in the artwork is mapped onto the local sheath axis.
  for (const [at,x,y,z,rig] of [[base,32.1,16,-16.5,'pcb'],[lid,-22.35,21,-14,'lid']]) {
    const neck=m1Artwork(T,g,(a,b,c)=>at(x+b,y-a,z+c),'Cổ chống gập bó TFT');
    neck.turn(0,0,0,[[2.75,0,0x0a1220],[3.9,0,0x34445b],[4.1,.25,0x53677c],
      [4.1,.64,0x43596f],[4.22,.7,0xdce5ee],[4.22,1.37,0x91a0b3],[4.1,1.45,0x172538],
      [4.02,2.51,0x283d55],[3.63,2.82,0x132336]],24);
    const part=neck.finish();
    part.userData.rig=rig;part.userData.sleeve=true;
  }
  lead(black,[base(32.5,16,-16.5),base(38.2,16,-16.5),base(47,22+lift,-16.5),
    base(57,25+lift,-18),base(64,26+lift,-32),base(56,28+lift,-48),
    lid(36,21,-14),lid(3,21,-14),lid(-16.7,21,-14),lid(-22,21,-14)],3.68,'Bó dây bọc đen',66);

  // Continue the original M1 ribbon at x = 30 + 1.5 i, y = 6, z = −76.
  // Offset each strand along the planar normal so the conductors turn as one ribbon.
  function ribbon(points,n) {
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    const paths=Array.from({length:10},()=>[]);
    for(let k=0;k<=n;k++){
      const t=k/n,p=curve.getPointAt(t),v=curve.getTangentAt(t);
      // Use the actual connector axes at the terminals. A finite-difference
      // tangent introduces a small gap where the cable passes through the wall.
      if(k===0)v.subVectors(curve.points[1],curve.points[0]);
      if(k===n)v.subVectors(curve.points.at(-1),curve.points.at(-2));
      const len=Math.hypot(v.x,v.z)||1;
      paths.forEach((a,i)=>{
        const off=(i-4.5)*1.5/len;
        a.push([p.x-off*v.z,p.y,p.z+off*v.x]);
      });
    }
    paths.forEach((a,i)=>lead(i?cable:stripe,a,.72,'Cáp dẹt',n));
  }
  ribbon([[36.75,6,-76],[36.75,3,-84],[45,2.6,-95],[62,4.5,-98],[77,8,-91],[84.5,9,-77],[84.5,7,-62]],42);
  box(world,green,84.5,4.72,-52,21,1.62,27,.77,'Mạch nối cáp');
  for(const j of both){
    box(world,black,84.5,7,-52+j*10,19,4.5,5,.6,'Đầu nối IDC');
    for(let i=0;i<8;i++)pin(world,brass,75.61+2.54*i,5.56,-52+j*3,.64,.15,'Điểm hàn',8);
  }
  ribbon([[84.5,7,-42],[84.5,6.4,-29],base(-72,4.2,-9),base(-73,2.3,13),
    base(-72,1.8,32),base(-67,1.6,45),base(-55,1.8,53),base(-37,2,56),
    base(-21,3.7,56),base(-10,6.4,52),base(idcX,8.9,44),base(idcX,8.9,inlet)],32);
  const junction=m1Artwork(T,g,world,'Đảo hàn mạ thiếc trên mạch nối cáp');
  for(let i=0;i<8;i++)for(let j=-2;j<=2;j++){
    if(j!==-1&&j!==1)junction.via(75.61+2.54*i,-52+j*2.54,5.61,.78,0xb7cac4);
  }
  // Red edge follows the first conductor at both IDC plugs. The short
  // parallel contact fingers are on the outboard face where cable enters.
  for(const j of both){
    for(let i=0;i<10;i++){
      const x=91.25-i*1.5;
      junction.line(x,-52+j*11.85,x,-52+j*12.91,9.28,.91,i?0xc1ced2:0xee364c);
    }
    junction.line(91.25,-52+j*8.17,91.25,-52+j*11.91,9.677,.88,0xee364c);
  }
  junction.finish();
  const jointBack=m1Artwork(T,g,(x,y,z)=>[x,3.91-y,-z],'Mặt hàn dưới hai giắc IDC');
  for(let i=0;i<8;i++)for(let j=-2;j<=2;j++)
    jointBack.via(75.61+2.54*i,52+j*2.54,.048,.78,0xb7cac4);
  for(const a of both)for(const b of both)for(let i=0;i<5;i++)
    jointBack.solder(84.5+(i-2)*2.54,52+a*10+b*1.27,.88);
  jointBack.finish().userData.rig='ribbon';
  for(const j of both){
    box(world,rim,84.5,9.19,-52+j*10,18.44,.86,2.83,.31,'Thanh ép cáp IDC');
    for(const a of both)box(world,black,84.5+a*9,8.87,-52+j*10,1.49,2.4,4.4,.36,'Tai khóa IDC');
    for(let i=0;i<10;i++)box(world,i?silver:stripe,91.25-i*1.5,8.66,-52+j*7.44,.59,.47,1,0,'Răng tiếp xúc');
  }
  if(nov){
    // Red MPS20N0040D / HX710B module, shown loose as in the photographs.
    // Its position, port detail and cable route are indicative. No pressure scale.
    box(base,red,13,3.4,56,17.2,1.6,23,.75,'MPS20N0040D / HX710B');
    const pressure=m1Artwork(T,g,(x,y,z)=>base(-x,y,-z),'Ký hiệu cổng áp suất và linh kiện');
    pressure.text('VCC OUT SCK GND',-20.8,-48.23,4.29,.276);
    for(const a of both)for(let i=0;i<2;i++){
      const x=13+5.7*a,z=49.5+i*3.12;
      box(base,silver,x,4.49,z,1.14,.52,2.3,0,'Chân linh kiện áp suất');
      box(base,i?black:brass,x,4.65,z,1.21,.66,1.31,0,'Linh kiện lọc');
    }
    pressure.finish();
    box(base,black,13,5.72,51,5.3,2.8,5.2,.48,'HX710B');
    for(const a of both){
      for(let i=0;i<4;i++)box(base,silver,13+a*3.28,4.8,49.1+i*1.27,1.45,.42,.63,0,'Chân IC');
      pin(base,silver,13+a*6.65,4.34,55,.97,.31,'Điểm bắt vít');
      pin(base,black,13+a*6.65,4.57,55,.58,.18,'Lỗ bắt vít');
      for(let i=0;i<3;i++)box(base,silver,13+a*4.53,5,58+i*2.45,2.6,.86,1.12,0,'Chân cảm biến');
    }
    box(base,black,13,6.9,60.55,8.1,5.4,8.33,1.15,'Cảm biến áp suất vi sai');
    pin(base,black,13,11,60.55,2.38,4.6,'Cổng dẫn áp suất');
    pin(base,rim,13,13.4,60.55,1.39,.24,'Lòng cổng');
    box(base,black,13,5.05,45.5,11.2,2.95,4,.58,'Giắc bốn chân');
    const port=m1Artwork(T,g,base,'Cổ tiếp điểm mô-đun áp suất');
    const src=m1Artwork(T,g,base,'Cổ tiếp điểm áp suất trên ESP32-S3');
    for(let i=0;i<4;i++){
      const x=9.19+i*2.54,sx=header(12+i),colour=signal[i+3];
      port.collar(x,46,6.56,.72,colour);
      src.collar(sx,10.6,11.34,.72,colour);
      pin(base,silver,x,6.62,46,.7,.25,'Chân tín hiệu');
      lead(colour,[base(sx,12.54,10.6),base(sx,15,10.6),base(sx+1.9,22,18),
        base(x-4,27.6,27),base(x,28,36),base(x,24.8,42),base(x,15.1,46),base(x,7.81,46)],.72,'Dây mô-đun áp suất',36);
    }
    port.finish().userData.rig='case';
    src.finish().userData.rig='pcb';
  }
  return g;
};

// Solder-mask artwork in physical mm. One vertex-coloured mesh per set of
// silkscreen, solder rings and traces, with no external font/texture dependency.
// x and z are board coordinates. The mapper also supports both faces of the TFT.
function m1Artwork(T,group,at,name) {
  const pos=[],colors=[],idx=[],color=new T.Color();
  function vertex(x,y,z,c){
    const n=pos.length/3;
    pos.push(...at(x,y,z));color.setHex(c);colors.push(color.r,color.g,color.b);
    return n;
  }
  function line(x,z,u,v,y,w,c){
    const f=w*.5/(Math.hypot(u-x,v-z)||1),a=(v-z)*f,b=(x-u)*f;
    const i=vertex(x+a,y,z+b,c);vertex(x-a,y,z-b,c);vertex(u-a,y,v-b,c);vertex(u+a,y,v+b,c);
    idx.push(i,i+1,i+2,i,i+2,i+3);
  }
  function route(points,y,w,c){
    for(let i=1;i<points.length;i++)line(...points[i-1],...points[i],y,w,c);
  }
  function dot(x,z,y,r,c,n=9){
    const begin=pos.length/3;
    for(let i=0;i<n;i++)vertex(x+r*Math.cos(i*2*Math.PI/n),y,z-r*Math.sin(i*2*Math.PI/n),c);
    for(let j=2;j<n;j++)idx.push(begin,begin+j-1,begin+j);
  }
  function via(x,z,y,r,c){
    dot(x,z,y,r,c);dot(x,z,y+.033,r*.55,0x061019);
  }
  // Revolved sections batch contact rings, solder fillets and screw faces
  // with the existing board artwork, without one mesh per individual joint.
  function turn(x,z,y,profile,n=10){
    let k=pos.length/3;
    for(let j=0;j<profile.length;j++){
      const [r,h,c]=profile[j];
      for(let i=0;i<n;i++){
        const a=i*2*Math.PI/n;
        vertex(x+r*Math.cos(a),y+h,z-r*Math.sin(a),c);
        if(j){
          const u=k+i,v=k+(i+1)%n;
          idx.push(u-n,v-n,u,u,v-n,v);
        }
      }
      k+=n;
    }
  }
  function solder(x,z,r,y=0){
    turn(x,z,y,[[r,-.01,0x8f754d],[r*.96,.08,0xe0bc76],[r*.74,.115,0x959e9c],
      [r*.47,.42*r,0xd3dde0],[r*.29,.68*r,0xe0e7ee],[r*.26,.86*r,0x9da8ac]]);
    dot(x,z,y+.86*r,.26*r,0xd5dee1,10);
  }
  // A brass crimp, polymer boot and colour tracer in a single batched mesh.
  // Section ends are solid at the seat. Removing a wire exposes its socket.
  function collar(x,z,y,r,material){
    const ink=material.color.getHex(),a=r+.31,b=r+.19;
    turn(x,z,y,[[a,-.04,0x926523],[a,.36,0xf4c35d],[b,.45,0xffdd95],
      [b,.48,0x172538],[b,.97,0x182839],[b,1.0,ink],[b,1.23,ink],
      [b,1.29,0xb2c3d0],[b,1.47,0xe1e6ed],[r,1.47,0x546574],[r,1.07,0x132032]],12);
    dot(x,z,y+1.08,r,0x141c2a,12);
  }
  function drive(x,z,y,r){
    turn(x,z,y,[[r,-.065,0x828993],[r*.89,.14,0xe4eaf0],[r*.76,.23,0xc6d3dc]],20);
    dot(x,z,y+.23,r*.76,0xc6d3dc,20);
    for(const t of [.44,.44+Math.PI/2]){
      const a=Math.cos(t)*r*.61,b=Math.sin(t)*r*.61;
      line(x-a,z-b,x+a,z+b,y+.269+(t>1?.022:0),r*.32,0x24303e);
    }
  }
  const font={
    A:'25755',B:'65656',C:'34443',D:'65556',E:'74747',F:'74744',G:'34553',H:'55755',
    I:'72227',J:'11152',K:'55655',L:'44447',M:'57755',N:'57775',O:'25552',P:'65644',
    R:'65655',S:'34216',T:'72222',U:'55557',V:'55552',W:'55775',X:'55255',Y:'55222',Z:'71247',
    0:'75557',1:'26227',2:'71247',3:'71217',4:'55711',5:'74617',6:'34757',7:'71122',
    8:'75757',9:'75716','-':'00700','+':'02720',' ':'00000','.':'00002'
  };
  function text(s,x,z,y,a,c=0xd1ddda){
    for(const letter of s){
      const l=font[letter]||font[' '];
      for(let j=0;j<5;j++)for(let k=0;k<3;k++){
        if(!(l[j]&(4>>k)))continue;
        const start=k;
        while(k<2 && (l[j]&(2>>k)))k++;
        line(x+start*a,z+j*a,x+(k+1)*a,z+j*a,y,a,c);
      }
      x+=a*4;
    }
  }
  function finish(){
    const geometry=new T.BoxGeometry(),Attr=geometry.attributes.position.constructor;
    geometry.clearGroups();geometry.deleteAttribute('uv');geometry.deleteAttribute('normal');
    geometry.setAttribute('position',new Attr(new Float32Array(pos),3));
    geometry.setAttribute('color',new Attr(new Float32Array(colors),3));
    geometry.setIndex(idx);geometry.computeVertexNormals();
    const m=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,metalness:.27,roughness:.5,side:T.DoubleSide}));
    m.name=name;m.receiveShadow=true;group.add(m);return m;
  }
  return {collar,line,route,dot,via,text,turn,drive,solder,finish};
}

// z06, z08–10 and z14. Details here illustrate the build, not a pinout.
// Derive heights from the two reference boards so the November offsets and
// future revisions of the mechanism remain in register. The parent is layer 06.
window.enrichM1=function enrichM1(T,model,nov=false){
  const g=model.children[5];
  if(!g||g.userData.electronics)return;
  const main=g.children.find(m=>m.name==='Mạch đọc'),module=g.children.find(m=>m.name==='Bo quán tính');
  if(!main||!module)return;
  g.userData.electronics=true;
  const dy=main.position.y-14,imuY=module.position.y;
  const top=(x,y,z)=>[x,y+dy,z],imu=(x,y,z)=>[x+module.position.x,y+imuY,z+module.position.z-54],both=[-1,1];
  const mat=(color,m=.09,r=.46)=>new T.MeshStandardMaterial({color,metalness:m,roughness:r});
  const polymer=mat(0x101620),rim=mat(0x3b516a),tin=mat(0xdce1e6,.76,.25),solder=mat(0xb4bec6,.69,.34);
  const ceramic=mat(0xc69057,.21),tape=mat(0xf4a015,.59,.27),core=mat(0x343b46);
  const cache=new Map();
  function part(at,x,y,z,material,label,key,build){
    if(!cache.has(key))cache.set(key,build());
    const obj=new T.Mesh(cache.get(key),material);obj.position.set(...at(x,y,z));obj.name=label;
    obj.receiveShadow=true;obj.castShadow=true;g.add(obj);return obj;
  }
  function box(x,y,z,w,h,d,m,name,r=0){
    return part(top,x,y,z,m,name,['b',w,h,d,r].join(),()=>r?new T.RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d));
  }
  function pin(x,y,z,r,h,m,name,r2=r,n=16){
    return part(top,x,y,z,m,name,['c',r,h,r2,n].join(),()=>new T.CylinderGeometry(r2,r,h,n));
  }
  function wire(points,r,material,name){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    const m=new T.Mesh(new T.TubeGeometry(curve,name==='Dây tín hiệu bo quán tính'?80:44,r,8,false),material);
    m.name=name;m.receiveShadow=m.castShadow=true;g.add(m);
  }
  const firstDetail=g.children.length;
  const art=m1Artwork(T,g,top,'Đảo hàn mạ thiếc, đường dẫn và ký hiệu HX711');
  for(let i=-4;i<=4;i++)for(let j=-11;j<=11;j++){
    const x=53+i*2.54,z=2+j*2.54;
    if((Math.abs(i)<4&&Math.abs(j)>6&&Math.abs(j)<10)||(Math.abs(i)>2&&Math.abs(j)>9))continue;
    if(x>=45&&Math.abs(j)<=6)continue;
    art.via(x,z,15.04,.85,(i+j)%3?0xc8b579:0xbebbb0);
  }
  for(const a of both){
    // Fine conductive runs, resistor end caps and amplifier pin fillets.
    for(let k=0;k<8;k++){
      const z=2.65+(k-4)*1.27;
      art.route([[55+a*4.02,z],[55+a*5.65,z],[55+a*6.89,z+(k-3.5)*1.27]],17.012,.21,0x4a9f75);
      art.line(55+a*4.14,z,55+a*5.83,z,17.048,.72,0xb9c6c7);
    }
    for(let k=0;k<11;k++){
      const x=55+a*7.4,z=2+(k-5)*2.54;
      art.dot(x,z,17.02,.92,0xabb6aa);
      art.dot(x,z,17.88,.32,0x65676a);
    }
    for(let k=-4;k<=4;k++){
      const x=55+k*1.45,z=2+10*a;
      box(x,17.31,z,.89,.48,1.13,(k+4)%3?core:ceramic,'Linh kiện dán');
    }

    box(53,19.77,2+21*a,16.71,1.12,2.4,rim,'Nẹp khóa giắc',.28);
    for(const b of both)box(53+b*8.54,19.04,2+21*a,1.09,2.69,4.1,polymer,'Gài đầu IDC',.24);
    if(a<0)for(let k=0;k<10;k++)box(47.15+k*1.3,18.93,-21.59,.64,.67,.86,tin,'Lưỡi tiếp xúc');
  }
  const cells=m1Artwork(T,g,(x,h,z)=>top(x,-z,h),'Mối hàn dây tín hiệu');
  const tones=[0xf6f2e5,0xf43b54,0x203969,0xea2720,0x169aeb,0xffd018];
  for(let i=0;i<6;i++)cells.collar(48.5+1.8*(5-i),-17.33,25.47,.63,mat(tones[i]));
  cells.finish();
  art.dot(52.27,-2.93,18.69,.53,0x687280);
  art.text('HX711',51.77,1.11,18.71,.34,0xadb6b3);
  art.text('24',54,3.9,18.71,.27,0x859692);
  art.text('HX711',49.87,-10.23,17.07,.43);
  art.text('E+ E- A- A+',49.46,13.91,17.07,.26);
  art.finish();
  const bottom=m1Artwork(T,g,(x,y,z)=>top(x,13.025-y,-z),'Mặt dưới mạch đọc và chân hàn');
  for(let i=-4;i<=4;i++)for(let j=-11;j<=11;j++){
    const x=53+i*2.54,z=2+j*2.54;
    if(Math.abs(i)>2&&Math.abs(j)>9)continue;
    if(Math.abs(i)<=3&&Math.abs(Math.abs(j)-8)<=1)continue;
    if(Math.abs(j)<=5&&Math.min(Math.abs(x-47.6),Math.abs(x-62.4))<1.72)continue;
    bottom.via(x,-z,.046,.83,(i-j)%4?0xb9c6be:0xcfa966);
  }
  for(const a of both){
    for(let i=-5;i<=5;i++)bottom.solder(55+a*7.4,-2+i*2.54,.88);
    for(const b of both){
      for(let i=-2;i<=2;i++)bottom.solder(53+i*2.54,-2+a*21+b*1.27,.90);
      const x=53+9*a,z=-2+26*b;
      bottom.turn(x,z,0,[[2,-.02,0x778384],[1.9,.12,0xc8cea9],[1.5,.12,0x787f81]],16);
      if(!window.M1Mounts || (model.children.length<7&&!model.userData.sideReader))bottom.drive(x,z,0,1.55);
    }
  }
  bottom.finish();
  // Small black sounder and a few visible jumper loops on the carrier.
  pin(42.21,17.69,-9.71,3.67,5.42,polymer,'Còi báo',3.67,26);
  pin(42.21,20.38,-9.71,3.58,.36,rim,'Mặt còi',3.45,26);
  pin(42.21,20.62,-9.71,.89,.15,polymer,'Lỗ thoát âm');
  // z08 shows the return loop alongside the board. Separate its three
  // illustrative paths at the header pitch without inferring pin identities.
  const wires=[0xffd018,0xea2720,0x259aff].map(c=>mat(c,.025,.56));
  const contacts=m1Artwork(T,g,top,'Cổ hàn dây HX711, FSR và IMU');
  for(let i=0;i<3;i++){
    const x=62.4,z=-3.08+i*2.54,end=14.7-i*2.54,mid=(z+end)/2,r=mid-z;
    const points=[];
    for(const p of [z,end]){
      contacts.collar(x,p,17.48,.56,wires[i]);
      contacts.turn(x,p,17.1,[[1.04,-.12,0xd1a141],[1.02,.16,0xffdc85],[.87,.41,0xb37421]]);
    }
    points.push([x,18.66,z],[x,19.57,z],[62.81,20.46,z]);
    for(let j=0;j<=12;j++){
      const a=j*Math.PI/12;
      points.push([63.86+r*Math.sin(a),20.96+.38*Math.sin(a),mid-r*Math.cos(a)]);
    }
    points.push([62.81,20.46,end],[x,19.57,end],[x,18.66,end]);
    wire(points.map(p=>top(...p)),.56,wires[i],'Dây nối bo HX711');
  }
  // The two input pairs sit on separate headers beside the HX711, away
  // from the sounder. Both blocks remain attached when the wires unplug.
  for(const z of [-1.24,8.98]){
    box(44,15.98,z,4.8,2.12,3.07,polymer,'Ổ nối FSR',.28);
    box(44,16.92,z,4.78,.58,2.93,tape,'Băng cách điện tại chân FSR',.13);
    for(let j=0;j<2;j++)contacts.collar(43.03+j*1.94,z,17.17,.51,mat(tones[j]));
  }
  for(const p of g.children.slice(firstDetail))p.userData.rig='reader';
  const gyro=m1Artwork(T,g,imu,'Mối hàn bo quán tính');
  for(let i=0;i<8;i++)gyro.via(-7.35+i*2.1,58.7,.89,.73,0xc1c2b9);
  for(const a of both)for(let i=0;i<4;i++){
    gyro.line(a*2.1,53.42+i*1.04,a*3.08,53.42+i*1.04,.916,.44,0xb7c2c2);
    gyro.line(a*4.29,53.42+i*1.04,a*5.89,53.42+i*1.04,.92,.65,0xa9a18e);
  }
  gyro.text('MPU',-1.24,54.6,1.63,.204);
  gyro.text('6050',-1.73,50.22,.93,.25);
  const imuColours=[0xf6f2e5,0xea2720,0x16a963,0x254682].map(c=>mat(c));
  // Route the four IMU leads around the front stop, separate from the
  // force and contact sensors. Above the reader each lead drops onto its pad.
  for(let i=0;i<4;i++){
    const x=1.05+i*2.1,a=imu(x,2.23,58.7),out=3-i;
    const z=model.userData.sideReader?63.90+out*1.48:66.1+out*1.68,tx=58.7+out*1.69,tz=14.7-i*2.54,ty=21.78+i*.47;
    gyro.collar(x,58.7,.90,.41,imuColours[i]);
    contacts.collar(47.6,tz,17.48,.41,imuColours[i]);
    wire([a,[a[0],a[1]+.12,59.65],[a[0]+.32,a[1]+.05,61.75],
      [a[0]+1.45,a[1]-.25,z-2.4],[a[0]+5.2,a[1]-3+i*.45,z],
      [nov?16:(model.userData.sideReader?13:0),(nov?14.2:16.2)+i*.64,z],[24,13.15+i*.68,z],[38,13.15+i*.68,z],[49,13.15+i*.68,z],
      [tx-2.4,14.46,z-3.12],[tx,16.8,56],
      top(tx,18.6+i*.22,48),top(tx,21.1+i*.31,38),
      top(tx-2.04,ty,29.35+i*1.56),top(54.25,ty,26.6+i*1.56),
      top(50.5,ty,26.6+i*1.56),top(47.5-i*1.12,ty,24.97+1.15*i),
      top(45.53-1.35*i,ty,21),top(45.53-1.35*i,ty,tz+3.64),
      top(46.18-1.13*i,ty,tz+1.03),
      top(46.86,ty-.72,tz),top(47.6,20.18+i*.58,tz),top(47.6,18.7,tz)],.43,
      imuColours[i],'Dây tín hiệu bo quán tính');
  }
  gyro.finish().userData.rig='imu';
  contacts.finish().userData.rig='reader';
  window.M1Mounts?.(T,model,nov);
};
