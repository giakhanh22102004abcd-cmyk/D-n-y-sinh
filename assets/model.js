// M1 — dimensions in millimetres. Source: Phụ lục IIIa, 2.2.
// Nominal plate thicknesses, outline sizes and sensor axes are measured inputs.
// Holes, hardware, routing, surface finish and other clearances are illustrative.
window.makeM1 = function makeM1(T) {
  const model=new T.Group();
  model.name="TN03 · M1";
  function group(label,dy) {
    const g=new T.Group(); g.name=label; g.userData.travel=dy; model.add(g); return g;
  }
  const base=group('01 · Đế mica 140 × 140 × 5 mm',-24);
  const fast=group('02 · Bốn ngàm và bu lông hành trình',-6);
  const cells=group('03 · Hai gối đo tại x = ±13 mm',2);
  const plate=group('04 · Tấm ép 120 × 120 × 5 mm',25);
  const fsr=group('05 · Hai đầu tiếp xúc bụng',41);
  const board=group('06 · Mạch đọc và cáp tín hiệu',-5);
  const pbr=(color,metalness=0,roughness=.55,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
  const housing=pbr(0x182736,.25,.48), nylon=pbr(0x15212c,.02,.88), edge=pbr(0x304053,.38,.37);
  const steel=pbr(0xc1cdd5,.83,.26),silver=pbr(0xeaf1f9,.73,.37),gold=pbr(0xd89a37,.62,.26);
  const rubber=pbr(0x081321,.08,.65),pcb=pbr(0x0a6c66,.22,.38),blue=pbr(0x1668cc,.3,.3);
  const darkGlass=pbr(0x7396ad,.18,.25,{transparent:true,opacity:.67,depthWrite:false,side:T.DoubleSide});
  const clear=pbr(0xb3d9ef,.2,.21,{transparent:true,opacity:.29,side:T.DoubleSide,depthWrite:false});
  const rim=pbr(0x89b9d6,.46,.24,{transparent:true,opacity:.67,side:T.DoubleSide});
  const solids=new Map();
  function part(g,geo,mat,x,y,z,name){
    const m=new T.Mesh(geo,mat);m.name=name||g.name.split(' · ')[1];m.position.set(x,y,z);
    m.castShadow=!mat.transparent;m.receiveShadow=!mat.transparent;g.add(m);return m;
  }
  function geometry(key,generate){if(!solids.has(key))solids.set(key,generate());return solids.get(key)}
  function box(g,m,x,y,z,w,h,d,r=0,label){
    const geo=geometry(['b',w,h,d,r].join(),()=>r?new T.RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d));
    return part(g,geo,m,x,y,z,label);
  }
  function cyl(g,m,x,y,z,r,h,n=32,label){
    return part(g,geometry(['c',r,h,n].join(),()=>new T.CylinderGeometry(r,r,h,n)),m,x,y,z,label);
  }
  function wire(g,m,pts,r,label){
    return part(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),32,r,7,false),m,0,0,0,label);
  }
  function ring(g,m,x,y,z,r,t){
    const mesh=part(g,geometry(['t',r,t].join(),()=>new T.TorusGeometry(r,t,6,36)),m,x,y,z);
    mesh.rotation.x=-Math.PI/2;
  }
  const sides=[-1,1];
  function acrylic(g,a,y,material) {
    const p=new T.Shape(),n=a/2,r=5;
    p.moveTo(-n+r,-n); p.lineTo(n-r,-n);p.quadraticCurveTo(n,-n,n,-n+r);
    p.lineTo(n,n-r);p.quadraticCurveTo(n,n,n-r,n);p.lineTo(-n+r,n);p.quadraticCurveTo(-n,n,-n,n-r);
    p.lineTo(-n,-n+r);p.quadraticCurveTo(-n,-n,-n+r,-n);
    for(const i of sides)for(const j of sides){
      const h=new T.Path();h.absarc(i*49,j*49,2.8,0,Math.PI*2,true); p.holes.push(h);
    }
    const geo=new T.ExtrudeGeometry(p,{depth:5,bevelEnabled:false,curveSegments:18});
    geo.rotateX(-Math.PI/2);
    const b=part(g,geo,[material,rim],0,y,0);b.renderOrder=g===plate?3:1;b.castShadow=false;b.receiveShadow=false;
  }
  acrylic(base,140,0,darkGlass);acrylic(plate,120,28,clear);
  box(base,nylon,0,-1.8,0,139,3.6,139,1.7,'Đệm đế');
  // The woven ends indicate how the strap passes around the manikin.
  for(const s of sides){
    for(const j of sides){
      const x=s*46,z=j*60;
      box(base,nylon,x,.6,z,20,11,26,2,'Vòng đai');
      for(let i=0;i<11;i++)box(base,housing,x-9+i*1.8,6.2,z,1,.3,23);
      box(base,rubber,x,4,j*71,21,4,5,1);
    }
    box(base,housing,s*32,7,0,15,4,77,1.2);
    for (const j of sides) {
      const x=s*49,z=j*49;
      cyl(fast,steel,x,20,z,2.2,42);
      cyl(fast,steel,x,0,z,4.7,2.5,6);
      cyl(fast,housing,x,15,z,5.3,20,16);
      cyl(fast,edge,x,25,z,6.4,2.5);cyl(fast,steel,x,27,z,5,.9);
      cyl(fast,steel,x,33.55,z,5.2,1);
      cyl(fast,silver,x,35.6,z,4.4,3.2,6);
      cyl(fast,rubber,x,37.27,z,2.8,.15);
      for(let k=0;k<6;k++)ring(fast,silver,x,37.6+k*.65,z,2.15,.24);
      box(fast,housing,s*31,16.7,j*30,14,23,18,1.8,'Ngàm dẫn hướng');
      box(fast,edge,s*31,25,j*30,15,6,18,.5);
      screw(fast,s*31,28.4,j*30,2.4);
    }
  }
  function screw(g,x,y,z,r){
    cyl(g,steel,x,y,z,r+.9,.9);cyl(g,silver,x,y+1,z,r,1.8);cyl(g,rubber,x,y+1.94,z,r*.53,.12,6);
  }
  box(cells,housing,0,7.25,0,49,4.5,78,1.2);
  for(const s of sides){
    const x=s*13;
    box(cells,silver,x,16,0,14,13,73,1.05,'Cảm biến lực '+(x<0?'F1':'F2'));
    for(const j of sides){screw(cells,x,22.9,j*29,2.2);cyl(cells,edge,x,22.7,j*21,1.75,.5);}
    box(cells,gold,x,16,36.6,9,6,.6,.2);
    for(const j of sides)cyl(cells,edge,x+s*7,16,3*j,3.2,.65).rotation.z=Math.PI/2;
    box(cells,housing,x,25.25,0,15,5.5,35,1);
    box(cells,blue,x,22.8,10,11,.45,4);
  }
  box(plate,housing,0,34.3,0,68,2.6,57,1.2);
  for(const s of sides){
    box(plate,edge,0,36.6,s*23,69,2.3,9,1);
    for(const j of sides)screw(plate,29*j,38,23*s,2.1);
    box(plate,housing,s*23,40,-9,7,10,18,1);
  }
  box(plate,housing,0,44,-15,52,5.8,10,1.2);
  for(const s of sides)screw(plate,21*s,47,-15,2.4);
  for(const s of sides){
    const z=s*10;
    box(fsr,pcb,0,38.4,s*32,7.2,.55,45);
    for (const j of sides)box(fsr,silver,j*1.55,38.8,s*32,1.05,.22,44);
    cyl(fsr,rubber,0,38.75,z,9,1);cyl(fsr,steel,0,39.4,z,8.4,.35);
    cyl(fsr,housing,0,39.65,z,7.7,.2);
    for(let i=-8;i<=8;i++)box(fsr,silver,0,39.82,z+i*.8,2*Math.sqrt(52-i*i*.64),.09,.39);
    ring(fsr,silver,0,39.94,z,7.55,.23);
    box(fsr,edge,0,38.7,s*53,9,3,5,.4);
    for(const j of sides)box(fsr,gold,j*1.9,40.3,s*53,1.2,.42,4);
  }
  // Detail of the readout board. Wire colours only indicate routing, not pinouts.
  box(board,pcb,53,14,2,26,2,61,.9,'Mạch đọc');
  box(board,blue,55,16,2,17,2,34,.6);
  box(board,rubber,55,17.8,2,9,2,13,.4);
  for(const s of sides){
    for(let i=-7;i<=7;i++)cyl(board,gold,55+s*7.4,17.15,i*2.2,.62,1.45,10);
    for(let i=-4;i<=4;i++)box(board,silver,55+s*5,17.5,2+i*1.24,1.7,.5,.58);
    for (const j of sides)screw(board,53+s*9,15.5,2+j*26,1.7);
    box(board,housing,53,17.2,2+s*21,15,5,5,.7);
  }
  const cable=[0xe96522,0xe3b028,0x16212b,0xda423e,0x0b8673,0xd6dbd1].map(col=>pbr(col,.08,.51));
  for(let i=0;i<6;i++){
    const x=(i<3?-13:13)+(i%3-1)*2,z=44+i*1.75;
    wire(board,cable[i],[[x,16,36],[x,14+i*.55,z],[32,11+i*.7,z+4],[50+i,14+i*.7,42],[50+i*1.65,20,24]],.73,'Dây tín hiệu');
  }
  for(let i=0;i<10;i++){
    const x=46+i*1.5;wire(board,i===0?cable[3]:steel,[[x,18,-19],[x,21,-39],[x-5,15,-65],[x-16,6,-76]],.75,'Cáp dẹt');
  }
  return model;
};
