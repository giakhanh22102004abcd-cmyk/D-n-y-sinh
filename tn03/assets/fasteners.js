// BC-TN03, November, §3.1.1. 1 scene unit = 1 mm.
// This cutaway illustrates the mechanism. It is not a machining or purchasing drawing.
// M5 × 35, 14.50 mm PETG sleeve, 5 mm sheets. The gap shown is the midpoint
// of the reported 1–1.5 mm interval. Pitch, recess, washer bore and other fits
// are illustrative. The report's M4 washer / M5 bolt pairing needs verification.
window.makeBolt = function makeBolt(T) {
  const g=new T.Group();
  g.name='Chốt giới hạn hành trình · tháng 11';
  const pi=Math.PI, tau=2*pi, pitch=.8, shank=35, shaftBase=-15.75;
  const sleeve=14.5, sheet=5, gap=1.25, washer=.8;
  const foot=shaftBase+sheet, stop=foot+sleeve, moving=stop+washer+gap, top=moving+sheet;
  const metal=(color,m,r,opts={})=>new T.MeshStandardMaterial({color,metalness:m,roughness:r,...opts});
  const steel=metal(0xc1ccd5,.8,.285),polished=metal(0xdce4ed,.78,.215);
  const turned=metal(0xa4b3c3,.73,.37);
  const petg=metal(0x133b76,.12,.44);
  const machined=metal(0xdbe1ea,.71,.36,{vertexColors:true});
  const glass=metal(0xa9d5f0,.07,.2,{transparent:true,opacity:.26,depthWrite:false,side:T.DoubleSide});
  const frost=metal(0x93c3e6,.18,.29,{transparent:true,opacity:.52,depthWrite:false,side:T.DoubleSide});
  function part(name,kind,geometry,material,y,dy){
    const obj=new T.Mesh(geometry,material);
    obj.position.set(0,y,0);obj.name=name;
    obj.userData={kind,dy,startY:y};
    obj.castShadow=obj.receiveShadow=!Array.isArray(material);
    g.add(obj);return obj;
  }
  // Use the attribute constructor from the bundled Three.js build. The build
  // provides BoxGeometry but deliberately omits a global BufferAttribute export.
  function surface(points,indices,normals){
    const geometry=new T.BoxGeometry(),Attr=geometry.attributes.position.constructor;
    geometry.clearGroups();geometry.deleteAttribute('uv');geometry.deleteAttribute('normal');
    geometry.setAttribute('position',new Attr(new Float32Array(points),3));
    geometry.setIndex(indices);
    if(normals)geometry.setAttribute('normal',new Attr(new Float32Array(normals),3));
    else geometry.computeVertexNormals();
    return geometry;
  }
  // Revolve a closed profile. A third flag means that the radius is the apothem
  // of a hexagonal section. Separate facets keep the chamfer highlights sharp.
  function lathe(rows,n=72,yaw=0){
    const verts=[],idx=[];
    for(let k=0;k<rows.length;k++){
      const a=rows[k],b=rows[(k+1)%rows.length];
      for(let i=0;i<n;i++){
        const start=verts.length/3;
        for(const q of [i,i+1]){
          const theta=tau*q/n,angle=theta+yaw;
          const hex=1/Math.cos((theta+pi/6)%(pi/3)-pi/6);
          for(const p of [a,b]){
            const r=p[0]*(p[2]?hex:1);
            verts.push(r*Math.sin(angle),p[1],r*Math.cos(angle));
          }
        }
        idx.push(start,start+2,start+1,start+2,start+3,start+1);
      }
    }
    const s=surface(verts,idx);
    if(rows.some(row=>row.length>3)){
      const a=s.attributes.position,c=new Float32Array(a.count*3);
      for(let i=0;i<a.count;i++)c.fill(rows[Math.floor(i/(4*n))][3]??1,3*i,3*i+3);
      s.setAttribute('color',new a.constructor(c,3));
    }
    return s;
  }
  // Right-handed helical surface, with short flats at the crest and root.
  // Start and end reliefs are clipped to the 35 mm under-head length.
  function screwThread(){
    const profile=[[0,2.02],[.072,2.036],[.382,2.466],[.438,2.5],[.562,2.5],[.618,2.466],[.928,2.036]];
    const p=[],norm=[],idx=[],n=56;
    let j=0;
    for(let turn=-1;turn<=Math.ceil(shank/pitch);turn++){
      for(let k=0;k<profile.length;k++,j++){
        const [phase,R]=profile[k],before=profile[(k+profile.length-1)%profile.length],after=profile[(k+1)%profile.length];
        const slope=(after[1]-before[1])/((after[0]-before[0]+(after[0]<before[0]?1:0))*pitch);
        for(let i=0;i<=n;i++){
          const a=i/n*tau,h=Math.max(0,Math.min(shank,(turn+phase+i/n)*pitch));
          const relief=Math.max(0,Math.min(1,(h-.55)/.9));
          const r=Math.min(2.48+(R-2.48)*relief,2+shank-h);
          const bend=r<R-.001&&h>shank-.55?-1:slope*relief;
          const q=bend*pitch/(tau*r),len=Math.hypot(1,q,bend);
          const c=Math.cos(a),s=Math.sin(a),u=p.length/3;
          p.push(r*s,h,r*c);norm.push((s+q*c)/len,-bend/len,(c-q*s)/len);
          if(j&&i)idx.push(u-n-2,u-n-1,u-1,u-n-1,u,u-1);
        }
      }
    }
    return surface(p,idx,norm);
  }
  const boltDy=-55;
  part('Bu lông M5 × 35 · ren xoắn','bolt',screwThread(),steel,shaftBase,boltDy);
  part('Mặt đầu bu lông','bolt',new T.CylinderGeometry(2,2,.026,56),turned,shaftBase+shank-.013,boltDy);
  part('Đầu lục giác','bolt',lathe([
    [3.72,-3.5],[4,-2.94,1],[4,-.61,1],[3.8,-.25],[3.74,-.035],
    [2.48,-.035],[2.48,0],[0,0],[0,-1.49,0,.07],[1.83,-1.49,1,.2],
    [1.83,-3.17,1,.84],[2.1,-3.5,1]
  ],72,.19),machined,shaftBase,boltDy);
  // Both cut surfaces have a genuine clearance hole around the bolt.
  function acrylic(name,kind,y,dy,order){
    const w=8.65,d=7.45,r=1.36,p=new T.Shape();
    p.moveTo(-w+r,-d);p.lineTo(w-r,-d);p.quadraticCurveTo(w,-d,w,-d+r);
    p.lineTo(w,d-r);p.quadraticCurveTo(w,d,w-r,d);p.lineTo(-w+r,d);
    p.quadraticCurveTo(-w,d,-w,d-r);p.lineTo(-w,-d+r);p.quadraticCurveTo(-w,-d,-w+r,-d);
    const hole=new T.Path();hole.absarc(0,0,2.98,0,tau,true);p.holes.push(hole);
    const cut=new T.ExtrudeGeometry(p,{depth:sheet-.26,bevelEnabled:true,bevelSize:.13,bevelThickness:.13,bevelSegments:2,curveSegments:28});
    cut.rotateX(-pi/2).translate(0,.13,0);
    part(name,kind,cut,[glass,frost],y,dy).renderOrder=order;
  }
  acrylic('Lát cắt đế mica · 5 mm','base',shaftBase,-8,1);
  // A fine corrugated sleeve surface suggests fused-filament deposition.
  const barrel=[[5.07,0],[5.28,.22],[5.28,.45]];
  for(let i=0;i<69;i++)barrel.push([5.271,.5+i*.2],[5.308,.59+i*.2]);
  barrel.push([5.28,14.27],[5.05,sleeve],[2.91,sleeve],[2.7,sleeve-.2],[2.7,.23],[2.93,.03]);
  part('Ống chặn PETG · 14,5 mm','sleeve',lathe(barrel,72),petg,foot,0);
  function washerMesh(name,kind,y,dy){
    part(name,kind,lathe([
      [5.08,0],[5.21,.15],[5.21,.68],[5.09,washer],[2.81,washer],[2.66,.65],[2.66,.17],[2.81,.03]
    ],96),polished,y,dy);
  }
  washerMesh('Long đền chặn','stopWasher',stop,4.55);
  acrylic('Lát cắt tấm ép · 5 mm','plate',moving,9.45,3);
  washerMesh('Long đền dưới đai ốc','nutWasher',top,14);
  part('Đai ốc lục giác','nut',lathe([
    [3.75,0],[3.82,.13],[4,.63,1],[4,3.37,1],[3.8,3.91],[3.7,4],[2.94,4],
    [2.54,3.54,0,.45],[2.81,3.19,0,.78],[2.54,2.74,0,.45],[2.81,2.39,0,.78],
    [2.54,1.94,0,.45],[2.81,1.59,0,.78],[2.54,1.14,0,.45],[2.81,.79,0,.78],[2.54,.42],[2.94,0]
  ],84,-.19),machined,top+washer,20);
  g.userData={gap,sleeve,sheet,shank,travel:0};
  return g;
};
