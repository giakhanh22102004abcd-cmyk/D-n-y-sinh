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
 // Use the same projected anchors as the parts, and reserve the middle
 // column for the six cable captions. There is no text over a plug or thread.
 function tray(w,h,camera,pieces,project,nov){
   let n=0;
   const at=(x,y,z=0)=>{
     point.set(x,y,z).project(camera);
     return {x:(1+point.x)*w/2,y:(1-point.y)*h/2};
   };
   const scale=Math.abs(at(0,1).y-at(0,0).y);
   wrap.hidden=false;
   function tag(label,kind,go){
     const s=slot(n++),{b,line,dot}=s;
     b.className=kind;b.hidden=false;b.textContent=label;b.disabled=!go;s.action=go;
     b.style.color='';line.style.display=dot.style.display='none';
     return s;
   }
   const mid=(s,x,y)=>{
     const b=s.b;b.style.left=Math.max(1,Math.min(w-b.offsetWidth-1,x-b.offsetWidth/2))+'px';b.style.top=y+'px';
   };
   const rule=({line,dot},p,d,color)=>{
     line.style.display=dot.style.display='';line.style.stroke=dot.style.fill=color;
     dot.setAttribute('cx',p.x);dot.setAttribute('cy',p.y);
     line.setAttribute('d',d+' L'+p.x+','+p.y);
   };
   function end(){
     for(let i=n;i<pool.length;i++){const s=pool[i];s.b.hidden=true;s.line.style.display=s.dot.style.display='none'}
     return true
   }
   const part=(i,j=-1)=>()=>window.M1Detail.open(i,j);
   if(w<655||scale<.70){
     if(w<262||h<180)return false;
     const top=at(0,279).y-9;
     const targets=[['Cụm ép',0,260,part(1)],['Dây mạch',211,261,()=>onBranch(6)],['Hộp máy',437,235,part(6)]];
     for(const [title,x,y,go] of targets){
       const p=at(x,y),s=tag(title,'overviewKey',go);
       mid(s,p.x,top);rule(s,p,'M'+p.x+','+(top+10),'#b5f9ff')
     }
     const bottom=at(0,-72).y+18;
     if(bottom<h-(w<540?55:21)&&w>=286){
       const row=[['Ốc và vít',part(1,5)],['Cáp dẹt · IDC',()=>onBranch(3)],['Dây TFT',()=>onBranch(4)]];
       row.forEach(([t,go],i)=>mid(tag(t,'jumpKey',go),(w-(w>=540?44:0))*(i+.5)/3,bottom))
     }
     return end()
   }
   const items=[];
   function target(label,rig,match,action,side='left',small=false){
     const hits=pieces.filter(p=>p.m.visible&&p.rig===rig&&p.branch===undefined&&(!match||match.test(p.m.name))).map(project);
     if(!hits.length)return;
     const west=side==='left',anchor=hits.reduce((a,b)=>(west?a.x<b.x:a.x>b.x)?a:b);
     const s=tag(label,'rackKey '+side+(small?' minor':''),action);
     items.push({s,anchor,west})
   }
   target('FSR','fsr',/^Màng FSR/,part(4));
   target('Đai ốc','nut',/^Đai ốc/,part(1,5),'left',true);
   target('Vòng đệm','washer',/^Vòng đệm/,part(1,4),'left',true);
   target('Tấm ép','plate',/^Tấm ép/,part(3));
   target('Vít giữ dầm','upperScrew',/^Vít giữ dầm/,part(2,2),'left',true);
   target('Gối đo','beams',/^Cảm biến lực F/,part(2));
   target('Ngàm','guides',/^Ngàm|^Vai ngàm|^Lá uốn/,part(1));
   target('Ống chặn','guides',/^Ống chặn/,part(1,3),'left',true);
   target('Đế và đai','base',/^Đế mica/,part(0));
   target('Bu lông'+(nov?' M5':''),'stud',/^Đầu bu lông/,part(1,2),'left',true);
   for(const [rig,name,i,j] of [['reader','Mạch đọc',5,-1],['lid','Màn TFT',6,3],['pcb','Bo điều khiển',6,0],['case','Vỏ hộp',6,1]]){
     target(name,rig,null,part(i,j),'right')
   }
   for(const west of [true,false]){
     const column=items.filter(p=>p.west===west).sort((a,b)=>a.anchor.y-b.anchor.y);
     const gap=Math.min(33,Math.max(19,scale*18.5)),pad=15;
     const edge=west?at(-80,0).x:at(528,0).x+12;
     let last=pad-gap;
     for(const [j,{s,anchor:p}] of column.entries()){
       const b=s.b,bw=b.offsetWidth;
       const left=west?Math.max(4,edge-bw):Math.min(w-55-bw,edge);
       const ty=Math.max(last+gap,Math.min(h-pad-gap*(column.length-1-j),p.y));
       last=ty;b.style.left=left+'px';b.style.top=ty+'px';
       const x=west?left+bw+2:left-3;
       // End the line at the visible rim of wide plates.
       if(west&&/^(Tấm ép|Đế và đai)$/.test(b.textContent))p.x=at(-64,0,0).x;
       const elbow=x+(p.x-x)*.42;
       rule(s,p,'M'+x+','+ty+' H'+elbow,west?'#ffe2a6':'#adf3ff');
     }
   }
   const names=['Dây FSR','Dây bo quán tính','Dây gối đo','Cáp dẹt · Giắc IDC · Bo nối','Bó dây màn hình TFT','Dây nối bo'];
   const levels=[287,231,182,101,44,-10];
   for(let j=0;j<names.length;j++){
     const s=tag(names[j],'wireKey',()=>onBranch(j)),p=at(211,levels[j]);
     s.b.style.setProperty('--rack-font',Math.min(16,Math.max(10,12.5*scale))+'px');
     mid(s,p.x,p.y);
     if(j===3){
       const dst=at(211,81);
       rule(s,dst,'M'+p.x+','+(p.y+s.b.offsetHeight/2),'#85f8dc')
     }
   }
   return end()
 }
 function idc(w,h,camera){
   let n=0;
   const defs=[['Cáp dẹt',144,69,-1,.18],['Giắc IDC',190,71,1,.28],['Bo nối',211,71,-1,.50],['Giắc IDC',232,71,1,.72],['Cáp dẹt',276,69,-1,.82]];
   wrap.hidden=false;
   for(const [label,x,y,d,f] of defs){
     point.set(x,y,0).project(camera);
     const px=(point.x+1)*w/2,py=(1-point.y)*h/2;
     if(px<0||px>w)continue;
     const s=slot(n++),{b,line,dot}=s;
     s.action=null;b.disabled=true;b.className='idcKey';b.hidden=false;b.textContent=label;
     const cx=(w-(w<540?42:65))*f,cy=py+Math.min(h*.33,Math.max(56,w*.11))*d;
     b.style.color=d>0?'#ffe2a6':'#b5f9ff';b.style.top=cy+'px';b.style.left=(cx-b.offsetWidth/2)+'px';
     dot.setAttribute('cx',px);dot.setAttribute('cy',py);
     line.style.display=dot.style.display='';line.style.stroke=dot.style.fill=b.style.color;
     line.setAttribute('d','M'+cx+','+(cy-d*b.offsetHeight/2)+' L'+px+','+py)
   }
   for(let i=n;i<pool.length;i++){pool[i].b.hidden=true;pool[i].dot.style.display=pool[i].line.style.display='none'}
 }
 function draw({w,h,camera,pieces,isolated,nov,wire,selected,split,ready,zoom,front}){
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
   if(wire===3&&front&&zoom<1.18)return idc(w,h,camera);
   if(wire<0&&isolated<0&&ready&&front&&zoom<=1.05)return tray(w,h,camera,pieces,project,nov);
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
       b.className='';b.hidden=false;b.textContent=p.label;s.action=p.action;b.disabled=!p.action;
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
