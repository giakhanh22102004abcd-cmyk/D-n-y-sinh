// Soft, closed training bust. Dimensions and folds are illustrative, in mm.
// Angle starts at the centre of the chest, increasing towards model right.
(function(){
  const pi=Math.PI, tau=2*pi, sin=Math.sin, cos=Math.cos;
  const shape=[
    [-148,133,-15,-193],[-146,149,-8,-202],[-141,158,-3,-208],[-135,163,0,-211],
    [-112,167.5,2,-213],[-85,167,0,-212],[-70,164,0,-211],[-30,158,0,-208],
    [0,157,0,-207],[40,162,0,-210],[72,169,0,-216],[110,178,6,-220],
    [165,186,12,-225],[204,191,6,-224],[222,186,-4,-218],[237,165,-18,-209],
    [250,115,-35,-191],[258,66,-50,-168]
  ];
  function section(y){
    let k=1;
    while(k<shape.length-1&&shape[k][0]<y)k++;
    const a=shape[k-1],b=shape[k],p=shape[Math.max(k-2,0)],q=shape[Math.min(k+1,shape.length-1)];
    const d=b[0]-a[0],t=Math.max(0,Math.min(1,(y-a[0])/d)),s=1-t;
    const sec=[1,2,3].map(i=>a[i]*s*s*(1+2*t)+b[i]*t*t*(1+2*s)
       +d*((b[i]-p[i])/(b[0]-p[0])*s*s*t-(q[i]-a[i])/(q[0]-a[0])*t*t*s));
    sec[1]*=ramp(73,86,Math.abs(y));
    return sec;
  }
  function ramp(a,b,x){const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
  function gauss(t){return Math.exp(-t*t)}
  function sample(y,a,sec){
    const [w,f,b]=sec,s=sin(a),c=cos(a),u=Math.abs(s),x=w*s;
    const edge=Math.max(0,(u-.43)/.57);
    const mid=(f+b)*.5,depth=(f-b)*.5;
    const z=(c<0?-1:1)*Math.sqrt(Math.max(0,1-edge*edge));
    const side=ramp(.45,.94,u),hem=ramp(-89,-143,y);
    const mask=ramp(-148,-136,y)*ramp(258,226,y)*
      (c<0?1:Math.max(ramp(65,92,Math.abs(x)),ramp(70,104,Math.abs(y))));
    // Tailoring at the armholes, and folds radiating out of the cinched waist.
    const q=Math.acos(Math.min(1,Math.max(-1,c)));
    const gather=(q-1.08)*85+(s<0?-6:5);
    const line1=y-24-gather*.63,line2=y+27+gather*.44;
    let fold=side*(1.25*sin(a*12+y*.028)+.86*sin(a*21-y*.041)+.55*sin(a*36+y*.055));
    fold+=side*(-3.4*gauss(line1/6)+1.6*gauss((line1-9)/8)-2.7*gauss(line2/5)+1.35*gauss((line2+8)/8));
    fold+=side*gauss((y-122)/93)*2.25*sin(a*18+y*.054+sin(a*6))+
      hem*(1.9*sin(y*.33+sin(a*9))+1.35*sin(y*.57+sin(a*15)+a*4));
    fold-=2.4*gauss((q-.94-.1*sin(y*.019))/ .033)+1.3*gauss((q-2.2)/.026);
    fold-=1.9*gauss((y+133)/2.4);
    fold*=mask;
    return [x+fold*s,y,mid+(depth+fold)*z];
  }
  window.bustPoint=function(y,a){return sample(y,a,section(y))};
  window.trainingBust=function trainingBust(T){
    const g=new T.Group();g.name='Nộm tập ép · áo vải xanh';
    const put=(geo,mat,name)=>{
      const m=new T.Mesh(geo,mat);m.name=name;m.castShadow=m.receiveShadow=true;g.add(m);return m;
    };
    // Interlaced warp and weft: a tiny, seamless repeating swatch, made locally.
    const tex={};
    if(typeof document!=='undefined'&&T.CanvasTexture){
      const sw=document.createElement('canvas');sw.width=sw.height=128;
      const ctx=sw.getContext('2d'),im=ctx.createImageData(128,128);
      for(let j=0;j<128;j++)for(let i=0;i<128;i++){
        const warp=((i>>3)+(j>>3))%2,tx=warp?i:j,ty=warp?j:i;
        const h=190+37*cos((tx-3.5)*pi/4)+14*cos((ty-3.5)*pi/8)+7*cos(tx*pi);
        const k=(j*128+i)*4;
        im.data[k]=im.data[k+1]=im.data[k+2]=h;im.data[k+3]=255;
      }
      ctx.putImageData(im,0,0);const map=new T.CanvasTexture(sw);
      map.wrapS=map.wrapT=1000;map.anisotropy=4;
      Object.assign(tex,{map,bumpMap:map,bumpScale:.095});
    }
    const cloth=color=>new T.MeshStandardMaterial({color,...tex,roughness:.94,metalness:0,side:T.DoubleSide});
    const navy=cloth(0x194374),ivory=cloth(0xf6f4e8),neck=cloth(0x1d4467);
    const piping=new T.MeshStandardMaterial({color:0x10253e,roughness:.82});
    const welt=new T.MeshStandardMaterial({color:0xd8dee0,roughness:.93});
    function skin(name,rows,ring,mat,panels=false){
      const geo=new T.BoxGeometry(),Attr=geo.attributes.position.constructor;
      geo.clearGroups();geo.deleteAttribute('normal');
      const N=144,v=[],uv=[],idx=[];
      // Column-major indices keep the two woven white inserts in contiguous batches.
      for(let j=0;j<rows.length;j++){
        for(let i=0;i<=N;i++){
          const a=tau*i/N;
          v.push(...ring(rows[j],a));uv.push(i/N*(panels?65:26),rows[j][0]/14);
        }
      }
      let prev=-1,start=0;
      for(let i=0;i<N;i++){
        const side=Math.abs(cos((i+.5)*tau/N))<.107,index=panels&&side?1:0;
        if(index!==prev){
          if(prev!==-1)geo.addGroup(start,idx.length-start,prev);
          prev=index;start=idx.length;
        }
        for(let j=0;j<rows.length-1;j++){
          const n=j*(N+1)+i,k=n+N+1;
          idx.push(n,n+1,k,k,n+1,k+1);
        }
      }
      geo.addGroup(start,idx.length-start,prev);
      geo.setAttribute('position',new Attr(new Float32Array(v),3));
      geo.setAttribute('uv',new Attr(new Float32Array(uv),2));
      geo.setIndex(idx);geo.computeVertexNormals();
      const normal=geo.attributes.normal;
      for(let j=0;j<rows.length;j++){
        const l=j*(N+1),r=l+N;
        const n=new T.Vector3().fromBufferAttribute(normal,l).add(new T.Vector3().fromBufferAttribute(normal,r)).normalize();
        for(const i of [l,r])normal.setXYZ(i,n.x,n.y,n.z);
      }
      put(geo,mat,name);
    }
    const rows=[[-148,null]];
    for(let k=0;k<=136;k++){
      const y=-148+k*406/136;
      rows.push([y,section(y)]);
    }
    skin('Áo vải dệt và hai dải trắng',rows,([y,sec],a)=>sec?sample(y,a,sec):[0,y,-104],[navy,ivory],true);
    // Soft fabric, turned-over top collar and closed, recessed neck cap.
    const collar=[
      [258,66,59],[260,64,57],[263,61,54],[268,59,52],[282,58,51],[291,58,51],
      [295,57,50],[298,54,47],[299,51,44],[299,49,42],[296,46,39],[295,40,34],[295,0,0]
    ];
    const top=section(258);
    const neckPoint=([y,rx,rz],a)=>{
      const p=sample(258,a,top),f=ramp(258,266,y);
      return [p[0]*(1-f)+rx*sin(a)*f,y,p[2]*(1-f)+(-109+rz*cos(a))*f];
    };
    skin('Cổ bọc kín',collar,neckPoint,neck);
    function seam(name,points,r,mat,loop=false){
      const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),loop);
      put(new T.TubeGeometry(curve,points.length,r,6,loop),mat,name);
    }
    for(const sign of [-1,1]){
      for(const edge of [-1,1]){
        const a=sign*(pi/2+edge*pi/36);
        seam('Viền dải trắng',rows.slice(2).map(([y,sec])=>sample(y,a,sec)),.82,welt);
      }
      seam('Đường ráp sườn',rows.slice(2).map(([y,sec])=>sample(y,sign*(.94+.1*sin(y*.019)),sec)),.83,piping);
    }
    const loop=fn=>Array.from({length:144},(_,i)=>fn(tau*i/144));
    seam('Gấu áo',loop(a=>window.bustPoint(-134,a)),1.3,piping,true);
    seam('Bo cổ',loop(a=>neckPoint(collar[2],a)),1.85,piping,true);
    seam('Viền cổ',loop(a=>[54*sin(a),297,-109+47*cos(a)]),1.45,piping,true);
    // A08, photo and caption on p. 9 of the equipment album. Patch size and
    // centre spacing were not measured. Geometry shows routing, not live data.
    function rearContacts(){
      const fabric=cloth(0x191e28),edge=cloth(0x343b47);
      const coat=(color,roughness=.63,metalness=.03)=>new T.MeshStandardMaterial({color,roughness,metalness});
      const dark=coat(0x171e26),silver=coat(0xd7e0e5,.38,.42),flex=coat(0xaebeb7);
      const rim=coat(0x8e9692,.67),sensor=coat(0x272d36,.89),amber=coat(0xbb7532,.45,.28);
      // Back-facing points use the same cross-section and folds as the shirt.
      // At the shoulder compensate for the lateral displacement of each fold.
      function rear(x,y,h){
        const sec=section(y);
        let u=x,p;
        for(let j=0;j<3;j++){
          p=sample(y,pi-Math.asin(u/sec[0]),sec);
          if(Math.abs(p[0]-x)<.01)break;
          u+=x-p[0];
        }
        return [x,y,p[2]-h];
      }
      // Bend each part in place. Recalculate normals after forming the curved
      // textile, rather than leaving a flat rectangle spanning the back.
      function form(geo,mat,name,point){
        const pos=geo.attributes.position;
        for(let j=0;j<pos.count;j++)pos.setXYZ(j,...point(pos.getX(j),pos.getY(j),pos.getZ(j)));
        geo.computeVertexNormals();
        return put(geo,mat,name);
      }
      const stations=[
        ['trên',190,-.15,[0xb17aff,0x7042c4],[[69,181.5],[76,186],[79,200],[83,219],[102,235]]],
        ['giữa',146,.09,[0x38c9bd,0x4497c1],[[71,155],[82,166],[85,185],[88,211],[104,232]]],
        ['dưới',102,.36,[0xeeeede,0x18222f],[[71,135],[82,149],[90,172],[94,204],[106,229]]]
      ];
      for(const [zone,y0,theta,colors,route] of stations){
        const local=(x,y,h)=>rear(x,y0+y,h);
        const label='lưng '+zone;
        form(new T.BoxGeometry(39,32,2.6,12,10,1),fabric,'Miếng nền đen '+label,(x,y,z)=>{
          const round=ramp(15,19.5,Math.abs(x))*ramp(12,16,Math.abs(y));
          const lip=Math.min(19.5-Math.abs(x),16-Math.abs(y));
          return local(x-Math.sign(x)*round,y-Math.sign(y)*round,1.02-z-.36*gauss(lip/1.75));
        });
        // Follow the selvedge with an inset bound edge, leaving the pad soft.
        const border=[];
        for(let j=0;j<4;j++){
          const a=pi*j/2;
          for(let k=0;k<6;k++){
            const b=a+k*pi/10;
            border.push(local((j===0||j===3?15:-15)+2.6*cos(b),(j<2?11.5:-11.5)+2.6*sin(b),2.29));
          }
        }
        seam('Viền vải '+label,border,.36,edge,true);
        const tongue=(x,y,h)=>{
          const u=x*cos(theta)-y*sin(theta),v=x*sin(theta)+y*cos(theta);
          return local(u,v,h-1.33*ramp(16,30,u));
        };
        const strip=(x,y,h,w,d,t,m,n)=>form(new T.BoxGeometry(w,d,t,8,1,1),m,n+' '+label,
          (a,b,c)=>tongue(x+a,y+b,h-c));
        strip(24,0,2.88,41,6.6,1.12,flex,'Đuôi màng cảm biến');
        for(const s of [-1,1])strip(25,s*1.48,3.47,38,.87,.15,silver,'Đường dẫn trên màng');
        for(const [radius,h,t,mat,name] of [[9.2,3.1,1.6,rim,'Vành FSR'],[8.2,4.08,.56,sensor,'Mặt chạm']]){
          form(new T.CylinderGeometry(radius,radius,t,36),mat,name+' '+label,(x,y,z)=>local(x,z,h+y));
        }
        strip(44,0,3,8,6.55,3.22,amber,'Bọc mối nối');
        strip(52,0,3,10,5.8,3.64,dark,'Ống co cách điện');
        // Each pair follows its own path. It disappears beneath the shoulder
        // strap, the last visible section in A08. No inferred board pinout.
        for(const side of [-1,1]){
          const points=[tongue(55,side*1.17,3),tongue(60,side*1.17,3)];
          route.forEach(([x,y],i)=>{
            const turn=ramp(0,2,i);
            points.push(rear(x-side*turn*1.17,y+side*(1-turn)*1.17,1.26+.53*sin(pi*i/4)));
          });
          // Project intermediate samples too. A long chord can otherwise
          // cut through the curved shoulder even when both ends touch it.
          const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
          const curve=new T.CatmullRomCurve3(path.getPoints(24).map(p=>{
            p.z=Math.min(p.z,rear(p.x,p.y,1.21)[2]);return p;
          }));
          put(new T.TubeGeometry(curve,44,1.04,7,false),coat(colors[(side+1)/2]),'Dây tín hiệu '+label);
        }
      }
    }
    rearContacts();
    g.add(window.trainingHead(T));
    window.trainingLimbs(T,g);
    return g;
  };
})();
