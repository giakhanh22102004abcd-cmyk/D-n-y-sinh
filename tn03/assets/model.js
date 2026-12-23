// M1 · mm. Phụ lục IIIa §2.2 and photos z01–10, z13–14.
// The acrylic outlines, thicknesses and cell centres are specified. Machining,
// wire routing, brackets and strap lengths are visual approximations, not a CAD plan.
window.makeM1 = function makeM1(T,nov=false) {
  const model=new T.Group(), cache=new Map(), both=[-1,1], pi=Math.PI, half=pi/2;
  model.name='TN03 · M1';
  function group(label,dy,dx=0){
    const g=new T.Group();g.name=label;g.userData.travel=dy;g.userData.travelX=dx;model.add(g);return g;
  }
  const base=group('01 · Đế mica 140 × 140 × 5 mm',-126);
  const fast=group('02 · Bốn ngàm và bu lông hành trình',-65);
  const cells=group('03 · Hai gối đo tại x = ±13 mm',17);
  const plate=group('04 · Tấm ép 120 × 120 × 5 mm',79);
  const fsr=group('05 · Hai đầu tiếp xúc bụng',145);
  const board=group('06 · Mạch đọc và cáp tín hiệu',0,112);
  // Optional machined assembly in the November report, §§3.1.1–3.1.2.
  // November does not specify the beam pitch. The ±13 spacing here is illustrative.
  if(nov){
    model.name='TN03 · Bản gia công tháng 11';
    base.name='01 · Đế mica 145 × 145 × 5 mm';
    fast.name='02 · Hai lá uốn PETG và bốn chốt chặn M5 × 35';
    cells.name='03 · Hai dầm 50 kg đấu song song';
    plate.name='04 · Tấm ép 120 × 120 × 5 mm và khoang chữ L';
    fsr.name='05 · Hai màng FSR 402 đặt vuông góc';
    board.name='06 · Mạch HX711, MPU6050 và cáp tín hiệu';
  }
  const pbr=(color,metalness=.06,roughness=.5,opt={})=>new T.MeshStandardMaterial({color,metalness,roughness,...opt});
  const housing=pbr(0x133b76,.09,.51),edge=pbr(0x2b68ad,.15,.41),rubber=pbr(0x101620,.01,.84);
  const woven=pbr(0xffffff,0,.91,{vertexColors:true}),foam=pbr(0x385675,0,.88);
  const steel=pbr(0xcbd3dc,.87,.28),silver=pbr(0xf3f4f6,.74,.33),alloy=pbr(0xdde2e7,.56,.46),gold=pbr(0xffc338,.65,.24);
  const foil=pbr(0xffb522,.55,.28),honey=pbr(0xc37c10,.48,.38),pcb=pbr(0x087c39,.18,.42),blue=pbr(0x165bc7,.15,.39);
  const film=pbr(0xe32b32,.09,.44),ink=pbr(0xf1efe2,.29,.39),carbon=pbr(0x6a161f,.06,.58);
  const glass=(c,a)=>pbr(c,.05,.18,{transparent:true,opacity:a,depthWrite:false,side:T.DoubleSide});
  const clear=glass(0xd6f2f3,.153),smoke=glass(0x80bcf1,.36),rim=glass(0x95cce7,.49),polish=glass(0xe9f9ff,.74);
  function geo(key,build){if(!cache.has(key))cache.set(key,build());return cache.get(key)}
  function add(g,shape,m,x,y,z,name){
    const o=new T.Mesh(shape,m);o.position.set(x,y,z);o.name=name||g.name.split(' · ')[1];
    o.castShadow=o.receiveShadow=!m.transparent&&!Array.isArray(m);g.add(o);return o;
  }
  function box(g,m,x,y,z,w,h,d,r=0,name){
    return add(g,geo(['b',w,h,d,r].join(),()=>r?new T.RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d)),m,x,y,z,name);
  }
  function cyl(g,m,x,y,z,r,h,n=22,name){
    return add(g,geo(['c',r,h,n].join(),()=>new T.CylinderGeometry(r,r,h,n)),m,x,y,z,name);
  }
  function wire(g,m,pts,r,name,n=23){
    return add(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n,r,7,false),m,0,0,0,name);
  }
  function ring(g,m,x,y,z,r,t){
    const o=add(g,geo(['t',r,t].join(),()=>new T.TorusGeometry(r,t,5,28)),m,x,y,z);
    o.rotation.x=-half;return o;
  }
  function screw(g,x,y,z,r){
    cyl(g,steel,x,y+.3,z,r+.65,.65);cyl(g,silver,x,y+1,z,r,1.32);
    cyl(g,rubber,x,y+1.69,z,r*.55,.1,6,'Lục giác chìm');
  }
  // Turned hardware. The optional third coordinate describes a hexagon by
  // its apothem. Separate faces keep the small metal highlights on the bevels.
  const machined=pbr(0xdce1e6,.8,.255),blackOxide=pbr(0x374451,.66,.32);
  function surface(verts,idx){
    const shape=new T.BoxGeometry(),Attr=shape.attributes.position.constructor;
    shape.clearGroups();shape.deleteAttribute('uv');shape.deleteAttribute('normal');
    shape.setAttribute('position',new Attr(new Float32Array(verts),3));
    shape.setIndex(idx);shape.computeVertexNormals();return shape;
  }
  const threadMetal=pbr(0xdbe1ea,.71,.36,{vertexColors:true});
  function turned(g,m,x,y,z,label,profile,n=18){
    const shape=geo('turn'+[n,...profile].join(),()=>{
      const v=[],idx=[];
      profile.forEach((row,k)=>{
        for(let j=0;j<n;j++){
          const i=v.length/3;
          for(const step of [j,j+1]){
            const t=2*pi*step/n,hex=1/Math.cos((t+pi/6)%(pi/3)-pi/6);
            for(const [r,h,flat] of [row,profile[(k+1)%profile.length]]){
              const a=flat?r*hex:r;
              v.push(a*Math.sin(t),h,a*Math.cos(t));
            }
          }
          idx.push(i,i+2,i+1,i+2,i+3,i+1);
        }
      });
      const face=surface(v,idx);
      if(m===threadMetal){
        const a=face.attributes.position,c=new Float32Array(a.count*3);
        for(let i=0;i<a.count;i++){
          const k=Math.floor(i/(4*n)),shade=profile[k][3]??1;
          c.fill(shade,3*i,3*i+3);
        }
        face.setAttribute('color',new a.constructor(c,3));
      }
      return face;
    });
    return add(g,shape,m,x,y,z,label);
  }
  function socket(g,x,y,z,r,up=1){
    const head=turned(g,machined,x,y,z,'Vít lục giác chìm',[
      [r+.48,0],[r+.58,.11],[r+.58,.39],[r,.47],[r,1.42],[r-.24,1.65],
      [.47*r,1.65,1],[.4*r,1.48,1],[.4*r,.69,1],[0,.69],[0,0]
    ],24);
    head.rotation.set(up<0?pi:0,.2*Math.sin(x+z),0);
    cyl(g,rubber,x,y+up*.72,z,r*.465,.06,6,'Đáy hốc lục giác').rotation.y=half-head.rotation.y;
  }
  // Real helical flanks with a flat crest and a root shadow. Only one
  // indexed geometry per fastener size, including the small through screws.
  function thread(len,r,lead,n){
    return geo(['thread',len,r,lead,n].join(),()=>{
      const v=[],norm=[],color=[],idx=[],tau=2*pi,depth=.57*lead;
      const profile=[[0,0,0,.32],[.09,0,1.08,.46],[.41,1,1.08,.89],
                     [.5,1,0,1],[.59,1,-1.08,.89],[.91,0,-1.08,.46]];
      for(let turn=-1;turn<=Math.ceil(len/lead);turn++){
        for(const [phase,crest,slope,tone] of profile){
          for(let i=0;i<=n;i++){
            const h=Math.max(0,Math.min(len,(turn+phase+i/n)*lead));
            const relief=Math.max(0,Math.min(1,(h/lead-.3)/.7));
            const cut=r-depth*(1-crest)*relief,rad=Math.min(cut,r-depth-.03+len-h);
            const grad=rad<cut?-1:slope*relief,twist=rad<cut?0:grad*lead/(tau*rad);
            const inv=1/Math.hypot(1,grad,twist),s=Math.sin(i*tau/n),c=Math.cos(i*tau/n);
            const k=v.length/3,tint=rad<cut?.91:1-(1-tone)*relief;
            v.push(rad*s,h,rad*c);
            norm.push((s+twist*c)*inv,-grad*inv,(c-twist*s)*inv);
            color.push(tint,tint,tint);
            if(k>n&&i)idx.push(k-n-2,k-n-1,k-1,k-n-1,k,k-1);
          }
        }
      }
      const tip=v.length/3;
      v.push(0,len,0);norm.push(0,1,0);color.push(.72,.72,.72);
      for(let i=0;i<n;i++)idx.push(tip,tip-n-1+i,tip-n+i);
      const s=surface(v,idx),Attr=s.attributes.position.constructor;
      s.setAttribute('normal',new Attr(new Float32Array(norm),3));
      s.setAttribute('color',new Attr(new Float32Array(color),3));
      return s;
    });
  }
  function stop(x,z){
    const len=nov?35:42,r=nov?2.5:2.14,h=nov?14.5:21,top=nov?underside+5:33;
    const lead=nov?.8:.72,bolt=thread(len,r,lead,18);
    const startBolt=fast.children.length;
    add(fast,bolt,threadMetal,x,0,z,nov?'Bu lông Inox 304 M5 × 35':'Bu lông chặn hành trình');
    turned(fast,threadMetal,x,0,z,'Đầu bu lông',[
      [3.72,-3.45],[4,-2.94,1],[4,-.61,1],[3.8,-.25],[3.74,-.035],
      [r,-.035],[r,0],[0,0],[0,-1.49,0,.075],[1.83,-1.49,1,.23],
      [1.83,-3.17,1,.84],[2.1,-3.45,1]
    ],36).rotation.y=x/71;
    for(const m of fast.children.slice(startBolt))m.userData.rig='stud';
    turned(fast,housing,x,5,z,nov?'Ống chặn PETG 14,5 mm':'Ống chặn',[
      [5.18,0],[5.54,.35],[5.54,1.4],[5.14,1.67],[5.14,h-1.9],[5.52,h-1.57],[5.52,h-.32],
      [5.16,h],[r+.34,h],[r+.19,h-.19],[r+.19,.19],[r+.34,.035]
    ]);
    // Low ridges at the shoulders of the printed spacer.
    for(const y of [5.56,5+h-1.13])turned(fast,edge,x,y,z,'Gờ ống chặn',[
      [5.46,0],[5.59,.12],[5.59,.3],[5.46,.42]
    ],16);
    for(const y of [5+h,top])turned(fast,machined,x,y,z,'Vòng đệm thép',[
      [5.06,0],[5.23,.18],[5.23,.66],[5.08,washer],[r+.34,washer],
      [r+.18,.64],[r+.18,.18],[r+.34,.03]
    ],36);
    fast.children.at(-1).userData.rig='washer';
    const boreRows=[];
    for(let k=0;k<4;k++)boreRows.push([r+.04,3.54-.8*k,0,.45],[r+.31,3.19-.8*k,0,.77]);
    turned(fast,threadMetal,x,top+washer,z,'Đai ốc lục giác',[
      [3.75,0],[3.82,.13],[4,.63,1],[4,3.37,1],[3.8,3.91],[3.7,4],
      [r+.44,4],...boreRows,[r+.04,.42],[r+.44,0]
    ],36).rotation.y=.45*Math.sin(x+z*.82);
    fast.children.at(-1).userData.rig='nut';
  }
  function rounded(p,w,d,r,x=0,z=0) {
    const l=x-w/2,b=z-d/2,u=x+w/2,v=z+d/2;
    p.moveTo(l+r,b);p.lineTo(u-r,b);p.quadraticCurveTo(u,b,u,b+r);
    p.lineTo(u,v-r);p.quadraticCurveTo(u,v,u-r,v);p.lineTo(l+r,v);p.quadraticCurveTo(l,v,l,v-r);
    p.lineTo(l,b+r);p.quadraticCurveTo(l,b,l+r,b);return p;
  }
  function bore(p,x,z,r){const h=new T.Path();h.absarc(x,z,r,0,2*pi,true);p.holes.push(h)}
  function extrude(path,depth,n=8,bevel=0){
    return new T.ExtrudeGeometry(path,{depth:depth-2*bevel,bevelEnabled:!!bevel,
      bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:n}).translate(0,0,bevel);
  }
  // Bend a thin rectangular strip along a centreline in the YZ plane.
  // The cloth has alternating raised threads and a darker woven selvedge.
  function strip(g,m,x,w,h,curve,steps,label,fabric=false,offset=0){
    const line=new T.CatmullRomCurve3(curve.map(([z,y])=>new T.Vector3(0,y,z)));
    const widthSteps=fabric?12:1;
    const geom=new T.BoxGeometry(w,h,1,widthSteps,1,steps),p=geom.attributes.position;
    const colors=fabric?new p.constructor(new Float32Array(p.count*3),3):null;
    const frames=[];
    for(let k=0;k<=steps;k++)frames.push([line.getPointAt(k/steps),line.getTangentAt(k/steps)]);
    for(let i=0;i<p.count;i++){
      const a=p.getX(i),b=p.getY(i)+offset,u=Math.round((a/w+.5)*widthSteps),v=Math.round((p.getZ(i)+.5)*steps);
      const [point,t]=frames[v],border=Math.min(u,widthSteps-u);
      const twill=(u+v)%3===0;
      const rib=fabric?(border===1?.12:0)+(twill?.052:0)+(v%2?.11:0):0;
      const widthPos=fabric&&border===1?Math.sign(a)*(w*.5-.67):a;
      const height=b+offset+Math.sign(b)*rib;
      p.setXYZ(i,widthPos,point.y+t.z*height,point.z-t.y*height);
      if(colors){
        const q=border===0?.004:border===1?(v%5<3?.057:.009):(v%2?.014:.004)+(twill?.010:0);
        colors.setXYZ(i,q,q*1.05,q*1.25);
      }
    }
    if(colors)geom.setAttribute('color',colors);
    geom.computeVertexNormals();return add(g,geom,m,x,0,0,label);
  }
  function acrylic(g,a,y,m){
    // Bevel allowance is included in the plate envelope, including the 5 mm thickness.
    const bevel=.24,p=rounded(new T.Shape(),a-2*bevel,a-2*bevel,4.5);
    for(const i of both)for(const j of both){
      bore(p,i*(nov?47:49),j*(nov?42:49),2.95);
      if(g===base)p.holes.push(rounded(new T.Path(),23,4.65,1.7,i*42,j*61));
      else {
        bore(p,i*28,j*21,1.97);
        bore(p,i*34,j*21,1.82);
        if(!nov)bore(p,i*30,j*29,3.18);
      }
      // The free beam end bolts to the press plate. The fixed end bolts to the base.
      bore(p,i*13,(g===base?1:-1)*(j<0?21.4:31.25),1.84);
    }
    const solid=extrude(p,5,9,bevel).rotateX(-half);
    const obj=add(g,solid,[m,rim],0,y,0);obj.renderOrder=g===plate?3:1;
    const border=rounded(new T.Shape(),a-.5,a-.5,4.24);
    border.holes.push(rounded(new T.Path(),a-1.26,a-1.26,3.86));
    const shine=add(g,extrude(border,.034,7).rotateX(-half),polish,0,y+4.99,0,'Cạnh mica đánh bóng');
    shine.renderOrder=obj.renderOrder+1;
  }
  acrylic(base,nov?145:140,0,smoke);acrylic(plate,120,28,clear);
  const pad=rounded(new T.Shape(),nov?144.4:139.4,nov?144.4:139.4,5);
  for(const a of both)for(const b of both){
    pad.holes.push(rounded(new T.Path(),23,4.8,1.7,a*42,b*61));
    bore(pad,a*(nov?47:49),b*(nov?42:49),5.34);
    bore(pad,a*13,(b<0?21.4:31.25),3.1);
  }
  // A sub-pixel separation keeps foam and the underside of the acrylic from fighting for depth.
  add(base,extrude(pad,3.6,6).rotateX(-half),foam,0,-3.68,0,'Đệm đế');
  const latch=pbr(0xf68c13,.08,.46);
  // Bench view only. Each web passes through both slots without a cut in
  // the pad area. The folds and sewn finishes are illustrative (z03–z07).
  // "Đai dệt" identifies every textile mesh replaced by the fitted harness.
  const edging=pbr(0x414953,.02,.84);
  for(const a of both){
    const x=42*a,land=nov?72.5:70;
    const slot=[[51,-4.93],[56,-4.93],[59.12,-4.85],[60.56,-4.17],
      [61,-2.42],[61,3.76],[61.65,5.57],[63.36,6.3],[67.4,6.32],
      [land+.52,6.32],[land+3.32,5.71],[land+5.26,3.88]];
    const tail=[[-94.6,-10.32],[-101,-10.36],[-104.3,-10.08],[-105.48,-8.77],[-104.3,-7.53],
      [-101,-7.31],[-94.6,-7.24],[-87,-6.2],[-82,-3.06],
      ...slot.slice().reverse().map(([z,y])=>[-z,y]),[-32,-4.93],[0,-4.93],[32,-4.93],...slot,
      [82,-2.47],[85.9,-4.96],[88.8,-5.46],[91.6,-5.43],[93.52,-6.04],[94.1,-8.24],
      [93.54,-10.54],[91.29,-11.13],[88.81,-11.08],[85.57,-9.67],[83.2,-7.49]];
    const web=strip(base,woven,x,20,1.7,tail,328,'Đai dệt luồn qua khe',true);
    const fabric=web.geometry.attributes.position;
    // Bias the inner run towards the centre so the recessed studs remain
    // accessible when inserted from below and during the exploded animation.
    const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
    for(let k=0;k<fabric.count;k++){
      const z=Math.abs(fabric.getZ(k)),y=fabric.getY(k);
      if(y>-3||z>59.4)continue;
      const u=fabric.getX(k),move=ease((59.4-z)/(nov?16:10.65));
      fabric.setX(k,u-a*move*((nov?10.8:9.42)+.15*a*u));
    }
    web.geometry.computeVertexNormals();
    // Returned ends are bound to the main tape rather than left floating.
    for(const z of [-96,-98])box(base,edging,x,-8.77,z,20.3,5.49,.83,.39,'Đai dệt · Đường may chặn');
    const binding=box(base,edging,x,-7.17,85.9,20.32,6.98,2.33,.69,'Đai dệt · Đường may chặn');
    binding.rotation.x=.42;
    // Low-profile webbing loop and the orange release buttons visible in z07.
    const loop=geo('loop',()=>{
      const path=rounded(new T.Shape(),26,12,2.7);
      path.holes.push(rounded(new T.Path(),21.6,6,1.65));
      return extrude(path,3.1,5,.26).rotateX(-half);
    });
    add(base,loop,housing,x,-9.85,95.5,'Khoen luồn đai');
    box(base,housing,x,-8.2,106,25,6.6,13,1.95,'Khóa cài đai');
    box(base,rubber,x,-8.2,112,23,6.9,2,1,'Gờ khóa');
    box(base,edge,x,-4.95,106,9,.76,8,.35,'Lưỡi gài');
    for(const j of both)box(base,latch,x+12.38*j,-8.2,106,3.2,4.65,8.4,1.48,'Lẫy mở khóa');
    for(let i=0;i<3;i++)box(base,housing,x,-4.4,104+i*1.8,7,.4,.67);
  }
  // PETG sleeve (14.5) + illustrated washer (0.8) + free gap (1.25) = 16.55.
  // The source gives a travel range of 1.0–1.5 mm, not the actual stack tolerances.
  const gap=1.25,washer=.8,underside=5+14.5+washer+gap,lower=28-underside;
  if(nov)for(const a of both){
    const x=a*30;
    box(base,housing,x,6.5,0,15,3,60,1,'Chân ngàm');
    box(fast,housing,x,10.25,-21,15,4.5,10,.75,'Ngàm cố định');
    box(fast,housing,x,(13.9+underside)/2,21,15,underside-13.9,10,.75,'Ngàm di động');
    box(fast,edge,x,13.2,0,15,1.4,32,0,'Lá uốn PETG 15 × 32 × 1,4 mm');
    for(const b of both){
      box(fast,edge,x,13.2,21*b,15,1.4,10,.33,'Tai kẹp lá uốn');
      if(b<0)socket(fast,x,13.9,21*b,2.4);
      else socket(fast,x,12.5,21*b,2.4,-1);
      stop(a*47,b*42);
    }
  }
  // The four U-shaped guides leave a clear view of the beam waist.
  if(!nov)for(const a of both){
    box(base,housing,a*30,6.5,0,13,3,76,1.15,'Chân ngàm');
    for(const b of both){
      const x=a*49,z=b*49;
      stop(x,z);
      box(fast,housing,a*30,16.65,b*29,12,17.3,12,1.2,'Ngàm dẫn hướng');
      box(fast,housing,a*30,25.72,b*17,12.8,4.55,34,1.04,'Vai ngàm');
      box(fast,edge,a*30,9.2,b*27,13,2.4,19,.8,'Gờ chân ngàm');
      socket(fast,a*30,28,b*29,2.25);
      cyl(fast,blackOxide,a*30,23.76,b*29,1.56,8.48,12,'Vít xuyên vai ngàm');
    }
  }
  // An actual through-cut in each aluminium beam, three intersecting circular bores.
  // Construct a single boundary so the remnant webs have no internal caps.
  function beam(){
    const path=rounded(new T.Shape(),72.44,12.44,1),cut=new T.Path();
    const d=4.8,r=3.85,t=Math.acos(d/(2*r));
    cut.absarc(-d,0,r,t,2*pi-t,false);cut.absarc(0,0,r,pi+t,2*pi-t,false);
    cut.absarc(d,0,r,pi+t,3*pi-t,false);cut.absarc(0,0,r,t,pi-t,false);
    path.holes.push(cut);
    return extrude(path,14,10,.28).rotateY(half);
  }
  const amber=pbr(0xf7b800,.41,.43),foilTrace=pbr(0xffe892,.54,.29);
  // Illustrative foil grid on the two outer flats of each strain beam.
  function grid(){
    const v=[],idx=[];
    function bar(x1,z1,x2,z2){
      const n=v.length/3;
      v.push(x1,0,z1,x1,0,z2,x2,0,z2,x2,0,z1);
      idx.push(n,n+1,n+2,n+2,n+3,n);
    }
    for(let k=0;k<10;k++){
      const x=(k-4.5)*.74;
      bar(x,-5.8,x+.29,5.8);
      if(k<9)bar(x+.29,k%2?-5.8:5.51,x+.74,k%2?-5.51:5.8);
    }
    for(const x of [-3.18,3.46])bar(x-.56,-7.6,x+.56,-5.72);
    return surface(v,idx);
  }
  for(const a of both){
    const x=13*a;
    box(cells,housing,x,nov?5.875:7.25,-26.5,16,nov?1.75:4.5,21,.85,'Gối cố định');
    box(cells,housing,x,nov?20.65:25.25,26.5,16,nov?1.8:5.5,21,.85,'Gối nhận tải');
    for(const b of both){
      for(const z of [21.4,31.25]){
        // Through studs seat on the outer faces of the two acrylic plates.
        const topY=nov?underside+5:33,bottomY=0;
        const y=b>0?topY:bottomY,inner=b>0?(nov?6.75:9.5):(nov?19.75:22.5);
        const startScrew=cells.children.length;
        add(cells,thread(Math.abs(y-inner),1.56,.5,12),threadMetal,x,y,b*z,'Vít giữ dầm').rotation.x=b>0?pi:0;
        socket(cells,x,y,b*z,2.34,b);
        for(const m of cells.children.slice(startScrew))m.userData.rig=b>0?'upperScrew':'lowerScrew';
      }
    }
    const beamStart=cells.children.length;
    add(cells,geo('beam',beam),alloy,x-7,16,0,'Cảm biến lực '+(x<0?'F1':'F2'));
    for(const b of both){
      // The visible openings are machined counterbores around the screw ends.
      for(const z of [21.4,31.25])turned(cells,blackOxide,x,16-6.5*b,b*z,'Miệng lỗ bắt vít',[
        [2.7,-.04],[2.7,.04],[2.34,.14],[1.4,.14],[1.4,-.04]
      ],14).rotation.x=b>0?pi:0;
      box(cells,film,x,16+6.56*b,0,11.25,.18,18.5);
      box(cells,amber,x,16+6.75*b,0,10.65,.26,17.4,.12,'Lớp nền điện trở');
      add(cells,geo('grid',grid),foilTrace,x,16+6.89*b,0,'Lưới điện trở biến dạng').rotation.x=b<0?pi:0;
      for(const side of both){
        box(cells,foil,x+side*5.74,16+6.71*b,0,.95,.29,19.55,.14,'Băng dán bảo vệ');
        box(cells,honey,x+side*6.98,16+5.52*b,0,.13,2.08,19.55);
      }
    }
    box(cells,honey,x,16,36.53,10,6,.5,.19,'Lối ra dây tín hiệu');
    box(cells,blackOxide,x,16,36.97,6.9,3.83,.67,.31,'Đệm bảo vệ chân dây');
    for(let i=0;i<3;i++)cyl(cells,gold,x+1.5*(i-1),16,37,.72,1.22,10).rotation.x=half;
    if(nov)for(const item of cells.children.slice(beamStart))item.position.y-=2.75;
  }
  // Black centre plate and raised shelf for the second contact.
  const deck=rounded(new T.Shape(),61.4,48.4,2);
  for(const a of both){
    // Board and sensor leads stay on the centre line between the two shoulders.
    bore(deck,13*a,-21.4,3.22);
    for(const b of both)bore(deck,28*a,21*b,1.9);
  }
  add(plate,extrude(deck,3.04,7,.3).rotateX(-half),housing,0,33,0,'Bệ cảm biến');
  for(const a of both){
    box(plate,housing,a*34,34.12,0,8,2.2,49,.85);
    for(const b of both){
      socket(plate,28*a,36.05,b*21,2.1);
      socket(plate,34*a,35.22,b*21,2.1);
      cyl(plate,steel,28*a,32.03,21*b,1.47,8,12,'Vít giữ bệ');
      cyl(plate,steel,34*a,31.6,21*b,1.47,7.2,12,'Vít giữ tai bệ');
    }
    box(plate,housing,a*19,43.6,-15.5,8,15.3,12,1,'Trụ đỡ FSR');
  }
  box(plate,housing,0,50.1,-15.55,46,4.2,11.85,1,'Giá đỡ FSR');
  if(nov){
    box(plate,housing,0,46.02,-12,29,20,4,1,'Vách khoang L 90°');
    for(const a of both)box(plate,edge,12*a,43.2,-7.2,3.5,14,6,.95,'Gân đỡ khoang L');
  }else box(plate,housing,0,44.77,-10.44,15.7,2.8,15.4,1.04,'Đế tựa FSR').rotation.x=1.24;
  for(const a of both){
    socket(plate,19*a,52.2,-15.5,2.08);
    box(plate,edge,19*a,37.3,-15.5,10,2.48,13.75,.88,'Chân trụ');
    const gusset=geo('shelfRib',()=>{
      const s=new T.Shape();s.moveTo(0,0);s.lineTo(6.4,0);s.lineTo(6.4,.93);
      s.lineTo(.94,8.34);s.lineTo(0,8.34);s.lineTo(0,0);
      return extrude(s,2.83,2,.19).rotateY(-half);
    });
    add(plate,gusset,housing,19*a+1.42,36.05,-9.6,'Gân tăng cứng');
    for(let i=0;i<4;i++)box(plate,edge,23*a,40+i*2,-15.5,.27,.45,9);
    // The outer shoulder has a shallow stepped border around the bolt ears.
    box(plate,edge,37.36*a,35.18,0,.55,.44,36,.21,'Gờ tai bắt vít');
    box(plate,edge,30.51*a,36.02,0,.45,.38,35,.18,'Gờ viền bệ');
  }
  // Flexible green substrate and two silver tracks follow the curved holder.
  function flex(pts){
    strip(fsr,film,0,7.8,.47,pts,30,'Đuôi FSR');
    for(const j of both)strip(fsr,ink,1.45*j,1.84,.12,pts,30,'Đường dẫn FSR',false,.295);
  }
  flex([[5,36.45],[18,36.45],[25,36.41],[35,34.1],[48,33.84],[56,34.18]]);
  if(nov)flex([[-54,33.8],[-43,34.55],[-31,44],[-21.5,54.4],[-16,56.52],[-11,56.5],[-9.3,55.9],[-9.3,50]]);
  else flex([[-54,33.8],[-43,34.2],[-32,43.7],[-23,51.5],[-19,52.62],[-13,52.61],[-10,51.6],[-8.8,48.3]]);
  // Two interleaved combs, with a narrow insulating gap at each end.
  function comb(){
    const verts=[],tri=[];
    function quad(x0,z0,x1,z1,x2,z2,x3,z3){
      const n=verts.length/3;
      verts.push(x0,0,z0,x1,0,z1,x2,0,z2,x3,0,z3);
      tri.push(n,n+1,n+2,n+2,n+3,n);
    }
    for(let j=-9;j<=9;j++){
      const z=j*.73,d=Math.sqrt(7.2**2-z*z),x=j%2===0?1:-1;
      quad(-d+.32-.44*x,z-.188,-d+.32-.44*x,z+.188,d-.32-.44*x,z+.188,d-.32-.44*x,z-.188);
    }
    for(const sign of both)for(let i=0;i<28;i++){
      const a=i*.106-1.484,b=a+.106,p=sign>0?a:b,q=sign>0?b:a;
      quad(sign*7.10*Math.cos(p),7.10*Math.sin(p),sign*7.10*Math.cos(q),7.10*Math.sin(q),
        sign*7.47*Math.cos(q),7.47*Math.sin(q),sign*7.47*Math.cos(p),7.47*Math.sin(p));
    }
    return surface(verts,tri);
  }
  function contact(y,z,angle){
    const first=fsr.children.length;
    cyl(fsr,film,0,0,0,8.6,.62,42,'Màng FSR');
    cyl(fsr,ink,0,.35,0,7.84,.17,42);
    cyl(fsr,carbon,0,.47,0,7.51,.11,42);
    add(fsr,geo('comb',comb),ink,0,.56,0,'Điện cực đan xen');
    ring(fsr,ink,0,.52,0,7.92,.14);
    ring(fsr,film,0,.29,0,8.43,.17);
    if(nov){
      cyl(fsr,pbr(0x465566,.05,.37),0,1.17,0,6,1.14,44,'Đĩa tỳ PETG Ø12 mm');
      cyl(fsr,pbr(0xe4ebe7,.08,.42),0,1.84,0,6,.2,44,'Màng trượt PTFE 0,2 mm');
    }
    for(const o of fsr.children.slice(first)){
      const x=o.position.x,a=o.position.y,b=o.position.z;
      o.position.set(x,y+Math.cos(angle)*a-Math.sin(angle)*b,z+Math.sin(angle)*a+Math.cos(angle)*b);
      o.rotation.x+=angle;
    }
  }
  contact(36.94,6.2,0);if(nov)contact(46.4,-9.30,half);else contact(44.16,-8.22,1.24);
  for(const a of both){
    box(fsr,housing,0,33.55,a*53,8.8,1.1,6,.42,'Đầu nối FSR');
    for(const j of both){
      box(fsr,gold,j*1.54,34.45,a*54,1.35,.56,4.9);
      const solder=cyl(fsr,machined,j*1.54,34.76,a*54,.95,.35,14,'Mối hàn đuôi FSR');
      solder.scale.z=1.38;
      // Two independent strain reliefs. The collars engage the FSR pads and
      // the wires enter along the terminal axes, beyond the flex substrate.
      box(fsr,housing,j*1.54,35.53,a*54.5,2.98,2.50,3.26,.34,'Đầu nối FSR');
      cyl(fsr,gold,j*1.54,35.57,a*56.05,.98,.69,22,'Kẹp đầu cực').rotation.x=half;
      cyl(fsr,silver,j*1.54,35.57,a*56.57,.77,.52,22,'Mối hàn đuôi FSR').rotation.x=half;
      box(fsr,foil,j*1.54,34.69,a*51.5,1.88,.28,.85,.13,'Kẹp đầu cực');
    }
  }
  // Perforated carrier, HX711-type daughterboard, signal leads and tape.
  box(board,pcb,53,14,2,26,1.95,61,.88,'Mạch đọc');
  box(board,pbr(0x13a453,.16,.4),54.8,16,2,17.4,1.95,29.8,.5,'Bo chuyển đổi');
  box(board,rubber,55,17.8,2,8.2,1.65,12.5,.38,'IC đọc tín hiệu');
  for(const s of both){
    for(let i=-5;i<=5;i++)cyl(board,gold,55+s*7.4,17.1,i*2.54+2,.64,1.48,9);
    for(let i=-4;i<=3;i++)box(board,silver,55+s*4.86,17.51,2.65+i*1.27,1.75,.56,.64);
    for(const j of both)screw(board,53+s*9,15,2+j*26,1.65);
    box(board,housing,53,17.2,2+s*21,17,5,5,.68,'Giắc tín hiệu');
    for(let j=-4;j<=4;j++)box(board,silver,55+j*1.45,17,2+s*10,1,.4,1.75);
  }
  const imuStart=board.children.length;
  box(board,blue,0,33.89,54,17.4,1.67,12.2,.56,'Bo quán tính');
  box(board,housing,0,34.99,55,4.5,.95,4.5,.33);
  for(const j of both)screw(board,6.26*j,34.74,51,1.4);
  if(nov){
    // MPU under the front edge of the press plate. Two M3 screws.
    for(const o of board.children.slice(imuStart))o.position.y-=lower+9.28;
    for(const side of both)cyl(board,steel,side*6.26,21.53,51,1.5,7.64,16,'Vít M3');
  }else{
    // Show the blue IMU next to the FSR connector, with clearance for its leads.
    for(const o of board.children.slice(imuStart)){o.position.x-=17;o.position.z-=1}
  }
  const imuEnd=board.children.length;
  const cable=[0xf6f2e5,0xf43b54,0x203969,0xea2720,0x169aeb,0xffd018].map(col=>pbr(col,.04,.58));

  // Both triplets leave the beam along +Z. The longer bundle runs below
  // and outside the short one. Turn it up before the PCB edge, so none of
  // the three contacts passes through the board or its plated holes.
  for(let i=0;i<6;i++){
    const left=i<3,j=i%3,x=(left?-13:13)+(j-1)*1.5,tx=48.5+(5-i)*1.8;
    const y=left?11.56:14.42,z=(left?54.6:46.85)-1.62*j;
    const side=(left?40.54:40.12)-1.51*j,elbow=(left?(nov?35.38:39.3):(nov?32.86:34))-1.55*j;
    const front=left?16.18:18.95;
    wire(board,cable[i],[[x,16,37.4],[x,16,39.1],[x,y+.42,z-4.6],
      [x+1.24,y,z-1.54],[x+5,y,z],[20,y,z],[28,y,z],[32,y,z],
      [side-2.16,y,z-1.96],[side,y,z-5.14],
      [side,left?y+.53:17.98,elbow+2.64],[side+1.54,left?(nov?14.8:13.2):18.9,elbow+.78],
      [side+4.2,front,elbow],[tx-3.45,front,elbow],[tx-.95,left?16.2:18.77,elbow-.9],
      [tx,17.33,elbow-2.84],[tx,17.33,26.64]],.58,'Dây tín hiệu',68);
  }
  // Keep the two sensor returns in the narrow passage between the guide
  // and the reader. Follow the plate lip before descending underneath it.
  for(const side of both)for(let i=0;i<2;i++){
    const x=i===0?-1.54:1.54,d=i===0?.64:-.64,bend=side*(59.7+d);
    const inner=nov?24.56:26.37,tx=43.03+i*1.94,tz=side>0?8.98:-1.24;
    const route=[[x,35.57,side*56.38],[x,35.57,side*57.2],
      [x+.55,35.68,side*(59+d)],[x+1.9,35.75,bend],[5,35.75,bend],
      [8,35.75,bend],[10.6+i*.62,35.5,side*(61.5+d)],
      [11.8+i*1.38,33.6,side*(63.8+d)],[12.1+i*1.9,29.2,side*(64.2-d*.3)],
      [12.1+i*1.9,nov?25.36:27.17,side*61.55],[11.8+i*1.93,inner,side*56.44],
      [11.92+i*1.85,inner,side*49],[18+i*1.36,inner,side*(44-d*.82)],
      [28.38+i*1.6,inner,side*(41.2-d)],[35.21+i*1.6,inner,side*(38.9-d)],
      [38.34+i*1.58,inner,side*34],
      [38.34+i*1.58,inner,side*28]];
    if(side>0)route.push([38.34+i*1.58,22.64,15],[38.55+i*1.66,20.52,10.18+i*1.54],
      [40.55+i*1.94,20.12,8.98+i*1.83]);
    else route.push([37.67+i*1.5,22.52,-14],[38.32+i*1.5,22.5,-5.42],
      [40.55+i*1.78,21.74,-1.66-i*1.27]);
    wire(board,cable[i],[...route,[tx,20.34,tz],[tx,18.36,tz]],.51,'Dây nối FSR',94);
  }
  // Short foil wraps at the exposed splices, with an uneven edge and small creases.
  function wrap(p,q,r) {
    const u=new T.Vector3(...p),v=new T.Vector3(...q),dir=v.clone().sub(u),mid=u.clone().lerp(v,.5);
    const fitted=p[1]>30;
    const tape=new T.CylinderGeometry(fitted?r:r*.93,r,dir.length(),fitted?28:18,6);
    const a=tape.attributes.position;
    if(!fitted)for(let i=0;i<a.count;i++){
      const x=a.getX(i),y=a.getY(i),z=a.getZ(i),phase=3.41*x+1.69*y-2.45*z;
      const rad=1+.061*Math.sin(phase)+.028*Math.sin(x*6.1+z*4.2);
      a.setXYZ(i,x*rad,y+.31*Math.sin(x+z),z*rad);
    }
    tape.computeVertexNormals();
    const obj=add(board,tape,foil,mid.x,mid.y,mid.z,'Băng cách điện màu hổ phách');
    obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());
  }
  wrap([2,11.56,52.98],[6.3,11.56,52.98],2.36);wrap([23,14.42,45.23],[27.3,14.42,45.23],2.36);
  for(const sign of both)wrap([4.46,35.75,sign*59.7],[8.25,35.75,sign*59.7],1.34);
  const pvc=pbr(0xc0c9d3,.14,.58),stripe=pbr(0xf23854,.1,.53);
  // Sweep a flat ten-way ribbon around the outside of the right stop.
  // Its edge with the stripe stays on pin one all the way to the IDC.
  const spine=new T.CatmullRomCurve3([[53,17.65,-21.25],[53,18,-27.38],[61.48,18.93,-35.95],
    [64.8,17.5,-46],[61.6,15,-59.35],[49.75,12,-63.6],[39.82,8,-67.77],[36.75,6,-76]].map(p=>new T.Vector3(...p)));
  const ribbon=Array.from({length:10},()=>[]);
  for(let j=0;j<=42;j++){
    const t=j/42,p=spine.getPointAt(t),v=spine.getTangentAt(t);
    const pitch=1.3+.2*Math.max(0,(t-.55)/.45);
    const a=j===0||j===42?0:Math.atan2(v.x,-v.z);
    for(let i=0;i<10;i++){
      const offset=(i-4.5)*pitch;
      ribbon[i].push([p.x+Math.cos(a)*offset,p.y,p.z+Math.sin(a)*offset]);
    }
  }
  ribbon.forEach((pts,i)=>wire(board,i===0?stripe:pvc,pts,.635,'Cáp dẹt',27));
  if(nov){
    for(const layer of [plate,fsr])for(const o of layer.children)o.position.y-=lower;
    // Lower the carrier by the same amount as the beam axes. Keep the ribbon
    // endpoint in place so it still mates with the controller illustration.
    for(const [k,o] of board.children.entries()){
      if(k>=imuStart && k<imuEnd)continue;
      if(o.name==='Dây nối FSR'||o.name==='Cáp dẹt'){
        const p=o.geometry.attributes.position;
        for(let i=0;i<p.count;i++){
          const y=p.getY(i);
          const cut=o.name==='Cáp dẹt'?2.75*Math.min(1,Math.max(0,(y-7)/10)):2.75+(lower-2.75)*Math.min(1,Math.max(0,(y-20)/13));
          p.setY(i,y-cut);
        }
        o.geometry.computeVertexNormals();
      }else o.position.y-=o.position.y>30?lower:2.75;
    }
  }
  return model;
};
