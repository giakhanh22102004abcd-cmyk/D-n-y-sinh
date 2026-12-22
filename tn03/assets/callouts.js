// Project anchors from the same meshes used for picking. Labels sit outside the
// assembly. The short names are for the viewport only; the panel keeps full names.
window.M1Callouts=function(T,axis,onBranch){
 const names=[
  ['Đế mica','Lớp đệm','Đai dệt','Khóa đai','Chân ngàm'],
  ['Ngàm','Vít giữ','Bu lông','Ống chặn','Vòng đệm','Đai ốc'],
  ['Dầm trái','Dầm phải','Gối đỡ','Điện trở','Đầu dây'],
  ['Mặt mica','Bệ đỡ','Giá FSR','Trụ đỡ','Vít giữ'],
  ['Mặt chạm','Điện cực','Đuôi màng','Đầu nối'],
  ['Bo đọc','HX711','Dây dầm','Dây FSR','Bo phụ','Cáp dẹt','Cách điện','Còi báo'],
  ['ESP32-S3','Vỏ và bo','USB','Màn TFT','Dây TFT','Bo nối','Cáp hộp','Áp suất']
 ];
 // Ignore text plates and mounting screws when there is a physical body to point to.
 const preferred=[
   ['Đế mica','Đệm đế','Đai dệt','Khóa cài','Chân ngàm'],
   ['Ngàm dẫn','Vít lục giác','Đầu bu lông','Ống chặn','Vòng đệm','Đai ốc'],
   ['Cảm biến lực F1','Cảm biến lực F2','Gối cố định','Lưới điện trở','Lối ra'],
   ['Tấm ép','Bệ cảm biến','Giá đỡ FSR','Trụ đỡ','Vít giữ bệ'],
   ['Màng FSR','Điện cực','Đuôi FSR','Đầu nối FSR'],
   ['Mạch đọc','IC đọc tín hiệu','Dây tín hiệu','Dây nối FSR','Bo quán tính','Cáp dẹt','Băng cách','Mặt còi'],
   ['Vỏ chắn nhiễu','Thành hộp','Cổng USB','Màn hình TFT','Bó dây bọc đen','Mạch nối cáp','Giắc cáp','Cổng dẫn áp suất']
 ];
 const wires=['Dây FSR','Bo phụ','Gối đo','Cáp dẹt','Màn TFT','Dây bo'];
 const pairs=[['FSR 1','FSR 2'],['Bo phụ','Đầu nối'],['Gối đo 1','Gối đo 2'],['Cáp dẹt','Bo nối','Cáp dẹt'],['Đầu nối','Vỏ bọc','Đầu nối'],['HX711','Giắc cáp','Áp suất']];
 const svgNS='http://www.w3.org/2000/svg',wrap=document.createElement('div');
 const paths=document.createElementNS(svgNS,'svg');
 paths.setAttribute('aria-hidden','true');wrap.className='partKeys';wrap.append(paths);axis.append(wrap);
 const pool=[];
 const point=new T.Vector3();
 function slot(i){
   if(pool[i])return pool[i];
   const b=document.createElement('button'),line=document.createElementNS(svgNS,'path'),dot=document.createElementNS(svgNS,'circle');
   dot.setAttribute('r','2.6');paths.append(line,dot);wrap.append(b);
   b.type='button';b.addEventListener('click',()=>pool[i].action?.());
   return pool[i]={b,line,dot}
 }
 function clear(){wrap.hidden=true}
 function draw({w,h,camera,pieces,isolated,nov,wire,selected,split,ready,zoom}){
   if(!split&&wire<0&&isolated<0||zoom>1.22)return clear();
   const points=[],project=p=> {
     const {m,baseX,baseY,baseZ,corners}=p;
     point.copy(corners[0]).lerp(corners[7],.5);
     if(m.geometry.type==='TubeGeometry'){
       const {tubularSegments:n,radialSegments:r}=m.geometry.parameters;
       point.fromBufferAttribute(m.geometry.attributes.position,Math.floor(n*.5)*(r+1));
       point.applyMatrix4(m.matrix);
     }else{
       point.x+=m.position.x-baseX;point.y+=m.position.y-baseY;point.z+=m.position.z-baseZ;
     }
     point.project(camera);
     return {x:(point.x+1)*w/2,y:(1-point.y)*h/2,z:point.z}
   };
   const compact=w<520,side=compact?75:Math.min(135,w*.21);
   const button=(label,p,j,action,west)=>points.push({label,...p,j,action,west:west??(p.x<w*.5)});
   const overview=split&&w<810&&wire<0&&isolated<0;
   if(overview){
      if(w<270||h<168)return clear();
      const d=[['Cụm ép',0,263,()=>document.querySelector('#stage [data-parts-index]')?.click()],['Dây mạch',210,266,ready?()=>onBranch(6):null],['Hộp máy',437,ready?245:199,()=>window.M1Detail.open(6)]];
      for(const [label,x,y,action] of d){
        point.set(x,y,0).project(camera);
        const u=(1+point.x)*w/2;
        if(u<24||u>w-29||points.some(p=>Math.abs(p.x-u)<68))continue;
        button(label,{x:u,y:(1-point.y)*h/2-9},points.length,action,points.length!==1)
      }
   }else if(wire>=0){
     const add=(label,x,y,j,west,go)=>{
       point.set(x,y+window.M1Motion.rowOffset(wire===6?j:wire),0).project(camera);
       button(label,{x:(1+point.x)*w/2,y:(1-point.y)*h/2},j,go,west)
     };
     if(wire===6){
       const rows=[[115,243],[294,193],[115,143],[314,89],[112,35],[305,-19]];
       rows.forEach(([x,y],i)=>add(wires[i],x,y,i,i%2===0,()=>onBranch(i)));
     }else{
       const coords=[[[117,252],[302,234]],[[130,193],[292,193]],[[117,153],[302,133]],[[109,89],[211,89],[312,89]],[[114,35],[210,26],[308,35]],[[120,-19],[303,-19],[211,-51]]];
       coords[wire].forEach(([x,y],i)=>{
         if(wire===5&&i===2&&!nov)return;
         add(pairs[wire][i],x,y,i,x<=210,null)
       })
     }
   }else if(isolated>=0){
     const list=window.M1_DETAILS?.[isolated]||[];
     for(let j=0;j<list.length;j++){
       const item=list[j];if(!item[nov?'nov':'dec']||selected>=0&&selected!==j)continue;
       const re=new RegExp(item.match,'i');
       const matches=pieces.filter(p=>p.i===isolated&&p.m.visible&&re.test(p.m.name));
       const chosen=matches.filter(p=>p.m.name.startsWith(preferred[isolated][j]));
       const marks=(chosen.length?chosen:matches).map(project);
       if(!marks.length)continue;
       const cost=p=>points.reduce((v,q)=>v+Math.max(0,34-Math.hypot(p.x-q.x,p.y-q.y)),0)+p.z*65;
       marks.sort((a,b)=>cost(a)-cost(b));
       button(names[isolated][j],marks[0],j,()=>document.querySelector('.detailPicks [data-piece="'+j+'"]')?.click());
     }
   }else if(split){
     // A separated controller has three independent assemblies. Do not draw
     // a single line to the empty space between its display and its case.
     for(const [rig,name,i] of [['reader','Mạch đọc',5],['lid','Màn TFT',6],['pcb','Bo điều khiển',6],['case','Vỏ hộp',6]]){
       if(!ready&&rig==='reader')continue;
       const marks=pieces.filter(p=>p.rig===rig&&p.branch===undefined).map(project);
       if(!marks.length)continue;
       const a=marks.reduce((p,q)=>p.x>q.x?p:q),ys=marks.map(p=>p.y);
       const anchor={x:a.x,y:(Math.max(...ys)+Math.min(...ys))/2};
       if(anchor.x<w*.52||anchor.x>w-133)continue;
       button(name,anchor,i,()=>window.M1Detail.open(i),false);
     }
   }
   wrap.hidden=false;
   let n=0;
   const right=w-(compact?44:58),lim=wire>=0&&wire<6;
   const edge=split&&!overview&&wire<0?Math.min(right-1,Math.max(...points.map(p=>p.x))+24):0;
   const step=Math.min(compact?28:36,(h-20)/Math.max(2,points.length-1));
   const pad=compact?13:18;
   // When a small component has all its anchors on one side, balance the
   // columns by moving the most central points to the other margin.
   if(isolated>=0&&points.length>2){
     const sorted=[...points].sort((a,b)=>a.x-b.x);
     sorted.forEach((p,j)=>p.west=j<Math.ceil(sorted.length/2));
   }
   for(const west of [true,false]){
     const column=points.filter(p=>p.west===west).sort((a,b)=>a.y-b.y);
     let prev=pad-step;
     for(const [ix,p] of column.entries()){
       if(p.y<-2||p.y>h+2||p.x<0||p.x>w)continue;
       const s=slot(n++),{b,line,dot}=s;
       b.hidden=false;b.textContent=p.label;s.action=p.action;b.disabled=!p.action;
       const color=west?'#ffe6af':'#b8f5ff';
       b.style.color=color;line.style.stroke=dot.style.fill=color;
       dot.setAttribute('cx',p.x);dot.setAttribute('cy',p.y);
       line.style.display=dot.style.display='';
       const offset=lim?(ix%2?1:-1)*Math.min(97,h*.28):0;
       const y=overview?Math.max(14,Math.min(...points.map(q=>q.y))-29):Math.min(h-pad-step*(column.length-ix-1),Math.max(prev+step,p.y+offset));prev=y;
       let x=west?side:right-side;
       if(edge)x=Math.min(right-b.offsetWidth-1,edge);
       const l=overview?Math.max(2,Math.min(w-b.offsetWidth-4,p.x-b.offsetWidth/2)):west?Math.max(3,x-b.offsetWidth):Math.min(right-b.offsetWidth,x);
       b.style.top=y+'px';b.style.left=l+'px';
       const x1=lim&&compact?l+b.offsetWidth/2:west?l+b.offsetWidth+4:l-4;
       if(lim&&compact){line.setAttribute('d','M'+x1+','+(y+(y<p.y?10:-10))+' L'+p.x+','+p.y);continue}
       const elbow=x1+(p.x-x1)*.42;
       if(overview){line.setAttribute('d','M'+p.x+','+(y+11)+' V'+p.y);continue}
       line.setAttribute('d','M'+x1+','+y+' H'+elbow+' L'+p.x+','+p.y);
     }
   }
   for(let i=n;i<pool.length;i++){pool[i].b.hidden=true;pool[i].dot.style.display=pool[i].line.style.display='none'}
 }
 return {draw,clear}
};
