// Only bounded observations cross the handoff. No names, serial numbers, raw lines or force traces.
window.M1Ticket=(()=>{
 'use strict';
 const F=window.M1Faults,G=window.M1Repair;
 const zones={all:'Cụm đo và hộp điều khiển',idc:'Cáp dẹt IDC',power:'Đường cấp nguồn',usb:'Cổng USB-C',esp:'Bo ESP32-S3',hx:'Mạch đọc HX711',left:'Gối trái F₁',right:'Gối phải F₂',load:'Cả hai gối đo',imu:'Bo quán tính',fsr:'Màng chạm FSR',tft:'Màn hình TFT',alert:'Còi báo',pressure:'Bo áp suất'};
 const fixed={
  PORT:['usb','Không mở được cổng USB.'],LINK:['usb','Phiên USB ngắt ngoài dự kiến.'],EMPTY:['usb','Đã mở cổng nhưng chưa nhận mẫu.'],
  GAP:['usb','Không có mẫu mới trong 2 giây.'],FORMAT:['esp','Không đọc được định dạng.'],RESET:['esp','Mốc thời gian lùi.'],
  CLOCK:['esp','Thời gian đứng yên.'],FRESH:['hx','Thiếu cờ mẫu lực mới.'],BROWN:['power','ESP32-S3 báo sụt áp.'],
  LOOSE:['idc','Đầu cáp dẹt rời giắc.'],SCREEN:['tft','Màn hình tối khi vẫn có dữ liệu.'],NONE:['all','Chưa ghi nhận dấu hiệu xác định.']
 };
 const tests={STATIC:'Số đo không đổi',VARIED:'Giá trị thay đổi',DIP:'F₂ dưới −0,9 N',BASE:'Chưa thấy F₂ dưới −0,9 N',SHORT:'Thiếu mẫu để đánh giá'};
 const modes={usb:'Phiên USB',observer:'Người dùng ghi nhận',demo:'Mô phỏng'};
 const levels={stop:3,tech:2,basic:1,watch:0};
 const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
 function ok(b){if(!b)throw Error('Phiếu không đúng định dạng M1 hoặc có dữ liệu không khớp.')}
 function fields(o,keys){
   ok(o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>keys.includes(k)))
 }
 const uint=(n,max=100000000)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
 function event(raw,mode){
   if(raw?.code==='MISSING'){
     fields(raw,['code','zone','part','fields','optional']);
     const names=raw.fields,extra=raw.optional;
     ok(typeof extra==='boolean'&&Array.isArray(names)&&names.length>0&&names.length<=6);
     ok(names.every(k=>typeof k==='string'&&(extra?!['t_ms','luc1_N','luc2_N'].includes(k):['t_ms','luc1_N','luc2_N','luc_N'].includes(k))));
     const [record]=F.missingSignals(names,extra);
     ok(record&&record.zone===raw.zone&&record.part===raw.part&&record.fields.length===names.length);
     return record
   }
   fields(raw,['code','zone','part','key','count','dips']);
   const {code,zone,part,key,count,dips}=raw;
   ok(own(zones,zone)&&typeof code==='string');
   if(own(tests,code))ok(part===undefined);
   else ok(key===undefined&&count===undefined&&dips===undefined);
   if(own(fixed,code)||code==='OBSERVED')ok(part===undefined);
   if(own(fixed,code)){
     ok(!part&&!key&&fixed[code][0]===zone&&(!['LOOSE','SCREEN'].includes(code)||mode==='demo'));
     return {code,zone,summary:fixed[code][1]}
   }
   if(code==='OBSERVED'){
     ok(mode==='observer'&&!part&&!key);
     return {code,zone,summary:'Người dùng báo nóng bất thường, khói hoặc mùi khét.'}
   }
   if(own(tests,code)){
     ok(own(F.targets,key)&&F.targets[key]===zone&&uint(count,240000)&&uint(dips,count));
     if(code!=='SHORT')ok(count>=10&&(key==='idle'?code===(dips?'DIP':'BASE'):['STATIC','VARIED'].includes(code)&&!dips));
     return {code,key,zone,count,dips,summary:F.names[key]+' · '+tests[code]+' ('+count+' mẫu).'}
   }
   ok(['HOT','OVER_CURRENT','NO_ACK','OPEN'].includes(code)&&own(F.locations,part)&&F.locations[part]===zone);
   return F.inspectLine('#M1DIAG,1,'+code+','+part)
 }
 function analyze(ticket){
   fields(ticket,['format','id','time','mode','samples','errors','unknown','voltage','events','focus']);
   const {format,id,time,mode,samples,errors,unknown,voltage,events,focus}=ticket;
   ok(format==='M1/1'&&typeof id==='string'&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id));
   ok(typeof time==='string'&&Number.isFinite(Date.parse(time))&&new Date(time).toISOString()===time);
   ok(own(modes,mode)&&uint(samples,240000)&&uint(errors)&&uint(unknown)&&Array.isArray(events)&&events.length<=64);
   const list=events.map(o=>event(o,mode));
   // The station sends its chosen event first, except that the VDD reading
   // is stored separately. The report can refer only to an existing event.
   const first=list[0];
   let supply=null;
   ok(mode!=='observer'||list.some(e=>e.code==='OBSERVED'));
   if(voltage!==null){
     fields(voltage,['mv','stale']);ok(uint(voltage.mv,9999)&&typeof voltage.stale==='boolean');
     const v=F.inspectLine('#M1DIAG,1,VDD_MV,'+voltage.mv);
     if(v.code!=='VDD'){
       supply={...v,summary:v.summary+(voltage.stale?' Số đo cũ.':'')};
       list.unshift(supply)
     }
   }
   const focusEvent=focus==='event'?first:focus==='voltage'?supply:null;
   if(focus!==undefined)ok(focusEvent&&list.length>1);
   if(!list.length)list.push({code:'NONE',zone:'all',summary:fixed.NONE[1]});
   const priority=e=>levels[G.guide(e).level];
   list.sort((a,b)=>priority(b)-priority(a)||Number(b===focusEvent)-Number(a===focusEvent));
   // A prior, unresolved warning can require a technician even when the
   // current symptom only localizes to USB. Never downgrade safety advice.
   const urgent=list[0],guide=G.guide(urgent);
   if(focusEvent&&guide.level!=='stop'&&focusEvent!==urgent){
     list.splice(list.indexOf(focusEvent),1);
     list.unshift(focusEvent)
   }
   const main=list[0],signature=[main.code,main.zone,main.part||'',main.key||''].join('/');
   const caution=main!==urgent?'Còn cảnh báo cần kỹ thuật viên kiểm tra. '+urgent.summary:'';
   const learn=mode==='usb'&&!['stop','watch'].includes(guide.level)&&!['SHORT','MISSING'].includes(main.code)&&list.length===1&&!unknown&&!(main.code==='LOW'&&voltage?.stale);
   return {id,mode,time,samples,errors,unknown,voltage,events:list,guide,signature,learn,location:zones[main.zone],source:modes[mode],caution}
 }
 const example={idc:'IDC_IN',imu:'MPU6050',fsr:'FSR_IN',alert:'BUZZER',pressure:'PRESSURE',esp:'ESP',tft:'TFT'};
 function make(s,selected,demo,id,time=new Date().toISOString()){
   const mode=demo?'demo':s.danger?.code==='OBSERVED'?'observer':'usb';
   // Preserve the live selection among equally urgent signals. A user's
   // subsequent inspection of another tab must not rewrite the incident.
   const all=demo?[selected]:[s.danger,s.interruption?.event,...s.alerts,s.result];
   const events=[];
   for(const e of new Set(all)){
     if(!e||['LOW','HIGH','VDD','TEST'].includes(e.code))continue;
     const {code,zone}=e,record={code,zone};
     if(code==='MISSING'){
       Object.assign(record,{fields:e.fields,optional:e.optional});
       if(e.part)record.part=e.part
     }
     if(['OPEN','NO_ACK','HOT','OVER_CURRENT'].includes(code))record.part=e.part||example[zone];
     if(own(tests,code))Object.assign(record,{key:e.key||({STATIC:'left',DIP:'idle'})[code],count:e.count??50,dips:e.dips??Number(code==='DIP')});
     if(!events.some(x=>x.code===code&&x.zone===zone&&x.part===record.part&&x.fields?.join(',')===record.fields?.join(',')))events.push(record)
   }
   const voltage=demo?(selected.code==='LOW'?{mv:2870,stale:false}:null):(s.voltage||null);
   const ticket={format:'M1/1',id,time,mode,samples:demo?0:s.count,errors:demo?0:s.bad,unknown:demo?0:s.unknown,voltage,events};
   if(!demo&&s.interruption?.event&&!s.danger&&events.length+Number(voltage!=null&&voltage.mv<3000)>1){
     ticket.focus=s.interruption.event.code==='LOW'?'voltage':'event'
   }
   analyze(ticket);return ticket
 }
 function note(ticket){
   const a=analyze(ticket);
   return ['M1 · Phiếu kiểm tra '+a.id.slice(0,8),a.source+' · '+new Date(a.time).toLocaleString('vi-VN'),
    a.mode==='demo'?'MINH HỌA · Không dùng để quyết định sửa máy.':a.samples+' mẫu · '+a.errors+' dòng lỗi · '+a.unknown+' mã chưa hỗ trợ',
    ...a.events.map(e=>e.code+' · '+zones[e.zone]+' · '+e.summary),
    a.voltage?'VDD33 '+F.mvText(a.voltage.mv)+(a.voltage.stale?' (số đo cũ)':''):'Chưa có số đo VDD33.',
    ...(a.caution?[a.caution]:[]),
    '',a.guide.headline,...a.guide.basic,'','Dành cho kỹ thuật viên',a.guide.tech,a.guide.replace,
    'Ghi lại kết quả đo xác minh, cách khắc phục và lần thử lại trên nộm.'].join('\n')
 }
 return {make,analyze,note,zones}
})();
