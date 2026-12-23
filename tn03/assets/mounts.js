// Reconstruction aid, not a fabrication drawing. The four axes are the
// visible reader screws. Standoff material, thread, and bonding pads are
// illustrative, as the photos do not establish how the PCB is retained.
window.M1Mounts=function M1Mounts(T,model){
  const base=model.children[0],reader=model.children[5];
  // In both the mounted and bench views, attach the reader at the
  // same four screw axes when it is seated on the right of the plate.
  if((!model.children[6]&&!model.userData.sideReader)||!reader||base.userData.readerMounts)return;
  const pcb=reader.children.find(m=>m.name==='Mạch đọc');
  if(!pcb)return;
  const {x,y,z}=pcb.position,half=.975,deck=5,top=y+half,seat=y-half-.12;
  const screws=reader.children.filter(m=>m.name==='Lục giác chìm'&&Math.abs(m.position.x-x)<12);
  const sets=screws.map(({position:p})=>reader.children.filter(m=>
    m.position.x===p.x&&m.position.z===p.z&&m.geometry.type==='CylinderGeometry'
  ).sort((a,b)=>a.position.y-b.position.y));
  if(sets.length!==4||sets.some(s=>s.length!==3))return;
  base.userData.readerMounts=true;
  const pi=Math.PI,tau=pi*2;
  // The four real apertures stay visible when the screws lift out.
  const path=new T.Shape(),w=12.92,d=30.42,r=.86;
  path.moveTo(-w+r,-d);path.lineTo(w-r,-d);path.quadraticCurveTo(w,-d,w,-d+r);
  path.lineTo(w,d-r);path.quadraticCurveTo(w,d,w-r,d);
  path.lineTo(-w+r,d);path.quadraticCurveTo(-w,d,-w,d-r);
  path.lineTo(-w,-d+r);path.quadraticCurveTo(-w,-d,-w+r,-d);
  for(const {position:p} of screws){
    const h=new T.Path();h.absarc(p.x-x,z-p.z,1.29,0,tau,true);path.holes.push(h);
  }
  pcb.geometry=new T.ExtrudeGeometry(path,{depth:2*(half-.08),bevelEnabled:true,
    bevelSegments:1,bevelSize:.08,bevelThickness:.08,curveSegments:10})
    .rotateX(-pi/2).translate(0,.08-half,0);

  // Use separate facets for the machined flats and chamfers. A single
  // vertex-coloured mesh per standoff includes its pad and brass insert.
  const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.56,roughness:.35});
  const steel=new T.MeshStandardMaterial({color:0xc6d0de,metalness:.65,roughness:.41});
  function mesh(v,indices,c){
    const g=new T.BoxGeometry(),Attr=g.attributes.position.constructor;
    g.clearGroups();g.deleteAttribute('uv');g.deleteAttribute('normal');
    g.setAttribute('position',new Attr(new Float32Array(v),3));
    if(c)g.setAttribute('color',new Attr(new Float32Array(c),3));
    g.setIndex(indices);g.computeVertexNormals();return g;
  }
  // Each row describes radius, height, face colour and optional hex flats.
  function turn(rows,n=24){
    const v=[],idx=[],c=[],tone=new T.Color();
    for(let j=0;j<rows.length;j++){
      const a=rows[j],b=rows[(j+1)%rows.length];
      if(!a[0]&&!b[0])continue;
      tone.setHex(a[2]);
      for(let i=0;i<n;i++){
        const k=v.length/3;
        for(const m of [i,i+1]){
          const t=m*tau/n,hex=1/Math.cos((t+pi/6)%(pi/3)-pi/6);
          for(const [radius,h,,flat] of [a,b]){
            if(!radius&&m===i+1)continue;
            const f=radius*(flat?hex:1);
            v.push(f*Math.sin(t),h,f*Math.cos(t));c.push(tone.r,tone.g,tone.b);
          }
        }
        idx.push(k,k+2,k+1);
        if(a[0]&&b[0])idx.push(k+2,k+3,k+1);
      }
    }
    return mesh(v,idx,c);
  }
  const H=seat-deck,brass=0xffbd47,rim=0xffdf8c,dark=0x293443,light=0xd1deec;
  const post=turn([
    [0,0,dark],[3.38,0,dark],[3.52,.14,0x424d59],[3.52,.5,0x697885],[3.38,.62,light],
    [3.28,.62,0xa5b6c4],[3.28,.9,light],[3.02,1.05,0x91a2b5],[2.19,1.05,rim],
    [2.16,1.35,brass,1],[2.16,H-.75,rim,1],[2.07,H-.51,dark],[2.23,H-.51,0x405365],
    [2.35,H-.41,dark],[2.35,H-.12,0x6e7b89],[2.23,H,0x526271],
    [1.57,H,rim],[1.34,H,brass],[1.1,H-.21,0x735025],[1.1,1.15,0x261910],[0,1.15,dark]
  ]);
  const washer=turn([[1.84,0,light],[1.94,.1,0xa6b5c3],[1.94,.29,light],[1.84,.38,light],
    [1.11,.38,dark],[1.11,0,0x8492a5]]);
  const head=turn([[1.38,.38,light],[1.53,.54,0xb9c7d9],[1.53,1.53,light],
    [1.34,1.77,light],[.8,1.77,0x8095aa,1],[.71,1.64,0x485969,1],
    [.71,.9,0x18222e,1],[0,.9,dark],[0,.38,0x748392]]);
  // Helical flanks and a bevel at the free end of the shank. Keep the
  // geometry local to the screw axis so it can be turned independently.
  function thread(){
    const v=[],idx=[],n=14,pitch=.4,length=5,step=110;
    for(let j=0;j<=step;j++){
      const h=(length+.38)*j/step;
      for(let i=0;i<n;i++){
        const t=tau*i/n,phase=h/pitch-i/n;
        const flank=Math.min(1,Math.max(0,3*Math.abs(phase-Math.round(phase))-.25));
        const a=Math.min(.69+h,.8+.2*Math.max(flank,Math.min(1,(h-length+.22)/.22)));
        const k=v.length/3,l=i+1===n?k+1-n:k+1;
        v.push(a*Math.sin(t),h-length,a*Math.cos(t));
        if(j)idx.push(k-n,l-n,k,l-n,l,k);
      }
    }
    const tip=v.length/3;v.push(0,-length,0);
    for(let j=0;j<n;j++)idx.push(tip,(j+1)%n,j);
    return mesh(v,idx);
  }
  const shank=thread();
  for(const [lock,cap,body] of sets){
    const {x:px,z:pz}=cap.position,angle=Math.sin(px+pz)*.46;
    const standoff=new T.Mesh(post,metal);
    standoff.position.set(px,deck,pz);standoff.rotation.y=angle;
    standoff.name='Trụ đỡ mạch đọc · minh họa';standoff.userData.rig='base';standoff.userData.readerSupport=true;
    standoff.castShadow=standoff.receiveShadow=true;base.add(standoff);
    for(const [m,geometry,material,name] of [
      [lock,washer,metal,'Vòng đệm vít mạch đọc'],[cap,head,metal,'Đầu vít mạch đọc'],
      [body,shank,steel,'Thân vít mạch đọc']
    ]){
      m.geometry=geometry;m.material=material;m.name=name;m.position.y=top;
      m.rotation.y=angle;m.userData.rig='readerScrew';
    }
  }
};
