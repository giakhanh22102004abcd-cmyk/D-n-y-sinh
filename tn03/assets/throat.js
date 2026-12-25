// Orientation and nomenclature follow the median and internal views of the
// pharynx in Netter 6. Coordinates belong to the manikin, in arbitrary units.
(()=>{
 'use strict';
 // The anatomy belongs only to this viewer. Pressing the measuring
 // plate cannot change this cross-section or move the object.
 function anatomyModel(T,models){
 const {scene}=models,pi=Math.PI;
 const mat=(color,roughness=.5,metalness=.035)=>new T.MeshStandardMaterial({color,roughness,metalness});
 // Reuse the scan's closed boundary around the lips. The open pose replaces
 // everything inside this edge loop, so no second set of lips or tube can
 // intersect the face. The rest pose keeps its original mesh and normals.
 let face;
 models.bust.traverse(m=>{if(m.name==='Khuôn mặt và vành tai')face=m});
 function fitFace(mesh){
  const {geometry,material}=mesh,rest=geometry.attributes.position;
  // One complete loop on the 4,372-vertex hm08 head in head.js, clockwise
  // from the philtrum. The chin rotates down and back into the neck.
  const edge=[1787,3921,3922,3923,3924,3941,3920,2594,2597,2598,3579,2599,2600,3542,2619,2620,2621,2694,2700,491,
    485,479,401,400,399,1392,380,379,1429,378,377,374,1786,1808,1791,1790,1789,1788];
  if(rest.count!==4372||!geometry.index)return;
  const idx=geometry.index.array,neighbors=Array.from({length:rest.count},()=>[]);
  for(let k=0;k<idx.length;k+=3){
   const a=idx[k],b=idx[k+1],c=idx[k+2];
   neighbors[a].push(b,c);neighbors[b].push(a,c);neighbors[c].push(a,b)
  }
  const seam=new Set(edge),remove=new Set([474]);
  for(const i of remove)for(const j of neighbors[i])if(!seam.has(j))remove.add(j);
  if(remove.size!==722)return;
  const shell=[],lips=[],lining=[],throat=[];
  for(let k=0;k<idx.length;k+=3){
   const a=idx[k],b=idx[k+1],c=idx[k+2];
   if(!remove.has(a)&&!remove.has(b)&&!remove.has(c))shell.push(a,b,c)
  }
  const p=Array.from(rest.array);
  for(let k=0;k<p.length;k+=3){
   const x=p[k],y=p[k+1],z=p[k+2];
   if(z<=-86||y>=390||y<285)continue;
   const blend=Math.min(1,Math.max(0,(y-285)/21),Math.max(0,(z+86)/77));
   const jaw=17*blend*blend*(3-2*blend)*Math.exp(-((x/49)**4))/(1+Math.exp((y-355)/4));
   p[k+1]-=jaw;p[k+2]-=jaw*.17;
  }
  // Follow the cheek contour on both sides. The upper and lower lips are
  // different depths. The inner shell tapers to a closed, recessed cavity.
  let outer=edge;
  function loop(out,w,h,top,bottom,bend,center,soft){
   const ids=edge.map((j,i)=>{
    const theta=Math.atan2(p[3*j]/28,(p[3*j+1]-346)/23);
    const a=theta*.66+Math.sign(theta)*Math.min(i,edge.length-i)*pi/19*.34;
    const x=Math.sin(a),y=Math.cos(a);
    const arch=soft*Math.max(0,y)*Math.exp(-((x/.22)**2));
    const z=(top+bottom)/2+(top-bottom)/2*y-bend*x*x;
    return p.push(w*x, center+h*y*(1-.105*x*x)-arch,z)/3-1
   });
   for(let i=0;i<ids.length;i++){
    const j=(i+1)%ids.length;
    out.push(outer[j],outer[i],ids[i],outer[j],ids[i],ids[j]);
   }
   outer=ids
  }
  loop(shell,25.4,19.8,21.8,13.2,10.8,346.1,1.6);
  loop(shell,22.9,17.9,23.4,15.9,11.0,346.6,1.8);
  loop(lips,21.4,16.9,24.1,17.0,11.2,346.8,1.6);
  loop(lips,19.4,15.1,23.8,17.3,10.4,346.9,1.3);
  loop(lips,18.4,13.7,21.6,16.2,9.7,347.0,.7);
  loop(lining,18.2,13.2,17.5,13.8,8.4,347.0,.4);
  loop(lining,18.6,13.4,12.1,9.5,7.6,346.1,.2);
  loop(throat,19.6,14.6,5.5,3.6,5.2,345,0);
  loop(throat,19.0,14.6,-5,-6,4.2,343,0);
  loop(throat,15.0,11.2,-17,-18,2.2,341,0);
  const back=p.push(0,340,-23)/3-1;
  outer.forEach((a,i)=>throat.push(outer[(i+1)%outer.length],a,back));
  const g=geometry.clone();
  g.clearGroups();g.deleteAttribute('normal');
  g.setAttribute('position',new rest.constructor(new Float32Array(p),3));
  g.setIndex(shell.concat(lips,lining,throat));
  let start=0;
  [shell,lips,lining,throat].forEach((row,i)=>{g.addGroup(start,row.length,i);start+=row.length});
  g.computeVertexNormals();
  const skin=material[0].clone(),mouth=material[1].clone();skin.color.set(0xe5bd97);skin.emissive?.set(0x553523);mouth.color.set(0xac6b59);
  const opened=new T.Mesh(g,[skin,mouth,mat(0x632d30,.93),mat(0x452027,1)]);
  opened.name=mesh.name;opened.castShadow=opened.receiveShadow=true;
  opened.visible=false;mesh.parent.add(opened);
  return opened
 }
 const opened=face&&fitFace(face);
 const head=models.bust.children.find(obj=>obj.openMouth);
 function airway(visible,t){
  // The neutral scan has closed lips. Use its existing jaw offsets while
  // swallowing and reserve the separate open shell for the obstruction.
  if(head){
   const smooth=x=>{const u=Math.min(1,Math.max(0,x));return u*u*(3-2*u)};
   const close=smooth((t*30-427)/51)*(1-smooth((t*30-1002)/26));
   const swallow=visible&&t<37;
   head.openMouth(swallow ? .81*(1-close) : 0);
   if(swallow)visible=false
  }
  if(!opened)return;
  face.visible=!visible;opened.visible=visible
 }
 const ease=a=>{a=Math.min(1,Math.max(0,a));return a*a*a*(10+a*(-15+6*a))};
 // The cutaway uses the same world coordinates and camera as the shell. Its
 // isolated depth buffer lets the cartilage occlude itself through the shirt.
 const V=T.Vector3,cut=new T.Group(),v=(x,y,z)=>new V(x,y,z);
 cut.name='Đường thở · Lớp giải phẫu minh họa';scene.add(cut);
 models.airwayView=cut;
 models.orientAirway=cam=>{
  if(clinicalObjects)clinicalObjects.relief.scale.x=cam.position.x>0?1:-1
 };
 let clinicalObjects;
// Same sagittal meshes and material as the 15-point plate and films.
function sectionMaterial(rough){
 const m=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
 m.onBeforeCompile=shader=>{
  shader.uniforms.sectionR={value:rough};
  shader.vertexShader=`varying vec3 sectionP,sectionN,sectionDye;
void main(){
 sectionP=position;
 sectionN=normal;
 sectionDye=color;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
  shader.fragmentShader=`varying vec3 sectionP,sectionN,sectionDye;
uniform float sectionR;
float anatomyHash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float noise2(vec2 p){
 vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(anatomyHash(i),anatomyHash(i+vec2(1,0)),f.x),mix(anatomyHash(i+vec2(0,1)),anatomyHash(i+1.),f.x),f.y);
}

void main(){
 vec3 world=sectionP;
 vec3 n=normalize(sectionN)*(gl_FrontFacing?1.:-1.);
 vec3 tint=sectionDye, v=vec3(1.,0.,0.);
 vec3 sun=normalize(vec3(.73,1.,.63));
 float m=.0,r=sectionR;
 float nl=max(dot(n,sun),0.), facing=max(dot(n,v),0.);
 float rim=pow(1.-facing,3.);
 float key=1.;
 vec3 h=normalize(v+sun);
 vec3 fill=normalize(vec3(.76,.46,.52)),edge=normalize(vec3(.2,.6,-.77));
 float fd=max(dot(n,fill),0.),back=max(dot(n,edge),0.);
 vec3 irr=vec3(.43,.50,.60)+vec3(.14,.14,.15)*n.y+vec3(1.06,.97,.88)*nl*key+
 vec3(.29,.32,.39)*fd+vec3(.38,.41,.49)*back;
 float shine=max(.0,dot(h,n));
 vec3 result=tint*irr*(1.-.32*m);
 vec3 f0=mix(vec3(.042),tint,m);
 vec3 refl=reflect(-v,n);
 result+=f0*(.28*(1.-r)+(.34+2.*m+1.7*(1.-r))*pow(shine,10.+160.*pow(1.-r,2.))*key
 +.38*pow(max(dot(normalize(v+fill),n),0.),18.)*(1.-.75*r));
 result+=vec3(.56,.77,.97)*(.06+.14*back)*rim*(1.-r*.58);
 result+=m*mix(vec3(.055,.074,.095),vec3(.5,.66,.77),smoothstep(-.17,.33,refl.y));
 
 result=max(result,vec3(0.));
 vec3 hi=max(vec3(0.),result-.74);
 result=min(result,vec3(.74))+.26*(1.-exp(-hi*3.846));
 float x=225.-world.z*3.,y=1305.-world.y*3.,z=world.x*3.;
 vec2 xy=vec2(x,y);
 bool obj=z>44.;
 // Soft lateral cut plane following the nasal root, mandible, and collar.
 float roofBlend=1.-smoothstep(174.,220.,y);
 float edgeX=160.+29.*smoothstep(242.,335.,y)+118.*smoothstep(348.,399.,y)+55.*smoothstep(407.,486.,y);
 float lowerLeft=smoothstep(edgeX-14.,edgeX+max(25.,60.-.084*y),x);
 float upperLeft=smoothstep(147.,241.,x)*smoothstep(186.-.58*(x-144.)-45.,191.-.58*(x-144.)+5.,y);
 float fadeL=mix(lowerLeft,upperLeft,roofBlend)*smoothstep(155.,222.,x);
 float lips=(1.-smoothstep(308.,353.,y))*smoothstep(204.,230.,y)*(1.-smoothstep(177.,230.,x));
 fadeL=mix(fadeL,smoothstep(169.,227.,x),lips);
 // The upper limit coincides with the oral roof. Display only the outside skin above it.
 float roof=162.0+.00119*(x-305.)*(x-305.);
 float start=mix(roof,170.+.050*(x-405.),smoothstep(339.,419.,x));
 float fadeT=smoothstep(start-6.,start+14.,y);
 if(z>10.&&x<499.)fadeT=smoothstep(144.,155.,y);
 float fadeR=1.-smoothstep(505.+.023*y,548.+.052*y,x);
 // Feather the outer plane through the body of the mandible into the chin.
 float sublingual=smoothstep(263.,303.,y)*(1.-smoothstep(366.,409.,y));
 float diagonal=x+15.*sin(.086*y+.011*x);
 float chinFold=smoothstep(307.,353.,y);
 fadeL*=mix(1.,smoothstep(202.,305.,x+9.-8.*sin(y*.07)),.952*sublingual);
 fadeL*=1.-.94*smoothstep(329.+.115*(x-244.),366.+.09*(x-244.),y)*(1.-smoothstep(371.,396.,y))
                *(1.-smoothstep(224.,352.,diagonal));
 // Bring the beige cut plane up to the curved floor, leaving the deeper fibers visible.
 fadeL*=1.-.69*smoothstep(345.,370.,y)*(1.-smoothstep(377.,410.,y))*(1.-smoothstep(259.,339.,x));
 float edgeM=217.+45.*smoothstep(279.,346.,y)+24.*smoothstep(347.,381.,y);
 float anterior=1.-smoothstep(297.,359.,x);
 float front=smoothstep(edgeM-27.,edgeM+42.,x);
 fadeL*=mix(1.,front,smoothstep(273.,330.,y)*(1.-smoothstep(367.,396.,y))*.91);
 float halo=1.-smoothstep(314.,343.,x);
 fadeL*=1.-.42*smoothstep(327.,356.,y)*(1.-smoothstep(375.,398.,y))*halo;
  // Submental profile and the rounded greater part of the hyoid.
 float chinLine=336.+.08*(x-239.)+.7*sin(.15*x);
 float attachment=(1.-smoothstep(300.,313.,x))*smoothstep(221.,258.,x)*.45*(1.-smoothstep(chinLine-5.,chinLine+11.,y))*smoothstep(305.,330.,y);
 fadeL=mix(fadeL,.84,attachment);
 fadeL=mix(fadeL,.97,smoothstep(300.,319.,x)*smoothstep(346.,358.,y)*(1.-smoothstep(365.,378.,y))*(1.-smoothstep(339.,349.,x)));
 if(z>29.8 && z<35.7)fadeL*=1.-.32*smoothstep(334.,350.,y)*(1.-smoothstep(289.,323.,x));
 float stripCenter=333.-.21*(x-242.);
 float origin=exp(-pow(abs((y-stripCenter-5.)/16.),2.))*smoothstep(219.,258.,x)*(1.-smoothstep(295.,337.,x));
 float rootTill=smoothstep(223.,256.,x)*(1.-smoothstep(270.,305.,x))*smoothstep(302.,328.,y)*(1.-smoothstep(337.,350.,y));
 fadeL=mix(fadeL,.98,max(.76*rootTill,.87*origin));
 float mandibular=(1.-smoothstep(.0001,.0005,abs(r-.687)));
 if(mandibular>.5){
   float lm=207.+.15*(y-320.);
   float ant=smoothstep(lm-8.,lm+22.,x);
   float below=1.-smoothstep(336.,362.,y);
   float tip=smoothstep(298.,323.,y);
   float chinMix=ant*below*tip;
   fadeL=mix(fadeL,.92,chinMix);
 }
 if(abs(r-.675)<.001)fadeL=1.;
 // A continuous profile anterior to the muscular cut.
 float lipMaterial=1.-smoothstep(.0001,.0004,abs(r-.681));
 float soften=(1.-smoothstep(198.,287.,x))*smoothstep(226.,284.,y)*(1.-smoothstep(360.,390.,y));
 fadeL*=1.-.78*soften;
 if(abs(r-.254)<.0005)fadeL=max(fadeL,smoothstep(197.,248.,x));
 if(z>26.&&y>322.&&x<339.)fadeL*=1.-.50*smoothstep(329.,353.,y)*(1.-smoothstep(288.,339.,x));
 if(lipMaterial>.5){
    fadeL=smoothstep(274.,281.,y)*(1.-smoothstep(323.,338.,y))*(1.-smoothstep(188.,216.,x));
   fadeL=max(fadeL,(1.-smoothstep(326.,339.,y))*(1.-smoothstep(170.,200.,x)));
 }
 if(mandibular>.5){
    fadeL=.46*smoothstep(184.,235.,x)*(1.-smoothstep(329.,369.,y))*smoothstep(293.,318.,y);
 }
 float cheek=1.-smoothstep(.0001,.0005,abs(r-.698));
 if(cheek>.5){
    float vent=195.+.073*(y-226.);
    float border=1.-smoothstep(vent-8.,vent+20.,x);
    float silhouette=smoothstep(158.,177.,x)*smoothstep(169.,198.,y);
    fadeL=border*silhouette*smoothstep(199.,218.,y)*(1.-smoothstep(279.,292.,y));
    fadeT=1.;
 }
 if(abs(r-.675)<.001){
    fadeL=1.-(1.-smoothstep(294.,353.,x))*(1.-smoothstep(379.,413.,y));
 }
 if(abs(r-.655)<.001){
   fadeT=1.;
 }
 if(x<354.&&y>328.&&y<390.&&abs(r-.675)>.0005&&z<28.){
    fadeL*=smoothstep(245.,333.,x);
 }
 if(abs(r-.675)<.001){
    fadeL=max(fadeL,smoothstep(341.,375.,y)*smoothstep(335.,366.,x));
 }
 float fadeB=1.-smoothstep(565.,711.,y);
 float vignette=fadeL*fadeR*fadeT*fadeB;
 if (z<1.&&x>402.) {
  float c=1.-smoothstep(506.+.02*y,520.+.032*y,x);
  float roofLock=165.+.00095*(x-302.)*(x-302.)-21.*smoothstep(412.,486.,x);
  float bound=172.+.0015*(x-443.)*(x-443.);
  vignette*=c*smoothstep(bound-17.,bound+19.,y);
 }
 if (z<-40.)vignette*=.78*smoothstep(191.,251.,y);
 if (x>440. && z<1.)vignette*=1.-smoothstep(506.+.025*y,541.+.055*y,x);
 float soft=.21*exp(-pow(abs(x-449.)/47.,2.))*smoothstep(374.,520.,y);
 vignette=mix(vignette,1.,soft*fadeB);
 if (z>28.6&&z<33.95&&x<367.&&y>260.) {
  float softInside= (1.-smoothstep(263.,316.,x)) * smoothstep(311.,351.,y);
  vignette*=1.-.09*softInside;
 }
 if(obj)vignette=(y>553.&&z<73.&&x>400.)?fadeB:1.;
 // Depth and sheen of the wet lingual mucosa.
 float mucosa=(1.-smoothstep(.255,.26,r))*smoothstep(.247,.251,r);
 float oralMask=mucosa*smoothstep(205.,245.,x)*(1.-smoothstep(365.,401.,x));
 // Warm wrap lighting, fine soft pores, surface grain and faint mucosal sheen.
 float r1=noise2(xy*.39),r2=noise2(xy*.083),r3=noise2(xy*1.42);
 vec3 tissue=tint*(vec3(.51,.44,.44)+.61*nl+.11*fd+.08*back);
 float shininess=pow(shine,48.)*.128+pow(shine,13.)*.029;
 tissue+=vec3(1.,.82,.62)*shininess*(.85+.3*r1+.5*r2);
 tissue+=vec3(.017,.004,.003)*(1.-facing);
 float grain=.104*(r1-.5)+.083*(r2-.5)+.114*(r3-.5);
 grain*=1.-.55*oralMask;
 float fibrils=.5+.5*sin(.57*y+.15*x+3.*r2);
 tissue*=1.+grain+.022*fibrils;
 if(!obj)result=mix(result,tissue,.94);
 // Preserve continuity through the blind lateral pockets of the pharynx.
 float smoothL=(1.-smoothstep(-17.,-4.,z))*smoothstep(-40.,-31.,z);
 float mixMouth=smoothstep(306.,410.,x)+(1.-smoothstep(230.,315.,x))*.5;
 vec3 deepTone=mix(vec3(.118,.019,.015),vec3(.359,.085,.027),smoothstep(319.,459.,x));
 deepTone*=.83+.14*sin(.057*x+.01*y)+.08*cos(.046*y-.027*x)+grain;
 deepTone*=1.-.30*smoothstep(451.,496.,x);
 result=mix(result,deepTone,smoothL*smoothstep(127.,193.,y)*(1.-smoothstep(310.,382.,y))*.95);
 if(x<479.&&y<200.&&z<0.)result=mix(result,vec3(.36,.101,.050)*(1.+grain),.71*(1.-smoothstep(-10.,-4.,z))*smoothstep(302.,425.,x)*(1.-smoothstep(160.,199.,y)));
 // Fine highlights and fine-scale relief at the root of the tongue
 if(x>218.&&x<445.&&y>190.&&y<364.&&z>18.&&z<32.){
 float r=smoothstep(18.,23.,z)*(1.-smoothstep(29.,32.,z));
 result*=1.+r*(.018*sin(.91*x-.46*y+4.*r2)+.021*sin(.99*x+.2*y+5.*r2));
 }
 if(!obj){
  // Darken lateral recesses behind the section. Preserve white cartilage highlights.
  float recess=(1.-smoothstep(-17.,9.,z))*smoothstep(164.,196.,y)*(1.-smoothstep(358.,442.,y));
  result*=1.-.30*recess;
  float spec=smoothstep(.934,1.,shine)*smoothstep(10.,28.,z);
  result+=vec3(.24,.169,.117)*spec*(.78+.34*r3);
  result*=vec3(1.015,.979,.915);
  float micro=1.8*(r1-.5)+.67*(r3-.5);
  float ridge=(.43+.57*abs(n.y))*(1.-facing);
  result*=1.-.24*ridge;
  result+=vec3(.045,.012,.002)*ridge*micro;
  float wallShade=exp(-pow(abs(x-489.-.048*(y-220.))/14.,2.))*(1.-smoothstep(410.,491.,y));
  result*=1.-.22*wallShade;
  if(y>352. && x>451.){
    float es=exp(-pow((abs(x-(493.+.10*(y-500.)))/13.),2.));
    result*=1.-.26*es;
  }
  if(z>26.&&y>188.&&y<377.&&x>191.&&x<421.){
    float tongue=.5+.5*sin(x*.14+y*.01+1.45*r2);
    result*=1.+.045*tongue+.026*micro;
  }
  if(oralMask>.0){
   float glint=(.046*pow(shine,41.)+.11*pow(shine,163.))*(.95+.14*(r3-.5));
   float top=pow(max(0.,dot(n,normalize(vec3(1.,.19,.09)))),44.);
   float dorsal=smoothstep(192.,248.,y)*(1.-smoothstep(246.,284.,y));
   result*=1.-.2*dorsal*(1.-smoothstep(376.,414.,x));
   result+=oralMask*vec3(.92,.8,.72)*(glint+.011*top);
   vec3 knee=vec3(.698,.462,.353);
   result=mix(result,min(knee,result)+.21*(1.-exp(-max(vec3(0.),result-knee)*4.76)),oralMask);
 }
 float tissueMask=smoothstep(5.,19.,z);
  result*=1.+(.058*noise2(xy*.64)+.11*noise2(xy*.13)-.084)*tissueMask;
 }
 if((abs(r-.64)<.001||abs(r-.59)<.001)&&y>269.&&y<355.&&x>201.&&x<384.){
    float depth=smoothstep(297.,321.,y)*(1.-smoothstep(340.,354.,y));
    result*=mix(vec3(1.),vec3(.83,.75,.68),depth);
 }
 if(abs(r-.675)<.001){
   float taper=smoothstep(323.,377.,y)*(1.-smoothstep(478.,588.,y));
   float surface=1.-smoothstep(274.,360.,x);
   result*=mix(vec3(1.),vec3(.96,.93,.87),taper*surface);
 }
 if(abs(r-.59)<.001&&x>313.&&y>288.){
    float shade=smoothstep(312.,357.,x)*(1.-smoothstep(351.,384.,y));
    result=mix(result,vec3(.074,.018,.008)*(1.+grain),.7*shade);
 }
 if(abs(r-.655)<.001){
   float backmix=smoothstep(410.,472.,x)+.6*smoothstep(325.,364.,y);
   result=mix(result,vec3(.133,.033,.009)*(1.+grain),min(.84,.68*backmix));
 }
 if(x<221.&& y>189. && y<317. && z<42.1 && z>-35.){
    float gum=smoothstep(193.,218.,y)*(1.-smoothstep(253.,285.,y))*(1.-smoothstep(197.,221.,x));
    result=mix(result,vec3(.55,.286,.118)*(1.+grain),gum*.54);
 }
 if(cheek>.5){
   float longEdge=(1.-smoothstep(184.,222.,x))*smoothstep(203.,227.,y)*(1.-smoothstep(245.,266.,y));
   vec3 film=vec3(.719,.414,.212);
   film=mix(film,vec3(.561,.304,.133),smoothstep(245.,315.,y));
   film*=.97+.072*sin((x-144.)*.044)+.052*cos(y*.053)+grain;
   result=mix(film,result,.23);
   result*=1.-.12*longEdge;
 }
 if(lipMaterial>.5){
    result*=.9-.46*exp(-pow(abs((y-294.)/4.),2.));
    result=mix(result,vec3(.69,.416,.211)*(1.+grain),.89*smoothstep(158.,206.,x));
 }
 if(!obj){
   // Thin overlying tissue unifies the thyroid, cricoid and anterior tracheal cartilages.
   float t=smoothstep(350.,392.,y)*(1.-smoothstep(389.+(y-443.)*.13,402.+(y-443.)*.13,x));
   if(z>22.)result=mix(result,vec3(.62,.30,.139)*(1.+grain),t*(.21+.27*smoothstep(446.,485.,y)));
   float sideWall=smoothstep(380.,412.,x)*(1.-smoothstep(475.,493.,x))*smoothstep(294.,341.,y)*(1.-smoothstep(364.,383.,y));
   if(z<16.)result=mix(result,vec3(.173,.056,.021)*(1.+grain),.85*sideWall);
   if(abs(r-.388)<.001)result*=.88;
   if(z<29.&&z>2.&&x>335.&&y>307.){
    float hinge=exp(-pow(abs((x-383.-.05*(y-394.))/11.),2.))*smoothstep(351.,388.,y)*(1.-smoothstep(435.,471.,y));
    float seat=exp(-pow(abs((x-405.-.17*(y-520.))/8.),2.))*smoothstep(444.,476.,y);
    result=mix(result,vec3(.263,.092,.036)*(1.+grain),min(.88,.82*hinge+.66*seat));
   }
   if(cheek>.5)result=mix(result,vec3(.682,.432,.266)*(1.+grain),.52);
 }
 result=max(result,vec3(0.));
 if (obj){
  result+=vec3(.39,.22,.33)*pow(max(dot(n,normalize(vec3(1.,.35,.54))),0.),94.);
  result+=vec3(.15,.11,.2)*pow(max(dot(n,normalize(vec3(1.,-.5,.15))),0.),25.);
 }
 if (cheek<.5 && lipMaterial<.5 && mandibular<.5 && !obj && x<403. && y>290. && z>0.) {
  float low=smoothstep(310.,350.,y)*(1.-smoothstep(378.,408.,y));
  float veil=low*(1.-smoothstep(261.,336.,x))*.65;
  result=mix(result,vec3(.78,.41,.188)*(1.+grain),veil*(1.-origin*.96));
 }

 // The retropharyngeal soft tissues abut the anterior cervical fascia.
 if(r>.8305&&r<.837 || x>466.&&z> -11.&&z<0.&&y>190.&&abs(r-.66)<.0004){
  float skinEdge=655.+.115*max(0.,y-330.)+29.*(1.-smoothstep(110.,226.,y));
  float upperF=smoothstep(12.-.025*(x-503.),94.-.028*(x-503.),y);
  float neckMask=upperF*(1.-smoothstep(skinEdge-46.,skinEdge,x)) * fadeB;
  if(r>.8305&&r<.837){
   vignette=neckMask*smoothstep(365.,493.,x);
   vignette*=1.-.34*smoothstep(564.,612.,x)*(1.-smoothstep(33.,122.,y));
   vignette*=1.-.23*smoothstep(486.,640.,y);
   float por=noise2(xy*.792)*.64+noise2(xy*.139)*.36;
   float grainN=.065*(por-.49)+.045*(r3-.5);
   float strandN=sin(x*1.68-y*.37+3.*r2);
   float tract=sin(x*.404-y*.073+2.23*r2+.8*sin(y*.064));
   float fibre=sin(x*1.65-y*.26+3.*r2);
   float fib=.029*strandN+.077*(noise2(vec2(x*.34-y*.063,y*.081))-.5);
   vec3 litN=tint*vec3(1.,.94,.91)*(.89+.13*nl+.09*fd+.05*n.y);
   litN*=1.+grainN;
   if(abs(r-.831)<.0003){
    float nMuscle=.061*tract+.034*fibre+.087*(noise2(vec2(x*.062-y*.014,y*.017))-.5);
    litN*=1.+fib+nMuscle;
    litN=mix(litN,vec3(.76,.391,.246),(.9-.6*smoothstep(54.,153.,y))*.23);
   }
   if(abs(r-.833)<.0003||abs(r-.834)<.0003){
    float trab=smoothstep(.524,.79,por);
    litN*=vec3(1.,.953,.945)*(1.-.14*trab);
    litN=mix(litN,vec3(.7,.31,.205),.14*trab);
   }
   if(abs(r-.836)<.0003)litN*=.94+.025*strandN;
   result=mix(max(litN,vec3(0.)),result,.13);
  }else if(x>469.){
   float continuity=smoothstep(190.,204.,y);
   vignette=max(vignette,neckMask*smoothstep(471.,495.,x)*continuity);
   float seam=503.+28.5*smoothstep(206.,424.,y)+.135*max(0.,y-438.);
   float wallD=seam-x;
   float shape=smoothstep(-9.,7.,wallD)*(1.-smoothstep(9.,21.,wallD));
   vec3 tissueN=mix(vec3(.77,.425,.285),vec3(.485,.07,.025),shape)*(.95+.07*nl+.07*r1);
   tissueN*=1.+.065*sin(y*.34+x*.1)+.035*sin(y*.87-x*.14);
   result=mix(result,tissueN,continuity*smoothstep(4.,20.,29.-wallD)*.96);
  }
 }
 // Gradient of the oblique cut from the intact external nose to the lateral nasal wall.
 if(r>.7615&&r<.7705){
   float lead=211.+.35*(158.-y)+17.*(1.-smoothstep(58.,119.,y));
   float skinMix=smoothstep(lead-7.,lead+86.,x);
   float cheekFade=smoothstep(174.,262.,x);
   float topLimit=34.+.0029*(x-347.)*(x-347.);
   float roofCover=smoothstep(topLimit-19.,topLimit+28.,y);
   vignette=skinMix*mix(roofCover,smoothstep(20.,74.,y),smoothstep(413.,492.,x));
   float w=.73+.18*nl+.19*facing;
   result=tint*w*vec3(1.007,.988,.971)*(1.+.58*grain+.026*noise2(xy*1.18));
   result+=vec3(.055,.032,.025)*pow(shine,42.)*(.44+r2);
   float lower=1.-smoothstep(.0001,.0005,abs(r-.765));
   float front=(1.-smoothstep(254.,361.,x));
   float side=smoothstep(308.,383.,x);
   vec3 sand=vec3(.632,.401,.208)*(1.+grain*.56);
   float bal=front*.54+.13;
   if(r>.7645 && r<.7675){
     float mid=1.-smoothstep(.0001,.0004,abs(r-.766));
     float y0=89.+.00163*(x-285.)*(x-285.);
     float seam=exp(-pow(abs((y-y0)/3.5),2.));
     float low=exp(-pow(abs((y-146.+.0013*(x-324.)*(x-324.))/4.8),2.));
     float hi=1.-smoothstep(62.,91.,y);
     bal*=.77;
     bal+=mid*(.57*hi+.23*front)+.52*smoothstep(.7665,.7668,r);
     bal*=1.-.62*max(seam,low)*side;
     result*=1.-.37*low*lower;
   }
   if(r<.7625)result*=.62;
   if(r<.7635||r>.7695)bal=front*.73;
   result=mix(result,sand,clamp(bal,0.,.97));
 }
 if(r>.7615&&r<.771 && y>139. && x>391.){
   float j=smoothstep(144.,218.,y);
   result=mix(result,vec3(.151,.036,.014)*(1.+.6*grain),j*(1.-smoothstep(439.,466.,x))*.97);
 }
 // Uninterrupted fascia down from the clivus to the posterior wall of the pharynx.
 if(x>429.&&x<514.&&y>82.&&y<305.&&z<3.&&z> -40.&&r<.8){
    float join=smoothstep(88.,141.,y)*(1.-smoothstep(216.,286.,y));
    float inner=473.-.00295*pow(abs(min(0.,y-191.)),2.)+.071*(y-204.);
    float edge=x-inner;
    float f=smoothstep(-24.,2.,edge);
    float rim=smoothstep(0.,10.,edge)*(1.-smoothstep(21.,35.,edge));
    vec3 shell=mix(vec3(.139,.033,.013),vec3(.055,.013,.007),f);
    shell=mix(shell,vec3(.66,.157,.065),smoothstep(-1.,14.,edge));
    shell=mix(shell,vec3(.825,.478,.324),smoothstep(17.,30.,edge));
    shell*=1.+.061*rim+grain*.6;
    float alphaJoin=join*smoothstep(429.,455.,x);
    result=mix(result,shell,alphaJoin);
    vignette=max(vignette,alphaJoin);
 }
 if(abs(r-.66)<.0004&&x>460.&&y>144.&&z> -11.&&z<0.)vignette=1.;
 if(r>.8305&&r<.837){
    result=mix(result,vec3(.956,.654,.606)*(1.+grain*.45),.30);
    if(abs(r-.831)<.0004)result*=vec3(.93,.69,.63);
    if(abs(r-.836)<.0003)result=mix(result,vec3(.98,.633,.546),.50);
    if(abs(r-.834)<.0004)result=mix(result,vec3(.881,.391,.309),.32);
    vignette*=1.-.81*smoothstep(533.,658.,x)*(1.-smoothstep(60.,164.,y));
 }
 if(abs(r-.769)<.0004){
    float lane=93.+.0017*(x-276.)*(x-276.);
    float dark=exp(-pow(abs((y-lane)/9.8),2.))+exp(-pow(abs((y-150.+.00146*(x-322.)*(x-322.))/5.5),2.));
    vec3 t=mix(vec3(.385,.124,.065),vec3(.024,.006,.003),clamp(dark,0.,1.));
    float wing=smoothstep(300.,394.,x);
    result=mix(result,t*(1.+grain),smoothstep(223.,308.,x));
    result=mix(result,vec3(.071,.015,.009)*(1.+grain),smoothstep(355.,390.,x)*smoothstep(110.,151.,y));
 }
 if(abs(r-.770)<.0004){
  result*=.52;
  result=mix(result,vec3(.063,.015,.009),smoothstep(415.,450.,x));
 }
 if(abs(r-.767)<.0004)result=mix(result,vec3(.632,.401,.208)*(1.+grain*.56),.74);
 if(r>.7685&&r<.7725){
   float m=1.-smoothstep(.0001,.00045,abs(r-.769));
   float grainV=grain*(.43+.22*smoothstep(397.,446.,x));
   float plane=smoothstep(225.,319.,x);
   if(m>.5){
     float p=94.+.00173*(x-276.)*(x-276.);
     float q=148.-.00112*(x-321.)*(x-321.);
     float d=pow(abs((y-p)/7.),2.);
     float light=max(exp(-d),exp(-pow(abs((y-q)/4.8),2.)));
     light=max(light,smoothstep(353.,373.,x)*(1.-smoothstep(376.,388.,x)));
     result=mix(vec3(.44,.171,.088),vec3(.021,.005,.002),light)*(1.+grainV);
     result=mix(vec3(.626,.407,.222),result,plane);
   }else{
     vignette=smoothstep(236.,339.,x)*smoothstep(9.,52.,y);
     result=tint*vec3(1.024,.986,.994)*(.928+.088*nl+grainV);
     if(abs(r-.770)<.0004){
        float edge=380.+.032*(135.-y)-.017*pow(abs(y-115.),2.);
        result*=.96-.59*exp(-pow(abs((x-edge)/4.6),2.))*(1.-smoothstep(139.,163.,y));
        result=mix(result,vec3(.118,.023,.009)*(1.+grainV),smoothstep(139.,228.,y)*smoothstep(394.,461.,x));
     }
     if(abs(r-.771)<.0004){
       float por=.18*smoothstep(.56,.77,noise2(xy*.64))+.09*smoothstep(.61,.76,noise2(xy*1.3));
       result*=vec3(1.,1.-por,1.-por)*vec3(1.,1.044,1.087);
     }
     if(r<.7714){
        float outer=473.+.106*(y-192.);
        float edge=x-outer;
        float ratio=smoothstep(146.,217.,y);
        vec3 shell=mix(vec3(.139,.033,.013),vec3(.055,.013,.007),smoothstep(-24.,2.,edge));
        shell=mix(shell,vec3(.66,.157,.065),smoothstep(-1.,14.,edge));
        shell=mix(shell,vec3(.825,.478,.324),smoothstep(17.,30.,edge));
        result=mix(result,shell*(1.+grainV),ratio);
     }
   }
 }
 if(abs(r-.764)<.0004) {
   float loc=153.-.00068*(x-340.)*(x-340.);
   vec3 f=vec3(.42,.138,.066);
   result=mix(result,f,.84*smoothstep(271.,336.,x));
   result*=1.-.47*exp(-pow(abs((y-loc)/4.3),2.));
 }
 if(abs(r-.765)<.0004||abs(r-.766)<.0004){
   float tip=1.-smoothstep(367.,375.,x);
   float rim=smoothstep(350.,374.,x);
   if(r<.7655)result*=1.-.66*rim;
 }
 if(abs(r-.764)<.0004){
   float arch=156.5+.0012*pow(abs(min(x-355.,0.)),2.)+.0083*pow(abs(max(x-367.,0.)),2.);
   float delta=y-arch;
   float edge=1.-smoothstep(385.,429.,x);
   vec3 natural=mix(vec3(.17,.052,.023),vec3(.58,.248,.141),smoothstep(-6.,4.,delta));
   natural=mix(natural,vec3(.105,.024,.011),smoothstep(3.,9.,delta));
   result=mix(natural,vec3(.188,.053,.021),smoothstep(382.,431.,x))*(1.+grain*.5);
   result=mix(result,vec3(.64,.396,.222)*(1.+.64*grain),1.-smoothstep(198.,310.,x));
 }
 if(r>.7685&&r<.7725){
   float q=smoothstep(164.,214.,y)*(1.-smoothstep(220.,262.,y));
   float d=x-(473.+.05*(y-190.));
   vec3 seam=mix(vec3(.106,.028,.009),vec3(.057,.014,.007),smoothstep(-26.,0.,d));
   seam=mix(seam,vec3(.614,.147,.062),smoothstep(-1.,14.,d));
   seam=mix(seam,vec3(.839,.473,.321),smoothstep(17.,30.,d));
   result=mix(result,seam*(1.+grain*.55),q*smoothstep(410.,448.,x));
   if(r>.7715)result=mix(vec3(.689,.42,.24)*(1.+.31*grain),result,smoothstep(301.,359.,x)*.9);
   if(r>.7705&&r<.7715){
    result=mix(result,vec3(.643,.411,.25),1.-smoothstep(263.,357.,x));
   }
 }
 if(y>=202.&&y<=300.&&z> -16.&&z<4.&&x>439.&&x<522.&&r<.80){
   float d=x-(473.+.068*(y-190.));
   vec3 seam=mix(vec3(.106,.028,.009),vec3(.057,.014,.007),smoothstep(-26.,0.,d));
   seam=mix(seam,vec3(.614,.147,.062),smoothstep(-1.,14.,d));
   seam=mix(seam,vec3(.839,.473,.321),smoothstep(17.,30.,d));
   result=mix(result,seam*(1.+grain*.55),smoothstep(439.,453.,x)*smoothstep(202.,220.,y)*(1.-smoothstep(222.,295.,y)));
 }
 if(abs(r-.763)<.0004&&y<110.)result=mix(result,vec3(.64,.4,.22),1.-smoothstep(292.,377.,x));
 if(abs(r-.764)<.0004){
   float join=mix(151.,157.,smoothstep(260.,366.,x))+.0092*pow(max(0.,x-368.),2.);
   float e=smoothstep(304.,402.,x);
   float seam=exp(-pow(abs((y-join)/4.8),2.));
   result=mix(result,mix(vec3(.411,.135,.065),vec3(.247,.071,.034),e)*(1.+grain*.46),.88*e);
   result=mix(result,vec3(.082,.016,.007),.82*seam*smoothstep(304.,384.,x));
 }
 if(abs(r-.769)<.0004 || abs(r-.770)<.0004){
    float q=149.-.00068*(x-333.)*(x-333.);
    float d=exp(-pow(abs((y-q)/4.6),2.));
    float e=exp(-pow(abs((y-104.-.175*(x-355.))/6.2),2.));
    float sig=exp(-pow(abs((x-377.+.012*pow(abs(y-123.),2.))/6.),2.))*smoothstep(84.,119.,y);
    vec3 wall=mix(vec3(.668,.33,.192),vec3(.181,.048,.014),smoothstep(347.,391.,x));
    float rt=clamp(1.-.96*max(max(d,e),sig),.09,1.);
    float core=smoothstep(311.,354.,x)*(1.-smoothstep(376.,404.,x))*smoothstep(99.,113.,y)*(1.-smoothstep(149.,158.,y));
    result=mix(result,wall*rt*(1.+grain*.45),core*.83);
 }
 if(abs(r-.772)<.0004)result=mix(vec3(.679,.418,.247),result,smoothstep(302.,365.,x)*.83);
 if(abs(r-.765)<.0004||abs(r-.766)<.0004)result=mix(result,vec3(.608,.381,.209)*(1.+.55*grain),.37*(1.-smoothstep(260.,319.,x)));
 if(abs(r-.834)<.0004)result=mix(result,vec3(.869,.425,.343),.32*smoothstep(596.,682.,x));
 // Lateral pharyngeal wall and palatopharyngeal arch. Tone follows the chord
 // from the choana to the velum instead of dividing into component patches.
 if(x>318.&&y>44.&&y<275.&&z<11.&&z> -37.&&r<.8&&r>.4){
  float lower=162.+.0081*pow(max(x-365.,0.),2.);
  float upper=89.+.42*(x-380.)+.0055*pow(max(x-401.,0.),2.);
  float v=clamp((y-upper)/max(22.,lower-upper),0.,1.);
  float s=clamp((x-368.)/106.,0.,1.);
  float realEdge=374.-.0095*pow(abs(y-110.),2.)-3.*smoothstep(101.,146.,y);
  float turn=smoothstep(realEdge-12.,realEdge+7.,x);
  float bend=sin(3.14159*v);
  float wet=exp(-pow(abs((v-.49)/.245),2.));
  float rr= .95-.48*smoothstep(398.,472.,x);
  vec3 arch=mix(vec3(.105,.024,.009),vec3(.51,.198,.11),smoothstep(.0,.49,v));
  arch=mix(arch,vec3(.677,.313,.187),.43*wet);
  arch=mix(arch,vec3(.243,.06,.019),smoothstep(.71,1.,v));
  arch*=rr*(.55+.45*smoothstep(.025,.21,v))*(.38+.62*(1.-smoothstep(.86,1.,v)));
  float recess=exp(-pow(abs((x-realEdge-2.)/4.8),2.))*smoothstep(89.,127.,y);
  arch*=1.-.44*recess;
  float wallI=smoothstep(323.,381.,x)*smoothstep(56.,90.,y)*(1.-smoothstep(450.,478.,x));
  float upperShade=1.-smoothstep(upper-9.,upper+2.,y);
  float lowerShade=smoothstep(lower-1.,lower+11.,y);
  float weight=(1.-upperShade)*(1.-lowerShade)*(1.-smoothstep(197.,238.,y));
  float m=max(0.,min(1.,max(turn*weight,.2*wallI*weight)));
  if(r>.7685||r<.7645 ||r<.7)result=mix(result,arch*(1.+.47*grain),m*smoothstep(330.,359.,x));
  if(abs(r-.769)<.0004){
    float end=exp(-pow(abs((x-353.)/10.),2.)-pow(abs((y-133.)/17.),2.));
    result*=1.-.84*end;
  }
 }
 if(abs(r-.771)<.0004&&x>312.){
   float y1=89.+.42*(x-380.)+.0055*pow(max(x-401.,0.),2.);
   float d=y1-y;
   float edge=1.-smoothstep(2.,21.,d);
   float f=smoothstep(310.,370.,x)*(1.-smoothstep(439.,480.,x));
   vec3 sk=mix(vec3(.973,.688,.593),vec3(.889,.327,.169),edge*.8);
   sk=mix(sk,vec3(.049,.01,.006),1.-smoothstep(2.,11.,d));
   result=mix(result,sk*(1.+.78*grain),f);
 }
 if(x>333.&&x<514.&&y>26.&&y<285.&&z> -28.&&z<11.&&r<.8){
   float lower=162.+.0081*pow(max(x-365.,0.),2.);
   float upper=89.+.454*(x-380.)+.0056*pow(max(x-401.,0.),2.);
   float v=clamp((y-upper)/max(22.,lower-upper),0.,1.);
   float s=clamp((x-368.)/101.,0.,1.);
   float wallQ=exp(-pow(abs((v-.345)/.134),2.));
   float archF=exp(-pow(abs((v-.608)/.212),2.));
   float fan=smoothstep(371.,398.,x)*(1.-smoothstep(433.,468.,x));
   float rear=smoothstep(386.,454.,x);
   result*=1.-fan*(.26*wallQ+.21*exp(-pow(abs((v-.84)/.089),2.)))*(1.-smoothstep(158.,202.,y))*smoothstep(0.,.2,v);
   result+=vec3(.09,.027,.015)*archF*fan*(1.-smoothstep(159.,193.,y));
   float g=479.-.00835*pow(abs(min(0.,y-187.)),2.)+.074*(y-190.);
   float x1=x-g;
   float fade=smoothstep(105.,179.,y);
   float match=smoothstep(-36.,-7.,x1)*fade*(1.-smoothstep(219.,280.,y));
   vec3 m=mix(vec3(.137,.028,.01),vec3(.037,.007,.003),smoothstep(-27.,-7.,x1));
   m=mix(m,vec3(.692,.164,.064),smoothstep(-4.,11.,x1));
   m=mix(m,vec3(.806,.414,.278),smoothstep(11.,27.,x1));
   result=mix(result,m*(1.+grain*.56),match);
   float d=upper-y;
   float shadowLine=exp(-pow(abs((d-1.)/4.4),2.));
   float f=smoothstep(328.,373.,x)*(1.-smoothstep(423.,464.,x));
   result=mix(result,vec3(.028,.006,.002),.74*shadowLine*f);
   float rim=exp(-pow(abs((d-17.)/8.4),2.));
   result=mix(result,vec3(.877,.316,.165)*(1.+grain*.58),.5*rim*f);
   float turn=370.-.0105*pow(abs(y-109.),2.);
   float border=abs(x-turn);
   float j=exp(-pow(border/4.8,2.))*smoothstep(85.,112.,y)*(1.-smoothstep(157.,168.,y));
   if(r<.765||r>.767)result*=1.-.44*j;
 }
 if(abs(r-.655)<.0004&&x>320.&&y>176.){
  result=mix(result,vec3(.144,.031,.016)*(1.+.36*grain),.55*exp(-pow(abs((y-219.-.38*(x-390.))/36.),2.)));
 }
 if(abs(r-.423)<.0005)result*=vec3(.88,.88,.90);
 if((abs(r-.66)<.0004||abs(r-.698)<.0004)&&x<248.&&y>211.&&y<274.&&z<16.)vignette*=smoothstep(197.,247.,x);
 if(abs(r-.715)<.0015&&x>330.&&x<376.){
    result=mix(result,mix(vec3(.954,.836,.733),result,smoothstep(345.,363.,x)),smoothstep(333.,347.,x)*.59);
 }
 if(x>203.&&x<445.&&y>37.&&y<184.&&z<10.&&z> -15.&&r<.8){
    float lip=372.-.009*pow(abs(y-107.),2.);
    float l=exp(-pow(abs(x-lip)/5.7,2.))*smoothstep(86.,104.,y)*(1.-smoothstep(144.,158.,y));
    float edge=exp(-pow(abs((y-148.+.0016*pow(abs(x-320.),2.))/4.7),2.));
    float rim=exp(-pow(abs((y-96.-.157*(x-300.))/4.2),2.));
    float layer=smoothstep(302.,361.,x)*(1.-smoothstep(347.,374.,x));
    result*=1.-.59*l-.26*edge*layer;
    result*=1.-.24*rim*layer;
    float lane=smoothstep(119.,154.,y)*(1.-smoothstep(162.,180.,y));
    result=mix(result,vec3(.627,.404,.241)*(1.+grain*.6),.78*(1.-smoothstep(204.,290.,x))*lane);
    if(r>.7655&&r<.7665)result*=1.-.48*smoothstep(330.,372.,x);
    if(r>.7695&&r<.7705){
      float curve=116.+.372*(x-396.)+.0062*pow(max(0.,x-391.),2.);
      float ca=exp(-pow(abs((y-curve)/6.5),2.));
      result*=1.-.25*ca*smoothstep(371.,400.,x);
    }
 }
 if(abs(r-.421)<.0004){
   result*=vec3(.57,.625,.69);
   vignette*=smoothstep(192.,259.,x);
 }
 if(abs(r-.423)<.0004&&y>252.-.313*(x-222.))result*=vec3(.86,.83,.84);
 if(abs(r-.66)<.0004&&z<6.&&x>197.&&x<388.&&y>189.&&y<254.){
    float line=201.+.0038*pow(max(0.,272.-x),2.)-.14*(x-277.);
    float upper=1.-smoothstep(line+7.,line+18.,y);
    result=mix(result,vec3(.034,.012,.009),.67*upper);
 }
 if(x>151. && x<253. && y>158. && y<291. && z<19.){
    float stepOral=221.-.22*(y-238.);
    float shade=smoothstep(169.,210.,y)*(1.-smoothstep(252.,291.,y));
    vignette*=mix(1.,smoothstep(stepOral-19.,stepOral+20.,x),shade);
 }
 if(x>183.&&x<278.&&y>164.&&y<211.&&z>-6.&&z<22.){
    float cut=smoothstep(198.,277.,x);
    result=mix(vec3(.66,.423,.231)*(1.+grain),result,cut*.95+.05);
 }
 if(x>161.&&x<304.&&y>123.&&y<190.&&z>-2.&&z<11.){
    float cut=smoothstep(203.,290.,x);
    result=mix(vec3(.655,.404,.217)*(1.+.55*grain),result,cut);
 }
 if(r>.713&&r<.717){
   float b=smoothstep(332.,352.,x)* (1.-smoothstep(349.,362.,x));
   result=mix(result,vec3(.956,.667,.486)*(1.+grain*.42),b*.5);
 }
 if(abs(r-.66)<.0004&&x>313.&&x<413.&&y>191.&&y<289.&&z<6.&&z> -5.){
  result=mix(result,vec3(.146,.034,.016)*(1.+grain),smoothstep(358.,398.,x)*.86);
 }
 if(y>233.&&y<276.&&z>2.&&z<8.&&abs(r-.423)<.0004)result*=vec3(.73,.70,.71);
 if(abs(r-.425)<.0004){
   float rear=smoothstep(350.,406.,x);
   float y0=219.-.19*(x-306.)+.0038*pow(max(0.,x-305.),2.)+11.*smoothstep(355.,394.,x);
   float d=y-y0;
   float s=exp(-pow(abs((d-2.)/7.5),2.));
   float valley=exp(-pow(abs((d-11.)/3.5),2.));
   float redShift=1.-smoothstep(303.,351.,x);
   vec3 gums=mix(vec3(.126,.028,.017),vec3(.285,.041,.035),smoothstep(-14.,1.,d));
   gums*=1.+s*.22-.38*valley+.3*grain;
   gums=mix(gums,vec3(.092,.019,.013),smoothstep(1.,14.,d));
   gums=mix(gums,vec3(.164,.042,.026),rear);
   float top=1.-smoothstep(185.,212.,y);
   gums*=1.-.49*top;
   result=gums;
   vignette=smoothstep(191.,255.,x);
 }
 if(abs(r-.427)<.0004){
   vignette=smoothstep(201.,245.,x);
   result*=vec3(.52,.67,.83);
 }
 if(abs(r-.423)<.0004){
    float overlap=smoothstep(221.,277.,x);
    float lower=smoothstep(222.,232.,y+.23*(x-300.));
    result*=mix(vec3(1.),vec3(.68,.76,.86),lower);
    vignette=smoothstep(209.,251.,x);
 }
 if(abs(r-.421)<.0004)result*=vec3(.91,.94,1.04);
 if(y>184.&&y<281.&&x<280.&&x>144.&&z<32.&&r>.4&&r<.72){
    float slope=255.-.83*(y-197.);
    float l=smoothstep(slope-25.,slope+18.,x);
    float e=smoothstep(179.,201.,y)*(1.-smoothstep(259.,281.,y));
    vignette*=1.-(1.-l)*e;
 }
 if(abs(r-.425)<.0004){
   float arcY=y-(220.-.144*(x-309.)+.0047*pow(max(0.,x-314.),2.));
   float inner=1.-smoothstep(268.,340.,x);
   result*=vec3(.81,.75,.65)*(.94+.16*inner);
   result=mix(result,vec3(.067,.014,.01),.71*exp(-pow(abs((arcY-12.)/3.),2.)));
   result*=1.-.34*exp(-pow(abs((arcY+11.)/4.8),2.));
   result=mix(result,vec3(.155,.042,.021)*(1.+grain),smoothstep(338.,389.,x));
 }
 if(abs(r-.423)<.0004)result*=vec3(.98,1.024,1.06);
 if(abs(r-.427)<.0004)result=mix(result,vec3(.078,.022,.011),.64);
 if(abs(r-.655)<.0004&&x>330.){
   float f=smoothstep(332.,363.,x)*(1.-smoothstep(370.,402.,x))*(1.-smoothstep(227.,281.,y));
   result=mix(result,vec3(.136,.034,.02)*(1.+grain*.47),.85*f);
 }
 if(x<236. && y>222. && y<289. && z<31. && r>.401&&r<.721){
    float w=smoothstep(158.,219.,x)*(1.-smoothstep(247.,284.,y));
    result=mix(result,vec3(.631,.4,.222)*(1.+grain*.51),w*(1.-smoothstep(197.,239.,x))*.56);
 }
 if(r>.713&&r<.717){
   float basal=1.-smoothstep(316.,350.,x);
   float end=smoothstep(412.,444.,x);
   float tone=smoothstep(230.,318.,x)*(1.-smoothstep(337.,352.,x));
   result=mix(result,vec3(.984,.807,.707)*(1.+grain*.42),.66*tone);
   result=mix(result,vec3(.724,.259,.119)*(1.+grain*.46),.19*(1.-tone)*smoothstep(324.,371.,x));
   result=mix(result,vec3(.808,.409,.227)*(1.+grain*.65),.58*end);
   if(r>.7155)result*=vec3(.89,.867,.794);
   if(r<.7145)result*=.93;
 }
 if(abs(r-.425)<.0004){
    float d=y-(218.-.154*(x-308.)+.0057*pow(max(0.,x-317.),2.));
    float s=exp(-pow(abs((d+3.)/11.),2.));
    float mid=smoothstep(311.,341.,x)*(1.-smoothstep(348.,392.,x));
    float d2=exp(-pow(abs((d-7.)/3.4),2.));
    vec3 baseP=mix(vec3(.082,.019,.014),vec3(.232,.046,.039),s);
    baseP*=1.-.51*d2;
    result=mix(result,baseP,mid*.74);
 }
 if(abs(r-.655)<.0004&&y<259.&&x>305.&&x<410.){
   float u=smoothstep(313.,369.,x)*(1.-smoothstep(373.,408.,x))*(1.-smoothstep(210.,269.,y));
   float a=exp(-pow(abs((y-214.-.24*(x-344.))/12.),2.));
   result=mix(result,mix(vec3(.086,.024,.016),vec3(.176,.042,.024),a),u*.93);
 }
 if(abs(r-.764)<.0004)result=mix(result,vec3(.251,.082,.049),.76*smoothstep(263.,335.,x));

 if(z<11.&&z> -36.&&y>128.&&y<247.&&x>200.&&x<500.&&r<.8){
   float roofLine=161.+.0023*pow(max(0.,337.-x),2.)+.0093*pow(max(0.,x-349.),2.);
   float edge=y-roofLine;
   float rear=smoothstep(353.,441.,x);
   vec3 surface=mix(vec3(.326,.13,.069),vec3(.091,.018,.008),rear);
   surface=mix(surface,vec3(.038,.009,.004),.83*exp(-pow(abs((edge+1.)/4.),2.)));
   surface=mix(surface,vec3(.135,.029,.013),smoothstep(4.,17.,edge));
   float weight=smoothstep(-12.,-4.,edge)*(1.-smoothstep(13.,34.,edge))*smoothstep(229.,322.,x)*(1.-smoothstep(421.,459.,x));
   if(r<.7645||r>.768)result=mix(result,surface*(1.+.53*grain),weight);
 }
 if(abs(r-.427)<.0004&&x>257.)result=mix(result,vec3(.038,.009,.006),.6);
 if(r>.7135&&r<.7165){
   float k=smoothstep(270.,334.,x)*(1.-smoothstep(333.,352.,x));
   result=mix(result,vec3(.925,.734,.626),k*.27);
   float c=smoothstep(339.,404.,x);
   result=mix(result,vec3(.644,.247,.138),.10*c);
 }
 if(r>.7135&&r<.7165){
  float k=smoothstep(305.,332.,x)*(1.-smoothstep(334.,357.,x));
  float y0=174.5-.014*(x-335.);
  float w=exp(-pow(abs((y-y0)/9.8),4.));
  vec3 join=mix(vec3(.944,.824,.757),vec3(.859,.473,.29),smoothstep(324.,351.,x));
  result=mix(result,join,k*w*.8);
  float e=smoothstep(373.,431.,x);
  result*=vec3(1.-.085*e,1.-.104*e,1.-.065*e);
 }
 if(r>.7135&&r<.7165&&y<204.){
   float edge=161.+.0023*pow(max(0.,337.-x),2.)+.0093*pow(max(0.,x-349.),2.);
   float d=y-edge;
   if(r<.7145)result*=1.-.39*exp(-pow(abs(d)/4.8,2.))*smoothstep(245.,293.,x);
 }
 if(abs(r-.718)<.0004 && !obj){
   float rise=exp(-pow(abs((x-409.)/21.),2.)-pow(abs((y-260.)/17.),2.));
   float crease=exp(-pow(abs((y-224.+.84*(x-398.))/3.8),2.))*smoothstep(367.,392.,x)*(1.-smoothstep(394.,408.,x));
   float u=1.-smoothstep(374.,411.,x);
   result=mix(tint,vec3(.176,.045,.026),.44);
   result*=1.-.31*crease+.39*rise+.70*grain;
   result*=1.-.31*u;
   float trail=smoothstep(255.,302.,y);
   result=mix(result,vec3(.166,.04,.017),trail);
   vignette=1.;
 }
 if(r>.7135&&r<.7165&&x>382.){
   float tip=smoothstep(388.,434.,x)*smoothstep(206.,236.,y);
   result=mix(result,vec3(.792,.375,.221)*(1.+.44*grain),.58*tip);
   if(r<.7145)result*=1.-.084*tip;
 }
 if(y>161.&&y<266.&&x>316.&&x<478.&&z<10.&&r<.7185){
   float parallel=187.+.0027*pow(max(0.,x-344.),2.)+.77*max(0.,x-378.);
   float shadow=exp(-pow(abs((y-parallel)/5.9),2.));
   result*=1.-.71*shadow*smoothstep(334.,381.,x)*(1.-smoothstep(421.,448.,x));
 }

 if(abs(r-.727)<.0004)result=mix(result,tint*vec3(1.07,1.08,1.065)*(.94+.075*nl)*(1.+grain*.7),.58*smoothstep(399.,488.,y));
 if(abs(r-.423)<.0005){
  result*=vec3(.55,.62,.76)*(.74+.25*smoothstep(213.,263.,x));
  vignette*=smoothstep(199.,268.,x);
 }
 if(r>.7135 && r<.7165){
  vignette*=smoothstep(197.,271.,x);
  result=mix(result,tint*(1.+.39*grain)*vec3(.99,1.,.99),.69);
 }
 if(abs(r-.655)<.0005){
   float na=smoothstep(382.,414.,x)*(1.-smoothstep(462.,481.,x));
   float bump=exp(-pow(abs((x-433.+8.*sin(.057*y))/21.),2.)-pow(abs((y-278.)/40.),2.));
   result*=1.+na*(.08-.12*bump+.09*cos(y*.18+.05*x));
 }
  if(x>355.&&x<481.&&y>171.&&y<356.&&z<10.&&z>-37.&&r<.8&&!obj){
   float right=smoothstep(400.,433.,x);
   float bottom=smoothstep(232.,262.,y);
   float w=max(right*smoothstep(202.,225.,y),bottom*smoothstep(360.,385.,x))*(1.-smoothstep(449.,475.,x))*(1.-smoothstep(307.,350.,y));
   vec3 amber=mix(vec3(.16,.046,.026),vec3(.076,.015,.009),smoothstep(423.,459.,x));
   float a=exp(-pow(abs((x-409.)/23.),2.)-pow(abs((y-259.)/16.),2.));
   float slit=exp(-pow(abs((y-221.-.98*(x-410.))/6.),2.))*smoothstep(398.,428.,x)*(1.-smoothstep(437.,449.,x));
   result=mix(result,amber*(1.+.6*grain+.68*a-.71*slit),w);
 }
 if(x<290.&&y>143.&&y<293.&&z<25.&&z>-37.&&!obj){
   float edge=232.-.29*(y-206.);
   float w=(1.-smoothstep(edge-22.,edge+22.,x))*smoothstep(149.,172.,y)*(1.-smoothstep(249.,281.,y));
   result=mix(result,vec3(.664,.423,.247)*(1.+grain*.52),w);
 }
 if(r>.420&&r<.428&&x<288.){
   float edge=233.-.29*(y-205.);
   vignette*=smoothstep(edge-26.,edge+15.,x);
 }
 if((abs(r-.425)<.0004||abs(r-.718)<.0004)&&x>331.&&x<414.&&y>196.&&y<281.){
   float j=smoothstep(334.,374.,x)*(1.-smoothstep(378.,405.,x))*smoothstep(196.,218.,y)*(1.-smoothstep(251.,276.,y));
   float rim=exp(-pow(abs((y-212.-.0023*(x-310.)*(x-310.))/10.),2.))*(1.-smoothstep(349.,382.,x));
   float d=exp(-pow(abs((x-377.+.012*(y-239.)*(y-239.))/5.),2.));
   result=mix(result,mix(vec3(.095,.025,.017),vec3(.221,.043,.038),rim)*(1.-.19*d+.52*grain),j);
 }
 // Reveal the mesial crowns through a narrow, graduated cheek cut.
 if(x<300.&&x>164.&&y>164.&&y<280.&&!obj&&z<24.&&z>-39.){
   float line=241.-.47*(y-205.);
   float front=1.-smoothstep(249.,290.,x);
   float exposure=smoothstep(line-26.,line+16.,x);
   float k=front*smoothstep(165.,187.,y)*(1.-smoothstep(249.,276.,y));
   if(abs(r-.423)<.00045){
      float lower=1.-smoothstep(217.,235.,y-.33*(258.-x));
      vec3 crown=tint*vec3(.314,.378,.429)*(.61+.28*nl+.12*facing+.62*grain);
      crown*=mix(.62,1.,smoothstep(194.,222.,y+.41*(x-256.)));
      result=mix(result,crown,k);
      vignette=mix(vignette,exposure,k);
   }else if(abs(r-.421)<.00045){
      result=mix(result,tint*vec3(.19,.224,.267)*(.87+.22*nl+.48*grain),k);
      vignette=mix(vignette,exposure,k);
   }else if((r>.424&&r<.428)||z<13.){
      vec3 shade=mix(vec3(.036,.008,.005),vec3(.24,.033,.033),smoothstep(226.,243.,y+.39*(x-246.)))*(1.+.68*grain);
      result=mix(result,shade,k);
      vignette=mix(vignette,exposure,k);
   }
 }
 if(x>182.&&x<359.&&y>77.&&y<172.&&r>.76&&r<.775){
   float under=exp(-pow(abs((y-149.+.00146*pow(abs(x-321.),2.))/5.3),2.))+exp(-pow(abs((y-94.-.0015*(x-285.)*(x-285.))/6.3),2.));
   float j=smoothstep(219.,274.,x)*(1.-smoothstep(306.,359.,x));
   result*=1.-j*(.16+.39*under);
   vignette=max(vignette,j*.89*smoothstep(78.,103.,y));
 }
 
 if(abs(r-.427)<.00045){
    float h=181.+.00555*pow(max(0.,303.-x),2.);
    float dy=y-h;
    float blend=smoothstep(215.,284.,x);
    float sh=smoothstep(-16.,-3.,dy);
    vec3 cheek=vec3(.64,.42,.214);
    vec3 mucosa=mix(vec3(.726,.425,.28),vec3(.117,.049,.031),smoothstep(171.,202.,y));
    mucosa=mix(mucosa,vec3(.036,.013,.008),sh);
    float p=smoothstep(231.,282.,x-0.12*(y-207.));
    float below=smoothstep(h-13.,h,y);
    mucosa=mix(mucosa,vec3(.025,.006,.004),p*.73*smoothstep(181.,189.,y));
    float cut=smoothstep(208.,257.,x+.44*(y-207.));
    result=mix(cheek,mucosa,mix(cut,1.,below*.79))*(1.+.67*grain);
    vignette=smoothstep(204.,243.,x+.60*(y-202.))*(1.-smoothstep(322.,350.,x));
 }
 if(!obj&&x<277.&&x>157.&&y>170.&&y<286.&&z<22.&&z>-39.){
    float k=smoothstep(177.,199.,y)*(1.-smoothstep(249.,279.,y));
    float l=smoothstep(206.,242.,x+.24*(y-220.));
    vignette*=mix(1.,l,k);
    result=mix(result,vec3(.615,.393,.218)*(1.+grain*.52),.65*(1.-l)*k);
 }
 if(!obj&&y>194.&&y<296.&&x>334.&&x<399.&&z<10.&&z>-40.&&r<.76){
   float h=y-219.-.0052*(x-330.)*(x-330.);
   float u=smoothstep(337.,359.,x)*(1.-smoothstep(377.,399.,x));
   u*=smoothstep(194.,208.,y)*(1.-smoothstep(256.,293.,y));
   float rid=exp(-pow(abs(h/10.),2.))*(1.-smoothstep(341.,383.,x));
   float crease=exp(-pow(abs((x-373.+.017*(y-244.)*(y-244.))/4.),2.));
   vec3 p=mix(vec3(.111,.028,.017),vec3(.207,.036,.032),rid);
   result=mix(result,p*(1.+.56*grain-.32*crease),u);
 }
 
 if(abs(r-.423)<.00038&&y<242.){
    float w=smoothstep(225.,271.,x)*(1.-smoothstep(312.,324.,x));
    float p=clamp((y-182.+.43*(x-290.))/30.,0.,1.);
    float len=exp(-pow(abs((y-212.+.413*(x-282.))/9.9),2.));
    vec3 enamel=tint*vec3(.38,.43,.5)*(.49+.3*nl+.28*facing);
    enamel*=.74+.46*smoothstep(.22,.65,p);
    result=mix(result,enamel*(1.+grain*.91),w*.61);
    result*=1.-.28*pow(1.-facing,1.1);
 }
 if(abs(r-.421)<.00038){
    result=mix(result,tint*vec3(.38,.41,.46)*(.65+.32*nl+.14*facing),.69);
 }
 if(abs(r-.425)<.00038&&x<331.&&y>186.){
    float top=214.-.397*(x-282.)+.0028*pow(max(0.,x-302.),2.);
    float t=y-top;
    float w=smoothstep(232.,259.,x)*(1.-smoothstep(309.,331.,x));
    vec3 g=mix(vec3(.029,.009,.006),vec3(.21,.036,.033),smoothstep(-6.,5.,t));
    g*=1.-.32*smoothstep(4.,16.,t);
    result=mix(result,g*(1.+grain*.61),w*.9);
 }
 if(r>.7355&&r<.7385){
   float face=smoothstep(181.,257.,x);
   float front=1.-smoothstep(229.,290.,x);
   float rear=smoothstep(292.,347.,x);
   float high=165.2-.00147*pow(max(0.,278.-x),2.)+.008*pow(max(x-348.,0.),2.);
   float floor=181.+.00468*pow(max(0.,299.-x),2.);
   float v=clamp((y-high)/max(11.,floor-high),0.,1.);
   float noiseCoarse=noise2(vec2(.45*x,.52*y));
   float trab=abs(noiseCoarse+.21*noise2(xy*1.23)-.59);
   float spic=exp(-pow(trab/.078,2.));
   float network=.61*noiseCoarse+.26*noise2(xy*1.74)+.13*noise2(xy*4.1);
   float mar=exp(-pow(abs((v-.5)/.296),2.))*(.18+.82*front);
   vec3 core=mix(vec3(.975,.877,.804),vec3(.859,.566,.406),mar*.77);
   core=mix(core,vec3(.49,.232,.118),smoothstep(.53,.95,network)*mar*.83);
   core+=vec3(.095,.116,.112)*spic*mar;
   float cortex=exp(-pow(abs((v-.156)/.10),2.))+.86*exp(-pow(abs((v-.787)/.147),2.));
   core=mix(core,vec3(.981,.907,.858),.78*cortex);
   float notch=exp(-pow(abs((v-.68)/.205),2.))*front;
   float relief=.08*notch*cos((x-236.)*.36-.17*(y-198.));
   vec3 bony=mix(tint,core,.62);
   bony*=.844+.13*nl+.09*facing+relief+.63*grain;
   bony=mix(bony,vec3(.48,.202,.143),.62*(1.-smoothstep(.015,.17,v)));
   bony=mix(bony,vec3(.25,.086,.052),.63*smoothstep(.84,1.05,v));
   if(r>.7375)bony=mix(tint,vec3(.079,.023,.012),.29)*(.76+.16*nl+grain);
   if(r>.7365&&r<.7375)bony*=.85;
   vec3 skinTone=vec3(.645,.409,.242)*(.99+.49*grain);
   result=mix(skinTone,bony,smoothstep(191.,256.,x+.062*(y-180.)));
   vignette=smoothstep(181.,240.,x+.24*(y-204.));
 }
 if(r>.7135&&r<.7165&&x<369.){
    float h=158.3+.0087*pow(max(0.,x-347.),2.);
    float d=y-h;
    float k=smoothstep(216.,271.,x);
    vec3 base=mix(vec3(.44,.139,.074),vec3(.839,.412,.245),smoothstep(0.,10.,d));
    float line=exp(-pow(abs((d+.4)/3.2),2.));
    base=mix(base,vec3(.034,.008,.004),line*(.37+.55*smoothstep(266.,333.,x)));
    base=mix(base,vec3(.758,.222,.102),smoothstep(10.,17.,d));
    base=mix(base,vec3(.197,.047,.021),smoothstep(19.,26.,d));
    result=mix(result,base*(1.+.47*grain),1.-smoothstep(346.,369.,x));
    vignette=mix(vignette,k,1.-smoothstep(275.,340.,x));
 }
 if(r>.760&&r<.77&&y>119.&&y<176.&&x>188.&&x<382.){
   float h=148.4-.00146*(x-325.)*(x-325.);
   float d=y-h;
   float line=exp(-pow(abs(d/4.23),2.));
   float fade=smoothstep(213.,307.,x)*(1.-smoothstep(350.,379.,x));
   float k=smoothstep(-13.,-3.,d)*(1.-smoothstep(8.,26.,d))*fade;
   vec3 under=mix(vec3(.523,.191,.116),vec3(.024,.006,.004),line*(.58+.41*fade));
   result=mix(result,under*(1.+.56*grain),k);
 }
 if(!obj&&x>167.&&x<389.&&y>130.&&y<199.&&z<23.){
    float rear=smoothstep(275.,348.,x);
    float entry=smoothstep(209.,292.,x);
    float y0=157.+1.38*cos(.028*(x-281.))+.0098*pow(max(0.,x-341.),2.);
    float d=y-y0;
    float l=exp(-pow(abs((d+.8)/3.11),2.));
    float rise=exp(-pow(abs((d-7.1)/4.8),2.));
    float k=smoothstep(-7.,-.6,d)*(1.-smoothstep(5.,11.,d));
    float fil=exp(-pow(abs((y-149.+.00128*(x-321.)*(x-321.))/3.5),2.));
    vec3 rim=mix(vec3(.453,.159,.088),vec3(.81,.372,.21),rise);
    rim=mix(rim,vec3(.018,.004,.003),l*(.31+.69*rear));
    vec3 skin=vec3(.64,.414,.248)*(1.+grain*.48);
    vec3 band=mix(skin,rim*(1.+grain*.51),entry);
    float blend=(1.-smoothstep(351.,388.,x))*smoothstep(170.,211.,x);
    if(r<.7355||r>.7385) {
      result=mix(result,band,k*blend);
      vignette=mix(vignette,1.,k*blend);
      float overlay=exp(-pow(abs((x-356.)/11.),2.)-pow(abs((y-147.)/11.),2.));
      result=mix(result,vec3(.32,.102,.056)*(1.-.93*fil+.49*grain),overlay*.78);
    }
    float feather=smoothstep(325.,347.,x)*(1.-smoothstep(349.,365.,x))*smoothstep(161.,169.,y)*(1.-smoothstep(180.,187.,y));
    vec3 join=mix(vec3(.953,.776,.665),vec3(.803,.257,.12),smoothstep(338.,356.,x));
    join=mix(join,vec3(.163,.041,.016),smoothstep(176.,186.,y));
    result=mix(result,join*(1.+grain*.56),feather*.18);
 }
 if(r>.7355&&r<.7385){
    float k=1.-smoothstep(205.,249.,x+.35*(y-212.));
    result=mix(result,vec3(.633,.411,.228)*(1.+.5*grain),k*.88);
    vignette*=1.-k*.71;
 }
 if(x>308.&&x<372.&&y>176.&&y<207.&&z<12.&&z>-30.&&!obj&&r<.72){
    float wid=smoothstep(312.,332.,x)*(1.-smoothstep(349.,371.,x))*smoothstep(176.,184.,y)*(1.-smoothstep(191.,205.,y));
    result=mix(result,vec3(.077,.018,.010)*(1.+.34*grain),wid);
 }
 if(x>142.&&x<288.&&y>97.&&y<185.&&z<24.&&z>-32.){
    float smoothIn=1.-smoothstep(192.,256.,x);
    float domain=smoothstep(122.,150.,y)*(1.-smoothstep(163.,185.,y));
    vignette*=1.-domain*smoothIn;
 }
 if(abs(r-.421)<.0004||abs(r-.423)<.0004){
   float bite=smoothstep(193.,207.,y)*(1.-smoothstep(233.,249.,y));
   result*=1.+.088*bite;
 }
 if(r>.7355&&r<.7375&&x>214.&&x<312.){
   float depth=smoothstep(219.,247.,x)*(1.-smoothstep(267.,303.,x));
   vec3 core=vec3(.918,.719,.605)*(1.+.83*grain+.08*(noise2(xy*.65)-.5));
   result=mix(result,core,.29*depth*smoothstep(164.,174.,y)*(1.-smoothstep(184.,199.,y)));
 }
 // The palate is a fixed plate up to the posterior nasal spine. Only
 // the velum turns superiorly during swallowing.
 if(!obj&&x>207.&&x<458.&&y>110.&&y<269.&&z<26.&&z>-40.){
    float s=x-350.;
    float shoulder=157.6+.62*cos((x-283.)*.04)+.0134*pow(max(0.,s),2.)-.000041*pow(max(0.,s),3.);
    float d=y-shoulder+0.0*max(0.,min(36.,(x-344.)*.56));
    float f=smoothstep(241.,314.,x);
    float halo=exp(-pow(abs(d/5.05),2.));
    float dark=exp(-pow(abs(d/2.82),2.));
    float roof=148.8-.00148*(x-323.)*(x-323.);
    float line=exp(-pow(abs((y-roof)/3.08),2.));
    float bend=x-357.+.016*(y-128.)*(y-128.);
    float pinch=exp(-pow(abs(bend/4.37),2.))*smoothstep(113.,125.,y)*(1.-smoothstep(140.,153.,y));
    float end=smoothstep(329.,355.,x)*(1.-smoothstep(355.,367.,x));
    if((r<.7135||r>.7385)&&y<229.){
      float b=max(line*(1.-smoothstep(346.,361.,x)),pinch);
      float m=smoothstep(241.,326.,x)*(1.-smoothstep(370.,381.,x));
      result=mix(result,vec3(.019,.004,.002)*(1.+.64*grain),b*.86*m);
      float opening=smoothstep(336.,359.,x)*(1.-smoothstep(368.,386.,x))*smoothstep(126.,149.,y)*(1.-smoothstep(156.,170.,y));
      float tissue=exp(-pow(abs((bend-7.)/5.),2.));
      result*=1.+opening*(.25*tissue-.36*pinch);
    }
    if(r>.7355&&r<.7385){
      float start=smoothstep(293.,333.,x);
      float nail=165.-.034*(x-323.)+.029*pow(max(0.,x-351.),2.);
      float base=181.-.046*(x-321.)-.43*max(0.,x-339.);
      float dist=clamp((y-nail)/max(3.,base-nail),0.,1.);
      float rim=exp(-pow(abs((dist-.45)/.39),2.));
      vec3 bony=mix(vec3(.781,.465,.346),vec3(.981,.927,.88),rim);
      bony+=vec3(.026,.026,.024)*exp(-pow(abs((dist-.3)/.1),2.));
      if(r>.7375)bony=mix(vec3(.344,.113,.057),vec3(.034,.007,.004),smoothstep(177.,184.,y));
      if(r>.7365&&r<.7375)bony=mix(bony,vec3(.603,.227,.124),.22);
      result=mix(result,bony*(1.+.64*grain),start*.87);
    }
    if(r>.7135&&r<.7165){
      float pre=smoothstep(308.,339.,x)*(1.-smoothstep(367.,394.,x));
      float m=x-344.;
      float rd=y+0.0*max(0.,min(36.,(x-344.)*.52))-172.1-.0087*pow(max(m,0.),2.);
      float fascia=exp(-pow(abs((rd+.1)/6.45),2.));
      vec3 curtain=mix(vec3(.402,.098,.052),vec3(.844,.264,.142),fascia);
      curtain=mix(curtain,vec3(.941,.561,.382),exp(-pow(abs((rd+5.)/2.8),2.))*.78);
      curtain=mix(curtain,vec3(.159,.047,.025),smoothstep(5.,14.,rd));
      result=mix(result,curtain*(1.+.7*grain),pre*.8);
    }
    float vis=(1.-smoothstep(371.,423.,x))*(1.-0.0*smoothstep(341.,379.,x));
    if(r>.7355&&r<.7385)vis*=.24;
    float j=smoothstep(230.,316.,x)*vis;
    float shade=clamp((.53*halo+.56*dark)*j,0.,.96);
    result=mix(result,vec3(.026,.005,.003)*(1.+.46*grain),shade);
    if(r>.7135&&r<.7165&&x>307.){
       float bot=183.9-0.0*max(0.,min(39.,(x-341.)*.59))-.052*(x-337.)+.0138*pow(max(0.,x-348.),2.);
       float contour=exp(-pow(abs((y-bot)/2.97),2.))*smoothstep(307.,338.,x)*(1.-smoothstep(386.,419.,x));
       result=mix(result,vec3(.031,.006,.003),contour*.87);
    }
 }
 if(x>326.&&x<380.&&y>139.&&y<192.&&z<24.&&z>-33.&&!obj){
   float back=exp(-pow(abs((x-357.)/7.6),2.)-pow(abs((y-170.+.56*(x-357.))/5.9),2.));
   result=mix(result,mix(vec3(.959,.771,.639),vec3(.842,.31,.148),smoothstep(351.,363.,x))*(1.+.4*grain),back*.72);
 }
 if(abs(r-.741)<.0004){
    float shiftY=y+6.*0.0;
    float q=x-406.+.24*(shiftY-254.);
    float v=shiftY-254.-.24*(x-406.);
    float rise=exp(-pow(abs(q/25.),2.)-pow(abs(v/16.),2.));
    float pit=exp(-pow(abs((v-16.-.009*q*q)/5.1),2.))*exp(-pow(abs(q/25.),2.));
    float ridge=exp(-pow(abs((q-22.+.006*v*v)/5.8),2.))*exp(-pow(abs(v/30.),2.));
    float shade=exp(-pow(abs((q-33.+.018*v*v)/4.2),2.));
    float rim=smoothstep(374.,393.,x)*(1.-smoothstep(426.,450.,x))*smoothstep(218.,244.,shiftY)*(1.-smoothstep(274.,306.,shiftY));
    float inner=exp(-pow(abs((v+2.)/6.7),2.)-pow(abs((q+7.)/16.),2.));
    vec3 soft=mix(tint*.87,vec3(.151,.041,.019),.29);
    soft+=vec3(.096,.046,.032)*rise+vec3(.041,.018,.011)*inner;
    soft*=1.-.31*pit-.38*shade+.23*ridge+.051*cos(shiftY*.28+x*.13)+.68*grain;
    vec3 base=mix(vec3(.13,.034,.017),vec3(.056,.013,.006),smoothstep(421.,451.,x));
    float groove=exp(-pow(abs((shiftY-225.-.842*(x-415.))/6.),2.));
    base*=1.-.71*groove;
    result=mix(base*(1.+.67*grain),soft,rim);
    vignette=1.;
 }
 if(r>.7425&&r<.75){
    float stria=sin(.51*x+1.17*y+noise2(.48*xy));
    result=mix(tint*(.88+.155*nl+.049*facing+.58*grain),result,.08);
    if(r<.7435)result*=vec3(1.01,.69,.78);
    else if(r<.7445)result=mix(result*vec3(1.13,.99,1.16),vec3(.738,.377,.407),.28);
    else if(r<.7455)result=mix(result*vec3(1.1,.99,1.19),vec3(.562,.281,.274),.16);
    else if(r<.7465)result*=vec3(1.21,.86,.88)*(1.+.096*stria+.05*cos(x*.25+y*.80));
    else if(r<.7475)result*=vec3(1.34,.79,.84);
    else if(r<.7485)result*=vec3(1.16,.82,.9);
    else result*=vec3(1.09,.99,1.09);
    if(r<.7465)result*=.84+.2*facing;
    vignette=fadeB;
 }
 // Soften the transition between the lateral ridge and the posterior lining.
 if(!obj&&y>194.&&y<355.&&x>321.&&x<482.&&z<19.&&z>-39.&&r<.742){
    float q=y+6.*0.0;
    float u=smoothstep(338.,378.,x)*(1.-smoothstep(456.,480.,x));
    float t=smoothstep(201.,239.,y)*(1.-smoothstep(305.,350.,y));
    float outwards=smoothstep(425.,451.,x);
    float base=smoothstep(268.,295.,q);
    float v=max(max(base,outwards),1.-smoothstep(366.,393.,x));
    float shadow=exp(-pow(abs((y-228.-.968*(x-417.))/6.9),2.))*(1.-0.0);
    vec3 tissue=mix(vec3(.144,.041,.022),vec3(.085,.018,.007),smoothstep(417.,465.,x));
    float crease=exp(-pow(abs((x-428.+.012*(q-265.)*(q-265.))/6.1),2.));
    tissue*=1.-.25*crease-.73*shadow+.064*sin(.153*x+.06*q)+.51*grain;
    float f=v;
    if(abs(r-.741)<.0004)f=max(v,1.-smoothstep(7.24,8.5,z));
    result=mix(result,tissue,u*t*f);
 }
 if(abs(r-.748)<.0004){
   vignette=fadeB;
   result=mix(vec3(.119,.034,.019)*(1.+.48*grain),result,smoothstep(.35,5.9,z));
 }
 if(abs(r-.749)<.0004){
   float k=smoothstep(.04,1.91,z);
   result=mix(vec3(.096,.018,.009)*(1.+grain),result,k);
   vignette=fadeB;
 }
 if(abs(r-.743)<.0004||abs(r-.744)<.0004){
   result*=mix(vec3(.68,.47,.58),vec3(1.1,1.05,1.1),smoothstep(19.5,23.,z));
 }
 if(abs(r-.748)<.0004)result=mix(vec3(.123,.031,.017)*(1.+.41*grain),result,smoothstep(0.,5.6,z));
 if(abs(r-.749)<.0004)result=mix(result,vec3(.779,.399,.291),.46*smoothstep(.55,2.1,z));
 if(abs(r-.743)<.0004||abs(r-.744)<.0004)result*=.8+.25*facing;
 if(r>.7475&&r<.7485)result=mix(vec3(.139,.039,.017)*(1.+.52*grain),result,smoothstep(.12,4.85,z));
 if(r>.7455&&r<.7465)result=mix(result,vec3(.971,.357,.249)*(1.+.09*sin(.51*x+1.17*y)),.22);
 // Raised upper pole, recessed inferior margin, and the returning fold
 // around the tongue base. The deep points vary with the deglutitive wave.
 if(!obj&&x>346.&&x<480.&&y>188.&&y<365.&&z<24.&&z>-39.&&r<.742){
   float vert=y+10.*0.0;
   float row=x+6.*0.0;
   float q=row-405.+.18*(vert-251.);
   float h=vert-252.-.257*(row-405.);
   float rise=exp(-pow(abs((q+1.)/21.),2.)-pow(abs((h+3.3)/11.6),2.));
   float throat=exp(-pow(abs((h-10.-.012*q*q)/6.8),2.))*exp(-pow(abs((q+3.)/20.),2.));
   float u=smoothstep(354.,376.,row)*(1.-smoothstep(443.,462.,row))*smoothstep(218.,242.,vert)*(1.-smoothstep(297.,325.,vert));
   vec3 surf=vec3(.174,.049,.026)+vec3(.235,.112,.073)*rise;
   surf*=1.-.31*throat;
   float fossa=0.,curtain=0.;
   for(int k=0;k<3;k++){
      float i=float(k),dp=vert-275.-1.63*i+2.1*sin(3.9*i);
      float bend=398.+14.1*i+(.17-.093*i)*dp-(.009+.003*i)*dp*dp+.61*sin(.16*dp+i*.77);
      float d=row-bend;
      float mask=exp(-pow(abs(dp/(14.+1.46*i)),2.))*smoothstep(254.,267.,vert);
      fossa+=mask*(.29*exp(-pow(abs(d/6.1),2.))+(.37-.046*i)*exp(-pow(abs(d/(2.61+.26*i)),2.)));
      curtain+=mask*exp(-pow(abs((d-5.5)/3.9),2.));
   }
   surf+=vec3(.078,.037,.027)*curtain;
   surf*=1.-min(.78,fossa);
   float rim=exp(-pow(abs((row-436.+.009*(vert-267.)*(vert-267.))/4.6),2.)-pow(abs((vert-267.)/26.),2.));
   surf*=1.-.63*rim;
   float trail=exp(-pow(abs((vert-230.-.839*(row-416.))/6.6),2.));
   surf*=1.-.79*trail;
   float d0=vert-279.,leftBorder=383.3-.0061*d0*d0+.09*d0;
   float soft=exp(-pow(abs((vert-267.)/36.),4.));
   float depth0=exp(-pow(abs((row-leftBorder)/7.1),2.))*soft;
   float edge0=exp(-pow(abs((row-leftBorder-8.3)/5.9),2.))*soft;
   surf+=vec3(.066,.022,.016)*edge0;
   surf=mix(surf,vec3(.011,.0019,.0017),.978*depth0);
   surf*=1.-.33*soft*exp(-pow(abs((row-leftBorder+1.2)/2.3),2.));
   surf*=1.+grain*.92+.038*sin(vert*.4+row*.24)+.024*cos(.74*row+3.*sin(.13*vert));
   result=mix(result,max(vec3(.009,.001,.0008),surf),u*.93);
 }

 if(r>.8375&&r<.8425){
   float cape=649.+36.*exp(-pow(abs(y-114.)/96.,2.))+10.*smoothstep(218.,399.,y)+.21*max(0.,y-325.)+.00123*pow(max(0.,y-367.),2.);
   float rear=(1.-smoothstep(cape-4.,cape+8.,x))*smoothstep(85.,150.,y);
   if(r>.8415)rear=smoothstep(86.,141.,y);
   float stem=1.-smoothstep(85.,155.,y);
   float upperR=(1.-smoothstep(638.,683.,x))*smoothstep(16.,85.,y);
   vignette=mix(rear,upperR,stem)*fadeB*(1.-.1*smoothstep(510.,670.,y));
   float d=x-.099*y+2.5*sin(y*.032)+.75*r2;
   float fibres=.046*sin(d*2.35)+.063*sin(d*.87+2.*r2)+.14*(noise2(vec2(.51*d,.048*y))-.5);
   float boneDust=noise2(xy*.6)*.7+noise2(xy*.13)*.3;
   vec3 dy=tint*vec3(1.,.969,.934)*(.89+.129*nl+.087*fd+.05*n.y);
   if(r>.8385&&r<.8405)dy*=1.+fibres;
   if(r>.8385&&r<.8415){
     float tissueAngle=x+.34*y+.84*r1;
     float sMuscle=sin(tissueAngle*1.8)+.91*sin(tissueAngle*.81+2.*r2);
     float dist=clamp((cape-x-13.)/40.,0.,1.);
     dy*=1.+.048*sMuscle*dist+.025*dist*sin(tissueAngle*.37+r2);
   }
   dy=mix(dy,vec3(.408,.188,.109),stem*.72);
   if(r>.8415)dy*=1.-.14*smoothstep(.48,.84,boneDust);
   result=dy*(1.+.58*grain);
 }

 if(r>.8375&&r<.8425){
   float w=smoothstep(110.,161.,y);
   if(r<.8385 || r>.8415){
      float root=569.8+.115*(y-215.)+19.8*exp(-pow(abs((y-114.)/49.),2.))+3.55*sin((y-256.)*.015);
      float edge=x-root;
      float white=exp(-pow(abs((edge+.5)/2.35),2.));
      float rose=exp(-pow(abs((edge-3.)/2.4),2.));
      float fleck=.63*noise2(xy*.66)+.37*noise2(xy*.26);
      float pore=smoothstep(.52,.8,fleck);
      vec3 palette=vec3(.982,.787,.74);
      float bony=r>.8415?1.:0.;
      palette-=vec3(.023,.092,.082)*pore*(.45+.55*bony);
      palette*=.988+.035*nl+.016*n.y+.35*grain;
      palette=mix(palette,vec3(.946,.664,.627),rose*.47);
      palette=mix(palette,vec3(1.,.954,.922),white);
      palette=mix(palette,vec3(.922,.594,.529),.25*(1.-bony));
      result=mix(result,palette,w*.965);
   }else if(r<.8405){
      float ribbon=x-.152*y-.00136*pow(max(y-285.,0.),2.);
      vec3 muscle=mix(vec3(.441,.083,.058),vec3(.766,.195,.119),.46+.21*sin(ribbon*.173)+.11*sin(.427*ribbon+.03*y));
      result=mix(result,muscle*(1.+.96*grain),.54*w);
   }else result=mix(result,vec3(.704,.429,.209)*(1.+.54*grain),.51*w);
 }
 if(r>.8315&&r<.8369&&x>490.){
    float soft=smoothstep(107.,190.,y)*smoothstep(493.,526.,x);
    if(abs(r-.833)<.00038)result=mix(result,vec3(.992,.782,.753)*(1.+.59*grain),soft*.53);
    if(abs(r-.835)<.00038)result=mix(result,vec3(.972,.739,.691)*(1.+.41*grain),soft*.38);
 }

 if(abs(r-.844)<.0004){
    float root=532.+.108*(y-454.)+.047*max(0.,y-595.);
    float u=x-root;
    float trac=u+.028*(y-480.)+1.8*sin(y*.026);
    float fine=sin(trac*2.83+.033*y+.24*r1)+.47*cos(trac*1.31+.01*y);
    float wet=smoothstep(442.,446.,y+.108*u);
    float shift=21.+8.*tanh((508.-y)/11.)+.025*(y-500.);
    float sw=smoothstep(474.,519.,y)*(1.-smoothstep(534.,615.,y));
    float glint=exp(-pow(abs((u-shift)/2.66),2.))*sw;
    float belly=exp(-pow(abs((u-shift-6.)/7.14),2.))*sw;
    vec3 sheet=tint*vec3(.986,1.025,1.088)*(.97+.032*nl+.022*fine+.47*grain);
    sheet=mix(sheet,vec3(.542,.362,.314),.47*glint);
    sheet=mix(sheet,vec3(.864,.524,.459),.54*belly);
    result=sheet;
    vignette=fadeB;
 }
 if(r>.83&&r<.844&&x>572.&&y>427.){
   float f=smoothstep(438.,574.,y)*smoothstep(574.,607.,x)*(1.-smoothstep(635.,663.,x));
   float u=x-.183*(y-468.);
   vec3 pale=mix(vec3(.971,.79,.742),vec3(.77,.449,.267),smoothstep(598.,651.,u))*(1.+.016*sin(u*2.37)+.43*grain);
   result=mix(result,pale,f*.91);
 }
 if(abs(r-.687)<.00042||abs(r-.756)<.0004){
   float k=smoothstep(201.,259.,x);
   float u=smoothstep(292.,318.,y)*(1.-smoothstep(347.,369.,y));
   float ox=267.-.42*(y-319.)-6.9*exp(-pow(abs((y-315.)/2.4),2.));
   float distance=ox-x;
   float core=smoothstep(3.,11.,distance)*(1.-smoothstep(48.,76.,distance))*u;
   float lattice=.43*noise2(vec2(x*.49,y*.46))+.31*noise2(vec2(x*.71+y*.67,y*.72-x*.48))+.26*noise2(xy*1.95);
   float trabeculae=smoothstep(.49,.76,lattice);
   float pores=sin(x*.78+y*.34)*cos(y*.89-x*.18);
   vec3 bone=mix(vec3(.959,.774,.707),vec3(.849,.616,.493),core);
   bone=mix(bone,vec3(.526,.251,.169),.42*core*trabeculae);
   bone+=.085*core*(1.-smoothstep(.012,.087,abs(lattice-.485)))+.034*pores*core;
   bone=mix(bone,vec3(.934,.704,.607),smoothstep(-1.,3.,-distance));
   bone*=.91+.13*nl+.68*grain;
   result=mix(vec3(.654,.417,.238)*(1.+.52*grain),bone,.12+.88*k);
   vignette=smoothstep(191.,239.,x)*(.77+.23*u);
 }
 if(abs(r-.56)<.0004||abs(r-.64)<.0004){
    float x0=x-256.,y0=y-326.;
    float theta=atan(y0,max(4.,x0));
    float band=theta*33.+.098*x0+2.5*sin(.035*x0+theta);
    float striation=.5+.5*cos(band);
    float thin=cos(4.02*band+noise2(xy*.33)*.32);
    float anterior=smoothstep(229.,265.,x)*(1.-smoothstep(281.,353.,x));
    float u=smoothstep(293.,314.,y+0.0*15.)*(1.-smoothstep(338.,356.,y+0.0*19.));
    float fibre=.79+.19*striation+.035*thin+.106*grain;
    vec3 meat=mix(vec3(.625,.056,.048),vec3(.302,.024,.021),smoothstep(257.,325.,x));
    float value=abs(r-.64)<.0004?.84:1.;
    result=mix(result,(.62*meat+.38*tint*vec3(1.52,1.29,1.42))*fibre*value,anterior*(.65+.35*u));
    vignette=max(vignette,anterior*smoothstep(291.,317.,y+0.0*10.));
 }
 if(r>.7505&&r<.7555){
   result=tint*(.8+.15*nl+.11*facing+.6*grain);
   if(r>.7515&&r<.7545){
      float j=smoothstep(232.,271.,x)*(1.-smoothstep(306.,367.,x));
      float rib=sin(.27*x-1.7*y+.26*sin(.21*x));
      if(r<.7525)result*=vec3(1.33,.89,.93);
      if(r>.7525&&r<.7535)result=mix(result,vec3(.773,.252,.153),.65)*(1.+.08*rib);
      if(r>.7535)result=mix(result,vec3(.81,.396,.232),.61)*(1.+.06*rib);
      vignette=smoothstep(207.,255.,x)*(1.-.68*smoothstep(349.,379.,y));
   }else if(r>.7545){
      result=mix(result,vec3(.982,.721,.539),.42);
      vignette=1.;
   }else vignette=.97;
 }
 if(abs(r-.254)<.0004){
    float w=smoothstep(219.,282.,x)*(1.-smoothstep(343.,393.,x));
    result*=mix(vec3(1.),vec3(.886,.852,1.08),w);
 }

 if(!obj&&x<320.&&x>160.&&y>264.&&y<395.&&z>10.&&z<43.){
   float line=286.2+.0022*pow(max(0.,x-221.),2.);
   float dist=y-line;
   float front=smoothstep(192.,250.,x)*(1.-smoothstep(262.,304.,x));
   if(abs(r-.687)<.0004||abs(r-.756)<.0004){
     float p=smoothstep(223.,277.,x);
     float shade=exp(-pow(abs((dist-4.)/4.5),2.));
     result=mix(result,vec3(.41,.179,.132),.43*shade*p);
     float u=1.-smoothstep(198.,248.,x+.28*(y-328.));
     result=mix(result,vec3(.631,.402,.222)*(1.+grain*.73),.74*u);
     vignette*=1.-.55*(1.-smoothstep(194.,229.,x))*smoothstep(303.,371.,y);
   }
   if(abs(r-.751)<.0004){
      float stria=.74+.21*cos(.68*y+.29*x)+.06*grain;
      result=mix(result,vec3(.551,.041,.033)*stria,.7);
      vignette=smoothstep(246.,260.,x)*(1.-smoothstep(278.,288.,x))*smoothstep(302.,310.,y);
   }
   if(r>.7525&&r<.7545)result*=vec3(1.12,.93,.96);
   if(abs(r-.254)<.00045){
      float crease=exp(-pow(abs((dist+1.2)/4.7),2.));
      result=mix(result,vec3(.048,.009,.008),.46*front*crease);
   }
 }
 if(abs(r-.757)<.0004){
    float trab=noise2(xy*.62)*.74+.26*noise2(xy*.19);
    vec3 ivory=mix(vec3(.966,.801,.748),vec3(.548,.274,.183),smoothstep(.41,.85,trab)*.65);
    result=mix(tint,ivory,.35)*(.85+.144*nl+.087*facing+.82*grain);
    vignette=1.;
 }
 if(abs(r-.758)<.0004){
    result=tint*vec3(.88,.98,1.163)*(.637+.181*nl+.102*facing+.86*grain);
    vignette=smoothstep(248.,274.,x);
 }
 if(abs(r-.759)<.0004){
    result=tint*vec3(1.03,1.024,1.045)*(.89+.208*nl+.16*facing+.75*grain);
    vignette=smoothstep(238.,250.,x);
 }
 if((abs(r-.56)<.00042||abs(r-.64)<.00042||abs(r-.751)<.0004)&&x>271.){
   result=mix(result,vec3(.325,.154,.128)*(1.+grain*.89),smoothstep(291.,321.,x)*.86);
 }
 if(abs(r-.254)<.0004){
    float v=smoothstep(219.,280.,x)*(1.-smoothstep(349.,382.,x));
    result*=mix(vec3(1.),vec3(.967,.901,1.098),v);
 }
 if(abs(r-.753)<.0004||abs(r-.754)<.0004){
   float mask=smoothstep(236.,297.,x);
   result=mix(result,vec3(.727,.293,.173)*(1.+grain*.52),.61*mask);
   vignette*=1.-.63*smoothstep(352.,376.,y);
 }
 if(abs(r-.759)<.0004){
   float fibre=.041*sin(2.97*y+.52*x)+.067*cos(.85*y+.28*x);
   result=mix(result,vec3(.526,.043,.032),.27)*(1.+fibre);
 }
 if(abs(r-.758)<.0004){
   float t=smoothstep(221.,265.,x)*(1.-smoothstep(326.,384.,x));
   float ridge=296.+.174*(x-271.)-11.*0.0;
   float w=exp(-pow(abs((y-ridge)/2.3),2.));
   result=mix(result,vec3(.645,.215,.178),t*w*.57);
   result=mix(result,vec3(.13,.055,.049)*(1.+grain),.24*t);
 }
 if(r>.7945&&r<.7975){
   float hair=sin(y*1.54+.3*x);
   result=tint*(.891+.11*nl+.048*hair+.75*grain);
   if(r>.7965)result*=vec3(1.14,1.,1.05);
   vignette=smoothstep(227.,253.,x);
 }
 if(abs(r-.757)<.0004){
   result=mix(result,vec3(.834,.596,.545)*(1.+grain*.39),.34);
   vignette*=smoothstep(309.,334.,x+12.*0.0);
 }
 if((abs(r-.56)<.00042||abs(r-.64)<.00042||abs(r-.751)<.0004)&&x>219.){
   result=mix(result,vec3(.485,.229,.171)*(1.+grain),smoothstep(294.,311.,y)*.8);
 }
 if(abs(r-.797)<.0004){
   float f=smoothstep(265.,291.,x);
   float hi=1.-smoothstep(317.,322.,y);
   float mixBone=1.-smoothstep(249.+(1.-hi)*12.,256.+(1.-hi)*15.,x);
   result=mix(result,vec3(.579,.054,.045)*(1.+.1*sin(1.32*y+.4*x)+grain),.46*f);
   result=mix(result,vec3(.824,.514,.424),mixBone*.62);
 }
 if(abs(r-.756)<.00041||abs(r-.687)<.00041){
   result=mix(result,vec3(.738,.503,.361)*(1.+grain),.39*(1.-smoothstep(215.,250.,x))*smoothstep(341.,379.,y));
 }
 
 if(abs(r-.794)<.0004){
    float start=smoothstep(271.,305.,x),end=smoothstep(357.,389.,x);
    float edge=237.5+.0051*pow(abs(x-308.),2.)-3.8*0.0;
    float low=exp(-pow(abs((edge-y-3.3)/3.5),2.));
    float roll=exp(-pow(abs((edge-y-13.5)/9.3),2.));
    float high=exp(-pow(abs((edge-y-27.)/7.2),2.));
    vec3 mus=mix(vec3(.083,.021,.016),vec3(.302,.045,.042),roll);
    mus=mix(mus,vec3(.117,.029,.02),high*.74);
    mus=mix(mus,vec3(.021,.006,.005),low*.97);
    vec3 inner=mix(tint*vec3(.92,.89,.964),mus,.43);
    vec3 back=mix(vec3(.127,.025,.016),vec3(.19,.024,.019),smoothstep(213.,232.,y+.34*(x-272.)));
    result=mix(back,inner,start);
    result=mix(result,vec3(.14,.036,.018),end*.96);
    result*=1.+.77*grain;
    vignette=smoothstep(224.,268.,x);
 }
  
 if(abs(r-.727)<.00038&&y<451.){
    float l=smoothstep(287.,348.,y)*(1.-smoothstep(411.,450.,y));
    vec3 lining=tint*vec3(1.043,1.154,1.24)*(.92+.08*nl+.42*grain);
    result=mix(result,lining,l*.87);
 }
 if(abs(r-.798)<.00039){
    result=tint*(.836+.151*nl+.083*facing+.49*grain);
    vignette=smoothstep(207.,233.,x)*(1.-smoothstep(379.,407.,x));
 }
 if(abs(r-.254)<.0004){
   float side=smoothstep(215.,266.,x)*(1.-smoothstep(350.,380.,x));
   result*=mix(vec3(1.),vec3(1.073,1.045,1.082),side);
   result=mix(result,vec3(.721,.275,.247)*(1.+grain),.128*side);
 }
 if(abs(r-.758)<.0004){
   result=mix(result,vec3(.143,.059,.05)*(1.+grain*.76),.31);
 }
 if(abs(r-.796)<.0004){
   result=mix(result,vec3(.792,.354,.208)*(1.+grain*.62),.37);
 }
  
 if(abs(r-.423)<.00035||abs(r-.422)<.00035||abs(r-.421)<.00035||abs(r-.434)<.00035){
    float bottom=1.-smoothstep(.4224,.4226,r);
    float enamel=1.-smoothstep(.4214,.4216,r);
    float reveal=smoothstep(184.,239.,x+.18*(y-236.));
    float ao=.68+.204*nl+.18*facing+.38*grain;
    vec3 tone=mix(vec3(.468,.472,.497),vec3(.697,.707,.758),enamel);
    vec3 tooth=tint*tone*ao*(.711+.289*facing);
    tooth+=vec3(.09,.091,.096)*pow(shine,51.)*facing;
    result=tooth;
    if(r>.43){
      float rim=237.5+.0051*pow(abs(x-308.),2.)-3.8*0.0;
      float d=rim-y;
      float recess=exp(-pow(abs((d-3.3)/3.5),2.));
      float roll=exp(-pow(abs((d-13.5)/9.3),2.));
      vec3 post=mix(vec3(.065,.011,.009),vec3(.272,.042,.04),roll);
      post=mix(post,vec3(.031,.006,.005),.86*recess);
      result=mix(tint*ao,post*(1.+grain),smoothstep(289.,318.,x));
    }
    vignette=reveal;
 }

 if(abs(r-.254)<.00039){
   float edge=1.-smoothstep(210.,256.,x);
   float q=smoothstep(207.,223.,x);
   vignette=max(vignette,.86+.14*q);
   vec3 rosy=mix(vec3(.72,.348,.216),vec3(.87,.506,.35),smoothstep(.44,.84,facing));
   result=mix(result,rosy,.185*edge);
 }
 if(abs(r-.423)<.00039||abs(r-.422)<.00039||abs(r-.421)<.00039||abs(r-.434)<.00039){
   float veil=1.-smoothstep(211.,263.,x+.23*(y-232.));
   result=mix(result,vec3(.48,.32,.205)*(1.+.42*grain),veil*.27);
   vignette*=1.-.22*veil;
 }
 if(r>.8375&&r<.8425&&y>160.){
   float stem=570.+.115*(y-215.)+3.55*sin((y-254.)*.015);
   float distanceToSpine=x-stem;
   float extent=8.+.082*max(0.,y-205.)+.00057*pow(max(0.,y-301.),2.);
   float taper=smoothstep(187.,270.,y);
   float nuchal=smoothstep(251.,474.,y+.13*(x-625.));
   float along=x-.12*y-.0013*pow(max(0.,y-314.),2.);
   if(r<.8385||r>.8415){
     float w=1.-smoothstep(-2.,3.,distanceToSpine);
     float ray=.5+.5*cos(.081*y+1.51*sin(y*.027)-.047*(x-572.));
     float high=r>.8415?1.:0.;
     vec3 bone=mix(vec3(.97,.782,.735),vec3(.992,.868,.81),.62*high+.3*ray);
     bone*=1.+grain*.35;
     result=mix(result,bone,.72*taper*(1.-w));
     if(r<.8385){
       float ramp=smoothstep(extent-14.,extent+13.,distanceToSpine);
       vec3 fascia=mix(vec3(.968,.718,.658),vec3(.733,.35,.24),ramp*(1.-.68*nuchal));
       result=mix(result,fascia*(1.+grain*.5),taper*.72*(1.-w));
     }
   }else{
     float j=smoothstep(284.,513.,y-.35*(x-617.));
     float fat=smoothstep(630.,692.,along+.136*y);
     vec3 ochre=mix(vec3(.905,.558,.365),vec3(.818,.471,.23),.64*fat);
     vec3 muscle=mix(vec3(.61,.116,.075),ochre,j);
     vec3 surface=mix(muscle,vec3(.83,.509,.255),smoothstep(.8403,.841,r));
     result=mix(result,surface*(1.+.045*sin(along*.55)+.38*grain),taper*(.09+.59*j));
     float rim=1.-smoothstep(extent-4.,extent+21.,distanceToSpine);
     result=mix(result,vec3(.97,.754,.635)*(1.+.4*grain),.72*rim*nuchal);
   }
 }

 if(abs(r-.797)<.00037){
    result=tint*vec3(.95,.916,.908)*(.84+.16*nl+.124*facing+.55*grain);
    result*=1.-.42*smoothstep(351.,380.,x);
    vignette=1.;
 }
 if(abs(r-.254)<.00037)result=mix(result,vec3(.313,.118,.109)*(1.+grain),smoothstep(363.,398.,x)*.34);
 if(abs(r-.798)<.00037)result=mix(result,vec3(.496,.18,.15)*(1.+grain),smoothstep(350.,399.,x)*.63);
 
 if(abs(r-.675)<.00038){

   float x0=331.+.28*(y-382.);
   float t0=smoothstep(x0-30.,x0+6.,x)*smoothstep(333.,382.,y);
   float w=smoothstep(x0+4.,x0+26.,x);
   vec3 skinW=mix(vec3(.87,.360,.184),vec3(.898,.318,.178),w);
   result=mix(result,skinW*(1.+.57*grain),t0);
 }
 if(r>.8505&&r<.8545){
   float n0=.952+.036*nl+.046*facing+.31*grain;
   vec3 tone=tint*n0;
   if(r<.8515){
    float upper0=smoothstep(-18.,.7,z);
    result=mix(result,tone*vec3(1.05,1.064,1.085),upper0);
   }else if(r<.8525){
    result=mix(result,tone,.93);
    float t0=smoothstep(355.,385.,y);
    vignette=fadeB;
   }else{
    result=tone;
    if(r>.8535)result+=vec3(.097,.061,.049)*pow(shine,35.);
    vignette=fadeB;
   }
 }
 if(!obj&&x>176.&&x<225.&&y>219.&&y<307.&&abs(r-.254)>.0004){
   float tipShade=exp(-pow(abs((x-194.)/11.3),2.)-pow(abs((y-266.)/27.),2.));
   result=mix(result,vec3(.576,.339,.168)*(1.+grain*1.32),.8*tipShade);
   if(abs(r-.698)<.0004||abs(r-.859)<.0004||abs(r-.681)<.0004)vignette=max(vignette,.96*tipShade);
 }
 if(abs(r-.856)<.0004)result*=1.-.32*smoothstep(223.,239.,x)*(1.-smoothstep(250.,282.,x));
 if(abs(r-.858)<.00038){
  result=mix(result,vec3(.16,.044,.024)*(1.+grain),1.-smoothstep(8.,28.,z));
 }
 if(abs(r-.388)<.00038){
    result=mix(result,tint*(.889+.17*nl+.093*facing+.62*grain),.61)*vec3(.99,.94,1.012);
 }
 // The closed facial shell owns both vermilion borders and the motion of the chin.
 float facialShell=smoothstep(0.,.46,0.0)*(1.-smoothstep(193.,215.,x))*smoothstep(179.,219.,y)*(1.-smoothstep(330.,370.,y));
 vignette*=1.-facialShell;
 float underJaw=352.+(x-225.)*.085;
 vignette*=1.-0.0*smoothstep(underJaw-26.,underJaw+12.,y)*(1.-smoothstep(288.,338.,x));
 if(abs(r-.681)<.00038) vignette*=1.-smoothstep(.03,.55,0.0);

 // Only the frontmost fragment is composited over the mannequin.
 gl_FragColor=vec4(pow(result,vec3(.454545)),clamp(vignette,0.,1.));
}`;
 };
 m.customProgramCacheKey=()=> 'tn03-sagittal-section';
 m.transparent=true;m.forceSinglePass=true;
 m.depthWrite=false;
 return m
}
// mm-scale registered head projection: 3 units per model mm. Positive depth faces viewer.
function makeSection(T,S){
const {max,min,pow:power,exp,abs,sqrt,floor}=Math;
const Attr=new T.BoxGeometry().attributes.position.constructor;
const V=T.Vector3, g=new T.Group(); S.add(g)
const C=(n)=>min(1,max(0,n)), ease=n=>{const t=C(n);return t**2*(3-2*t)},lerp=(a,b,t)=>a+(b-a)*t
const color=h=>new T.Color(h),mats={},pool=[]
let cursor=0,preview=false;
const proxies=new Map();
function restoreDetail(dispose=false){
 for(const [mesh,bank] of proxies){
  if(dispose){
   (mesh.geometry===bank.full?bank.low:bank.full).dispose()
  }else if(mesh.geometry!==bank.full){
   mesh.geometry=mesh.children[0].geometry=bank.full;
   mesh.visible=bank.visible
  }
 }
 if(dispose)proxies.clear()
}
function surface(name,positions,colors,indices,rough=.48){
 let ob=pool[cursor++], geo=ob?.geometry
 if(preview&&ob&&!proxies.has(ob)){
  // Use a second, reusable sampling grid only during motion. Every sample
  // evaluates the film's surface directly. No cross-fade between poses.
  const full=geo;
  geo=new T.BoxGeometry();geo.clearGroups();geo.deleteAttribute("normal");geo.deleteAttribute("uv");
  geo.setAttribute('position',new Attr(positions,3));geo.setAttribute('color',new Attr(colors,3));geo.setIndex(indices);
  proxies.set(ob,{full,low:geo,visible:ob.visible});
  ob.geometry=ob.children[0].geometry=geo
 }
 if(!ob||geo.attributes.position.count!==positions.length/3){
   if(ob){g.remove(ob);ob.geometry.dispose()}
   geo=new T.BoxGeometry();geo.clearGroups();geo.deleteAttribute("normal");geo.deleteAttribute("uv")
   geo.setAttribute('position',new Attr(positions,3));geo.setAttribute('color',new Attr(colors,3));geo.setIndex(Array.isArray(indices)?indices:Array.from(indices))
   const m=mats[rough]??=sectionMaterial(rough)
   ob=new T.Mesh(geo,m); ob.name=name; ob.castShadow=false;ob.receiveShadow=false;
   pool[cursor-1]=ob;g.add(ob)
 } else {
   const a=geo.attributes;
   if(a.position.array!==positions)a.position.array.set(positions);
   if(a.color.array!==colors)a.color.array.set(colors);
   a.position.needsUpdate=a.color.needsUpdate=true
 }
 geo.computeVertexNormals();ob.frustumCulled=false;ob.visible=true;return ob
}
function point(x,y,z=0){return new V(z/3,435-y/3,75-x/3)}
function smooth(rows,n){const r=new T.CatmullRomCurve3(rows.map(([x,y,z=0])=>new V(x,y,z)));return r.getPoints(n)}
function sculpt(name,rows,hues,d=0,n=54,k=18,rough=.51){
 const paths=rows.map((r)=>smooth(r,n)), spans=hues.map(color),ind=[],p=[],co=[]
 for(let i=0;i<=n;i++){
   const q=new T.CatmullRomCurve3(paths.map(r=>r[i])).getPoints(k)
   for(let j=0;j<=k;j++){
    const a=i*(k+1)+j,t=j/k,u=i/n
    const {x,y,z}=q[j]
    p.push(...point(x,y,d+z).toArray())
    const mix=t*(spans.length-1),i0=min(spans.length-2,floor(mix))
    let c=spans[i0].clone().lerp(spans[i0+1],mix-i0)
    c.multiplyScalar(.88+.12*Math.sin(Math.PI*u)+.017*Math.cos(1.47*x+.53*y)*Math.sin(y/3))
    co.push(...c.toArray())
    if(i&&j)ind.push(a-k-2,a-k-1,a,a-k-2,a,a-1)
   }
 }surface(name,p,co,ind,rough)
}
function band(name,edge1,edge2,hues,depth,bump=3,n=56,k=16){
 const l=smooth(edge1,12),r=smooth(edge2,12)
 const center=l.map((p,i)=>{const pt=p.clone().lerp(r[i],.5);return [pt.x,pt.y,pt.z+bump]})
 sculpt(name,[edge1,center,edge2],hues,depth,n,k)
}
function rail(name,points,r,c,d=0,n=36,k=9,rough=.42){
 const a=new T.CatmullRomCurve3(points.map(([x,y,z=0])=>point(x,y,z+d))),tg=new T.TubeGeometry(a,n,r/3,k,false);
 let col=color(c),co=[]
 for(let i=0;i<tg.attributes.position.count;i++)co.push(...col.toArray())
 surface(name,tg.attributes.position.array,co,tg.index.array,rough);tg.dispose()
}
function ellipse(name,x,y,z,rx,ry,rz,c,angle=0,rough=.4,shape=1){
 let p=[],co=[],idx=[],a0=Math.cos(angle),a1=Math.sin(angle),col=color(c)
 const n=36,k=32;const pow=v=>Math.sign(v)*power(abs(v),shape);
 for(let i=0;i<=n;i++){let a=(i/n-.5)*Math.PI
  for(let j=0;j<=k;j++){
    let t=j/k*Math.PI*2,l=pow(Math.cos(a)*Math.cos(t))*rx,b=pow(Math.sin(a))*ry
    p.push(...point(x+l*a0-b*a1,y+b*a0+l*a1,z+Math.cos(a)*Math.sin(t)*rz).toArray())
    co.push(...col.clone().multiplyScalar(.76+.25*Math.cos(a)).toArray())
    let id=i*(k+1)+j;if(i&&j)idx.push(id-k-2,id-k-1,id,id-k-2,id,id-1)
  }
 }return surface(name,p,co,idx,rough)
}
// Parametric mucosa. All layers use a common projected contour, plus
// an inward return for a soft tissue edge in depth.
// These surfaces have identical positions, normals and colour in all four poses.
const staticSheets=new Set(['buccal sulcus','continuous gingiva and palatoglossal pillar',
 'maxillary crown','reflected gingiva at the oral vestibule','gingival margin of opposite dental arcade',
 'maxilla: anterior alveolar process and palatal vault','maxilla: return of the far bony cortex',
 'attached maxillary gingiva and palatal mucoperiosteum','buccal vestibule adjoining lower lip',
 'fibrous attachment on the inner mandibular cortex','lateral continuation of the mandibular body']);
function sheet(name,F,cols,uSteps=64,vSteps=20,r=.66){
 const prior=pool[cursor];
 if(prior?.name===name&&staticSheets.has(name)){cursor++;return prior}
 if(preview){
  const bank=proxies.get(prior);
  if(bank&&prior.geometry===bank.full){
   bank.visible=prior.visible;
   prior.geometry=prior.children[0].geometry=bank.low
  }
  const leaf=name==='epiglottis',food=name==='food bolus';
  uSteps=leaf?76:food?32:Math.max(12,Math.ceil(uSteps/4));
  vSteps=leaf?18:food?20:Math.max(7,Math.ceil(vSteps/4));
 }
 const row=vSteps+1,count=(uSteps+1)*row;
 const reuse=prior?.geometry.attributes.position.count===count&&(!preview||proxies.has(prior));
 const p=reuse?prior.geometry.attributes.position.array:new Float32Array(count*3);
 const co=reuse?prior.geometry.attributes.color.array:new Float32Array(count*3);
 const idx=reuse?null:new Array(6*uSteps*vSteps),cs=cols.map(color);
 // Column weights and triangle topology do not change along a row.
 const palette=Array.from({length:row},(_,j)=>{
  const v=j/vSteps,a=v*(cols.length-1),s=min(cols.length-2,floor(a));
  const rgb=cs[s].clone().lerp(cs[s+1],a-s);
  return [v,rgb.r,rgb.g,rgb.b]
 });
 let offset=0,n=0;
 for(let i=0;i<=uSteps;i++){
  const u=i/uSteps;
  for(let j=0;j<row;j++){
   const col=palette[j],pt=F(u,col[0]),lum=pt[3]??1;
   p[offset]=pt[2]/3;co[offset++]=col[1]*lum;
   p[offset]=435-pt[1]/3;co[offset++]=col[2]*lum;
   p[offset]=75-pt[0]/3;co[offset++]=col[3]*lum;
   if(idx&&i&&j){
    const id=i*row+j;
    idx[n++]=id-row-1;idx[n++]=id-row;idx[n++]=id;
    idx[n++]=id-row-1;idx[n++]=id;idx[n++]=id-1
   }
  }
 }
 const mesh=surface(name,p,co,idx,r);
 if(staticSheets.has(name))mesh.userData.fixedSection=true;
 return mesh
}
const PI=Math.PI, sin=Math.sin,cos=Math.cos,gauss=(t,c,w)=>exp(-(((t-c)/w)**2))
function curve(points){
 const p=points.map(([x,y,z=0])=>new V(x,y,z))
 const c=new T.CatmullRomCurve3(p)
 // Many adjacent vertices share a curve parameter. Callers mutate their
 // returned vectors so the cached point must stay private.
 let last=-1;
 const pt=new V();
 return u=>{u=C(u);if(last!==u){c.getPoint(u,pt);last=u}return pt.clone()}
}
function span(name,A,B,cs,d,h=4,n=65,k=22,rough=.66){
 const l=curve(A),r=curve(B)
 return sheet(name,(u,v)=>{
  let a=l(u),b=r(u)
  let P=a.lerp(b,v)
  return [P.x,P.y,P.z+d+h*power(sin(PI*v),.7),.90+.1*sin(PI*u)]
 },cs,n,k,rough)
}
// Evaluate a one-dimensional boundary without allocating a vector for each sample.
function boundary(points){
 let last=NaN,result;
 return t=>{
  if(last===t)return result;
  let j=0;while(j<points.length-2&&points[j+1][0]<t)j++;
  const b=points[j],c=points[j+1],a=points[j-1]||b,d=points[j+2]||c,dx=c[0]-b[0],s=C((t-b[0])/dx);
  const delta=c[1]-b[1];
  let m=(c[1]-a[1])*dx/(c[0]-a[0]),n=(d[1]-b[1])*dx/(d[0]-b[0]);
  if((b[1]-a[1])*delta<=0)m=0;
  if((d[1]-c[1])*delta<=0)n=0;
  last=t;result=b[1]+delta*ease(s)+s*(1-s)*((1-s)*m-s*n);
  return result
 }
}
function value(points,t){
 let j=0;while(j<points.length-2&&points[j+1][0]<t)j++
 let b=points[j],c=points[j+1],a=points[j-1]||b,d=points[j+2]||c,dx=c[0]-b[0],s=C((t-b[0])/dx)
 return b.map((x,k)=>{
  const delta=c[k]-x
  let m=(c[k]-a[k])*dx/(c[0]-a[0]),n=(d[k]-b[k])*dx/(d[0]-b[0])
  if((x-a[k])*delta<=0)m=0;if((d[k]-c[k])*delta<=0)n=0
  return x+delta*ease(s)+s*(1-s)*((1-s)*m-s*n)
 })
}
const wall=[0x8c4b38,0xbc6453,0xe28d70,0xf5b590,0xe5a082,0xcf876c,0xb7725d]
const lining=[0x692b20,0xa05040,0xd77e69,0xe79c85,0xffc1a0,0x963831]
const cart=[0x894e31,0xcc9065,0xefd0a1,0xffdfb6,0xf3c899,0xc9946b,0x965133]
const bone=[0xcc8d71,0xeec690,0xffefd2,0xffedd0,0xb16a50]
const flesh=[0xbc7158,0xe9a58a,0xd88669,0xcd755a,0x94503d]
const dark=[0x57241a,0x763320,0x95452b,0x723022,0x4c211c]
const tail=762
// The cranial base, deep neck & fascia are continuous behind both lumens.
span('deep cervical tissue',[[152,12],[141,151],[179,223],[172,331],[245,427],[325,496],[360,tail]],[[673,12],[680,130],[683,200],[704,310],[707,422],[701,535],[746,tail]],[0xe39a72,0xe6a07f,0xecad88,0xebba9e,0xd69f85],-80,7)
span('lower dental arch',[[193,291],[235,296],[275,307],[304,314],[343,333],[368,346]],[[191,365],[235,391],[290,384],[329,388],[356,373],[371,347]],flesh,-46,6)
span('mandible',[[197,304],[220,328],[241,363],[292,375],[319,374]],[[198,333],[213,372],[241,391],[294,384],[319,374]],bone,-30,4)


// Parametric median section of the craniovertebral junction, cervical column and nape.
// Coordinates are referenced to the same posterior pharyngeal wall as the moving soft tissue.
{
 const rim=boundary([[15,340],[51,430],[79,470],[118,491],[146,500],[175,503],[218,503],[317,519],[374,527],[454,532],[508,538],[602,549],[757,573]])
 const column=(name,a,b,h,inks,r,d=-45)=>{
   sheet(name,(u,v)=>{
    const y=14+u*(tail-14),x=rim(y),l=a(y),q=b(y)
    return [x+lerp(l,q,v),y,d+h*sin(v*PI),.9+.1*sin(v*PI)]
   },inks,102,max(10,inks.length*3),r)
 }
 const bend=y=>85*gauss(y,39,66)+25*gauss(y,112,51)
 const space=y=>39+.010*(y-220)+bend(y)*.48
 const arch=y=>space(y)+24.4+.33*bend(y)
 column('deep nuchal muscle and fascia',y=>-12,y=>245+bend(y),4,
   [0x91432f,0xdb8056,0xb96044,0xd58064,0xd28469,0xc36154,0xaf4136,0xc85446,0xe47b64,0xdb7451,0xe09367,0xd69a71,0xe2aa78,0xcf986f,0xcd9066],.831,-63)
 column('prevertebral fascia and longus colli',y=>-19,y=>6,3,
  [0x82301f,0xb1462c,0xda6647,0xea9470,0xc26a59,0xcf7e68],.832,-41)
 column('vertebral ligament',y=>-1,y=>space(y)+2,2,
  [0xa75248,0xe49b84,0xeac6af,0xc99479,0xe5a985,0xce8073],.832,-37)
 column('dura and subarachnoid space',y=>space(y)-1,y=>arch(y)+3,2,
  [0xab5847,0xb96b59,0xe1987c,0xffe5c9,0xffded1,0xffddcc,0xf6d2c4,0xb87265,0x85462e],.832,-35)
 column('cervical cord',y=>space(y)+4,y=>arch(y)-4,2.3,
   [0xdd9d93,0xffd7c9,0xffe7dc,0xffdcd7,0xf7d0be,0xda9589],.835,-29)

 // Ligamenta flava bridge the laminae, with interspinous connective tissue posteriorly.
 const napeRoot=y=>rim(y)+arch(y)
 const skinLine=y=>649+36*gauss(y,114,96)+10*ease((y-218)/181)+.21*max(0,y-325)+.00123*max(0,y-367)**2
 const skyline=y=>max(skinLine(y),napeRoot(y)+34)
 const fascia=y=>skyline(y)-16-4*gauss(y,215,80)-12*ease((y-322)/210)
 const lam=y=>napeRoot(y)+10.5+5.5*ease((y-216)/130)+27*ease((y-302)/209)
   +5.7*gauss(y,218,16)+5.8*gauss(y,267,16)+6.2*gauss(y,321,16)+6.2*gauss(y,377,18)+7.2*gauss(y,435,17)+9.2*gauss(y,496,21)
 function nape(name,A,B,d,h,palette,material,n=155,k=30){
  sheet(name,(u,v)=>{
   const y=17+(tail-17)*u;
   let x=lerp(A(y),B(y),v),curve=power(sin(v*PI),.59)
   return [x,y,d+h*curve, .84+.16*curve+.019*sin(y*.06+v*6)]
  },palette,n,k,material)
 }
 nape('interlaminar fascia',y=>napeRoot(y)-3.5,y=>lam(y)+3.4,-34,1.6,[0xe4b199,0xf7d5be,0xf6d5c1,0xedc2ab,0xeebea8,0xe1a489,0xd38c72,0xc5674f],.838)
 nape('deep paraspinal layer',y=>lam(y)-.2,y=>lerp(lam(y),fascia(y),.63),-47,2.6,[0x8a3028,0xb9543b,0xe27c52,0xc05842,0xb34331,0x97382e,0xa04438],.839)
 nape('outer nuchal layer',y=>lerp(lam(y),fascia(y),.61),y=>fascia(y)+1,-44,1.9,[0xeea377,0xb8422d,0xc6573a,0xac3426,0xc0402c,0xd75f40,0x9e4431],.84)
 nape('subcutaneous tissue and posterior skin',y=>fascia(y),y=>skyline(y)+8,-42,2.1,[0xce775b,0xf8b983,0xf5ca90,0xeac58f,0xdfb483,0xe8bc89,0xd8a372,0xbe8b66,0xbf8961,0xc68c65],.841)

 sheet('longitudinal fascial plane at the cervicothoracic transition',(u,v)=>{
     let y=444.35+u*(tail-444.35);
     let a=rim(y),b=a+space(y);
     let band=gauss(y,520,31)*gauss(v,.58,.33);
     return [lerp(a-1.85,b+1.1,v),y-4.3*v,-19.9+2.45*sin(v*PI)+.75*band,.96+.032*sin(v*117-.02*y)];
 },[0xba7565,0xe7a596,0xffcfbd,0xffe1d6,0xffe9e2,0xffe4d9,0xfbd5cc,0xf0b3a2,0xc98680],193,56,.844)
 const compact=[0xe1a585,0xe7b599,0xffdac0,0xffe7d9,0xffe4d3,0xffe2cd,0xfbe1ca,0xefc2ad,0xd3907c]
 const cortex=(name,a,b,r,h=3,n=28,base=-28)=>{
  const A=curve(a),B=curve(b)
  sheet(name,(u,v)=>{
   let p=A(u).lerp(B(u),v),thick=sin(PI*v)**.54*sin(PI*u)**.45
   return [p.x,p.y,base+h*thick,1-.08*cos(2*PI*u)]
  },compact,n,20,r)
 }
 cortex('clivus and basiocciput',[[335,16],[392,36],[455,63],[484,98],[495,132],[511,150],[530,145]],[[411,12],[431,16],[480,43],[507,71],[523,104],[539,136],[530,145]],.833,3,55)
 cortex('occipital squama at foramen magnum',[[585,129],[600,111],[615,99],[642,90],[675,77],[697,61]],[[588,135],[607,129],[628,118],[648,111],[682,98],[700,87]],.834,3,42,-25)
 cortex('anterior arch of atlas',[[496,151],[498,163],[496,177],[502,186]],[[513,151],[515,163],[514,175],[511,186]],.833)
 cortex('odontoid of axis',[[525,139],[517,155],[517,178],[513,196],[512,205]],[[527,139],[535,153],[536,178],[537,196],[537,205]],.833)
 // The posterior arch at C1 is distinct from the taller spinous processes below.

 function spin(y,len,drop,k){
  // Rounded section contours, separate from their neighbours across the interlaminar intervals.
  const tip=[0,19,25,25.6,28,33,37,46,51,54,55,56][k]||31
  const down=drop*.91
  const h0=k===1?19.5:(k===2?23.4:23+min(2,(k-3)*.6))
  const thick=k===1?8.5:7.5+.34*ease((k-3)/4)
  sheet('lamina and spinous base '+k,(u,v)=>{
    const t=2*u-1;
    const w=tip+3.7*sqrt(max(0,1-t*t));
    let bulge=1.9*power(abs(t),5)
    const left=-3.2+bulge+.3*sin(4*t)
    const half=lerp(h0,thick,ease((v-.09)/.79))+1.8*gauss(v,.84,.1)
    const yy=y+t*half+down*ease((v-.17)/.83)
    const xx=napeRoot(yy)+lerp(left,w,v)+.48*sin(v*PI)*sin(t*PI)
    const q=sin(PI*v)**.55*max(0,1-t*t)**.46
    return [xx,yy,-28+2.5*q,.88+.16*q+.11*gauss(abs(t),.79,.105)]
  },[0xe4aa93,0xf8cdb1,0xf6ceb8,0xffdcc2,0xffdeca,0xffdfc7,0xffd6bd,0xf2c9b2,0xecbd9d],34,32,.842)
 }
 spin(157,25,1,1)
 let levels=[189,239,290,342,396,450,507,566,629,698,768]
 for(let j=0;j<levels.length-1;j++){
  let A=levels[j],B=levels[j+1],height=B-A
  let w=space((A+B)*.5),tilt=.11+.054*cos(j*.6)
  function block(name,start,end,d,r,inks,depth){
   sheet(name,(u,v)=>{
    let endp=abs(2*u-1),side=abs(2*v-1)
    let x=lerp(.5,w-1,v)+(.5-v)*(d+4.7*endp**7+2.2*cos(endp*3.14))
    let y=lerp(start,end,u)-(2*u-1)*(2.5*side**8)-tilt*x+.85*sin(v*PI)
    let shell=1-.14*endp**10-.06*side**6+.102*gauss(endp,.77,.091)+.095*gauss(side,.82,.068)
    let plump=(1-endp**5)*(1-side**5)
    return [rim(y)+x,y,depth+1.35*plump,shell*(1+.025*cos(33*v-7*u)*sin(17*u))]
   },inks,20,24,r)
  }
  block('vertebral body '+(j+2),A,B-8,0,.833,compact,-24)
  block('intervertebral disc '+(j+2),B-8.8,B+.85,1,.836,[0xc69a8f,0xc7a29d,0xcda599,0xdbc0b9,0xd6b5aa,0xd7b7aa,0xd7a698],-26)
  spin(A+height*.36,[20,24,29,36,44,46,52,56,56,56][j],[9,11,12,14,18,24,25,28,29,30][j],j+2)
 }
}

// Anterior oral floor, symphysis and the superior mental spine, in relation to the tongue.
span('anterior floor and chin',[[190,311],[203,302],[235,311],[255,325],[320,349],[363,350]],[[195,350],[206,385],[234,411],[279,409],[328,386],[366,373]],[0x895235,0xc38c60,0xdfa875,0xe9b57f,0xcc905f,0xb27847],3,5)
span('symphysis of mandible',[[208,293],[211,326],[215,354],[220,375],[236,390],[251,390]],[[211,293],[234,319],[241,335],[236,361],[247,378],[251,390]],bone,18,4,48)
span('genial tubercle',[[231,334],[236,336],[238,338]],[[231,343],[236,342],[238,338]],cart,24,2,20,8)
span('gingiva at the lower incisors',[[192,305],[207,295],[228,300],[247,314]],[[191,323],[201,355],[231,351],[247,314]],wall,11,2,28,14)

// Lateral nasal wall visible in a parasagittal window. The septum is removed
// for this view. The lower airway continues behind the moving soft palate.
{
 const shell=(name,top,under,palette,d,h,r,k=102,l=34,tex=0)=>{
  const contour=pts=>pts.map(([x,y])=>[x-(r===.765?15:r===.766?16:0)*ease((x-288)/80),y+(r===.765?-.9:0)]);
  const A=curve(contour(top)),B=curve(contour(under));
  sheet(name,(u,v)=>{
    let pt=A(u).lerp(B(u),v);
    const roll=power(sin(PI*v),.61)*power(sin(PI*u),.38);
    const ridge=gauss(v,.73,.105)*gauss(u,.54,.38);
    const striae=(sin(87*v+4*sin(u*9.4))+.3*cos(161*v+.28*pt.x))*.016*tex;
    return [pt.x,pt.y,d+pt.z+h*roll+.53*ridge+striae,
        (.86+.14*sin(u*PI)+.12*roll+.14*ridge+striae-.06*cos(9*u+6*v))];
  },palette,k,l,r)
 };
 // Mucosal bed, posterior choana and deep nasopharyngeal roof.
 const A=curve([[138,162],[173,110],[223,60],[274,35],[326,27],[370,26],[402,36],[437,49],[469,73],[495,112],[505,145],[508,175],[510,205],[501,236]]);
 const B=curve([[138,162],[183,179],[223,188],[273,178],[325,177],[369,187],[401,207],[424,232],[441,244],[452,248],[463,248],[477,244],[491,240],[501,236]]);
 sheet('nasal vestibule, lateral recesses and nasopharynx',(u,v)=>{
  let pt=A(u).lerp(B(u),v),x=pt.x,y=pt.y;
  const border=value([[25,331],[38,385],[61,422],[87,452],[113,465],[145,469],[209,470],[240,474]],y)[1];
  const edge=x-border;
  let light=1-.41*gauss(y,154,13)-.23*gauss(y,115,17)+.16*gauss(edge,-15,21)+.065*cos(.09*y+.067*x);
  return [x,y,-9+3.6*gauss(edge,-2,11)+1.3*sin(PI*u)*sin(PI*v)-26*ease((y-178)/54),light]
 },[0xba5a38,0x973e1b,0x753518,0x452211,0x592418,0x652c1a,0x4a1e14,0x2d100b,0x542417],174,76,.762)
 shell('posterior choanal roof and pharyngeal mucosa',
 [[204,78],[250,41],[305,24],[351,19],[402,31],[445,53],[477,81],[495,118],[503,146],[506,173],[507,193],[508,216]],
 [[204,78],[250,59],[303,53],[344,56],[383,72],[417,95],[437,115],[453,146],[462,170],[466,184],[470,202],[472,216]],
 [0xc28359,0xf5bc87,0xe59861,0xd67745,0xac4f2c,0x903e24,0x682816,0x46180e,0x341409],-4,4.4,.763,144,46,1)
 const turb=[0x31120a,0x4c1e13,0x683125,0xa75946,0xd6826d,0xe7927d,0xf8a991,0xffb9a0,0xffc2a9,0xffc8b0,0xe1a78b,0xa86855,0x59281a,0x280c07];
 shell('inferior nasal concha and inferior meatus',
 [[183,102],[205,99],[231,96],[255,95],[282,97],[306,100],[328,105],[350,111],[364,119],[370,125],[373,131],[371,136]],
 [[183,102],[206,123],[231,133],[255,140],[284,144],[307,146],[328,148],[348,148],[361,146],[367,143],[370,140],[372,137]],
 turb,1.3,4.35,.765,147,49,.23)
 shell('middle nasal concha',
 [[220,52],[231,47],[249,39],[267,37],[290,36],[310,40],[323,47],[338,61],[352,73],[367,85],[383,96],[387,102]],
 [[220,52],[231,71],[249,81],[268,85],[287,88],[308,91],[325,94],[341,98],[358,104],[372,108],[384,105],[387,102]],
 [0xce955e,0xdf9c73,0xe5a878,0xe9aa7e,0xe8a878,0xeaad83,0xe4a47f,0xbe7252,0x8d4127,0x502114,0x280f08],1.4,2.4,.766,118,51,.26)
 // The posterior nasal lining curls around the free tip of the inferior concha.
 shell('lateral nasal mucosa beneath the conchae',
 [[173,118],[210,81],[246,41],[285,24],[311,38],[337,48],[358,64],[384,88],[392,102],[388,124],[379,143],[369,151]],
 [[176,184],[210,180],[245,174],[282,168],[317,161],[335,158],[350,155],[358,154],[362,153],[365,153],[368,152],[369,151]],
 [0x945138,0xb96d50,0xd99877,0xe89e79,0xd68b68,0xbe7154,0xba6c53,0xe79675,0xe2a37c,0xac5940],-1,.71,.769,127,66,.4)
 // Roof of the nasal pharynx continuously slopes beneath the skull base.
 shell('posterior choanal contour',
 [[302,31],[323,40],[343,52],[367,68],[392,82],[415,97],[437,112],[452,134],[463,158],[470,183],[474,211],[474,237]],
 [[302,31],[316,52],[350,75],[368,92],[381,103],[375,129],[359,149],[361,164],[391,169],[425,193],[455,222],[474,237]],
 [0x401208,0x351009,0x441609,0x742712,0x954123,0xb36244,0xd0845c,0xe29873,0xce815d,0xc37553,0xbc714e,0x99492c,0x522015],1.48,1.28,.770,161,63,.35)
 shell('nasal roof and cut surface of skull base',
 [[278,14],[318,8],[365,13],[410,25],[444,48],[477,81],[491,120],[501,152],[504,188],[507,223]],
 [[278,14],[312,50],[342,72],[394,90],[426,108],[448,127],[463,155],[470,182],[473,202],[475,223]],
 [0xf0bd9d,0xf3c4a9,0xffdcc6,0xfbd7be,0xffe1c9,0xf5b7a3,0xf09a79,0xdb774a,0xa9512e,0x502013,0x2a0d06],4.1,1.38,.771,164,57,.5)
 shell('deep tissue over the posterior nasal roof',
 [[315,45],[328,32],[348,20],[374,17],[394,24],[404,37],[404,48],[399,54]],
 [[315,45],[329,59],[346,67],[363,68],[378,67],[391,63],[397,58],[399,54]],
 [0xeacfaa,0xe2b08b,0xe19474,0xe28d6d,0xe58066,0xe9856e,0xe77e66,0xed967a,0xf2ad91,0xffdfc9],8,1.5,.772,77,38,.3)
}

const fixed=cursor
function build(t,draft=false){
 preview=draft;
 cursor=fixed;
 const e=(a,b)=>ease((t-a)/(b-a)),pulse=(a,b,c,d)=>e(a,b)*(1-e(c,d))
 const close=pulse(427/30,478/30,1002/30,1028/30);
 const lift=pulse(24.65,27.45,31.45,33.84),seal=pulse(19.56,22.66,30.4,33.08)+pulse(51.7,53.35,55.5,57.4)
 const flap=pulse(26.05,28.05,30.9,33.22),gl=pulse(24.15,25.59,31.98,33.62)+pulse(50,51.5,54,54.38)
 const ues=pulse(28.32,29.95,31.77,33.12)
 const X=-18*lift,Y=-32*lift,move=a=>a.map(([x,y,z=0])=>[x+X,y+Y,z])
 const timePath=[[14,309,225,32,16.4,-.09],[17.72,309,225,32,16.4,-.09],[18.95,342,226,34,15,.06],[20.28,369,226,31,14,.34],[21.85,393,231,30,16,.62],[23.4,415,237,31,16,.86],[25.2,440,252,32,16,1],[26.75,450,271,30,18,1.1],[28.24,454,311,27,19,1.32],[29.43,466,360,30,18,1.43],[30.5,474,450,37,14,1.47],[31.55,484,513,41,12,1.46],[32.46,495,602,45,11,1.42],[33.45,518,757,49,9,1.4]]
 const [,fx,fy,rx,ry,ang]=value(timePath,t)
 const postBase=boundary([[80,387],[103,449],[123,464],[158,468],[230,471],[317,487],[374,495],[454,500],[508,506],[602,517],[757,541]])
 const base=boundary([[343,452],[397,469],[454,487],[508,495],[602,506],[757,529]])
 const passage=y=>max(ues*gauss(y,447,69),gauss(fy,y,76)*pulse(28.8,30.27,33.42,34.35))
 const wave=y=>gauss(y,fy-54,55)*pulse(20.1,23.99,30.26,31.5)
 const squeeze=y=>wave(y)*(16+22*gauss(y,251,77))
 const posterior=y=>{
   const x=postBase(y)-squeeze(y)
   return lerp(x,base(y)+.65+passage(y)*(14-3*ease((y-460)/90)),ease((y-366)/91))
 }
 const frontOes=y=>base(y)-1-passage(y)*(15-3*ease((y-460)/90))-12*lift*(1-ease((y-355)/94))
 // The three pharyngeal parts and cervical oesophagus share one wall.
 
 sheet('oropharynx to cervical oesophagus',(u,v)=>{
   let y=150+u*(tail-150),r=posterior(y),l=lerp(157,434+X*.52+.14*(y-430),ease((y-303)/116))
   let x=lerp(l,r,v),dist=min(x-l,r-x),lift=Math.tanh(dist/18)
   return [x,y,-33+9*lift+2*sin((x+y*.25)*.076)*sin(u*PI),(.58+.42*lift)*(1+.08*cos(x*.17-y*.07))]
 },[0x59201e,0x7b311d,0x8c3720,0xab4d24,0x8a3220,0xcb5732,0x9e4328,0x521a11],128,64)
 sheet('posterior constrictors',(u,v)=>{
   let y=144+u*(tail-144),x=posterior(y)-7*seal*gauss(y,193,22)-7*(1-ease((y-335)/76))
   return [x+v*(postBase(y)+37-x),y,-10+9*sin(PI*v)-23*(1-ease(v/.19)),1+.045*sin(y*.32+x*.09)+.028*sin(y*.52)]
 },[0x6b2c16,0xa04b34,0xc46043,0xed8a66,0xf7ad8f,0xd98c71,0xd37561],130,20)
 // Lateral cheek, gums and tonsillar region sit behind the tongue.
 span('buccal sulcus',[[170,208],[235,177],[283,176],[336,170],[394,177],[415,209],[421,273],[406,317]],[[188,312],[234,321],[301,336],[332,354],[368,352],[397,344],[405,332],[406,317]], [0x592419,0x732b20,0x9a422e,0x833721,0xa74a31,0x592518],-20,4,68)
 const archOuter=curve([[315,184],[349,192-10*seal],[396,212-26*seal],[437,238-24*seal],[459,267-12*seal],[470,298],[480,331],[483,352],[470,376+Y],[452+X,392+Y]]);
 const archInner=curve([[315,184],[346,203-5*seal],[364,222-11*seal],[380,241-11*seal],[385,264],[382,283],[376,302],[375,335],[380+X,358+Y],[452+X,392+Y]]);
 sheet('palatopharyngeal wall',(u,v)=>{
  const pt=archInner(u).lerp(archOuter(u),v),bump=gauss(u,.49,.148)*gauss(v,.44,.205);
  const furrow=gauss(v,.795,.1)*gauss(u,.56,.323),ridge=gauss(v,.17,.11)*gauss(u,.346,.18);
  return [pt.x-squeeze(pt.y)*.54*v,pt.y,-6+5.3*sin(PI*v)*sin(PI*u)+7.9*bump-4.5*furrow+3.4*ridge-27*ease((v-.69)/.31)-22*ease((u-.73)/.27),
  (.75+.28*sin(PI*v)+.26*bump-.22*furrow-.09*cos(u*34+v*.4))*(1-.59*gauss(u,.88,.134)*gauss(v,.31,.21))];
 },[0x572011,0x763323,0x93412c,0xa75533,0xbb744c,0x9c5132,0x783321,0x682315,0x521e0e,0x481b0c],121,80,.655)

 // Far dental arcade in relief, angulated and foreshortened in the cutaway.
 // Incisors have blunted cutting edges, the canine a single cusp, the
 // posterior crowns display paired cusps separated by a developmental groove.
 // The opposite arch is seen in perspective behind the oral section.
 const gumTop=curve([[183,224],[218,216],[243,203],[270,182],[295,180],[324,183],[355,187],[381,197],[398,216],[409,244],[409,271]]);
 const gumBottom=curve([[183,274],[218,271],[243,266],[270,260],[295,257],[324,261],[355,271],[377,284],[389,301],[394,307],[397,311]]);
 sheet('continuous gingiva and palatoglossal pillar',(u,v)=>{
   let p=gumTop(u).lerp(gumBottom(u),v);
   const x=p.x,y=p.y;
   const arch=219-.19*(x-306)+.0038*max(0,x-305)**2+11*ease((x-355)/39);
   const dist=y-arch;
   const val=gauss(dist,0,8.5),relief=gauss(dist+8,4,16);
   const back=ease((x-348)/52);
   return [x,y,1.6+2.2*val-.95*gauss(dist,9,7)-18*back,.86+.25*val-.26*gauss(dist,11,4.4)+.08*relief+.029*cos(.49*x+.61*y)];
 },[0x2e0e09,0x3b110b,0x43170d,0x532017,0x702320,0x8d302c,0x973531,0x872d2a,0x72201b,0x531914,0x401712,0x300e09],146,72,.425)

 // The contralateral dental arches seen obliquely through the oral opening.
 // Roots sit behind the scalloped gingiva. Occlusal tables have a central
 // developmental furrow between the buccal and lingual cusps.
 const upper=[[207.4,251.5,6.4,17.3],[221.7,244.4,6.9,20.12],[237.2,236.58,7.3,25],[255.25,226.3,7.47,27],[272,216.9,8.42,28],[290.4,211.75,8.68,28],[308.1,207.3,8.46,26]];
 const underside=[[203.5,265.2,4.84,7.4],[211.2,257.8,5.51,8.5],[222.52,251.11,6.28,8.9],[235.3,244.66,6.48,8.2],[248.1,239.31,6.68,7.75],[261.8,234.82,6.98,8],[275.32,231.71,6.6,8],[288.81,228.56,6.88,9],[303.2,226.77,9.,9.5]];
 // Rotate the lower arch about the condyle. Keep a small occlusal clearance.
 const mandibleRise=x=>close*(8.9+min(4.4,max(0,x-240)*.063));
 function crown(x,y,w,H,i,up){
  const fang=i===2, rear=i>2;
  sheet(up?'maxillary crown':'mandibular crown',(u,v)=>{
   const z=sin((u-.5)*PI),r=abs(z),rim=ease((v-.813)/.187),D=1-r**2.75;
   const tilt=up? .238+.012*i:.1;
   const cusp=fang?2.81*(gauss(z,-.065,.52)-.31):rear? .775*cos(PI*(2*z+.91))+.1*z:.35*cos(PI*(1.87*z+.15));
   const end=w*(i<3?.31:.451)*power(r,i<3?4.1:3.7);
   const yy=(up?1:-1)*((v-1)*H+(cusp-end)*ease(v)+(1.7-3.1*r*r)*(1-ease(v/.47)));
   const xx=w*z*(.943+.047*sin(v*PI)-.15*(1-ease(v/.47))-(i<4?.092:.046)*rim);
   const depth=(up?10.43:12.21)+(1.23+1.19*sin(PI*v)+.3*v)*power(D,.65)-.25*rim+.052*cos(z*10+.44)*D;
   const face=.61+.22*D+.13*gauss(z,-.34,.17)+.035*cos(z*9+.67*v)-.011*i;
   const lum=face*(.39+.68*ease((v-.08)/.71)-.072*rim);
   return [x+xx+tilt*yy,y+yy-(up?.364:.284)*xx-.31*sin(PI*v)*z,depth,lum*(up?1.13:.95)];
  },[0x906147,0xbb916f,0xceb192,0xe2ccb0,0xecd9c2,0xede2d0,0xf4ebdb,0xd8c7ad],37,31,up?.423:.422)
 }
 upper.forEach(([x,y,w,h],i)=>crown(x,y,w,h,i,true))
 underside.forEach(([x,y,w,h],i)=>crown(x,y+.68-mandibleRise(x),w,h,i,false))
 span('reflected gingiva at the oral vestibule',[[192,239],[202,233],[215,225],[227,218],[240,214]],[[192,283],[205,287],[216,285],[226,279],[240,266]],[0xad7855,0x9c6552,0x7d4034,0x662921,0x7d3227,0x72241f],8.72,.51,38,29,.857)
 const ridgePath=curve([[193,283],[200,276],[207,269.4],[215,262],[227,255],[240,249],[253,243],[267,239],[283,235],[302,232],[313,230],[322,229],[339,230],[347,234]]);
 sheet('alveolar ridge and lower gingival cuff',(u,v)=>{
   const pt=ridgePath(u),x=pt.x;
   const depth=11.19+4.12*ease((v-.317)/.185)-19.11*ease((x-305)/31);
   const papilla=.92*cos(.43*(x-253)-.0019*(x-249)*(x-249));
   return [x,pt.y-mandibleRise(x)+lerp(-6.84,14.1,v)+papilla*(1-v),depth,.74+.18*sin(v*PI)+.05*cos(x*.49)];
 },[0x63201d,0x931f1c,0xb74837,0xa3382b,0x7d211d,0x41150e],109,16,.434)
 underside.forEach(([x,y,w,h],i)=>{
  sheet('mandibular occlusal surface',(u,v)=>{
    let s=(u-.5)*2,t=(v-.5)*2;
    let d=power(max(0,1-abs(s)**2.67),.605), slope=.251+.392*(1-ease(i/4.63));
    const valley=gauss(t,.08+.21*s+.093*cos(s*8),.19)*gauss(s,0,.71);
    const cusps=gauss(s,-.43,.33)+gauss(s,.434,.264);
    const groove=gauss(s,.06+.12*t,.12)*gauss(t,-.11,.75);
    const rise=(.29*cusps-.41*valley-.24*groove)*ease((i-.8)/2.7);
    return [x+w*.98*s-.33*t,y-mandibleRise(x)+1+(2.23+i*.252)*d*t-w*s*slope+.35*t*t-.44*cusps,
     15.9+d*(1-t*t)*(.91+1.68*rise),.27+d**.68*(.81-.10*t*t+rise)];
  },[0xa6856c,0xd9c0a6,0xe9dfc9,0xece4d4,0xf5e6cf,0xd5c4ac,0xb69676],40,26,.421)
 });
  // Short papillae meet the root margins, following the curvature of the alveolus.
 sheet('gingival margin of opposite dental arcade',(u,v)=>{
  let x=183+147*u;
  let y0=181.6+.00545*power(max(0,303-x),2);
  let y=lerp(169+.00074*power(max(0,274-x),2),y0+1.05*cos(2*PI*(x-279)/17.4)+1.7,v);
  return [x,y,11.52+1.2*sin(v*PI),.81+.14*sin(v*PI)];
 },[0x72311c,0x793d2d,0x763c2b,0x471b15,0x29100b,0x321412],98,14,.427)
  const open=pulse(50.76,54.45,57.62,59.21);
 // Form an uninterrupted commissure up to the visible oral vestibule.
 const outer=curve([[163,189],[160,208],[156,217],[166+3*open,222],[174+4*open,230],[179+7*open,240],[185+8*open,254],[188+6*open,265],[189+4*open,273],[189+1*open,281],[188,287],[188,292]]);
 const innerEdge=curve([[187,184],[195,193],[209,203],[210,214],[210,224],[209,236],[206,245],[204,254],[203,263],[206,272],[210,280],[188,292]]);
 sheet('vestibule and cheek continuous with lower lip',(u,v)=>{
  const e=outer(u),b=innerEdge(u),pt=e.lerp(b,v);
  const angle=gauss(u,.642,.046);
  return [pt.x-close*9*ease((pt.y-217)/49),pt.y-close*38*ease((pt.y-225)/68),42.36-43*ease((v-.235)/.7)-5*ease((u-.72)/.24),.89+.08*sin(PI*u)-.066*angle];
 },[0xc98d69,0xe7ac7c,0xedbd90,0xe6b388,0xd7a579,0xe1ac83,0xddaf84],111,65,.698)
 // Continuous palatal muscle from the fixed palate into a mobile velum.
 const a=seal,uv=426+63*a,uy=241-45*a
 const roof=[[164,173],[210,155],[260,157],[304,158],[330,157.6],[348,157-2*a],[361+3*a,159-7*a],[377+6*a,166-10*a],[397+13*a,182-18*a],[415+24*a,198-31*a],[426+33*a,207-35*a],[432+36*a,215-37*a],[436+37*a,224-41*a],[437+39*a,231-42*a],[436+41*a,235-43*a],[433+44*a,237-45*a]]
 const lip=[[164,173],[210,182],[260,183],[304,183],[330,183],[348,183-4*a],[361+4*a,185-8*a],[371+12*a,192-12*a],[389+20*a,203-18*a],[404+33*a,216-28*a],[412+41*a,222-30*a],[419+43*a,228-34*a],[424+45*a,233-39*a],[428+45*a,236-42*a],[431+44*a,237-44*a],[433+44*a,237-45*a]]
 const upperP=curve(roof),lowerP=curve(lip);
 // Lateral mucosal fossa bounded by the two posterior pillars. These
 // are continuous with the inferior margin of the mobile soft palate.
 const pharynxA=curve([[301,186],[340,187-4*a],[363,190-5*a],[385,196-7*a],[401,206-10*a],[416,218-11*a],[428,227-10*a],[442,239-9*a],[450,255],[455,270],[464,301]]);
 const pharynxB=curve([[301,198],[337,199],[356,204],[369,211],[376,223],[377,236],[376,251],[384,267],[397,283],[415,300],[442,316]]);
 sheet('mucosal arch and tonsillar fossa',(u,v)=>{
    let f=pharynxA(u).lerp(pharynxB(u),v);
    const smooth=sin(u*PI)*sin(v*PI),rel=gauss(v,.74,.156)*gauss(u,.53,.19);
    const mound=gauss(u,.787,.108)*gauss(v,.58,.292);
    const arch=gauss(v,.58,.108)*gauss(u,.61,.093);
    return [f.x-squeeze(f.y)*.36,f.y,4.47+1.67*smooth+2.18*mound-.83*arch+.94*rel-21*ease((u-.73)/.27),
    .87+.22*rel+.29*mound-.30*arch-.11*gauss(u,.692,.037)+.032*cos(84*u+v*19)+.029*cos(u*99-v*12)];
 },[0x310e08,0x572416,0x753a22,0x8e4a2f,0x9f5a3f,0x9a5438,0x7b3e2c,0x713120,0x542415,0x38140d],118,69,.718)
 // The anterior and posterior pillars enclose the lateral tonsillar bed.
 // A mucosal cap is drawn in front of the fossa but behind the tongue and bolus.
 const antPillar=curve([[366,202],[371,209],[373,220],[375,234],[371,245],[370,260],[376,272],[380,286],[381,301],[389,315],[407,329]]);
 const postPillar=curve([[366,202],[394,205],[417,221],[428,233],[438,242],[450,255],[459,270],[463,286],[462,307],[444,326],[407,329]]);
 sheet('lateral tonsillar tissue and palatoglossal folds',(u,v)=>{
    let p=antPillar(u).lerp(postPillar(u),v);
    let x=p.x,y=p.y;
    let qx=x-406+.24*(y-254),qy=y-254-.24*(x-406);
    let margin=gauss(qy,12+.008*qx*qx,5.4)*gauss(qx,-3,21);
    const turns=qx+.010*(qy-16)*(qy-16)-.22*qy;
    const pits=gauss(turns,-12,3.76)*gauss(qy,23,12.2)
       +gauss(turns,-.55,3.49)*gauss(qy,24,14.37)
       +gauss(turns,12.49,3.76)*gauss(qy,23.8,13.68);
    let skin=gauss(qx,27-.010*qy*qy,5.75)*gauss(qy,21,25);
    let surface=gauss(qx,-1,22)*gauss(qy,-2,12.1);
    let glint=gauss(qx,-7,14)*gauss(qy,-3,6);
    let fold=gauss(qy,18+.008*qx*qx,4.8);
    let rise=gauss(qx,24-.009*qy*qy,5);
    let ridge=gauss(qx,-23+.009*qy*qy,6.5);
    let soft=sin(PI*u)*sin(PI*v);
    return [x-.36*squeeze(y)-4.2*lift*surface+1.1*surface+2.45*margin, y-11*lift-6*a*(1-u)+1.1*surface, 7.21+soft*(.9+14.1*surface+3.2*skin-1.27*margin-4.77*pits+2.75*rise+2.1*ridge-1.14*fold),
       .72+1.03*surface+.34*glint-.125*margin-.327*pits+.27*skin-.24*fold+.33*rise+.11*ridge+.063*cos(29*v-3*sin(11*u))+.021*cos(x*.58+y*.41)];
 },[0x40150e,0x652a1a,0x8a4930,0x9d5a40,0x9b573c,0x91482e,0x853e28,0x9d593b,0x813921,0x4a160b],133,83,.741)
 sheet('hard and soft palate',(u,v)=>{
    let p=upperP(u).lerp(lowerP(u),v);
    const fiber=.023*sin(54*v+3.8*cos(u*7)+1.7*sin(14*u)), lateral=sin(PI*v)**.74;
    return [p.x,p.y,13+3.4*lateral+fiber,.93+.09*sin(u*PI)+.049*sin(v*6+.2)+fiber];
 },[0x28150d,0x502315,0xa35630,0xffcba6,0xf89d72,0xf28250,0xf17e4d,0xfdaa7b,0xe5aa83,0x995029,0x622e1b,0x35160c],131,53,.714)
 // Continuous maxilla, alveolar process, palatine process and horizontal
 // plate. Two faces and the rolled outer edge form a volumetric bone.
 // The superior edge follows the nasal floor. The dependent anterior
 // surface arches over the roots, reducing into the posterior plate.
 {
 const vault=curve([[174,190],[179,166],[191,156],[208,155],[227,157],[250,162],[271,164],[296,165],[319,165.4],[337,164.7],[349,164.2],[358,165.6],[361,168.4]]);
 const alveoli=curve([[174,190],[179,214],[192,226],[210,228],[228,213],[248,199.4],[267,188.6],[293,182.3],[318,180.6],[333,180.7],[344,179.2],[350,175.4],[361,168.4]]);
 const bony=(u,v,external)=>{
    let p=vault(u).lerp(alveoli(u),v);
    const axis=p.x, rim=power(max(0,sin(PI*v)*sin(PI*u)),.47);
    const body=gauss(axis,227,48),fossa=gauss(axis,228,15)*gauss(v,.45,.28);
    const dent=gauss(v,.81,.20)*gauss(axis,247,35);
    const root=gauss(axis,225,4.4)+gauss(axis,239,4.5)+gauss(axis,254,5)+gauss(axis,271,6);
    const z=12.2+(external?1:-1)*rim*(9.5+7.6*body+2.23*root*dent-2.2*fossa);
    const weave=.028*sin(axis*3.7+p.y*2.3)*cos(p.y*1.84+axis*.4)+.013*cos(p.y*5-axis*4.5);
    return [p.x,p.y+(.64*cos((axis-220)*.398)+.21*sin(axis*.7))*ease((v-.58)/.42)*body,z+.046*weave,
       .995+weave+.049*root*dent-.08*fossa-.21*gauss(v,.95,.075)];
 };
 const bone=[0x965244,0xdc9274,0xffddc6,0xfff0df,0xf5d4c0,0xf4c2aa,0xf6cbb9,0xffe8ce,0xfff1e8,0xe4b295,0x9e5641];
 sheet('maxilla: anterior alveolar process and palatal vault',(u,v)=>bony(u,v,true),bone,183,58,.736);
 sheet('maxilla: return of the far bony cortex',(u,v)=>bony(1-u,v,false),bone,81,31,.737);
 // Gingival cuff follows the curved alveolar crest, and becomes the palatal lining.
 sheet('attached maxillary gingiva and palatal mucoperiosteum',(u,v)=>{
   const a=alveoli(u),x=a.x,fr=gauss(x,238,48);
   const shift=(2.99+2.26*fr+fr*1.03*cos(.41*(x-217)))*ease(u*8)*(1-ease((u-.78)/.21));
   return [x,a.y-2.6+v*(shift+2.6),12+4.65*sin(PI*v)+.9*sin(PI*u)-9*ease((u-.79)/.14),.74+.24*sin(PI*v)+.12*fr];
 },[0x885244,0xefaf93,0xd08066,0x8a4133,0x5c2720,0x341410],167,19,.738)
 }
 sheet('velar muscle',(u,v)=>{
   let s=.328+.647*u, taper=power(sin(PI*u),.34);
   let p=upperP(s).lerp(lowerP(s),.512+(.63*v-.315)*taper);
   return [p.x,p.y,15.99+.43*sin(v*PI)-2.8*(1-ease(u/.09)),.89+.22*sin(u*PI)+.04*cos(61*v+u*4)];
 },[0xffdbbe,0xfda779,0xf38254,0xd86339,0xe26c3e,0xf3895b,0xf4b488],101,32,.716)

 // Far buccal mucosa beyond the molars, just behind the alveolar margin.
 // Its inferior recess follows the side of the tongue, then rises into the fauces.
 const vestibuleTop=curve([[252,222],[267,216],[282,210],[297,205],[314,201],[331,201],[348,205],[367,214],[378,227],[386,242],[389,258],[388,269]]);
 const vestibuleEdge=curve([[252,247],[267,244],[282,239],[297,238],[314,237],[331,239],[348,242],[364,248],[375,255],[383,263],[388,268],[388,269]]);
 sheet('inner cheek and gingivobuccal sulcus',(u,v)=>{
    const pt=vestibuleTop(u).lerp(vestibuleEdge(u),v);
    const bow=sin(PI*u)*sin(PI*v);
    const body=gauss(v,.54,.223),sulcus=gauss(v,.852,.071);
    const fold=gauss(v,.7,.098),crease=.03*cos(17*u+3*sin(4*v))+.014*cos(121*u-26*v);
    const gum=gauss(v,.342,.28),recess=.67+.27*gum+.16*fold-.26*sulcus+.09*body;
    let y=pt.y-(pulse(17.56,20.28,29.9,32.44)*3.4+lift*3.8)*v-.82*sin(PI*u);
    let z=7.14+1.19*body+1.14*bow+1.25*fold-1.8*sulcus;
    z-=5.2*(1.-ease((pt.x-296)/20));
    return [pt.x-squeeze(y)*.1,y,z,recess+crease];
 },[0x3c120f,0x61201b,0x782421,0x8e302d,0xa23c36,0xa13a35,0x8c2e2d,0x742622,0x57201a,0x35110e,0x200e0b,0x49241b],156,76,.794)
  // The lips close at the front of the food column.

 span('upper lip',[[153,220],[162,193],[178,183],[210,180]],[[153,220],[167,227+31*close],[179,236+22*close],[210,220+15*close]],wall,5,4,26)
 span('lower lip',[[175-10*close,311-52*close],[184-6*close,300-42*close],[198-3*close,287-29*close],[211,291-28*close]],[[175,312],[186,329],[197,354],[222,368]],wall,13,5,28)
 // Tongue waves crest behind the bolus. The vallate area continues into
 // the median glossoepiglottic fold and the floor of the vallecula.
 const m=pulse(17.56,20.28,29.9,32.44),q=pulse(19.25,24.9,29.06,32.34),p=pulse(22.5,27.26,29.8,32.7)
 const h=lift,gx=367+X,gy=341+Y
 const top=[[209,269-41*m],[220,257.5-41*m],[247,249-48*m],[288,240-46*m],[319,239-47*m],[351,246-50*q-8*(m-q)],[375+8*q+12*p-10*h,264-34*q-26*p],[381+18*q+18*p-22*h,280-30*q-14*p],[378+14*q+14*p-22*h,299-24*q-15*p],[375+3*q+6*p-14*h,316-26*h],[gx,gy]]
 const core=[[205,276-41*m],[224,274-24*m],[250,271-19*m],[272,274-22*m],[294,275-24*m],[317,279-20*m],[341,285-15*m],[355+16*q,294-10*h],[361+11*q,309-21*h],[361,324-22*h],[gx,gy]]
 const root=[[223,279-36*m],[228,288-10*m],[249,312],[259,333],[280,346],[301,353-10*h],[320,356-19*h],[334,355-22*h],[346,353-27*h],[358+X,347+Y],[gx,gy]]
 span('floor of the mouth',[[180,297],[241,279],[299,296],[358,289],[gx-2,gy-10]],[[195,359],[240,381],[307,373],[344,375],[gx-5,gy+15]],flesh,-5,9,55)
 const A=curve(top),B=curve(core),D=curve(root)
 // A single curved tongue, from the free tip to the vallecula. The inferior
 // contour and lingual floor follow the same boundary during elevation.
 const attachX=374+10*q+14*p-20*h, attachY=287-19*q-9*p;
 const ventral=curve([[209,269-41*m],[219,276.5-36*m],[239,275-27*m],[260,273-27*m],
   [282,272-30*m],[305,273-30*m],[321,276-25*m],[330+5*q,280-20*m],[341+11*q,284-19*h-8*m],
   [356+10*q+7*p-10*h,285-20*h-8*m],[attachX,attachY],[gx+8,gy-17],[gx,gy]]);
 const crease=curve([[221,277.5-37*m],[227,282-34*m],[239,286-23*m],[257,288-18*m],
   [277,290-18*m],[299,292-17*m],[318,298-16*m],[335+3*q,299-15*h-5*m],[351+7*q+2*p,295-16*h-7*m],
   [365+8*q+7*p-10*h,289-19*h-8*m],[attachX,attachY],[gx+8,gy-17],[gx,gy]]);
 const inner=curve([[222,278-36*m],[227,286-33*m],[238,294-15*m],[260,298-12*m],
   [281,302-11*m],[299,305-12*m],[320,314-13*m],[335+2*q,312-13*h],[350+7*q,305-16*h],
   [367+7*q+7*p-10*h,300-18*h-10*m],[attachX,attachY+3],[gx+8,gy-17],[gx,gy]]);
 const row=(u,v)=>{
   const a=A(u),b=ventral(u),c=crease(u);
   // A semielliptical sagittal cap continues the upper and lower surfaces.
   const tip=1-ease(u/.265),curveTip=min(1,v/.44),apex=266.4-38.3*m;
   const run=min(1,u/.265);
   const xLead=218+close*(5+8.6*m)+39*run-(9.4+1.1*m)*sin(PI*curveTip)*(1-ease(u/.179));
   a.x=lerp(a.x,xLead,tip);b.x=lerp(b.x,xLead,tip);
   const tipY=apex-8.65*cos(PI*curveTip);
   const contour=tipY+(1-curveTip)*(-(12.6+8.6*m)*run)+curveTip*(1.8+2.2*m)*run;
   const height=tip*(1-ease(u/.15));
   a.y=lerp(a.y,apex-8.65-(12.6+8.6*m)*run,tip);
   b.y=lerp(b.y,apex+8.65+(1.8+2.2*m)*run,tip);
   const radiusFix=(contour-lerp(apex-8.65-(12.6+8.6*m)*run,apex+8.65+(1.8+2.2*m)*run,curveTip))*height;
   a.y+=radiusFix;b.y+=radiusFix;
   const R=[a,b,c,inner(u),D(u)];
   const knots=[0,.44,.608,.728,1]; let j=0;while(j<3&&v>knots[j+1])j++;
   return R[j].lerp(R[j+1],C((v-knots[j])/(knots[j+1]-knots[j])));
 };
 sheet('dorsum, intrinsic tongue and root',(u,v)=>{
  const p=row(u,v), roll=sin(PI*u)**.47;
  const narrow=ease((u-.015)/.69);
  const ridge=gauss(v,.411,.045), fold=gauss(v,.557,.085)*(.38+.62*gauss(u,.43,.3));
  const light=gauss(u,.615,.28)*gauss(v,.391,.063);
  const striae=(.042*cos(194*u+v*17)+.017*cos(362*u+v*33))*ease((v-.73)/.095)*sin(PI*u);
  const pores=striae+.022*sin(u*249+v*21)*sin(u*85-v*32)+.012*sin(u*501+v*122);
  const z=25.35-2.35*ease(u/.18)+3.81*gauss(u,.086,.094)*gauss(v,.236,.159)+roll*(2+(7.8+3.12*narrow)*gauss(v,.27,.29)+1.67*ridge-7.4*fold+2.6*gauss(v,.732,.064));
  const wet=(1-.28*m)*gauss(v,.115+.073*cos(u*7.2+1.8)+.002*sin(49*u),.026)
    *(.065+1.46*gauss(u,.65,.081)+.69*gauss(u,.343,.061)+.13*gauss(u,.52,.21))
    +.19*gauss(v,.185,.11)*gauss(u,.56,.185)
    +1.05*gauss(v,.348+.018*sin(8*u+.7),.015)*gauss(u,.43,.179)
    +.72*gauss(v,.23,.092)*gauss(u,.778,.018)
    +.32*gauss(v,.413,.062)*gauss(u,.604,.11);
  const film=.39*wet+gauss(v,.397+.013*sin(u*16),.018)*(.08+.78*gauss(u,.62,.086)+.23*gauss(u,.42,.24))
     +.35*gauss(v,.723,.018)*gauss(u,.635,.26)+.51*gauss(v,.166,.069)*gauss(u,.48,.064)
     +.33*gauss(v,.432,.016)*gauss(u,.75,.15)*(.47+.53*cos(323*u));
  return [p.x,p.y,z,(.71+.142*gauss(u,.105,.148)*gauss(v,.199,.141)+.214*roll+.47*light+.31*gauss(v,.725,.039)-.712*fold+pores+film+.10*gauss(v,.33,.08))
    *(1-.17*gauss(u,.886,.064))];
 },[0x804d36,0xbd7856,0xd18e6c,0xe79b77,0xe39774,0xd88769,0xf39d80,0xb36550,0x3a1916,0x210f10,0x321d1e,0x67332e,0xbb5a4b,0x8c3029,0x78251f,0x843328,0x67221a],219,136,.254);
 // A single mucosal sheet with a projecting median eminence and lateral recesses.
 const highLip=curve([[219,277-37*m],[230,281-31*m],[247,284-23*m],[270,286-19*m],[299,288-19*m],[312,290-18*m],[325+2*q,293-16*h-5*m],[337+4*q,296-15*h-6*m],[352+6*q+4*p,291-19*h-8*m],[369+10*q+11*p,287-21*h-9*m],[376+12*q+14*p,286-21*h-8*m]]);
 const lowLip=curve([[219,277-37*m],[229,287-32*m],[248,291-16*m],[273,295-13*m],[298,301-12*m],[308,310-13*m],[317,318-13*h-3*m],[333,326-17*h-3*m],[348+X*.42,323-24*h],[363+X*.64,329-28*h],[369+X*.68,332-29*h]]);
 sheet('sublingual floor and median eminence',(u,v)=>{
    const top=highLip(u),bot=lowLip(u),k=ease((u-.42)/.4);
    const thick=bot.y-top.y;
    const d=v*thick, outer=ease((u-.67)/.33);
    const t=top.lerp(bot,v);
    t.x-=20*h*ease((u-.578)/.422)*(1-v);
    t.y+=6*h*ease((u-.56)/.44)*(1-v);
    t.y-=2.15*ease((u-.52)/.34)*(1-v);
    t.x+=(5.6+5*h)*outer*sin(PI*power(v,.76));
    const median=gauss(t.x,332+3*q+.16*d,7.+.16*d)*k;
    const crest=gauss(d,4.1+1.25*median,2.9+2.1*median);
    const bridge=gauss(v,.39,.32);
    const furrow=gauss(t.x,355+4*q-.22*d,10.8)*bridge;
    const lateral=gauss(t.x,310-.18*d,11.7)*bridge;
    const insertion=gauss(t.x,367+11*q+10*p-.17*d,5.21)*gauss(d,16,11);
    const light=.707+.137*bridge-.34*insertion+.24*gauss(t.x,371+10*q+8*p,2.4)*gauss(d,15,11)+.23*median-.38*furrow-.24*lateral
          +.72*crest+.97*gauss(d,4.11+1.28*median,1.58)*(.62+.38*median)
          -.54*gauss(d,.15,1.87)-.16*gauss(v,1.,.16)+.041*cos(.183*t.x-.066*t.y);
    const edge=ease((u-.887)/.113);
    const z=40.44+1.16*crest+3.69*median*(.34+.66*bridge)-.41*furrow-.47*lateral-.43*edge-.65*insertion;
    return [t.x,t.y,z,light*(1-.5*edge)];
 },[0x361614,0x93493e,0xbc746a,0xa1584c,0x87473f,0x79443c,0x723d39,0x70413b,0x71403b,0x663834,0x59312e],226,93,.856)
 // Genioglossus: anterior fibers rise toward the tip, central fibers
 // fan into the tongue body, inferior fibers continue toward the hyoid.
 // The fan and the floor share an insertion line that travels with the lower tongue.
 // Unbroken midline band: arc follows the underside of the intrinsic
 // muscle, texture follows the rays of the superior mental spine.
 const lower=curve([[223,279-36*m],[228,307-10*m],[234,338],[245,340-3*h],
   [264,339-6*h],[290+X*.35,341-15*h],[309+X*.65,352-22*h],[332+X,356+Y],
   [344+X,352+Y],[356+X,346+Y],[gx,gy]]);
 sheet('genioglossus from superior genial spine to intrinsic tongue',(u,v)=>{
  const head=inner(u),foot=lower(u);
  const pt=head.lerp(foot,v),x=pt.x,y=pt.y;
  const length=max(1,Math.hypot(x-234,y-339)),a=Math.atan2(y-339,max(2,x-234));
  const phi=a*107+.085*length+.86*sin(11*a+.06*length)+.11*cos(a*75);
  const union=ease((length-19)/32)*gauss(v,.31,.212)*gauss(u,.54,.238);
  const fibres=union*(.29*cos(phi)+.11*cos(2*phi-.51)+.058*sin(3.05*phi+.17));
  const confluence=gauss(u,.48,.21)*gauss(v,.38,.226);
  const w=sin(PI*v),rays=ease((length-3)/35)*(.055*cos(phi)+.029*cos(phi*1.71)+.021*sin(2*phi+.73));
  const belly=gauss(u,.47,.24)*gauss(v,.58,.285);
  const recess=gauss(u,.73,.146)*gauss(v,.44,.32);
  const shade=.74+.245*belly+.96*gauss(v,.026,.056)*gauss(u,.55,.26)+rays
    -.32*recess-.26*gauss(u,.85,.18)*gauss(v,.15,.26)-.27*gauss(v,.96,.165);
  return [x,y,30.22+1.01*gauss(v,.03,.077)+1.41*w+2.44*belly-2*recess+.22*rays+.073*fibres+.33*confluence,shade+.43*fibres+.18*confluence]
 },[0xd48767,0x963d2a,0x842c23,0x82261d,0x73221c,0x6d1e19,0x69201b,0x74241c,0x77301e],191,89,.56)
 // Round lip, dry vermilion, wet inner mucosa and return into the labial sulcus.
 // The lower lip follows the outside mandibular profile, anterior to the teeth.
 const labialOuter=curve([[190,264],[190,282],[185,288],[177,291],[167,293],[161,299],[161,307],[164,314],[172,320],[181,324],[186,331],[190,338]]);
 const labialInner=curve([[190,264],[202,271],[213,280],[213,289],[215,293],[217,296],[220,301],[223,308],[224,317],[222,326],[219,332],[215,341]]);
 span('buccal vestibule adjoining lower lip',[[186,249],[192,242],[200,239],[208,254],[214,267],[222,269]],[[186,249],[190,282],[195,296],[208,295],[219,282],[222,269]],[0xc7956d,0xd5a776,0xd09d73,0xc88a62,0xddad87],7.52,1.4,42,24,.859)
 sheet('lower lip with rounded transition into the chin',(u,v)=>{
    const pt=labialOuter(u).lerp(labialInner(u),v);
    const bulge=sin(PI*v)*sin(PI*u),uRed=gauss(u,.45,.187);
    const rail=gauss(u,.273+.035*sin(v*6),.045);
    return [pt.x-9*close-17*close*ease((pt.x-188)/32),pt.y-close*(44-13*ease((pt.y-300)/37)),37.6+4.37*bulge+1.35*uRed-.25*rail,
     .835+.184*bulge+.19*uRed-.28*rail+.016*cos(61*v+u*11)];
 },[0x623526,0x824828,0x94552f,0xc67a4f,0xd9a173,0xdbac80,0xdeb78d,0xe9c395,0xd8a982],81,53,.681)
 // Interlocking fascicles. The superior genial spine is fixed; the other
 // boundary is shared with the moving floor and base. A single smooth muscle
 // envelope carries the shorter relief, avoiding detached ends or air gaps.
 const insertion=curve([[274,308-3*m],[282,307-4*m],[287,310-6*m],[292,314-8*m],
   [298+X*.1,317-11*m],[318+X*.24,322-14*h],[333+X*.52,331-18*h],
   [334+X*.64,337-21*h],[319+X*.8,342-24*h],[305+X,354+Y]]);
 sheet('contiguous deep oblique genioglossal fascicles',(s,t)=>{
  let end=insertion(t),rootX=257+2.9*sin(PI*t),rootY=312+28*t;
  const turn=sin(PI*s),swell=sin(PI*t),mid=turn**.9*swell**.77;
  let x=lerp(rootX,end.x,s)+turn*(3.5+1.9*cos(PI*t)),
      y=lerp(rootY,end.y,s)+turn*(3.7*t+.25-1.9*h-1.3*sin(7*t));
  const phase=PI*2*(t*10.32+.12*sin(13*t+.65*s)+.05*sin(6*s+21*t)+.17*s);
  const groove=(.5+.5*cos(phase))**2.7;
  const tendon=.19*sin(phase*5.2+.35*sin(s*11))+.14*cos(phase*3+.84*s);
  const bed=(1-ease((s-.61)/.39))*ease(s/.105)*swell**.83;
  let z=30.77+5.52*mid-.43*ease((s-.72)/.28)+bed*(-.058*groove+.012*tendon+.033*sin(phase-.85))
                    +.65*gauss(s,.25,.16)*swell;
  const shade=.47+.31*gauss(s,.50,.24)+.078*mid+.1*tendon-.12*groove-.071*cos(phase-.9)
                    -.052*ease((s-.52)/.48)+.11*sin(t*17.1);
  return [x,y,z,shade*(1-.035*ease((s-.68)/.29))];
 },[0x501f17,0x652219,0x7e2218,0x8e231a,0x92281d,0x99251a,0x9a2a1f,0x97281f,0x90271b,0x842722,0x7d281e,0x762b1b],109,159,.64)
 // Section through the mandibular symphysis anterior to the muscle.
 // The superior mental spine projects backwards on the inner cortex.
 const buccal=curve([[199,287],[192,290],[186,300],[186,320],[189,337],[193,350],[198,361],[205,370],[216,376],[228,377],[239,373],[246,367]]);
 const lingual=curve([[199,287],[219,287],[233,290],[249,293],[267,299],[279,304],[275,309],[262,322],[257,336],[254,345],[249,357],[246,367]]);
 sheet('inner and outer cortices of the mandible',(u,v)=>{
   let a=buccal(u),b=lingual(u),point=a.lerp(b,v),x=point.x,y=point.y;
   const edge=sin(PI*v),ends=sin(PI*u),radius=edge*ends;
   y-=close*12*(1-ease((x-206)/50));
   const spicule=gauss(u,.457,.061)*gauss(v,.88,.225);
   const cancellous=ease((radius-.16)/.3)*(.072*cos(x*1.61+y*.36)+.061*sin(y*1.45-x*.37)
      +.065*cos(x*.91+y*1.93)+.088*sin(x*.55-y*.64)*cos(y*1.09));
   const opacity=.90+.091*edge+.072*ends+.094*spicule+cancellous;
   return [x,y,38.3-close*21*(1-ease((y-277)/32))+1.23*edge+.88*spicule+2.81*radius+.03*cancellous,opacity];
 },[0xab835d,0xd3a375,0xe5b987,0xd7aa75,0xd6b381,0xd0a377,0xd5a473,0xe4bb84,0xd39975],127,59,.687)
 // Superior mental spine and the short tendon of the adjacent muscle.
 sheet('fibrous attachment on the inner mandibular cortex',(u,v)=>{
    let y=308+u*38,x=272-21*u-16*gauss(u,.192,.072)-3.4*gauss(u,.635,.058);
    const ray=gauss(u,.24,.054)+gauss(u,.47,.062)+gauss(u,.735,.103);
    return [x+(8.5+9*ray)*v,y-(1.1+3.5*ray)*v,37.7+1.5*sin(v*PI)-3.4*v,.85+.19*ray+.053*sin(u*143+v*3.6)];
 },[0xe59988,0xb2483e,0xae2924,0xbf332c,0xb62a26,0x982422],89,31,.751)
 // Buccal side of the mandibular body continues under the oral floor.
 const basalMandible=curve([[198,286],[206,287],[222,287],[236,289],[254,291],[268,294],[281,297],[292,302],[296,304]]);
 const distalMandible=curve([[198,286],[205,367],[224,374],[240,364],[250,347],[259,335],[268,319],[285,308],[296,304]]);
 sheet('lateral continuation of the mandibular body',(u,v)=>{
    let q=basalMandible(u).lerp(distalMandible(u),v);
    let roll=power(sin(PI*v)*sin(PI*u),.55);
    let pore=.022*cos(q.x*1.13+q.y*.72)*cos(.39*q.x-.81*q.y);
    return [q.x,q.y,37.5+4.5*roll+.4*cos(v*2.4),.98+roll*.025+pore]
 },[0xa95c49,0xe6a695,0xf7d8ca,0xfddac6,0xf7d7c8,0xefc2ad,0xe09b82,0xad6e5a],129,65,.756)
 // Inferior mucosa and floor are blended into the mandible, leaving the
 // inset from the overlying ventral tongue clearly visible as it elevates.
 span('interwoven floor and mandibular insertion',[[222,312],[239,321],[257,327-5*h],[284+X*.5,327-13*h],[310+X*.7,331-19*h],[339+X,342+Y],[370+X,335+Y]],[[223,348],[252,365-7*h],[267,363-9*h],[281,364-11*h],[303+X*.6,365-18*h],[338+X,361+Y],[370+X,336+Y]],[0x89322a,0x8e3421,0xb64123,0xd47954,0xe5a864,0xedb97e],27.2,1,83,32,.752)
 span('mylohyoid',[[232,355],[259,358-7*h],[299+X*.46,361-21*h],[340+X,359+Y]],[[232,364],[267,372-11*h],[303+X*.46,377-23*h],[340+X,361+Y]],[0x8d512f,0xbc7e54,0xb57849,0xaa6538,0xa9633d],27.8,3,65,24,.754)
 span('geniohyoid',[[216,367],[259,350-6*h],[295+X/2,344+Y*.58],[333+X,353+Y]],[[216,372],[264,361-6*h],[300+X/2,360+Y*.6],[336+X,360+Y]],[0x965933,0xb87e50,0xb27349,0x905029],38.1,1.8,58,22,.753)
 // Continuous mucosal highlights, fading near the root and the free margin.
 sheet('dorsal mucosa',(u,v)=>{
   const k=.018+.96*u,p=row(k,.008+.034*v);
   return [p.x,p.y,26+1.0*sin(PI*v),.58+.51*gauss(u,.57,.31)+.045*sin(66*u)];
 },[0x88422f,0xc18051,0xd5956a,0xb46248],140,6,.43);
 const trX=boundary([[358+Y,390+X],[393+Y,392+X],[417+Y,395+X],[460+Y,402+X],[490+Y,406+X],[551,411],[616,421],[tail,440]])
 const trR=boundary([[350+Y,440+X],[389+Y,448+X],[431+Y,452+X],[464+Y,458+X],[502,461],[552,467],[617,478],[tail,498]])
 const cervical=curve([[244,344],[268,367],[280,390],[282,400],[287,408],[290,430],[295,458],[309,501],[341,556],[361,610],[374,678],[383,tail]]);
 const behind=curve([[366,324],[382,345],[381,367],[382,389],[382,398],[386,427],[389,458],[403,502],[412,554],[421,615],[430,692],[438,tail]]);
 sheet('continuous anterior soft tissue envelope',(u,v)=>{
   const a=cervical(u),b=behind(u);
   const bMix=1-ease((u-.23)/.55);
   const pt=a.lerp(b,v);
   const hY=pt.y+Y*v*bMix;
   const hX=min(pt.x+X*v*bMix,trX(hY)-14-7*gauss(hY-Y,391,29));
   return [hX,hY,20.1+v*1.9+2.4*sin(PI*v)+.07*cos(u*27+v*6)-6*ease((v-.951)/.049)+2.84*ease((u-.24)/.26),
    .9+.11*sin(v*PI)+.045*cos(u*19+v*4)];
 },[0xb88350,0xc4905d,0xd9a36d,0xe5ab72,0xe4a068,0xe29961,0xdb8f64,0xc27c54,0xae6841,0x914424],115,54,.675)
 span('submental fold',move([[248,343],[282,334],[306,333],[336,341],[363,340],[380,342]]),move([[248,343],[282,365],[314,379],[351,377],[375,363],[380,342]]),[0x833a26,0xab5a37,0xc78352,0xe2a270,0xe9ab72],24,1.32,65,29)
 // Hyoid body in profile. The greater horn returns towards the root of the tongue.
 span('hyoid body and elongated greater horn',move([[322,346],[323,343],[330,341],[338,341],[345,341],[354,341],[360,342],[366,343]]),
    move([[322,346],[326,348],[333,350],[342,351],[349,350],[357,348],[363,347],[366,343]]),
    [0xb57866,0xf0c3b5,0xffe7d8,0xe8b8a4,0xf3cab5,0xffddc4,0xd99779,0x904e3b],38.46,2.79,86,41,.757)
 span('fascial plane beneath ventral tongue',[[230,289-7*m],[248,291-9*m],[266,294-10*m],[287,299-10*m],[302,302-11*m],[317,306-12*m],[330,307-15*h],[345+X*.18,305-16*h],[356+X*.3,305-16*h],[365+X*.6,316-24*h],[369+X*.72,334-30*h]],
 [[230,291-7*m],[249,300-7*m],[267,302-8*m],[285,306-9*m],[305,313-12*m],[315+X*.24,317-14*h],[324+X*.42,322-18*h],[334+X*.65,327-22*h],[350+X*.86,331-27*h],[361+X*.9,333-28*h],[369+X*.72,334-30*h]],[0x4b221e,0x8d4a41,0xd48376,0xbf7766,0x985b50,0x66453e,0x4d3432,0x724842,0x925b54,0x915f56],38.52,1.45,146,58,.758)
 span('connective tissue around the hyoid',[[283,320-11*m],[296,316-12*m],[312+X*.35,319-15*h],[323+X*.63,329-19*h],[337+X*.78,334-26*h],[349+X*.94,338-29*h],[360+X,340+Y]],[[283,320-11*m],[291+X*.22,333-7*h],[303+X*.49,335-14*h],[318+X*.59,338-21*h],[329+X*.75,342-28*h],[347+X*.91,344-31*h],[360+X,340+Y]],[0x844a41,0xbe8d7b,0xb88673,0xd1a795,0xb77c69,0x995d47],37.45,1.48,102,33,.795)
 span('suprahyoid floor',[[224,366],[241,354-2*h],[257,345-4*h],[279,338-9*h],[304,334-15*h],[322+X*.65,336-21*h],[334+X*.95,339-29*h],[341+X,348+Y]],[[224,367],[247,368-2*h],[266,364-6*h],[284,360-10*h],[305,361-17*h],[322+X*.74,365-25*h],[336+X*.95,359-29*h],[341+X,348+Y]],[0xa96547,0xe48c68,0xee9b75,0xf7aa7f,0xf2a076,0xde8d61,0xc98967],37.7,1.71,133,38,.796)
{
    // Coronal cutback of the anterior floor. A single fan, with the fixed
    // attachment along the genial cortex and the mobile margin following the tongue.
    const origin=curve([[278,300],[272,304],[266,307],[257,309],[247,311.8],[246,316],
        [251,316.7],[262,316],[268,317],[266,320],[261,325],[260,329],
        [255,334],[254,338],[250,343],[249,345.8],[248,347.4]]);
    const fan=curve([[278,300],[291,300.5],[302,303.4],[313,307.3],[316,311],[317,315.6],
        [315,319],[309,321.6],[305,324],[306,325],[305,328],[302,330.7],
        [300,332.6],[287,335.7],[273,339.4],[259,343.1],[248,347.4]]);
    sheet('genioglossal muscle, continuous visible fan on the inner mandibular cortex',(u,v)=>{
      const pt=origin(v).lerp(fan(v),u);
      const A=sin(PI*u),B=sin(PI*v),core=A*B;
      const mobile=ease((pt.x-253)/62),dorsal=1-ease((pt.y-309)/34);
      const x=pt.x-7.4*h*mobile+1.2*core;
      const y=pt.y-m*(2.8+7.35*dorsal)*mobile-h*(4.6+7.15*mobile)*mobile-.9*core;
      const t=(pt.y+.207*(pt.x-281)+.0018*(pt.x-281)**2-315.)*.93;
      const fiber= .047*cos(t*1.07+.14*sin(pt.x*.28))+.026*sin(t*3.17+pt.x*.07)+.012*cos(t*6.07+.3*pt.x);
      const roll=gauss(v,.42,.287),slope=.95+.087*A-.076*gauss(u,.972,.071);
      const z=41.52+.69*(1-u)+1.72*core+.19*roll+.59*fiber-.76*gauss(u,.97,.06);
      const light=(.705+.172*roll+.078*B+fiber-.23*gauss(v,.02,.084)-.16*gauss(v,.98,.092)
                  -.13*gauss(v,.565,.04)) * slope;
      return [x,y,z,light];
    },[0x93362d,0xa92f2d,0xc4413a,0xc53b33,0xb73430,0xc84135,0xb1362c,0xb12b24,0x98302b],116,130,.759)
 }
  span('thyrohyoid membrane',move([[327,356],[341,356],[354,365],[353,382],[347,395]]),move([[327,356],[359,351],[375,358],[368,378],[347,395]]),[0xbe6642,0xe9a97c,0xe4b78c,0xdca57a,0xbf7352,0x88351f],25,1.9,44,28)
 span('thyroepiglottic ligament',move([[363,381],[373,377],[379,373],[384,367]]),move([[369,394],[379,391],[389,383],[384,367]]),[0x94492e,0xce8358,0xc08056,0x9a452d],26,1.07,32,17)

 // A single longitudinal coordinate ties the anterior wall and lumen to the lifting larynx.
 const blockY=y=>y-Y*(1-ease((y-468-Y)/115))
 const layerY=q=>{let y=q+Y;for(let k=0;k<5;k++)y=q+Y*(1-ease((y-468-Y)/115));return y}
 const throatEdge=q=>trX(layerY(q)) - 8*gauss(q,391,29) - 1.6*gauss(q,456,23)
 const shellWidth=q=>22.5+6.7*gauss(q,402,40)-2.2*gauss(q,443,9)+.75*gauss(q,460,8)
 sheet('laryngeal lumen and trachea',(u,v)=>{
  const y=303+Y+u*(tail-303-Y),q=blockY(y),x=trX(y)-7*gauss(q,391,29)-1.6*gauss(q,456,23),b=trR(y)
  const l=1-ease((q-270)/105),arch=sin(PI*v)
  let phase=2*PI*(q-487+4.1*v-4.82*arch)/22
  const rings=.5+.5*cos(phase), contrast=ease((q-453)/28)
  const rY=q+3.4*gl,edge=7*v+2.24*arch;
  const life=ease((v+.09)/.19)*(1-.6*ease((v-.81)/.2));
  const high=gauss(rY-edge,378.,1.69),low=gauss(rY-edge*1.16,390.,1.92);
  const val=gauss(rY-edge,375.5,1.52)+gauss(rY-edge*1.16,387.,1.5);
  const creases=(1.38*high+1.66*low-.31*val)*life;
  const wax=.78+.17*arch+.29*contrast+.73*contrast*ease((rings-.23)/.71);
  return [lerp(x-5-6*l,b+2,v),y,-45*l+1.6+3*arch+1.12*contrast*rings+.77*creases, wax*(1.+creases)]
 },[0x401d16,0x915140,0x985d45,0x985d45,0x935943,0x74402c,0x492216],550,51,.851)
 // Fine warm outer investment, bounded cut cartilage, and inner mucosal return.
 const outerX=q=>throatEdge(q)-shellWidth(q)
 sheet('anterior laryngeal soft tissues',(u,v)=>{
    const q=378+u*(tail-378),y=layerY(q),x=outerX(q)
    let offset=20+5*gauss(q,435,51)
    return [x-offset*(1-v)+6*v,y,15.6+10.6*ease(v/.74)+.51*sin(PI*v)-7*(1-ease((q-359)/22)),.995+.025*cos(.33*q+.54*v)]
 },[0xf29f75,0xf29b73,0xf29b73,0xf29a76,0xf19b78,0xf19478,0xdb7355,0xcf765e,0xcd795f],204,22,.852)
 sheet('thyroid, cricothyroid tissue, cricoid arch and tracheal sleeve',(u,v)=>{
    const q=369+u*(tail-369),w=shellWidth(q),x=outerX(q)
    const top=(1-ease((q-369)/24))*(13.9*(1-power(sin(v*PI),.5))+5.8*v)
    const y=layerY(q)+top,round=sin(PI*v)**.5;
    const side=gauss(v,.067,.032)+.95*gauss(v,.963,.04)
    const cRing=gauss(q,461,8.2),end=gauss(q+v*2,443,1.6)+gauss(q+v*1.9,450,1.8)+gauss(q+1.8*v,473,1.9)
    return [x+w*v,y,29+1.19*round+.7*cRing-.49*end,(.98+.026*round-.68*side-.28*end+.065*cRing)]
 },[0x89403a,0x854035,0xdf9784,0xf8b9ab,0xfecebd,0xffd5c7,0xffd8ca,0xffd4c8,0xffc5b8,0xf7b3a1,0x994e43,0x522117],338,57,.853)
 for(let j=0;j<10;j++){
  const q0=487+j*22
  sheet('tracheal cartilage',(u,v)=>{
   let xx=u*2-1,yy=v*2-1,dd=1-power(abs(xx),2.8);
   let q=q0+yy*5.72*dd**.45-.42*xx,y=layerY(q)
   let h=dd**.52*power(1-yy*yy,.48)
   return [outerX(q)+shellWidth(q)*(.48+.27*xx),y,31.05+2.24*h,.83+.14*h-.36*gauss(xx,-.84,.21)-.19*yy]
  },[0x964542,0xcb796e,0xf8c2b4,0xffc5b6,0xf7b7ad,0xeca29a,0xe6a299],24,15,.854)
 }
 sheet('posterior tracheal wall and oesophageal muscle',(u,v)=>{
   let y=361+Y+u*(tail-361-Y),x=trR(y)
   return [lerp(x,max(x+5,frontOes(y)),v),y,-15+26*ease((y-348-Y)/15)+6*sin(PI*v),.89+.11*sin(PI*v)+.036*sin(29*v-y*.04)]
 },[0x6e2d24,0xb36650,0xeeb798,0xd67c61,0xad462f,0xe18271,0x7a271d],189,47,.747)
 span('aryepiglottic fold',move([[449,334],[444,341],[442,370],[437,387],[446,412],[457,431]]),move([[449,334],[454,341],[457,365],[462,382],[465,404],[467,431]]),[0x653023,0x985336,0xd7855c,0xf1b798,0xf1b394,0xcd7851,0x7e3122],16,3,56,22,.743)
 span('arytenoid cartilage',move([[449,335],[445,339],[443,363],[440,374],[438,387],[447,395],[460,390]]),move([[449,335],[452,339],[453,356],[454,370],[455,378],[459,385],[460,390]]),[0xa55042,0xd78b74,0xffcaaf,0xeba487,0xac5941],20,3,48,26,.744)
 span('posterior lamina of cricoid',move([[442,411],[444,422],[450,448],[455,462],[466,463]]),move([[442,411],[465,405],[470,438],[473,454],[466,463]]),[0xa3594e,0xc57f6b,0xdca995,0xc58169,0x873a2a],21,2.2,51,27,.745)
 // Paired muscular walls diverge around the cervical oesophagus as it opens.
 sheet('cervical oesophagus, posterior lining',(u,v)=>{
  let y=272+Y+u*(tail-272-Y),x=posterior(y);
  let w=(10.1+8*ease((y-337-Y)/93))*ease((y-272-Y)/70);
  return [x+(v*w)-2*ease((y-272-Y)/70),y,6*ease(u/.21)+2.88*sin(PI*v)*ease(u/.21),.94+.11*sin(v*PI)+.03*sin(.29*y+v*5)];
 },[0x43120f,0x982c20,0xc4533b,0x8b241c,0x632318,0xae4735,0xe09676,0xe1775b],163,27,.748)
 sheet('oesophageal mucosa in lumen',(u,v)=>{
   let y=329+Y+u*(tail-329-Y),x=posterior(y),l=frontOes(y);
   let gate=ease((y-329-Y)/64);
   l=lerp(x-1,l,gate);
   let z=(1+2*sin(v*PI))*gate;
   return [lerp(l-1,x,v),y,z,.79+.2*sin(v*PI)];
 },[0x721912,0xc44836,0xf19d83,0xffc8b9,0xfab39b,0x9d4130,0x4d120b],164,36,.749)
 // The oblique and transverse arytenoid fibres join the inlet to its posterior rim.
 span('posterior interarytenoid fibres',move([[435,400],[441,393],[451,388],[458,380],[463,370]]),move([[441,417],[449,415],[460,412],[467,411],[470,411]]),[0x732717,0xbd4a2c,0xe97344,0xe46a3c,0xd05232,0xbb4527,0x7e2918],23,1.7,68,36,.746)
  const f=flap
 // The blade tilts out of the section plane during the closing rotation.
 // Step in the tangent frame at constant material length, then project.
 const segments=152,bladeLength=59,closed=ease((f-.08)/.91);
 const centerline=[{x:375+X+9*f+13.9*closed,y:367+Y-1.9*closed,z:0}];
 const direction=s=>{
   const rest=-1.079-.873*power(s,1.65);
   const inverted=.065+.093*ease(s/.27)-.737*ease((s-.18)/.78);
   return lerp(rest,inverted,f);
 };
 for(let k=1;k<=segments;k++){
   const last=centerline[k-1],s=(k-.5)/segments,th=direction(s);
   const tilt=closed*(.895+.11*cos(PI*s));
   const step=bladeLength/segments,run=step*cos(tilt);
   centerline.push({x:last.x+cos(th)*run,y:last.y+sin(th)*run,z:last.z+sin(tilt)*step});
 }
 const alongLeaf=(s,v)=>{
   const p=centerline[Math.round(s*segments)],th=direction(s);
   const cap=sqrt(max(0,1-power(2*s-1,8)));
   const narrow=3.24+2.87*gauss(s,.56,.36)+1.29*gauss(s,.956,.26);
   const wide=4.45+3.74*gauss(s,.62,.46)+1.93*gauss(s,.998,.205);
   const radius=Math.hypot(narrow*cos(closed*1.27),wide*sin(closed*1.27))*cap;
   const r=(v*2-1)*radius;
   return [p.x-r*sin(th),p.y+r*cos(th),p.z];
 };
 // The vallecula continues to the lingual side of the leaf.
 sheet('vallecular mucosa',(u,v)=>{
   const b=alongLeaf(.035+.934*u,.41);
   const bind=ease((f-.08)/.8)*ease(u/.82);
   const bx=lerp(349+X+(17+23*f)*u,b[0]-4.4,bind);
   const by=lerp(354+Y-u*(47-12*f),b[1]-3.1,bind);
   const y=lerp(by,b[1],v);
   return [lerp(bx,b[0],v),y,28.7+1.61*sin(PI*v)-3.85*ease((u-.68)/.32)-52*ease((f-.06)/.87)*ease((u-.11)/.66)*(1-.55*v),
        (.71+.24*sin(PI*u)-.4*gauss(u,.86,.165)*gauss(v,.696,.23)+.24*gauss(v,.86,.076))];
 },[0x80413d,0x74413d,0x653231,0x552926,0x632e2a,0x40211e,0x6e332f,0x965450],101,30,.858)
 span('laryngeal vestibule',move([[365,346],[371,360],[373,380],[380,397],[383,411]]),move([[384,332],[392,352],[395,370],[393,395],[383,411]]),[0xe09a78,0xc87859,0xa9503d,0x864027,0x6a301c],14,3,32)
 span('median glossoepiglottic fold',move([[332,344],[350,328],[366,314],[374,327],[376,337],[387,335+4*f]]),move([[332,344],[351,352],[363,349],[377,352],[385,347],[387,335+4*f]]),[0x84311e,0x71301b,0x542215,0x592415,0x71311e],27,1.4,65)
 span('lingual surface and petiole',move([[327,348],[346,348],[358,353],[365,368],[373,393],[384,406]]),move([[327,348],[370,335],[382,341],[388,357],[392,379],[384,406]]),[0x8c3c2a,0x97432b,0xab5333,0xb15943,0x843e32],18,2,48)
 // The mucosal return covers the stalk as the blade lies down over the inlet.
 sheet('aryepiglottic rim at closure',(u,v)=>{
    const a=alongLeaf(.675+.249*v,.48),b=move([[446,357+18*v]])[0];
    return [lerp(a[0],b[0],u),lerp(a[1],b[1],u)+1.74*sin(PI*u),
       -64+closed*(88+1.7*sin(PI*v)),.83+.11*sin(PI*v)];
 },[0x6a312b,0x73312a,0x8e4033,0xbd6256,0xc47969,0x792d23],30,16,.858).visible=closed>.65
 sheet('epiglottis',(u,v)=>{
   const p=alongLeaf(u,v);
   const belly=sin(PI*v)**.69*sin(PI*u)**.33;
   const highlight=gauss(v,.64,.119)*gauss(u,.82,.142)+.34*gauss(v,.48,.114)*gauss(u,.49,.29);
   const rest=(.69+.39*belly+.22*gauss(u,.85,.16)+.73*highlight)*(1-.42*f)+.14*f*gauss(v,.79,.11);
   const rim=gauss(v,.785,.103)*gauss(u,.51,.37);
   const fold=.35+.23*belly+.455*rim+.21*gauss(v,.36,.25)*gauss(u,.32,.1)-.077*gauss(v,.37,.18)*gauss(u,.73,.17);
   return [p[0],p[1],33.1+2.69*belly+.26*highlight-6.1*(1-ease(u/.126))+.102*p[2],lerp(rest,fold,closed)];
 },[0x411d1c,0x723633,0x964b46,0xac5e55,0xbe7566,0xd58578,0xf1a993,0xc67f6d,0x995046,0x512923],segments,50,.388);
 // Anterior epiglottic surface connects to the body of the hyoid below the vallecula.
 sheet('hyoepiglottic ligament',(u,v)=>{
   const base=alongLeaf(.335-.215*f-.096*v,.34);
   const x=lerp(341+X,base[0]+.6,u),y=lerp(352+Y+7*v,base[1]+6.5*v-2,u)-1.8*sin(PI*u);
   const tuck=closed*ease((u-.45)/.55);
   return [x,y+1.75*tuck,31.1+1.17*sin(PI*v)-1.5*ease((u-.81)/.19),(.93+.059*sin(PI*v))*(1-.59*tuck)];
 },[0x80514a,0xc9907f,0xe0a494,0xad786c,0x69342e],42,17,.66)
 sheet('petiole and thyroid insertion',(u,v)=>{
   const a=alongLeaf(.008+.165*v,.28+.26*v);
   return [lerp(359+X+18*v,a[0]-.64+5.41*v,u),lerp(378+Y+.32*v,a[1],u),29.51+1.29*sin(PI*v)+.33*u,.86+.12*sin(PI*u)];
 },[0x754538,0xad6855,0xd89585,0xb0695b,0x704038],33,17,.66)
 // One soft bolus deforms with the hypopharynx and oesophageal wall.
 const size=max(.001,pulse(14.12,14.82,33.27,33.43))
 sheet('food bolus',(u,v)=>{
  const alpha=(u-.5)*PI,beta=2*PI*v
  const a=sin(alpha)*rx*size,b=cos(alpha)*cos(beta)*ry*size
  let x=fx+a*cos(ang)-b*sin(ang),y=fy+a*sin(ang)+b*cos(ang)
  const left=frontOes(y),right=posterior(y)
  let center=(left+right)*.5
  x=lerp(x,center-b*(right-left)*.44/ry,ease((y-366)/65))
  return [x,y,53+14*cos(alpha)*sin(beta)*size,.74+.28*cos(alpha)]
 },[0x541ca5,0x7826e4,0x7320cd,0x6032d7,0x5421ba],40,36,.45).visible=size>.005
 const path2=t<46?[[36.78,308,221,21,17,0],[37,308,221,21,17,0],[38.3,366,226,22,18,.44],[39.28,431,270,24,21,.92],[40.4,421,342,29,24,1.1]]:
 [[46,438,339,15,12,-.28],[54.4,438,339,15,12,-.28],[54.85,432,285,16,12,-.66],[55.21,412,257,17,13,-1.25],[55.65,366,228,16,12,-2.15],[56,319,219,17,13,-3.55],[56.39,227,242,17,9.5,-3.4],[56.71,163,263,17,13,-5.1],[57.49,25,292,17,13,-6.75],[58,-58,355,17,13,-7.85]]
 let [,xx,yy,l,b,r]=value(path2,t)
 if(preview)pool[cursor++].visible=false;
 else ellipse('foreign body',xx,yy,64,l,b,18,0x7826e4,r,.47,.84).visible=t>=37
 while(cursor<pool.length)pool[cursor++].visible=false
}
build.restoreDetail=restoreDetail;
return build
}

 function buildCutaway(initial){
  const relief=new T.Group();
  relief.name='Mặt cắt dọc liên tục';
  cut.add(relief);
  const build=makeSection(T,relief);
  build(initial);
  // A depth-only pass prevents the rear structures from showing
  // through at the feathered edges, including when the head rotates.
  const depth=new T.MeshBasicMaterial({side:T.DoubleSide});
  depth.colorWrite=false;
  depth.onBeforeCompile=shader=>{
   shader.vertexShader='void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
   shader.fragmentShader='void main(){gl_FragColor=vec4(0.);}';
  };
  const surfaces=[];
  let particle;
  relief.traverse(obj=>{
   if(!obj.isMesh)return;
   obj.layers.set(1);surfaces.push(obj);
   if(obj.name==='foreign body')particle=obj
  });
  for(const obj of surfaces){
   const mask=new T.Mesh(obj.geometry,depth);mask.layers.set(1);mask.frustumCulled=false;
   mask.name='Chiều sâu · '+obj.name;obj.add(mask);
  }
  // Reuse the same meshes, indices and depth masks. Save only the moving
  // surfaces after their first visit, so stepping back needs no remeshing.
  const moving=surfaces.slice(surfaces.findIndex(m=>m.name==='oropharynx to cervical oesophagus'))
   .filter(m=>!m.userData.fixedSection);
  const samples=new Map();
  const cacheLimit=navigator.deviceMemory<=4?1:3;
  // Scratch space lets a cached pose exchange data with live buffer attributes
  // without swapping GPU resources or allocating megabytes on every click.
  let scratch=new Float32Array(Math.max(...moving.map(m=>m.geometry.attributes.position.array.length)));
  function release(){
   depth.removeEventListener('dispose',release);
   build.restoreDetail(true);samples.clear();scratch=null
  }
  depth.addEventListener('dispose',release);
  let current=initial,draft=null;
  function setFrame(t,preview){
   if(preview){
    if(draft!==t)build(t,true);
    draft=t;return
   }
   if(draft!=null){build.restoreDetail();draft=null}
   if(current===t)return;
   // Only cache the named poses. Scrubbing can stop on any of 640 frames,
   // and each unsaved stop can reuse the same high resolution buffers.
   if(current!==46&&!poses.some(p=>p.time===current)){
    const bank=samples.get(t);
    if(bank) moving.forEach((mesh,i)=>{
     const entry=bank[i],a=mesh.geometry.attributes;
     mesh.visible=entry[0];
     let j=1;
     for(const attr of [a.position,a.normal,a.color]){
      attr.array.set(entry[j++]);attr.needsUpdate=true
     }
    });
    else build(t);
    samples.delete(t);
    current=t;return
   }
   const restore=samples.has(t),key=restore?t:samples.keys().next().value;
   if(restore||samples.size===cacheLimit){
    const bank=samples.get(key);
    samples.delete(key);
    moving.forEach((mesh,i)=>{
     const entry=bank[i],a=mesh.geometry.attributes,visible=mesh.visible;
     if(restore)mesh.visible=entry[0];
     entry[0]=visible;
     let j=1;
     for(const attr of [a.position,a.normal,a.color]){
      const dst=attr.array,src=entry[j++];
      if(restore)scratch.set(src);
      src.set(dst);
      if(restore){
       dst.set(scratch.subarray(0,dst.length));attr.needsUpdate=true
      }
     }
    });
    samples.set(current,bank)
   }else{
    samples.set(current,moving.map(m=>{
     const a=m.geometry.attributes;
     return [m.visible,a.position.array.slice(),a.normal.array.slice(),a.color.array.slice()]
    }))
   }
   if(!restore)build(t);
   current=t
  }
  return {particle,relief,setFrame}
 }
 cut.visible=false;
 models.clinicalMode=(active,pose,obstruction,time,preview=false)=>{
  const t=poses[pose]?time??poses[pose].time:46;
  if(active&&!clinicalObjects)clinicalObjects=buildCutaway(t);
  airway(active,t);
  cut.visible=active;
  if(clinicalObjects){
   clinicalObjects.setFrame(t,preview);
   clinicalObjects.particle.visible=active&&obstruction&&!poses[pose]
  }
 };
 return ()=>({camera:[1.55,.008,0,306,-70,215],shadow:1})
 }
 // Body times of the approved film. Its title sequence lasts seven seconds.
 const poses=[
  {time:17,title:'Trong ổ miệng',note:'Viên tím nằm trên lưỡi, dưới khẩu cái cứng. Hai môi đã khép. Tiếp theo, lưỡi đẩy viên thức ăn về phía hầu.'},
  {time:848/30,title:'Qua hầu thanh quản',note:'Nắp thanh môn đã gập. Hai dây thanh và tiền đình thanh quản cùng khép để bảo vệ đường thở. Viên tím đi bên cạnh cửa vào thanh quản.'},
  {time:30.8,title:'Vào thực quản',note:'Viên tím đi vào thực quản, phía sau khí quản. Nắp thanh môn vẫn gập ở khung này. Phát tiếp để xem đường thở mở lại.'}
 ];
 const points=[
  ['Dị vật',[21,322,-71],'Khối tím minh họa dị vật ở cửa vào thanh quản. Nếu dị vật bít kín đường thở, không khí không qua được và người bị hóc không thể ho hiệu quả.'],
  ...window.M1Anatomy.terms.map(([title,desc],i)=>[title,window.M1Anatomy.xyz[i],desc])
 ];
 // Project time is in frames of the 30 fps source, excluding the 7 s title.
 const FPS=30,first=426,last=1065;
 const stops=poses.map(p=>Math.round(p.time*FPS));
 const frameAt=i=>stops[i];
 const timeLabel=frame=>'00:'+(frame/FPS+7).toFixed(2).replace(/0+$/,'').replace(/\.$/,'').replace('.',',');
 function open(mark,view3D=false,swallowFirst=false){
  if(dialog.open&&dialog.classList.contains('neckView'))return;
  if(typeof viewer!=='undefined')viewer?.spin?.(false);
  const transport=dialog.querySelector('video');
  const at=transport?.src.includes('/giai-phau-m1.mp4')?transport.currentTime:0;
  transport?.pause();
  if(mediaM1.some(f=>f.route===location.hash))history.replaceState(history.state,'','#tong-quan');
  modal('Giải phẫu vùng họng',
   '<div class="neckTabs" role="group" aria-label="Kiểu hình"><button data-neck="chart">15 cấu trúc</button><button data-neck="study">Theo phim</button><button data-neck="three">Nộm 3D</button></div><div id="regionAtlas"></div><div id="neckStudy"></div><div class="neckGrid" hidden><section>'+
   '<div class="neckModes" role="group" aria-label="Chế độ quan sát"><button data-neck="landmarks" aria-pressed="true">15 mốc</button><button data-neck="swallow" aria-pressed="false">Khi nuốt</button></div>'+
   '<div class="neckBox"><canvas tabindex="0" aria-label="Kéo hoặc dùng các phím mũi tên để xoay đầu nộm. Phím cộng và trừ để phóng to, thu nhỏ."></canvas>'+
   '<span class="neckBusy" role="status" hidden>Đang dựng mặt cắt…</span>'+
   '<div class="neckPin" aria-hidden="true" hidden><i></i><b></b></div>'+
   '</div><div class="neckPlayer" role="group" aria-label="Diễn tiến nuốt 3D" hidden>'+
   '<div class="neckScene"><b></b><span></span></div>'+
   '<div class="neckTrack"><button type="button" data-neck="play" aria-keyshortcuts="K"></button><button type="button" data-neck="replay" aria-label="Phát lại từ đầu" aria-keyshortcuts="R" title="Phát lại từ đầu (R)">'+icon('RotateCcw')+'</button>'+
   '<input type="range" data-neck="scrub" aria-label="Tua cảnh nuốt" min="'+first+'" max="'+last+'" step="1" value="'+first+'">'+
   '<select data-neck="speed" aria-label="Tốc độ phát cảnh nuốt" title="Tốc độ phát cảnh nuốt"><option value="1">1×</option><option value=".5">0,5×</option><option value=".25">0,25×</option></select></div>'+
   '</div><div class="neckTools" role="group" aria-label="Góc nhìn và độ phóng đại"><button data-neck="left" aria-label="Mặt hướng trái">'+icon('ChevronLeft')+'</button><button data-neck="reset">Đặt lại</button><button data-neck="right" aria-label="Mặt hướng phải">'+icon('ChevronRight')+'</button><button data-neck="minus" aria-label="Thu nhỏ">−</button><button data-neck="plus" aria-label="Phóng to">+</button></div>'+
   '<div class="neckSwitch"><label><input type="checkbox" checked data-neck="object">Dị vật</label><label><input type="checkbox" checked data-neck="label">Chú thích</label></div>'+
   '</section>'+
   '<aside><div class="neckChooser"><div class="neckStep"><button data-neck="prev" aria-label="Mốc trước">'+icon('ChevronLeft')+'</button><span role="status"></span><button data-neck="next" aria-label="Mốc sau">'+icon('ChevronRight')+'</button></div><select aria-label="Chọn mốc giải phẫu" class="neckList">'+points.map(([n],i)=>'<option value="'+i+'"'+(!i?' hidden':'')+'>'+(i?i+'. ':'')+n+'</option>').join('')+'</select>'+
   '<button data-neck="focus" aria-pressed="false">'+icon('Focus')+'<span>Xem gần mốc này</span></button></div>'+
   '<div class="neckSwallow" hidden role="group" aria-label="Ba thời điểm khi nuốt">'+
   '<label class="neckStepMode"><input type="checkbox" data-neck="autoStop">Dừng ở từng mốc</label>'+
   poses.map(({title},i)=>'<button type="button" data-phase="'+i+'" aria-keyshortcuts="'+(i+1)+'" title="'+title+' (phím '+(i+1)+')" aria-label="Mốc '+(i+1)+'. '+title+', '+timeLabel(stops[i])+'"><b>'+(i+1)+'</b>'+title+'<small>'+timeLabel(stops[i])+'</small></button>').join('')+
   '<button data-neck="film">'+icon('Play')+'<span>Xem trong phim</span></button>'+
   '<p class="neckNote"></p><span class="neckStatus" role="status" aria-atomic="true"></span>'+
   '<span class="neckKeys"><kbd>1–3</kbd> Chọn mốc <kbd>K</kbd> Phát / dừng <kbd>R</kbd> Phát lại</span></div>'+
   '<div class="neckInfo" aria-live="polite"><h3></h3><p></p></div>'+
   '<a class="btn blue" href="docs/giai-phau-m1.html?v=studio50#doi-chieu" style="color:white" target="_blank" rel="noopener">Xem chậm từng cảnh ↗</a><button class="btn" data-nom-view="gan">Gắn M1 lên nộm</button>'+
   '<p class="neckLimit">Mặt cắt minh họa vị trí các cấu trúc. M1 đo lực trên nộm, không đo mức độ tắc đường thở.</p>'+
   '<a href="docs/giai-phau-m1.html?v=studio50#nguon" target="_blank" rel="noopener">Nguồn giải phẫu và sinh lý ↗</a></aside></div>','wide neckView');
  const grid=dialog.querySelector('.neckGrid'),q=s=>grid.querySelector(s),cv=q('canvas'),tag=q('.neckPin');
  const study=dialog.querySelector('#neckStudy'),plate=dialog.querySelector('#regionAtlas');
  const focus=window.M1Anatomy.mount(plate);
  window.M1Atlas.mount(study,{media:'media/',at,onTime:t=>watchM1(4,t,true)});
  const ctrl=s=>dialog.querySelector('[data-neck="'+s+'"]');
  let stage,region=0,chart=false,cam=null,closed=false,phase=-1,near=false,job=0;
  const labelToggle=ctrl('label'),toggle=ctrl('object');
  const projected=window.THREE?new window.THREE.Vector3():null;
  const chooser=q('.neckChooser'),swallow=q('.neckSwallow'),info=q('.neckInfo'),busy=q('.neckBusy');
  const step=q('.neckStep span'),caption=q('.neckPin b'),line=q('.neckPin i');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const side=()=>stage&&Math.sin(stage.angle())<0?-1:1;
  function focusMode(value){
   near=value;
   ctrl('focus').setAttribute('aria-pressed',String(value));
   const title=value?'Toàn cảnh':'Xem gần mốc này';
   ctrl('focus').querySelector('span').textContent=title;
   ctrl('focus').setAttribute('aria-label',title);
   ctrl('focus').title=title
  }
  const view=side=>phase>=0?[side*Math.PI/2,0,0,317,-54,208]:
   near?[side*Math.PI/2,0,0,points[region][1][1],points[region][1][2],112]:
   [side*1.57079633,0,0,region>=12?278:region&&region<=7?342:316,region===6?-41:-58,region===6?147:region>=12?205:218];
  function project(c){
   cam=c;
   if(!job)busy.hidden=true;
   if(chart||phase>=0||!labelToggle.checked||!region&&!toggle.checked){tag.hidden=true;return}
   const w=cv.clientWidth,h=cv.clientHeight,p=projected.set(...points[region][1]);p.x*=Math.sign(c.position.x);p.project(c);
   const x=w*(1+p.x)/2,y=h*(1-p.y)/2,dir=x<=w/2?1:-1;
   if(Math.abs(c.position.x)<35||Math.abs(p.x)>.94||Math.abs(p.y)>.85||Math.abs(p.z)>1||w<200){tag.hidden=true;return}
   if(tag.hidden)tag.hidden=false;
   const b=caption;
   const reach=Math.min(.24*w,(dir>0?w-x:x)-b.offsetWidth-10);
   if(reach<15){tag.hidden=true;return}
   const offset=b.offsetHeight/2+8;
   const dy=Math.min(h-y-offset,Math.max(offset-y,region===6?Math.min(78,h*.18):y>h*.58?-34:34));
   tag.style.transform='translate('+x+'px,'+y+'px)';
   line.style.width=Math.hypot(reach,dy)+'px';
   line.style.transform='rotate('+Math.atan2(dy,dir*reach)+'rad)';
   b.style.transform='translate('+(dir*reach-(dir<0?b.offsetWidth:0))+'px,'+(dy-b.offsetHeight/2)+'px)'
  }
  function display(type){
   if(type!=='three')pause();
   grid.hidden=type!=='three';study.hidden=type!=='study';plate.hidden=type!=='chart';
   if(type==='chart'){if(region>0)focus.select(region-1);focus.overview()}
   chart=type!=='three';
   if(!chart&&!stage&&!q('.neckStill')&&!job){
    busy.hidden=false;
    grid.setAttribute('aria-busy','true');
    chooser.inert=q('.neckModes').inert=true;
    // Give the browser a paint before creating the WebGL context and section.
    job=requestAnimationFrame(()=>job=requestAnimationFrame(()=>{
     job=0;
     if(closed||chart||!grid.isConnected)return;
     cv.hidden=false;
     boot();
     chooser.inert=q('.neckModes').inert=false;
     cv.hidden=q('.neckTools').hidden=!stage;
     q('.neckSwitch').hidden=!stage||phase>=0;
     player.inert=!stage;
     if(!stage||!stage.redraw)busy.hidden=true;
     grid.setAttribute('aria-busy','false')
    }))
   }

   cv.hidden=chart||!stage;tag.hidden=true;
   q('.neckSwitch').hidden=chart||!stage||phase>=0;
   q('.neckTools').hidden=chart||!stage;
   if(chart&&job){cancelAnimationFrame(job);job=0;busy.hidden=true;grid.setAttribute('aria-busy','false')}
   dialog.scrollTop=0;

   for(const key of ['study','three','chart'])ctrl(key).setAttribute('aria-pressed',String(type===key));
   if(!chart&&cam)project(cam)
  }
  function select(n){
   region=n;
   step.textContent=n?'Mốc '+n+' / 15':'Dị vật';
   q('.neckList').value=String(n);
   q('.neckInfo h3').textContent=q('.neckPin b').textContent=(n?n+'. ':'')+points[n][0];
   q('.neckPin').style.setProperty('--mc',n?M1Anatomy.shade(n-1):'#7826e4');
   q('.neckInfo p').textContent=points[n][2];
   if(n===0&&!ctrl('object').checked){ctrl('object').checked=true;update()}
   if(cam)project(cam)
  }
  const player=q('.neckPlayer'),slider=ctrl('scrub'),speed=ctrl('speed'),play=ctrl('play');
  const scenes=(mediaM1[4]?.steps||[]).filter(([s])=>s>=first/FPS+7&&s<=last/FPS+7);
  const featureButtons=swallow.querySelectorAll('[data-phase]');
  const autoStop=ctrl('autoStop'),status=q('.neckStatus');
  // Film chapter times locate the illustration. They are not physiological durations.
  const note=swallow.querySelector('.neckNote');
  const cues=[
   [21.2,'Viên tím nằm trên lưỡi. Theo dõi lưỡi áp vào khẩu cái và đẩy thức ăn ra sau. Phim đã làm chậm động tác nuốt.'],
   [26.9,'Khẩu cái mềm nâng lên, cùng với thành hầu khép đường lên hầu mũi. Rễ lưỡi lùi về phía thành sau hầu.'],
   [30.3,'Nhịp thở tạm dừng. Hai dây thanh khép lại. Mặt cắt không thể hiện riêng chuyển động của từng dây thanh.'],
   [32.8,'Theo dõi sụn giáp khi thanh quản dịch lên và ra trước. Chuyển động này góp phần bảo vệ đường thở và giúp mở lối vào thực quản.'],
   [34,'Nắp thanh môn gập ra sau và xuống dưới. Hai dây thanh và tiền đình thanh quản cùng khép để bảo vệ đường thở.'],
   [35.65,'Thức ăn có thể đi qua hai bên cửa vào thanh quản. Khi nhìn nghiêng, hình viên tím có thể chồng lên bờ thanh quản.'],
   [37.54,'Cơ thắt thực quản trên giãn. Viên tím đi vào thực quản phía sau khí quản. Tìm các vòng sụn ở ống phía trước để phân biệt.'],
   [40.45,'Khi viên thức ăn đã qua hầu, thanh quản hạ xuống và đường thở mở lại. Sau khi nuốt, ta thường thở ra.']
  ];
  const sceneTitle=player.querySelector('b'),clock=player.querySelector('span'),filmLabel=ctrl('film').querySelector('span');
  let frame=first,playing=false,tick=0,position=0,stamp=null,seeking=false;
  const filmTime=()=>frame/FPS+7;
  function syncStop(){
   const selected=stops.indexOf(frame);
   const detail=!playing&&!seeking&&selected>=0?poses[selected].note:'';
   if(detail&&note.textContent!==detail)note.textContent=detail;
   const message=playing||seeking?'':(selected>=0?'Mốc '+(selected+1)+'. '+poses[selected].title:frame===last?'Hết cảnh nuốt':'Đã dừng')+
    ' · '+timeLabel(frame)+'. '+note.textContent;
   if(status.textContent!==message)status.textContent=message
  }
  function syncPlay(){
   const text=playing?'Tạm dừng':frame===last?'Phát lại':'Phát';
   if(play.getAttribute('aria-label')===text)return;
   play.setAttribute('aria-label',text);
   play.title=text+' (K)';
   play.innerHTML=icon(playing?'Pause':frame===last?'RotateCcw':'Play')+'<span>'+text+'</span>'
  }
  function syncTimeline(){
   const time=filmTime(),label=timeLabel(frame);
   let scene='Diễn tiến nuốt';
   for(const [start,title] of scenes){if(time<start)break;scene=title}
   if(sceneTitle.textContent!==scene)sceneTitle.textContent=scene;
   let cue=cues[0][1];
   for(const [start,text] of cues){if(time<start)break;cue=text}
   if(note.textContent!==cue)note.textContent=cue;
   slider.value=String(frame);
   slider.setAttribute('aria-valuetext',label+' · '+scene);
   clock.textContent='Phim '+label;
   filmLabel.textContent='Xem phim từ '+label;
   for(const btn of featureButtons){
    const selected=frame===frameAt(+btn.dataset.phase);
    if(btn.getAttribute('aria-pressed')!==String(selected))btn.setAttribute('aria-pressed',String(selected))
   }
   syncPlay();syncStop()
  }
  function update(preview=false){
   stage?.clinical(true,phase,phase<0&&ctrl('object').checked,phase>=0?frame/FPS:undefined,preview)
  }
  function stop(){
   cancelAnimationFrame(tick);tick=0;stamp=null;playing=seeking=false;syncPlay()
  }
  function pause(){
   if(!playing&&!seeking)return;
   stop();syncStop();update()
  }
  function paintFrame(n,preview){
   frame=Math.max(first,Math.min(last,Math.round(n)));
   syncTimeline();update(preview)
  }
  function animate(now=performance.now()){
   tick=0;
   if(!playing||!stage||chart||phase<0||closed)return;
   if(stamp!=null)position+=Math.max(0,Math.min(now-stamp,200))*FPS*(+speed.value)/1000;
   stamp=now;
   const n=Math.floor(position);
   // A slow projector can skip several frames. Stop at the first marker
   // crossed, then rebuild that exact frame at study resolution.
   const target=autoStop.checked?stops.find(mark=>mark>frame&&mark<=n):undefined;
   if(target!=null||n>=last){stop();paintFrame(target??last,false);return}
   if(n!==frame)paintFrame(n,true);
   tick=requestAnimationFrame(animate)
  }
  function run(restart){
   if(!stage||chart||phase<0||closed||job)return;
   stop();playing=true;
   position=restart||frame===last?first:frame;
   if(frame!==position)paintFrame(position,true);
   else syncTimeline();
   tick=requestAnimationFrame(animate)
  }
  function seek(commit){
   if(!stage||phase<0||chart)return;
   if(job){cancelAnimationFrame(job);job=0;busy.hidden=true}
   const n=+slider.value;
   stop();
   if(commit){paintFrame(n,false);return}
   seeking=true;
   tick=requestAnimationFrame(()=>{tick=0;if(seeking)paintFrame(n,true)})
  }
  slider.addEventListener('input',()=>seek(false));
  slider.addEventListener('change',()=>seek(true));
  const onVisibility=()=>{if(document.hidden)pause()};
  document.addEventListener('visibilitychange',onVisibility);
  // Listen on the dialog so a presenter can use the remote even when
  // focus remains on the modal close button. Keep native form keys intact.
  function playbackKeys(e){
   if(phase<0||!stage||chart||closed||!dialog.open||e.defaultPrevented||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||
      e.shiftKey||e.target.closest?.('select,textarea,[contenteditable=true],input:not([type=range]):not([type=checkbox])'))return;
   const key=e.key?.toLowerCase();
   let action;
   if(key==='k'||((key===' '||e.code==='Space')&&(e.target===cv||e.target===slider)))action=()=>playing?pause():run(false);
   else if(key==='r')action=()=>run(true);
   else if(/^[123]$/.test(key))action=()=>changePhase(Number(key)-1);
   else if((key==='pageup'||key==='pagedown')&&e.target!==slider){
    const next=key==='pagedown';
    const n=next?stops.find(mark=>mark>frame):[...stops].reverse().find(mark=>mark<frame);
    if(n==null)return;
    action=()=>changePhase(stops.indexOf(n))
   }
   if(!action)return;
   e.preventDefault();e.stopPropagation();
   if(!e.repeat)action()
  }
  dialog.addEventListener('keydown',playbackKeys);
  function phaseUI(index,start=false){
   phase=index;
   const watching=phase>=0;
   chooser.hidden=info.hidden=q('.neckSwitch').hidden=q('.neckLimit').hidden=watching;
   swallow.hidden=player.hidden=!watching;
   ctrl('landmarks').setAttribute('aria-pressed',String(!watching));
   ctrl('swallow').setAttribute('aria-pressed',String(watching));
   if(watching){
    tag.hidden=true;
    frame=start?first:frameAt(index);
    syncTimeline()
   }
  }
  function choose(n){
   if(!stage||phase>=0)return;
   select(n);update();stage.view(view(side()),true)
  }
  function changePhase(index){
   if(!stage||!Number.isInteger(index)||index< -1||index>=poses.length)return;
   if(job){cancelAnimationFrame(job);busy.hidden=true;job=0}
   stop();
   if(index===phase&&index<0)return;
   busy.hidden=false;
   // Paint the status before the first build of each selected pose.
   job=requestAnimationFrame(()=>job=requestAnimationFrame(()=>{
    job=0;
    if(closed||chart||!stage)return;
    const switching=(phase<0)!==(index<0);
    phaseUI(index);
    if(switching)stage.view(view(side()),true);
    update();if(!stage.redraw)busy.hidden=true
   }))
  }
  function fallback(){
   if(closed||q('.neckStill'))return;
   cv.removeEventListener('webglcontextlost',fallback);
   if(job){cancelAnimationFrame(job);job=0}
   const swallowing=phase>=0;
   stop();player.hidden=busy.hidden=true;phase=-1;
   const previous=stage;stage=null;cam=null;
   previous?.close();
   ctrl('three').textContent='Ảnh nộm 3D';
   cv.hidden=tag.hidden=chooser.hidden=swallow.hidden=q('.neckModes').hidden=true;
   q('.neckSwitch').hidden=q('.neckTools').hidden=q('.neckLimit').hidden=true;
   info.hidden=false;
   const still=document.createElement('img');
   still.className='neckStill';still.src='media/3d/m1-giai-phau.webp?v=nap45';
   still.alt='Mặt cắt dọc có khối thức ăn màu tím ở cửa vào thanh quản.';
   cv.after(still);
   q('.neckInfo h3').textContent=points[0][0];q('.neckInfo p').textContent=points[0][2];
   const alt=document.createElement('div');
   alt.className='neckAlt';
   alt.innerHTML='<p>Thiết bị đang hiển thị ảnh tĩnh.</p><button data-neck="flatStudy">Xem cảnh nuốt</button>';
   info.before(alt);
   if(swallowing&&!chart){
    display('study');study.querySelectorAll('.poses button')[1].click()
   }
  }
  function boot(){try{
   stage=window.makeM1UsageViewer(cv,anatomyModel,project);
   update();stage.pose(0,true);stage.view(view(1),true);

  }catch(e){fallback()}}
  focusMode(false);
  select(0);display(transport?.src.includes('/giai-phau-m1.mp4')?'study':'chart');
  if(Number.isInteger(mark)&&mark>0&&mark<points.length){
   select(mark);
   if(!view3D){display('chart');focus.locate(mark-1)}
  }
  if(view3D){
   if(region>0||swallowFirst)ctrl('object').checked=false;
   if(swallowFirst){
    if(!region)select(8);
    phaseUI(0,true);player.inert=true
   }
   display('three')
  }
  dialog.querySelector('.neckTabs').addEventListener('click',event=>{
   const type=event.target.closest('button')?.dataset.neck;
   if(type==='three'&&!plate.hidden){
    if(phase>=0)changePhase(-1);
    if(!q('.neckStill')){ctrl('object').checked=false;select(focus.selected()+1);update()}
    if(stage&&phase<0)stage.view(view(side()),true);
   }
   if(type)display(type)
  });
  grid.addEventListener('change',e=>{
   if(e.target===slider||e.target===speed||e.target===autoStop)return;
   if(e.target===q('.neckList')){
    choose(+e.target.value);return
   }
   if(e.target===ctrl('object')){
    choose(ctrl('object').checked?0:11);return
   }
   update()
  });
  grid.addEventListener('click',e=>{
   const hit=e.target.closest('button');if(!hit)return;
   const k=hit.dataset.neck;
   if(k==='flatStudy'){display('study');study.querySelectorAll('.poses button')[1].click();ctrl('study').focus({preventScroll:true})}
   if(k==='landmarks'||k==='swallow')changePhase(k==='landmarks'?-1:0);
   if(hit.hasAttribute('data-phase'))changePhase(+hit.dataset.phase);
   if(k==='play')playing?pause():run(false);
   if(k==='replay')run(true);
   if(k==='film'&&phase>=0){pause();watchM1(4,filmTime(),true)}
   if(k==='next'||k==='prev')choose(k==='next'?region%15+1:region<=1?15:region-1);
   if(k==='focus'){focusMode(!near);stage?.view(view(side()),reduced.matches)}
   if(k==='reset')focusMode(false);
   if(k==='left'||k==='right'||k==='reset')stage?.view(view(k==='right'?-1:1),k==='reset'||reduced.matches);
   if(k==='plus'||k==='minus')stage?.zoom(k==='plus'?.8:1.25)
  });
  // The shared viewer handles one-pointer rotation. Intercept a second
  // touch at capture time so a pinch never rotates the head as well.
  const touches=new Map();
  let pinching=false;
  const distance=()=>{const [a,b]=touches.values();return Math.hypot(a.x-b.x,a.y-b.y)};
  cv.addEventListener('pointerdown',e=>{
   if(e.pointerType!=='touch'||!stage)return;
   touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(touches.size>1){
    pinching=true;
    e.stopImmediatePropagation();
    cv.setPointerCapture(e.pointerId)
   }
  },true);
  cv.addEventListener('pointermove',e=>{
   if(!touches.has(e.pointerId))return;
   const old=touches.size===2?distance():0;
   touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(!pinching)return;
   e.stopImmediatePropagation();
   if(old>8&&distance()>8)stage?.zoom(old/distance())
  },true);
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
   cv.addEventListener(type,e=>{
    touches.delete(e.pointerId);
    if(!touches.size)pinching=false
   },true)
  }
  cv.addEventListener('webglcontextlost',fallback);
  const observer=new MutationObserver(()=>{if(!grid.isConnected)cleanup()});
  function cleanup(){
   if(closed)return;
   closed=true;stop();cancelAnimationFrame(job);observer.disconnect();
   document.removeEventListener('visibilitychange',onVisibility);
   dialog.removeEventListener('close',cleanup);
   dialog.removeEventListener('keydown',playbackKeys);
   cv.removeEventListener('webglcontextlost',fallback);
   touches.clear();cam=null;
   stage?.close();stage=null;
   cv.width=cv.height=1
  }
  observer.observe(dialog,{childList:true});dialog.addEventListener('close',cleanup)
 }
 document.addEventListener('click',e=>{
  const button=e.target.closest('[data-use-m1="throat"]');if(!button)return;
  const swallow=button.hasAttribute('data-neck-swallow');
  e.preventDefault();open(undefined,swallow||button.hasAttribute('data-neck-3d'),swallow)
 });
 const url=new URL(location.href);
 if(url.searchParams.get('use')==='throat'){
  const mark=Number(url.searchParams.get('moc'));
  const view3D=url.searchParams.get('goc')==='3d';
  url.searchParams.delete('use');url.searchParams.delete('moc');if(view3D)url.searchParams.delete('goc');
  const swallow=view3D&&url.searchParams.get('nuot')==='1';
  if(swallow)url.searchParams.delete('nuot');
  // Some browsers prohibit rewriting a file:// query. The local page
  // still has everything it needs to open the model.
  try{history.replaceState(history.state,'',url)}catch(e){if(url.protocol!=='file:')throw e}
  open(mark,view3D,swallow)
 }
})();
