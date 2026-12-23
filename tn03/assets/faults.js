// Local read-only diagnostic observations. Times below are monotonic browser ms.
// A D5 sample never certifies continuity, power or temperature of a component.
window.M1Faults=(()=>{
 'use strict';
 const TIMEOUT=2000;
 const locations={
  USB:'usb',ESP:'esp',VDD33:'power',HX711:'hx',F1:'left',F2:'right',MPU6050:'imu',
  FSR_IN:'fsr',FSR_UP:'fsr',IDC:'idc',IDC_IN:'idc',IDC_OUT:'idc',TFT:'tft',BUZZER:'alert',PRESSURE:'pressure'
 };
 const wires={USB:'đầu USB-C',ESP:'bo ESP32-S3',VDD33:'đường nguồn 3,3 V',HX711:'bo đọc HX711',F1:'dây gối trái F₁',F2:'dây gối phải F₂',MPU6050:'giắc bo quán tính',FSR_IN:'đuôi FSR trong',FSR_UP:'đuôi FSR lên',IDC:'cáp dẹt qua bo nối',IDC_IN:'giắc IDC phía mạch đọc',IDC_OUT:'giắc IDC phía hộp',TFT:'bó dây màn hình',BUZZER:'còi báo',PRESSURE:'bo áp suất'};
 const fields={
  left:['f1'],right:['f2'],total:['luc_N'],inside:['fsr_trong'],up:['fsr_len'],
  imu:['ax','ay','az','gx','gy','gz'],idle:['f2']
 };
 const targets={left:'left',right:'right',total:'load',inside:'fsr',up:'fsr',imu:'imu',idle:'right'};
 const names={left:'Gối trái F₁',right:'Gối phải F₂',total:'Tổng lực',inside:'FSR trong',up:'FSR lên',imu:'Bo quán tính',idle:'Không tải'};
 const issue=(code,zone,summary,source='usb',level='check',extra={})=>({code,zone,summary,source,level,...extra});
 // The station is also used without the CSV parser on the repair server.
 // Only these canonical fields are eligible for a report, never raw input.
 const signals={
   t_ms:['esp','mốc thời gian'],luc1_N:['left','lực gối trái F₁','F1'],luc2_N:['right','lực gối phải F₂','F2'],
   luc_N:['load','tổng lực'],alpha_cop:['esp','vị trí hợp lực'],co_mau_moi:['hx','cờ mẫu lực mới'],
   fsr_trong:['fsr','FSR trong','FSR_IN'],fsr_len:['fsr','FSR trên','FSR_UP'],
   ...Object.fromEntries(['ax','ay','az','gx','gy','gz'].map(k=>[k,['imu','tín hiệu quán tính','MPU6050']])),
   ap_suat:['pressure','áp suất','PRESSURE'],goc:['esp','góc'],do_lun:['esp','độ lún'],trang_thai:['esp','trạng thái']
 };
 const supplemental=Object.keys(signals).slice(3);
 function missingSignals(input,optional=false){
   const groups=new Map(),both=input.includes('luc1_N')&&input.includes('luc2_N');
   for(const field of Object.keys(signals)){
     if(!input.includes(field))continue;
     const [zone,name,part]=both&&['luc1_N','luc2_N'].includes(field)?['load','lực hai gối']:signals[field];
     const group=groups.get(name)||{fields:[],zone,part};
     group.fields.push(field);groups.set(name,group)
   }
   return [...groups].map(([name,{zone,part,fields}])=>{
     const label=name+' ('+fields.join(', ')+')';
     const summary=optional?'Ngừng nhận '+label+' ít nhất 2 giây.':'Thiếu '+label+'.';
     return issue('MISSING',zone,summary,'usb','check',{fields,optional,part,target:name[0].toUpperCase()+name.slice(1)})
   })
 }
 function formatIssue(d){
   let summary='Chưa đọc được dòng dữ liệu mới nhất.';
   const names=(d?.invalid||d?.header||[]).filter(k=>Object.hasOwn(signals,k));
   if(names.length)summary=(d.header?'Tiêu đề D5 thiếu ':'Giá trị không hợp lệ ở ')+names.join(', ')+'.';
   else if(d?.expected&&Number.isInteger(d.received))summary='Cần '+d.expected+' cột, nhận '+d.received+'. Chưa xác định được cột nào sai.';
   return issue('FORMAT','esp',summary)
 }
 const mvText=mv=>(mv/1000).toLocaleString('vi-VN',{minimumFractionDigits:2,maximumFractionDigits:3})+' V';
 function inspectLine(raw){
   if(typeof raw!=='string'||raw.length>192)return null;
   const line=raw.trim();
   if(/^(?:(?:E \(\d+\) )?(?:brownout: )?)Brownout detector was triggered[.!]?$/i.test(line))
     return issue('BROWN','power','ESP32-S3 đã báo sụt áp.','esp');
   if(!line.startsWith('#M1DIAG,'))return null;
   const m=/^#M1DIAG,1,([A-Z_]+),([A-Z0-9_]+)$/.exec(line);
   if(!m)return {unknown:true};
   const [,tag,part]=m;
   if(tag==='VDD_MV'&&/^(?:0|[1-9]\d{0,3})$/.test(part)){
     const mv=Number(part);
     return issue(mv<3000?'LOW':mv>3600?'HIGH':'VDD','power','Bo báo VDD33 ở mức '+mvText(mv)+'.','firmware',mv>3600?'danger':mv<3000?'check':'info',{mv})
   }
   if(!Object.hasOwn(locations,part))return {unknown:true};
   const zone=locations[part],target=wires[part];
   const info={part,target};
   if(tag==='OPEN')return issue('OPEN',zone,'Bo báo hở mạch ở '+target+'.','firmware','check',info);
   if(tag==='NO_ACK')return issue('NO_ACK',zone,'Không có phản hồi từ '+target+'.','firmware','check',info);
   if(tag==='HOT'||tag==='OVER_CURRENT')return issue(tag,zone,'Bo cảnh báo '+(tag==='HOT'?'quá nhiệt':'quá dòng')+' tại '+target+'.','firmware','danger',info);
   if(tag==='CLEAR')return {clear:part};
   return {unknown:true}
 }
 function create(now=()=>performance.now()){
   let s,probe,result,latched=null,session=0;
   function begin(kind='idle',mono=false){
     const t=now();
     s={kind,mono,session:++session,active:kind==='usb',started:t,last:null,count:0,bad:0,unknown:0,reason:'',zero:null,
       badSince:null,reset:false,stuck:null,deviceTime:null,link:'',voltage:null,events:new Map(),seen:new Set(),
       blank:new Map(),optional:[],rejected:[],lastRejected:[],lapsed:[]};
     probe=result=null
   }
   begin();
   function record(event,t){
     if(!event)return;
     if(event.unknown){s.unknown++;return}
     // Before a late repeat can overwrite the evidence near a pause, save
     // one reference per active code and component. No UI polling required.
     if(s.count&&t>(s.stall?.at??s.last+TIMEOUT)+TIMEOUT)s.atPause??=new Map(s.events);
     if(event.clear){
       for(const [k,e] of s.events)if(e.part===event.clear){
         s.events.delete(k);s.atPause?.delete(k)
       }
       return
     }
     const value={...event,at:t};
     if(event.level==='danger'){
       latched=value;
       if(s.active||s.link==='lost')s.halted=incidentAt(t);
       probe=null;result=null
     }
     if('mv' in event){
       s.voltage={mv:event.mv,at:t};
       s.events.delete('VDD');
       if(event.code!=='LOW')s.atPause?.delete('VDD');
       if(event.level==='check')s.events.set('VDD',value);
     }else if(event.level!=='danger'){
       const key=event.code+':'+(event.part||'');
       // Multiple lines can share a timestamp in one USB read.
       s.events.delete(key);s.events.set(key,value);
       if(event.code==='BROWN'&&probe)probe.broken=true
     }
   }
   function line(text){
     if(!s.active)return false;
     const event=inspectLine(text);
     if(!event)return false;
     record(event,now());return true
   }
   function invalid(detail){
     if(!s.active)return;
     s.bad++;s.badSince??=now();
     s.rejected=missingSignals(detail?.missing||[]);
     if(!s.rejected.length)s.rejected=[formatIssue(detail)]
     s.lastRejected=s.rejected.map(e=>e.summary);
   }
   function incidentAt(at){
     return {at,last:s.last,count:s.count,deviceTime:s.deviceTime}
   }
   function watchExtras(row,layout,t){
     // Empty optional cells do not invalidate the forces. Only report a
     // lapse when new rows keep arriving without a previously active field.
     // A pause in the entire stream is a transport symptom instead.
     if(s.mono)return;
     if(!layout?.length){s.blank.clear();s.optional=[];s.lapsed=[];return}
     if(s.last!=null&&(t-s.last>=TIMEOUT||row.t<s.deviceTime))s.blank.clear();
     const pending=[],declared=new Set(layout.map(f=>f.key));
     s.optional=[];
     for(const k of supplemental){
       if(!declared.has(k)||row[k]!==undefined){s.blank.delete(k);continue}
       if(!s.seen.has(k)){s.optional.push(k);continue}
       if(!s.blank.has(k))s.blank.set(k,t);
       if(t-s.blank.get(k)>=TIMEOUT)pending.push(k)
     }
     s.lapsed=missingSignals(pending,true)
   }
   function frame(row,layout){
     if(!s.active)return;
     const t=now();
     if(probe&&t-probe.start>5000)finish(t);
     const resumed=s.last!=null&&t-s.last>=TIMEOUT;
     watchExtras(row,layout,t);s.rejected=[];
     if(resumed){s.zero=s.stuck=null;if(probe)probe.broken=true}
     if(s.deviceTime!=null&&row.t<s.deviceTime){s.reset=true;s.zero=null;if(probe)probe.broken=true}
     if(!resumed&&s.deviceTime===row.t)s.stuck??=s.last;
     else s.stuck=null;
     s.deviceTime=row.t;
     s.count++;s.last=t;s.badSince=null;
     if(row.co_mau_moi===0)s.zero??=t;else s.zero=null;
     // Capture a stall even if the USB reader closes before the next UI tick.
     s.frozen=s.stuck!=null&&t-s.stuck>=TIMEOUT;
     s.noFresh=s.zero!=null&&t-s.zero>=TIMEOUT;
     if(s.frozen||s.noFresh)s.stall??=incidentAt(t);
     else s.stall=s.atPause=null;
     for(const k of Object.keys(row))s.seen.add(k);
     if(!probe)return;
     const p=probe,keys=fields[p.key];
     if((['left','right','total','idle'].includes(p.key)&&row.co_mau_moi===0)||!keys.every(k=>Number.isFinite(row[k])))return;
     if(p.deviceTime===row.t)return;
     if(p.last!=null&&(t-p.last>TIMEOUT||row.t-p.deviceTime>TIMEOUT))p.broken=true;
     p.first??=t;p.deviceFirst??=row.t;p.deviceTime=row.t;p.last=t;p.count++;
     if(!p.values)p.values=keys.map(k=>row[k]);
     if(keys.some((k,i)=>p.values[i]!==row[k]))p.varied=true;
     if(p.key==='idle'&&row.f2<-.9)p.dips++;
   }
   function start(key){
     if(!s.active||latched||!Object.hasOwn(fields,key)||probe)return false;
     if(s.mono&&key!=='total'||!s.mono&&key==='total')return false;
     result=null;probe={start:now(),key,count:0,dips:0,broken:false,varied:false};return true
   }
   function finish(t,abort=false){
     const p=probe;if(!p||!abort&&t-p.start<5000)return;
     const zone=targets[p.key],props={key:p.key,count:p.count,dips:p.dips,at:t},
       missing=abort||p.count<10||p.broken||p.last-p.first<4000||p.deviceTime-p.deviceFirst<4000;
     const pass=p.key==='idle'?!p.dips:p.varied;
     const state=missing?'SHORT':p.key==='idle'?(pass?'BASE':'DIP'):(pass?'VARIED':'STATIC');
     const summary=missing?'Chưa đủ mẫu để đánh giá.':p.key==='idle'?(pass?'Chưa thấy F₂ dưới −0,9 N.':p.dips+' mẫu F₂ dưới −0,9 N.'):(pass?'Số đo có thay đổi.':'Số đo không đổi trong lần thử.');
     result=issue(state,zone,names[p.key]+' · '+summary,'probe',missing?'info':pass?'info':'check',props);
     probe=null
   }
   function stop(reason='stop'){
     if(!s.active)return;
     s.ended=now();
     finish(s.ended,true);
     if(!latched)s.stopped=snapshot().alerts.filter(a=>a.source==='usb'&&!(reason==='lost'&&['GAP','EMPTY'].includes(a.code)));
     s.active=false;s.link=reason;
   }
   function failed(reason){
     if(s.active)return;
     begin();s.kind='usb';s.link=reason;
   }
   function interruption(alerts,t){
     // Never infer a failed device from initial silence, replay or a user stop.
     if(!s.count||s.kind!=='usb'||(!s.active&&s.link!=='lost'&&!s.halted))return null;
     const stalled=s.frozen?'CLOCK':s.noFresh?'FRESH':null;
     const reason=latched?.code||(s.link==='lost'?'LINK':
       t-s.last>=TIMEOUT?(s.badSince!=null?'FORMAT':'GAP'):stalled);
     if(!reason)return null;
     // Safety stops have their own timestamp and sample count, even when a
     // clock stall or a sample gap was detected earlier in the same session.
     if(s.halted)return {...s.halted,reason,event:latched};
     const incident=s.stall||incidentAt(Math.min(s.last+TIMEOUT,s.ended??t));
     // Preserve every unresolved alert in the list, but only focus on board
     // evidence near the last sample or the initial detection, within 2 s.
     // Recency orders checks. It does not establish a cause.
     let report=null;
     for(const [key,e] of s.atPause||s.events){
       if(e.at>=incident.last-TIMEOUT&&e.at<=incident.at+TIMEOUT)report=s.events.get(key)
     }
     // A physical disconnect can be much later than the initial sample
     // timeout. Prefer a direct warning received just before that disconnect.
     if(s.link==='lost')for(const e of s.events.values()){
       if(e.at>=s.ended-TIMEOUT&&e.at<=s.ended)report=e
     }
     const event=report||alerts.find(e=>e.code===(stalled||reason))||
       alerts.find(e=>e.code==='MISSING'&&!e.optional);
     return {...incident,reason,event}
   }
   function snapshot(){
     const t=now();finish(t);
     const alerts=latched?[latched]:[],usb=s.kind==='usb';
     if(usb){
       for(const event of s.events.values())alerts.push(event);
       if(!s.active&&s.stopped)alerts.push(...s.stopped);
       if(s.link==='lost')alerts.push(issue('LINK','usb','Phiên USB bị ngắt ngoài dự kiến.'));
       if(s.link==='failed')alerts.push(issue('PORT','usb','Không mở được cổng USB.'));
       if(s.active){
         const lost=t-(s.last??s.started)>=TIMEOUT;
         if(s.badSince!=null)alerts.push(...s.rejected);
         if(lost&&s.badSince==null)alerts.push(issue(s.count?'GAP':'EMPTY','usb',s.count?'Đã quá 2 giây không có số đo mới.':'Cổng đã mở nhưng chưa nhận được số đo.'));
         if(s.noFresh)alerts.push(issue('FRESH','hx','Không có cờ mẫu lực mới trong 2 giây.'));
         if(s.frozen)alerts.push(issue('CLOCK','esp','Mốc thời gian không đổi trong 2 giây.'));
         if(s.reset&&!s.events.has('BROWN:'))alerts.push(issue('RESET','esp','Mốc thời gian của máy đã lùi.'));
         if(!lost)alerts.push(...s.lapsed);
       }
       if(result?.level==='check')alerts.push(result);
     }
     return {session:s.session,kind:s.kind,active:s.active,mono:s.mono,count:s.count,bad:s.bad,unknown:s.unknown,link:s.link,
       alerts,missing:alerts.filter(e=>e.code==='MISSING'),optional:s.active&&!latched?s.optional.slice():[],
       lastRejected:s.lastRejected.slice(),
       interruption:interruption(alerts,t),result,seen:[...s.seen],voltage:s.voltage&&{mv:s.voltage.mv,stale:!s.active||t-s.voltage.at>=TIMEOUT},
       probe:probe&&{key:probe.key,count:probe.count,left:Math.max(0,5-Math.floor((t-probe.start)/1000))},
       danger:latched,waiting:s.active&&s.last==null}
   }
   function rescan(){
     // Only dismiss the transient clock history. A real hardware report
     // stays visible until its matching CLEAR or a new USB session.
     if(!probe)result=null;
     s.reset=false
   }
   return {begin,frame,invalid,line,start,stop,failed,snapshot,rescan,
     single(){s.mono=true;probe=null;result=null},cancel(){probe=null},manualStop(zone){record(issue('OBSERVED',zone,'Bạn báo có dấu hiệu nóng, khói hoặc mùi khét.','observer','danger'),now())},
     acknowledge(){if(!s.active){latched=null;begin()}},locked:()=>!!latched}
 }
 return {create,inspectLine,fields,targets,names,locations,mvText,missingSignals}
})();
