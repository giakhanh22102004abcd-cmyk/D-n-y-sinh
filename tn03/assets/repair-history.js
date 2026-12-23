// Closed cases only. The list is ordered oldest first. Extra fields (including
// ISO timestamps) are discarded. A correction replaces a case at its original
// position. Replay therefore scores the latest labels, not past recommendations.
// These counts are descriptive. They never change a stop or a repair decision.
window.M1History=(()=>{
 'use strict';
 const causes=Object.freeze({
  cable:'Dây cáp hỏng',loose:'Giắc cắm lỏng',supply:'Nguồn cấp',software:'Cài đặt hoặc phần mềm',
  connector:'Giắc hoặc ổ cắm hỏng',board:'Bo mạch hỏng',sensor:'Cảm biến hỏng',
  noise:'Nhiễu tín hiệu',intact:'Không phát hiện hư hỏng',other:'Nguyên nhân khác'
 });
 // Match M1Ticket. Only these narrowly defined observations can yield hints.
 const fixed={LINK:'usb',GAP:'usb',EMPTY:'usb',PORT:'usb',FORMAT:'esp',FRESH:'hx',CLOCK:'esp',
  RESET:'esp',LOW:'power',BROWN:'power',HIGH:'power',VDD:'power',SCREEN:'tft',LOOSE:'idc',NONE:'all'};
 const eligible=new Set(['LINK','GAP','EMPTY','PORT','FORMAT','FRESH','CLOCK','RESET',
  'LOW','BROWN','OPEN','NO_ACK','STATIC','DIP']);
 const parts={USB:'usb',ESP:'esp',IDC:'idc',IDC_IN:'idc',IDC_OUT:'idc',VDD33:'power',F1:'left',F2:'right',
  HX711:'hx',FSR_IN:'fsr',FSR_UP:'fsr',MPU6050:'imu',TFT:'tft',BUZZER:'alert',PRESSURE:'pressure'};
 const channels={left:'left',right:'right',total:'load',inside:'fsr',up:'fsr',imu:'imu',idle:'right'};
 const zones=new Set(['all',...Object.values(parts),...Object.values(channels)]);
 const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
 function fail(){throw new TypeError('Dữ liệu phiếu M1 không hợp lệ hoặc chưa xác nhận và thử lại.')}
 function identifier(id){
  if(typeof id!=='string'||!uuid.test(id))fail();
  return id.toLowerCase()
 }
 function signature(raw){
  if(typeof raw!=='string'||raw.length>64)fail();
  const fields=raw.split('/');
  if(fields.length!==4)fail();
  const [code,zone,part,key]=fields;
  if(!zones.has(zone))fail();
  if(Object.hasOwn(fixed,code)){
   if(fixed[code]!==zone||part||key)fail()
  }else if(code==='OBSERVED'){
   if(part||key)fail()
  }else if(['OPEN','NO_ACK','HOT','OVER_CURRENT'].includes(code)){
   if(!Object.hasOwn(parts,part)||parts[part]!==zone||key)fail()
  }else if(['STATIC','DIP','BASE','VARIED','SHORT'].includes(code)){
   if(!Object.hasOwn(channels,key)||channels[key]!==zone||part)fail();
   if(code!=='SHORT'&&(['DIP','BASE'].includes(code)!==(key==='idle')))fail()
  }else fail();
  return raw
 }
 function clean(records){
  if(!Array.isArray(records)||records.length>100)fail();
  const cases=new Map();
  for(const entry of records){
   if(!entry||typeof entry!=='object'||Array.isArray(entry))fail();
   const {id,signature:raw,cause,confirmed,retested}=entry;
   if(confirmed!==true||retested!==true||typeof cause!=='string'||!Object.hasOwn(causes,cause))fail();
   const normalized=identifier(id);
   cases.set(normalized,{id:normalized,signature:signature(raw),cause,confirmed:true,retested:true})
  }
  return [...cases.values()]
 }
 function tally(records,sig,exclude){
  const counts=new Map();
  let count=0,votes=0,winner=null;
  if(eligible.has(sig.split('/')[0]))for(const row of records){
   if(row.id===exclude||row.signature!==sig)continue;
   count++;
   const n=(counts.get(row.cause)||0)+1;
   counts.set(row.cause,n);
   if(n>votes){winner=row.cause;votes=n}
  }
  return {count,cause:votes>=3&&votes*2>count?winner:null,votes}
 }
 function assess(records,sig,id){
  return tally(clean(records),signature(sig),id==null?null:identifier(id))
 }
 function evaluate(records){
  const prior=[];
  let predicted=0,matched=0;
  for(const item of clean(records)){
   const {cause}=tally(prior,item.signature,item.id);
   if(cause!==null){predicted++;if(cause===item.cause)matched++}
   prior.push(item)
  }
  return {total:prior.length,predicted,matched}
 }
 return Object.freeze({causes,clean,assess,evaluate})
})();
