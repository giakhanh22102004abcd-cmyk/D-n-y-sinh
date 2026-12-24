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
 function airway(visible){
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
   result*=1.-.2*dorsal;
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
const Attr=new T.BoxGeometry().attributes.position.constructor;
const V=T.Vector3, g=new T.Group(); S.add(g)
const C=(n)=>Math.min(1,Math.max(0,n)), ease=n=>C(n)**2*(3-2*C(n)),lerp=(a,b,t)=>a+(b-a)*t
const color=h=>new T.Color(h),mats={},pool=[]
let cursor=0;
function surface(name,positions,colors,indices,rough=.48){
 let ob=pool[cursor++], geo=ob?.geometry||new T.BoxGeometry()
 if(!ob||geo.attributes.position.count!==positions.length/3){
   if(ob)g.remove(ob);
   geo=new T.BoxGeometry();geo.clearGroups();geo.deleteAttribute("normal");geo.deleteAttribute("uv")
   geo.setAttribute('position',new Attr(positions,3));geo.setAttribute('color',new Attr(colors,3));geo.setIndex(Array.from(indices))
   const m=mats[rough]??=sectionMaterial(rough)
   ob=new T.Mesh(geo,m); ob.name=name; ob.castShadow=false;ob.receiveShadow=false;
   pool[cursor-1]=ob;g.add(ob)
 } else {geo.attributes.position.array.set(positions);geo.attributes.position.needsUpdate=true;geo.attributes.color.array.set(colors);geo.attributes.color.needsUpdate=true}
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
    const mix=t*(spans.length-1),i0=Math.min(spans.length-2,Math.floor(mix))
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
 const n=36,k=32;const pow=v=>Math.sign(v)*Math.pow(Math.abs(v),shape);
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
function sheet(name,F,cols,uSteps=64,vSteps=20,r=.66){
 let p=[],co=[],idx=[],cs=cols.map(color)
 for(let i=0;i<=uSteps;i++)for(let j=0;j<=vSteps;j++){
   let u=i/uSteps,v=j/vSteps,[x,y,z,lum=1]=F(u,v)
   const id=p.length/3,a=v*(cols.length-1),s=Math.min(cols.length-2,Math.floor(a))
   p.push(...point(x,y,z).toArray());co.push(...cs[s].clone().lerp(cs[s+1],a-s).multiplyScalar(lum).toArray())
   if(i&&j)idx.push(id-vSteps-2,id-vSteps-1,id,id-vSteps-2,id,id-1)
 }
 return surface(name,p,co,idx,r)
}
const PI=Math.PI, sin=Math.sin,cos=Math.cos,gauss=(t,c,w)=>Math.exp(-(((t-c)/w)**2))
function curve(points){
 const p=points.map(([x,y,z=0])=>new V(x,y,z))
 const c=new T.CatmullRomCurve3(p)
 return u=>c.getPoint(C(u))
}
function span(name,A,B,cs,d,h=4,n=65,k=22){
 const l=curve(A),r=curve(B)
 return sheet(name,(u,v)=>{
  let a=l(u),b=r(u)
  let P=a.lerp(b,v)
  return [P.x,P.y,P.z+d+h*Math.pow(sin(PI*v),.7),.90+.1*sin(PI*u)]
 },cs,n,k)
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

// Anterior oral floor, symphysis and the superior mental spine, in relation to the tongue.
span('anterior floor and chin',[[190,311],[203,302],[235,311],[255,325],[320,349],[363,350]],[[195,350],[206,385],[234,411],[279,409],[328,386],[366,373]],[0x895235,0xc38c60,0xdfa875,0xe9b57f,0xcc905f,0xb27847],3,5)
span('symphysis of mandible',[[208,293],[211,326],[215,354],[220,375],[236,390],[251,390]],[[211,293],[234,319],[241,335],[236,361],[247,378],[251,390]],bone,18,4,48)
span('genial tubercle',[[231,334],[236,336],[238,338]],[[231,343],[236,342],[238,338]],cart,24,2,20,8)
span('gingiva at the lower incisors',[[192,305],[207,295],[228,300],[247,314]],[[191,323],[201,355],[231,351],[247,314]],wall,11,2,28,14)
ellipse('lower central incisor',211,294,25,7.55,15,3,0xe5c499,-.31,.65,.66)
const fixed=cursor
return t=>{
 cursor=fixed;
 const e=(a,b)=>ease((t-a)/(b-a)),pulse=(a,b,c,d)=>e(a,b)*(1-e(c,d))
 const lift=pulse(24.65,27.45,31.45,33.84),seal=pulse(19.56,22.66,30.4,33.08)+pulse(51.7,53.35,55.5,57.4)
 const flap=pulse(26.05,28.05,30.9,33.22),gl=pulse(24.15,25.59,31.98,33.62)+pulse(50,51.5,54,54.38)
 const ues=pulse(28.32,29.95,31.77,33.12)
 const X=-18*lift,Y=-32*lift,move=a=>a.map(([x,y,z=0])=>[x+X,y+Y,z])
 const timePath=[[14,309,225,32,16.4,-.09],[17.72,309,225,32,16.4,-.09],[18.95,342,226,34,15,.06],[20.28,369,226,31,14,.34],[21.85,393,231,30,16,.62],[23.4,415,237,31,16,.86],[25.2,440,252,32,16,1],[26.75,450,271,30,18,1.1],[28.24,454,311,27,19,1.32],[29.43,466,360,30,18,1.43],[30.5,474,450,37,14,1.47],[31.55,484,513,41,12,1.46],[32.46,495,602,45,11,1.42],[33.45,518,757,49,9,1.4]]
 const [,fx,fy,rx,ry,ang]=value(timePath,t)
 const postBase=y=>value([[80,387],[103,449],[123,464],[158,468],[230,471],[317,487],[374,495],[454,500],[508,506],[602,517],[757,541]],y)[1]
 const base=(y)=>value([[343,452],[397,469],[454,487],[508,495],[602,506],[757,529]],y)[1]
 const passage=y=>Math.max(ues*gauss(y,447,69),gauss(fy,y,76)*pulse(28.8,30.27,33.42,34.35))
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
   let x=lerp(l,r,v),dist=Math.min(x-l,r-x),lift=Math.tanh(dist/18)
   return [x,y,-33+9*lift+2*sin((x+y*.25)*.076)*sin(u*PI),(.58+.42*lift)*(1+.08*cos(x*.17-y*.07))]
 },[0x59201e,0x7b311d,0x8c3720,0xab4d24,0x8a3220,0xcb5732,0x9e4328,0x521a11],128,64)
 sheet('posterior constrictors',(u,v)=>{
   let y=144+u*(tail-144),x=posterior(y)-7*seal*gauss(y,193,22)-7*(1-ease((y-335)/76))
   return [x+v*(postBase(y)+37-x),y,-10+9*sin(PI*v)-23*(1-ease(v/.19)),1+.045*sin(y*.32+x*.09)+.028*sin(y*.52)]
 },[0x69351d,0x984623,0xc26d3b,0xeeaa6c,0xf7c386,0xe5af79,0xeac493],130,20)
 // Lateral cheek, gums and tonsillar region sit behind the tongue.
 span('buccal sulcus',[[170,208],[235,177],[283,176],[336,170],[394,177],[415,209],[421,273],[406,317]],[[188,312],[234,321],[301,336],[332,354],[368,352],[397,344],[405,332],[406,317]], [0x592419,0x732b20,0x9a422e,0x833721,0xa74a31,0x592518],-20,4,68)
 const archOuter=curve([[315,184],[349,192-10*seal],[396,212-26*seal],[437,238-24*seal],[459,267-12*seal],[470,298],[480,331],[483,352],[470,376+Y],[452+X,392+Y]]);
 const archInner=curve([[315,184],[346,203-5*seal],[364,222-11*seal],[380,241-11*seal],[385,264],[382,283],[376,302],[375,335],[380+X,358+Y],[452+X,392+Y]]);
 sheet('palatopharyngeal wall',(u,v)=>{
  const pt=archInner(u).lerp(archOuter(u),v),bump=gauss(u,.49,.148)*gauss(v,.44,.205);
  const furrow=gauss(v,.795,.1)*gauss(u,.56,.323),ridge=gauss(v,.17,.11)*gauss(u,.346,.18);
  return [pt.x-squeeze(pt.y)*.54*v,pt.y,-6+5.3*sin(PI*v)*sin(PI*u)+7.9*bump-4.5*furrow+3.4*ridge-27*ease((v-.69)/.31)-22*ease((u-.73)/.27),
  (.75+.28*sin(PI*v)+.26*bump-.22*furrow-.09*cos(u*34+v*.4))*(1-.59*gauss(u,.88,.134)*gauss(v,.31,.21))];
 },[0x572011,0x7b341f,0x90401d,0x934623,0x994924,0x873e1e,0x783218,0x6e2b11,0x521e0e,0x481b0c],121,80,.655)
 span('maxillary gingiva',[[193,184],[243,172],[293,170],[341,177]],[[202,214],[244,206],[291,197],[347,191]],wall,-1,4)
 // Cervical shadow between the upper crowns, enamel and gingival margin.
 const margin=i=>212-5.18*i+.32*i*i;
 for(let i=0;i<5;i++){
  const x=210+16.1*i,y=margin(i),wide=8.04-.25*(i===2);
  ellipse('cervical dentine',x,y+3,.3,wide+.76,13.9,5,0x966b4d,-.16,.69,.67)
  sheet('enamel of upper dental arch',(u,v)=>{
    const a=(u-.5)*PI,r=Math.sin(a),cut=1-Math.pow(Math.abs(r),4.1);
    const Y=y-4.7+(28.16-i*1.15+1.47*Math.cos(PI*i))*v;
    const X=x+wide*r*(.96-.06*cos(PI*v)+.03*sin(PI*i));
    const depth=(1-Math.pow(Math.abs(r),2.7))**.64;
    return [X-.14*(Y-y),Y-4.0*(1-cut)*v+.55*cos(u*11)*v,4+4.1*depth+1.2*sin(PI*v),
      (.73+.31*depth+.1*gauss(u,.27,.165))*(.72+.32*ease(v/.5))];
  },[0x845733,0xab815c,0xc19c76,0xd0b690,0xd3bb95,0xe6cca3,0xc89b78],28,21,.47)
  ellipse('mandibular tooth',205+i*15.9,285-4*i,-3,8.3,10,5,0xd6ab8a,-.13,.72,.62)
 }
 const open=pulse(50.76,54.45,57.62,59.21);
 // Form an uninterrupted commissure up to the visible oral vestibule.
 const outer=curve([[163,189],[160,208],[156,217],[166+3*open,222],[174+4*open,230],[179+7*open,240],[185+8*open,254],[188+6*open,265],[189+4*open,273],[189+1*open,281],[188,287],[188,292]]);
 const innerEdge=curve([[187,184],[195,193],[209,203],[211,215],[213,224],[215,236],[220,245],[220,254],[221,263],[213,272],[205,280],[188,292]]);
 sheet('vestibule and cheek continuous with lower lip',(u,v)=>{
  const e=outer(u),b=innerEdge(u),pt=e.lerp(b,v);
  const angle=gauss(u,.642,.046);
  return [pt.x,pt.y,42.36-43*ease((v-.23)/.74)-5*ease((u-.72)/.24),.89+.08*sin(PI*u)-.066*angle];
 },[0xc98d69,0xe7ac7c,0xedbd90,0xe6b388,0xd7a579,0xe1ac83,0xddaf84],111,65,.698)
 // Continuous palatal muscle from the fixed palate into a mobile velum.
 const a=seal,uv=426+63*a,uy=241-45*a
 const roof=[[155,196],[203,176],[256,164],[315,162],[350,162],[379+4*a,168-11*a],[406+22*a,187-24*a],[424+39*a,215-44*a],[uv+5,uy-8],[uv+1,uy+1]]
 const lip=[[155,196],[203,211],[256,196],[315,189],[350,190],[375+8*a,198-12*a],[393+33*a,213-29*a],[408+50*a,231-43*a],[uv-7,uy],[uv+1,uy+1]]
 span('hard and soft palate',roof,lip,[0x7d2e17,0xb77249,0xf8d6a6,0xde8f56,0xb14a28,0xd66a35,0xe79246,0xffcb8a,0x7d2a1b],12,4,118,32)
 span('velar muscle',[[344,175],[364,174-5*a],[388+13*a,184-16*a],[410+27*a,205-32*a],[uv-1,uy-4]],[[344,180],[365,182-6*a],[387+13*a,194-16*a],[405+27*a,213-32*a],[uv-1,uy-4]],[0x9a3c25,0xdc622b,0xe87730,0xf7a34d,0x903a25],18,1.5,56,11)
 span('palatine process of maxilla',[[176,202],[223,182],[273,174],[316,172],[343,174],[360,177]],[[176,202],[223,196],[273,186],[316,183],[343,182],[360,177]],bone,18,2)
 // The lips close at the front of the food column.
 const close=pulse(14.64,17.54,32.5,34.14)
 span('upper lip',[[153,220],[162,193],[178,183],[210,180]],[[153,220],[167,227+31*close],[179,236+22*close],[210,220+15*close]],wall,5,4,26)
 span('lower lip',[[175-10*close,311-52*close],[184-6*close,300-42*close],[198-3*close,287-29*close],[211,291-28*close]],[[175,312],[186,329],[197,354],[222,368]],wall,13,5,28)
 // Tongue waves crest behind the bolus. The vallate area continues into
 // the median glossoepiglottic fold and the floor of the vallecula.
 const m=pulse(17.56,20.28,29.9,32.44),q=pulse(19.25,24.9,29.06,32.34),p=pulse(22.5,27.26,29.8,32.7)
 const h=lift,gx=367+X,gy=341+Y
 const top=[[205,276-41*m],[216,257-41*m],[247,246-46*m],[288,238-45*m],[319,238-46*m],[351,246-50*q-8*(m-q)],[379+4*q+13*p,264-34*q-26*p],[388+22*q+21*p,285-35*q-17*p],[382+17*q+28*p,306-27*q-16*p],[368+10*q+25*p,323-26*h],[gx,gy]]
 const core=[[205,276-41*m],[224,274-24*m],[250,271-19*m],[272,274-22*m],[294,275-24*m],[317,279-20*m],[341,285-15*m],[355+16*q,294-10*h],[361+11*q,309-21*h],[361,324-22*h],[gx,gy]]
 const root=[[205,276-41*m],[224,288-10*m],[249,312],[259,333],[280,346],[301,353-10*h],[320,356-19*h],[334,355-22*h],[346,353-27*h],[358+X,347+Y],[gx,gy]]
 span('floor of the mouth',[[180,297],[241,279],[299,296],[358,289],[gx-2,gy-10]],[[195,359],[240,381],[307,373],[344,375],[gx-5,gy+15]],flesh,-5,9,55)
 const A=curve(top),B=curve(core),D=curve(root)
 // A single curved tongue, from the free tip to the vallecula. The inferior
 // contour and lingual floor follow the same boundary during elevation.
 const ventral=curve([[205,276-41*m],[216,284-35*m],[239,287-29*m],[260,283-30*m],
   [282,278-34*m],[305,277-34*m],[324,281-28*m],[334+3*q,286-21*m],[340+7*q,294-22*h-6*m],
   [358+8*q,298-20*h-3*m],[366+6*q,313-22*h],[gx,gy]]);
 const crease=curve([[205,276-41*m],[218,286-34*m],[239,290-22*m],[257,296-16*m],
   [277,302-18*m],[299,304-18*m],[318,307-17*m],[335,303-18*h-5*m],[345+5*q,300-19*h-6*m],
   [358+8*q,300-19*h-3*m],[365+3*q,314-19*h],[gx,gy]]);
 const inner=curve([[205,276-41*m],[220,288-33*m],[238,298-15*m],[260,301-12*m],
   [281,307-11*m],[299,313-12*m],[320,314-13*m],[335+2*q,312-13*h],[350+7*q,305-16*h],
   [362+3*q,314-16*h],[gx,gy]]);
 const row=(u,v)=>{
   const R=[A(u),ventral(u),crease(u),inner(u),D(u)];
   const knots=[0,.44,.608,.728,1]; let j=0;while(j<3&&v>knots[j+1])j++;
   return R[j].lerp(R[j+1],C((v-knots[j])/(knots[j+1]-knots[j])));
 };
 sheet('dorsum, intrinsic tongue and root',(u,v)=>{
  const p=row(u,v), roll=sin(PI*u)**.47;
  const ridge=gauss(v,.431,.031), fold=gauss(v,.59,.09)*gauss(u,.48,.29);
  const light=gauss(u,.615,.28)*gauss(v,.424,.039);
  const striae=(.042*cos(194*u+v*17)+.017*cos(362*u+v*33))*ease((v-.73)/.095)*sin(PI*u);
  const pores=striae+.022*sin(u*249+v*21)*sin(u*85-v*32)+.012*sin(u*501+v*122);
  const z=23+roll*(3+9.3*gauss(v,.27,.29)+1.48*ridge-5.6*fold+2.6*gauss(v,.732,.064));
  const wet=(1-.28*m)*gauss(v,.115+.073*cos(u*7.2+1.8)+.002*sin(49*u),.026)
    *(.065+1.46*gauss(u,.65,.081)+.69*gauss(u,.343,.061)+.13*gauss(u,.52,.21))
    +.19*gauss(v,.185,.11)*gauss(u,.56,.185)
    +1.15*gauss(v,.408+.003*sin(41*u),.009)*gauss(u,.532,.135)
    +.72*gauss(v,.23,.092)*gauss(u,.778,.018)
    +.32*gauss(v,.413,.062)*gauss(u,.604,.11);
  const film=.39*wet+gauss(v,.433+.004*sin(u*32),.013)*(.09+1.02*gauss(u,.69,.086)+.32*gauss(u,.42,.24))
     +.35*gauss(v,.723,.018)*gauss(u,.635,.26)+.51*gauss(v,.166,.069)*gauss(u,.48,.064)
     +.33*gauss(v,.432,.016)*gauss(u,.75,.15)*(.47+.53*cos(323*u));
  return [p.x,p.y,z,(.71+.214*roll+.47*light+.31*gauss(v,.725,.039)-.59*fold+pores+film)
    *(1-.17*gauss(u,.886,.064))];
 },[0x804d36,0xbd7856,0xd18e6c,0xe79b77,0xe39774,0xd88769,0xe89572,0xf9b695,0xb86c4d,0x602918,0x452015,0x723c2a,0xbb5a4b,0x8c3029,0x78251f,0x843328,0x67221a],219,136,.254);
 // Genioglossus: anterior fibers rise toward the tip, central fibers
 // fan into the tongue body, inferior fibers continue toward the hyoid.
 // The fan and the floor share an insertion line that travels with the lower tongue.
 // Unbroken midline band: arc follows the underside of the intrinsic
 // muscle, texture follows the rays of the superior mental spine.
 const lower=curve([[205,276-41*m],[220,307-10*m],[234,338],[245,340-3*h],
   [264,339-6*h],[290+X*.35,341-15*h],[309+X*.65,352-22*h],[332+X,356+Y],
   [344+X,352+Y],[356+X,346+Y],[gx,gy]]);
 sheet('genioglossus from superior genial spine to intrinsic tongue',(u,v)=>{
  const head=inner(u),foot=lower(u);
  const pt=head.lerp(foot,v),x=pt.x,y=pt.y;
  const length=Math.max(1,Math.hypot(x-234,y-339)),a=Math.atan2(y-339,Math.max(2,x-234));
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
 const labialOuter=curve([[193,275],[190,282],[185,288],[177,291],[167,293],[161,299],[161,307],[164,314],[172,320],[181,324],[186,331],[190,338]]);
 const labialInner=curve([[193,275],[205,277],[211,281],[213,289],[215,293],[217,296],[220,301],[223,308],[224,317],[222,326],[219,332],[215,341]]);
 sheet('lower lip with rounded transition into the chin',(u,v)=>{
    const pt=labialOuter(u).lerp(labialInner(u),v);
    const bulge=sin(PI*v)*sin(PI*u),uRed=gauss(u,.45,.187);
    const rail=gauss(u,.273+.035*sin(v*6),.045);
    return [pt.x,pt.y,37.6+4.37*bulge+1.35*uRed-.25*rail,
     .835+.184*bulge+.19*uRed-.28*rail+.016*cos(61*v+u*11)];
 },[0x623526,0x824828,0x94552f,0xc67a4f,0xd9a173,0xdbac80,0xdeb78d,0xe9c395,0xd8a982],81,53,.681)
 // Interlocking fascicles. The superior genial spine is fixed; the other
 // boundary is shared with the moving floor and base. A single smooth muscle
 // envelope carries the shorter relief, avoiding detached ends or air gaps.
 const insertion=curve([[255,309-11*m],[263,311-10*m],[273,314-11*m],[283,316-12*m],
   [298+X*.1,317-11*m],[318+X*.24,322-14*h],[333+X*.52,331-18*h],
   [334+X*.64,337-21*h],[319+X*.8,342-24*h],[305+X,354+Y]]);
 sheet('contiguous deep oblique genioglossal fascicles',(s,t)=>{
  let end=insertion(t),rootX=229+3.1*sin(PI*t),rootY=320+18.4*t;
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
 const buccal=curve([[207,298],[204,306],[202,319],[203,331],[205,344],[209,354],[213,363],[219,367],[224,368],[231,367],[235,365],[238,362]]);
 const lingual=curve([[207,298],[219,300],[223,309],[226,318],[230,323],[235,325],[234,328],[234,333],[235,338],[236,346],[235,355],[238,362]]);
 sheet('inner and outer cortices of the mandible',(u,v)=>{
   let a=buccal(u),b=lingual(u),point=a.lerp(b,v),x=point.x,y=point.y;
   const edge=sin(PI*v),ends=sin(PI*u),radius=edge*ends;
   const spicule=gauss(u,.457,.061)*gauss(v,.88,.225);
   const cancellous=ease((radius-.16)/.3)*(.072*cos(x*1.61+y*.36)+.061*sin(y*1.45-x*.37)
      +.065*cos(x*.91+y*1.93)+.088*sin(x*.55-y*.64)*cos(y*1.09));
   const opacity=.90+.091*edge+.072*ends+.094*spicule+cancellous;
   return [x,y,36.1+1.1*edge+.82*spicule+2.61*radius+.03*cancellous,opacity];
 },[0xab835d,0xd3a375,0xe5b987,0xd7aa75,0xd6b381,0xd0a377,0xd5a473,0xe4bb84,0xd39975],111,54,.687)
 // Inferior mucosa and floor are blended into the mandible, leaving the
 // inset from the overlying ventral tongue clearly visible as it elevates.
 span('interwoven floor and mandibular insertion',[[222,312],[239,321],[257,327-5*h],[284+X*.5,327-13*h],[310+X*.7,331-19*h],[339+X,342+Y],[370+X,335+Y]],[[223,348],[252,365-7*h],[267,363-9*h],[281,364-11*h],[303+X*.6,365-18*h],[338+X,361+Y],[370+X,336+Y]],[0x89322a,0x8e3421,0xb64123,0xd47954,0xe5a864,0xedb97e],27.2,1,63,25)
 span('mylohyoid',[[232,355],[259,358-7*h],[299+X*.46,361-21*h],[340+X,359+Y]],[[232,364],[267,372-11*h],[303+X*.46,377-23*h],[340+X,361+Y]],[0x8d512f,0xbc7e54,0xb57849,0xaa6538,0xa9633d],10,3,48,18)
 span('geniohyoid',[[234,344],[264,347-9*h],[295+X/2,351+Y*.6],[333+X,353+Y]],[[234,350],[264,358-9*h],[300+X/2,363+Y*.6],[336+X,360+Y]],[0x965933,0xb87e50,0xb27349,0x905029],24,1.8,46,14)
 // Continuous mucosal highlights, fading near the root and the free margin.
 sheet('dorsal mucosa',(u,v)=>{
   const k=.018+.96*u,p=row(k,.008+.034*v);
   return [p.x,p.y,26+1.0*sin(PI*v),.58+.51*gauss(u,.57,.31)+.045*sin(66*u)];
 },[0x88422f,0xc18051,0xd5956a,0xb46248],140,6,.43);
 const trX=y=>value([[358+Y,390+X],[393+Y,392+X],[417+Y,395+X],[460+Y,402+X],[490+Y,406+X],[551,411],[616,421],[tail,440]],y)[1]
 const trR=y=>value([[350+Y,440+X],[389+Y,448+X],[431+Y,452+X],[464+Y,458+X],[502,461],[552,467],[617,478],[tail,498]],y)[1]
 const cervical=curve([[244,344],[268,367],[280,390],[282,400],[287,408],[290,430],[295,458],[309,501],[341,556],[361,610],[374,678],[383,tail]]);
 const behind=curve([[366,324],[382,345],[381,367],[382,389],[382,398],[386,427],[389,458],[403,502],[412,554],[421,615],[430,692],[438,tail]]);
 sheet('continuous anterior soft tissue envelope',(u,v)=>{
   const a=cervical(u),b=behind(u);
   const bMix=1-ease((u-.23)/.55);
   const pt=a.lerp(b,v);
   return [pt.x+X*v*bMix,pt.y+Y*v*bMix,20.1+v*1.9+2.4*sin(PI*v)+.07*cos(u*27+v*6)-6*ease((v-.951)/.049)+2.84*ease((u-.24)/.26),
    .9+.11*sin(v*PI)+.045*cos(u*19+v*4)];
 },[0xb88350,0xc4905d,0xd9a36d,0xe5ab72,0xe4a068,0xe29961,0xdb8f64,0xc27c54,0xae6841,0x914424],115,54,.675)
 span('submental fold',move([[248,343],[282,334],[306,333],[336,341],[363,340],[380,342]]),move([[248,343],[282,365],[314,379],[351,377],[375,363],[380,342]]),[0x833a26,0xab5a37,0xc78352,0xe2a270,0xe9ab72],24,1.32,65,29)
 span('hyoid bone',move([[317,358],[325,354],[339,352],[352,350],[360,347]]),move([[317,358],[326,362],[341,360],[355,354],[360,347]]),[0x7b341b,0xa96741,0xc38d5e,0xb77c54,0xb3734f,0x813b21],32,1.4,49,18)
 span('thyrohyoid membrane',move([[327,356],[341,356],[354,365],[353,382],[347,395]]),move([[327,356],[359,351],[375,358],[368,378],[347,395]]),[0xbe6642,0xe9a97c,0xe4b78c,0xdca57a,0xbf7352,0x88351f],25,1.9,44,28)
 span('cricothyroid membrane',move([[360,420],[365,440],[370,459],[383,468]]),move([[380,426],[389,439],[396,455],[393,470]]),[0xb5613f,0xd3885f,0xe0a075,0xdb9966,0x84402d],24,1.3,38,18)
 span('thyroid cartilage',move([[360,378],[350,383],[345,394],[348,410],[356,430],[364,441],[372,445],[383,443]]),move([[360,378],[366,381],[371,389],[377,404],[384,422],[385,432],[384,440],[383,443]]),[0xb7744b,0xd19c66,0xdfb486,0xe4b98b,0xe3b68b,0xe5b38d,0xdca976,0xab7044,0x7f432b],26.5,1.48,63,29)
 span('thyroepiglottic ligament',move([[363,381],[373,377],[379,373],[384,367]]),move([[369,394],[379,391],[389,383],[384,367]]),[0x94492e,0xce8358,0xc08056,0x9a452d],26,1.07,32,17)
 sheet('laryngeal lumen and trachea',(u,v)=>{
  const y=303+Y+u*(tail-303-Y),x=trX(y),b=trR(y)
  const l=1-ease((y-268-Y)/104)
  return [lerp(x-6*l,b+2*l,v),y,-45*l+1+5*sin(PI*v),.74+.23*sin(PI*v)+.06*sin(y*.29)*ease((y-440)/90)]
 },[0x371612,0x793d25,0x95512c,0x6a3522,0x572818,0x71381f,0x391915],86,26)
 sheet('anterior wall of trachea',(u,v)=>{
  let y=394+Y+u*(tail-394-Y),x=trX(y)
  let wave=cos((y-490-Y*Math.max(0,1-(y-469-Y)/110))*PI/11)
  return [x-24+24*v+1.6*wave,y,-10+18*ease((y-394-Y)/14)+3*sin(PI*v)+1.25*wave,.99+.07*wave]
 },[0xc77b5c,0xe9a97d,0xfac59d,0xd08460,0x793623],115,18)
 sheet('posterior tracheal wall and oesophageal muscle',(u,v)=>{
   let y=361+Y+u*(tail-361-Y),x=trR(y)
   return [lerp(x,Math.max(x+5,frontOes(y)),v),y,-15+26*ease((y-348-Y)/15)+6*sin(PI*v),.89+.11*sin(PI*v)+.036*sin(29*v-y*.04)]
 },[0x542114,0x973e29,0xd88167,0xeaac80,0xc7654b,0xe87d61,0x6c291b],109,24)
 span('aryepiglottic fold',move([[437,343],[433,365],[435,384],[448,413],[456,429]]),move([[437,343],[453,362],[460,382],[466,410],[467,431]]),[0x552211,0x7d3917,0x8e4924,0x834120,0x783115,0x562014],16,3,36)
 span('arytenoid cartilage',move([[444,366],[441,378],[448,393],[455,394]]),move([[444,366],[450,376],[453,381],[455,394]]),[0x934622,0xac5527,0xb76035,0xb6674c],20,3,24,14)
 for(let i=0;i<2;i++){
  let y=393+20*i,w=41+gl*11,sloped=i?1:2
  const u=move([[373,y-9],[395,y-11],[390+w*.82,y-sloped-3],[390+w,y-sloped]])
  const v=move([[373,y-9],[397,y-3],[390+w*.76,y-sloped+1],[390+w,y-sloped]])
  span(i?'vocal fold':'vestibular fold',u,v,i?[0x874429,0xb47953,0xc7936e,0xb67751,0x824123]:[0x70391c,0xae7147,0xac6a4c,0x924f31,0x6d381f],26,.86,42,17)
 }
 span('cricoid arch',move([[378,461],[380,454],[387,451],[397,453],[398,461]]),move([[378,461],[381,471],[391,474],[396,470],[398,461]]),[0xb8734a,0xc28459,0xdba97a,0xc98e5f,0xa96037],28,1.8,34,18)
 span('posterior lamina of cricoid',move([[452,414],[450,424],[453,451],[458,467],[467,469]]),move([[452,414],[462,417],[469,442],[473,465],[467,469]]),[0x874522,0xcc8751,0xe7bd91,0xc48d66,0xa96235],21,2.2,37,16)
 for(let j=0;j<10;j++){
  let y=487+Y*Math.max(0,1-j/5)+22*j
  const xx=trX(y)-12
  span('tracheal cartilage',[[xx-7,y],[xx-6,y-5],[xx+3,y-7],[xx+7,y-5],[xx+8,y]],[[xx-7,y],[xx-6,y+6],[xx+4,y+6],[xx+7,y+4],[xx+8,y]],[0xa35f38,0xbe7d51,0xdba578,0xd69861,0x994b2c],26,1.65,23,14)
 }
 const f=flap
 // Curved petiole, glossoepiglottic vallecula and leaf. Posterior rotation
 // is accompanied by superior and anterior excursion of the entire larynx.
 const tp=[399+X+53*f,294+Y+70*f]
 const epA=move([[371,370],[376,358],[378,349],[385+7*f,338+5*f],[392+16*f,325+16*f],[394+26*f,312+34*f],[392+42*f,301+54*f],[393+51*f,295+66*f],[396+56*f,294+70*f]]);
 const epB=move([[371,370],[386,359],[393,355],[401+7*f,344+12*f],[407+12*f,331+27*f],[408+24*f,316+46*f],[405+37*f,302+62*f],[401+47*f,296+68*f],[396+56*f,294+70*f]]);
 span('vallecula',[[332+X,343+Y],[350+X,321+Y],[gx-3,gy-11],[376+X,344+Y+4*f],[389+X+9*f,323+Y+14*f],[391+X+17*f,313+Y+23*f]],[[332+X,343+Y],[357+X,354+Y],[378+X,358+Y],[386+X,351+Y+8*f],[393+X+9*f,327+Y+19*f],[391+X+17*f,313+Y+23*f]], [0x501912,0x3e160e,0x69301b,0x6a301f,0x944937],19,2,64)
 span('laryngeal vestibule',move([[365,346],[371,360],[373,380],[380,397],[383,411]]),move([[384,332],[392,352],[395,370],[393,395],[383,411]]),[0xe09a78,0xc87859,0xa9503d,0x864027,0x6a301c],14,3,32)
 span('median glossoepiglottic fold',move([[332,344],[350,328],[366,314],[374,327],[376,337],[387,335+4*f]]),move([[332,344],[351,352],[363,349],[377,352],[385,347],[387,335+4*f]]),[0x84311e,0x71301b,0x542215,0x592415,0x71311e],27,1.4,65)
 span('lingual surface and petiole',move([[327,348],[346,348],[358,353],[365,368],[373,393],[384,406]]),move([[327,348],[370,335],[382,341],[388,357],[392,379],[384,406]]),[0x8c3c2a,0x97432b,0xab5333,0xb15943,0x843e32],18,2,48)
 const anteriorLeaf=curve(epA),posteriorLeaf=curve(epB);
 sheet('epiglottis',(u,v)=>{
   let p=anteriorLeaf(u).lerp(posteriorLeaf(u),v);
   const belly=sin(PI*v)**.62*sin(PI*u)**.47;
   const highlight=gauss(v,.72,.105)*gauss(u,.837,.13)+.24*gauss(v,.55,.1)*gauss(u,.42,.18);
   return [p.x,p.y,32.2+4.7*belly+.24*highlight-13.1*(1-ease(u/.253)),.48+.46*belly+.23*gauss(u,.86,.137)+highlight];
 },[0x431c13,0x592116,0x753325,0x95432e,0xb6573e,0xc77454,0xdd886c,0xb35b46,0x8c3823,0x69291c],98,51,.388);
 // Anterior epiglottic surface connects to the body of the hyoid below the vallecula.
 span('hyoepiglottic ligament fibers',move([[342,353],[354,351],[366+4*f,349+f*5],[382+8*f,345+f*7]]),move([[342,359],[355,357],[366+4*f,356+f*5],[381+8*f,353+f*7]]),[0x844128,0x965131,0xb87752,0xb57148,0x854025],31,1.48,39,15)
 // One soft bolus deforms with the hypopharynx and oesophageal wall.
 const size=Math.max(.001,pulse(14.12,14.82,33.27,33.43))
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
 [[46,438,339,15,12,-.28],[54.4,438,339,15,12,-.28],[54.85,432,285,16,12,-.66],[55.21,412,257,17,13,-1.25],[55.65,366,228,16,12,-2.15],[56,319,219,17,13,-3.55],[56.39,227,246,17,13,-4.6],[56.71,163,263,17,13,-5.1],[57.49,25,292,17,13,-6.75],[58,-58,355,17,13,-7.85]]
 let [,xx,yy,l,b,r]=value(path2,t)
 ellipse('foreign body',xx,yy,64,l,b,18,0x7826e4,r,.47,.84).visible=t>=37
 while(cursor<pool.length)pool[cursor++].visible=false
}
}

 function buildCutaway(){
  const relief=new T.Group();
  relief.name='Mặt cắt dọc liên tục';
  cut.add(relief);
  const build=makeSection(T,relief);
  build(46);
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
  return {particle,relief}
 }
 cut.visible=false;
 models.clinicalMode=(active,_unused,obstruction)=>{
  if(active&&!clinicalObjects)clinicalObjects=buildCutaway();
  airway(active);
  cut.visible=active;
  if(clinicalObjects)clinicalObjects.particle.visible=active&&obstruction;
 };
 return ()=>({camera:[1.55,.008,0,306,-70,215],shadow:1})
 }
 const points=[
  ['Dị vật',[21,322,-71],'Khối thức ăn màu tím mắc ở cửa vào thanh quản, ngay sau nắp thanh môn. Nếu lối này bị bít, không khí khó đi xuống khí quản.'],
  ...window.M1Anatomy.terms.map(([title,desc],i)=>[title,window.M1Anatomy.xyz[i],desc])
 ];
 function open(mark){
  if(dialog.open&&dialog.classList.contains('neckView'))return;
  if(typeof viewer!=='undefined')viewer?.spin?.(false);
  const transport=dialog.querySelector('video');
  const at=transport?.src.includes('/giai-phau-m1.mp4')?transport.currentTime:0;
  transport?.pause();
  if(mediaM1.some(f=>f.route===location.hash))history.replaceState(history.state,'','#tong-quan');
  modal('Giải phẫu vùng họng',
   '<div class="neckTabs" role="group" aria-label="Kiểu hình"><button data-neck="chart">15 cấu trúc</button><button data-neck="study">Theo phim</button><button data-neck="three">Nộm 3D</button></div><div id="regionAtlas"></div><div id="neckStudy"></div><div class="neckGrid" hidden><section>'+
   '<div class="neckBox"><canvas tabindex="0" aria-label="Kéo hoặc dùng các phím mũi tên để xoay đầu nộm. Phím cộng và trừ để phóng to, thu nhỏ."></canvas>'+
   '<div class="neckPin" hidden><i></i><b></b></div>'+
   '<div class="neckTools"><button data-neck="left" aria-label="Mặt hướng trái">'+icon('ChevronLeft')+'</button><button data-neck="reset">Đặt lại</button><button data-neck="right" aria-label="Mặt hướng phải">'+icon('ChevronRight')+'</button><button data-neck="minus" aria-label="Thu nhỏ">−</button><button data-neck="plus" aria-label="Phóng to">+</button></div></div>'+
   '<div class="neckSwitch"><label><input type="checkbox" checked data-neck="object">Dị vật</label><label><input type="checkbox" checked data-neck="label">Chú thích</label></div>'+
   '</section>'+
   '<aside><div class="eyebrow">MỐC GIẢI PHẪU</div><select aria-label="Chọn mốc giải phẫu" class="neckList">'+points.map(([n],i)=>'<option value="'+i+'"'+(!i?' hidden':'')+'>'+(i?i+'. ':'')+n+'</option>').join('')+'</select>'+
   '<div class="neckInfo" aria-live="polite"><h3></h3><p></p></div>'+
   '<a class="btn blue" href="docs/giai-phau-m1.html#doi-chieu" style="color:white" target="_blank" rel="noopener">Xem chậm từng cảnh ↗</a><button class="btn" data-nom-view="gan">Gắn M1 lên nộm</button>'+
   '<p class="neckLimit">Bật “Dị vật” để xem vị trí có thể bị bít. M1 không đo được độ tắc đường thở.</p>'+
   '<a href="docs/tai-lieu-tham-khao.html#duong-tho" target="_blank" rel="noopener">Nguồn giải phẫu và giới hạn ↗</a></aside></div>','wide neckView');
  const grid=dialog.querySelector('.neckGrid'),q=s=>grid.querySelector(s),cv=q('canvas'),tag=q('.neckPin');
  const study=dialog.querySelector('#neckStudy'),plate=dialog.querySelector('#regionAtlas');
  const focus=window.M1Anatomy.mount(plate);
  window.M1Atlas.mount(study,{media:'media/',at,onTime:t=>watchM1(4,t,true)});
  const ctrl=s=>dialog.querySelector('[data-neck="'+s+'"]');
  let stage,region=0,chart=false,cam=null,closed=false;
  const view=side=>[side*1.57079633,0,0,region>=12?278:region&&region<=7?342:316,region===6?-41:-58,region===6?147:region>=12?205:218];
  function project(c){
   cam=c;tag.hidden=true;
   if(chart||!ctrl('label').checked||!region&&!ctrl('object').checked)return;
   const w=cv.clientWidth,h=cv.clientHeight,p=new window.THREE.Vector3(...points[region][1]);p.x*=Math.sign(c.position.x);p.project(c);
   const x=w*(1+p.x)/2,y=h*(1-p.y)/2,dir=x<=w/2?1:-1;
   if(Math.abs(c.position.x)<35||Math.abs(p.x)>.94||Math.abs(p.y)>.85||Math.abs(p.z)>1||y>h-65||w<225)return;
   tag.hidden=false;
   const b=q('.neckPin b'),line=q('.neckPin i');
   const reach=Math.min(.24*w,(dir>0?w-x:x)-b.offsetWidth-10);
   if(reach<15){tag.hidden=true;return}
   const dy=region===6?Math.min(84,h-y-86):y>h-138?-36:Math.min(32,h-y-76);
   tag.style.transform='translate('+x+'px,'+y+'px)';
   line.style.width=Math.hypot(reach,dy)+'px';
   line.style.transform='rotate('+Math.atan2(dy,dir*reach)+'rad)';
   b.style.transform='translate('+(dir*reach-(dir<0?b.offsetWidth:0))+'px,'+(dy-b.offsetHeight/2)+'px)'
  }
  function display(type){
   grid.hidden=type!=='three';study.hidden=type!=='study';plate.hidden=type!=='chart';
   if(type==='chart'){if(region>0)focus.select(region-1);focus.overview()}
   chart=type!=='three';
   if(!chart&&!stage&&!q('.neckStill'))boot();

   cv.hidden=chart||!stage;tag.hidden=true;
   q('.neckSwitch').hidden=q('.neckTools').hidden=chart||!stage;

   for(const key of ['study','three','chart'])ctrl(key).setAttribute('aria-pressed',String(type===key));
   if(!chart&&cam)project(cam)
  }
  function select(n){
   region=n;
   q('.neckList').value=String(n);
   q('.neckInfo h3').textContent=q('.neckPin b').textContent=(n?n+'. ':'')+points[n][0];
   q('.neckPin').style.setProperty('--mc',n?M1Anatomy.shade(n-1):'#7826e4');
   q('.neckInfo p').textContent=points[n][2];
   if(n===0&&!ctrl('object').checked){ctrl('object').checked=true;update()}
   if(cam)project(cam)
  }
  function update(){stage?.clinical(true,false,ctrl('object').checked);if(cam)project(cam)}
  function boot(){try{
   stage=window.makeM1UsageViewer(cv,anatomyModel,project);
   update();stage.pose(0,true);stage.view(view(1),true);

  }catch(e){
   stage?.close();stage=null;console.warn('WebGL',e);
   ctrl('three').textContent='Ảnh nộm 3D';cv.hidden=true;
   const still=document.createElement('img');still.className='neckStill';still.src='media/3d/m1-giai-phau.webp?v=dualview';still.alt='Hình 3D tĩnh khi thiết bị chưa hỗ trợ WebGL';
   cv.after(still);q('.neckList').hidden=true;select(0);q('.neckInfo p').textContent+=' Trình duyệt đang dùng ảnh tĩnh. Chọn “15 cấu trúc” để xem từng vị trí.'
  }}
  select(0);display(transport?.src.includes('/giai-phau-m1.mp4')?'study':'chart');
  if(Number.isInteger(mark)&&mark>0&&mark<points.length){
   select(mark);display('chart');focus.locate(mark-1);
  }
  dialog.querySelector('.neckTabs').addEventListener('click',event=>{
   const type=event.target.closest('button')?.dataset.neck;
   if(type==='three'&&!plate.hidden){
    if(!q('.neckStill')){ctrl('object').checked=false;select(focus.selected()+1);update()}
    if(stage)stage.view(view(1),true);
   }
   if(type)display(type)
  });
  grid.addEventListener('change',e=>{
   if(e.target===q('.neckList')){
    select(+e.target.value);
    stage?.view(view(Math.sin(stage.angle())>=0?1:-1),true)
   }
   if(e.target===ctrl('object')){
    select(ctrl('object').checked?0:11);
    stage?.view(view(Math.sin(stage.angle())>=0?1:-1),true)
   }
   update()
  });
  grid.addEventListener('click',e=>{
   const hit=e.target.closest('button');if(!hit)return;
   const k=hit.dataset.neck;
   if(k==='left'||k==='right'||k==='reset')stage?.view(view(k==='right'?-1:1),k==='reset');
   if(k==='plus'||k==='minus')stage?.zoom(k==='plus'?.8:1.25)
  });
  const observer=new MutationObserver(()=>{if(!grid.isConnected)cleanup()});
  function cleanup(){
   if(closed)return;
   closed=true;observer.disconnect();dialog.removeEventListener('close',cleanup);stage?.close();stage=null
  }
  observer.observe(dialog,{childList:true});dialog.addEventListener('close',cleanup)
 }
 document.addEventListener('click',e=>{
  const button=e.target.closest('[data-use-m1="throat"]');if(!button)return;
  e.preventDefault();open()
 });
 const url=new URL(location.href);
 if(url.searchParams.get('use')==='throat'){
  const mark=Number(url.searchParams.get('moc'));
  url.searchParams.delete('use');url.searchParams.delete('moc');
  history.replaceState(history.state,'',url);open(mark)
 }
})();
