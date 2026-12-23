const {M1Ticket:T,M1History:H,M1Faults:F}=window;
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
const send=(v,status=200)=>Response.json(v,{headers,status});
function check(){
 const cases=[
 ['#M1DIAG,1,OPEN,IDC_IN','OPEN','idc','tech'],
 ['#M1DIAG,1,VDD_MV,2870','LOW','power','tech'],
 ['#M1DIAG,1,HOT,HX711','HOT','hx','stop'],
 ['Brownout detector was triggered','BROWN','power','tech'],
 ['#M1DIAG,1,OVER_CURRENT,TFT','OVER_CURRENT','tft','stop'],
 ['#M1DIAG,1,VDD_MV,3000','NONE','all','watch'],
 ['#M1DIAG,1,VDD_MV,3600','NONE','all','watch'],
 ['#M1DIAG,1,VDD_MV,3601','HIGH','power','stop'],
 ['#M1DIAG,1,HOT,UNKNOWN','NONE','all','watch'],
 ['#M1DIAG,1,OPEN,IDC_OUT','OPEN','idc','tech']
 ];
 const tested=cases.map(([line,code,zone,level])=>{
  const d=F.create(()=>0);d.begin('usb');d.line(line);
  const verdict=T.analyze(T.make(d.snapshot(),null,false,'11111111-1111-4111-8111-111111111111'));
  return {code,line,pass:verdict.events[0].code===code&&verdict.events[0].zone===zone&&verdict.guide.level===level}
 });
 const history=Array.from({length:5},(_,i)=>({id:'22222222-2222-4222-8222-22222222222'+i,signature:'LINK/usb//',cause:i===4?'supply':'cable',confirmed:true,retested:true}));
 const before=H.evaluate(history);
 const after=H.evaluate(history.map((r,i)=>i===0?{...r,cause:'supply'}:r));
 const deltas=peaks.map(p=>Math.abs(Math.round(p[1]*100)+Math.round(p[2]*100)-Math.round(p[3]*100)));
 return {at:new Date().toISOString(),tested,history:{before,after},peaks:peaks.length,maxDelta:Math.max(...deltas)/100,mean:Math.round(100*peaks.reduce((n,p)=>n+p[3],0)/peaks.length)/100,ok:tested.every(t=>t.pass)&&Math.max(...deltas)<=1&&peaks.length===bench.real.rows&&before.predicted===2&&before.matched===1&&after.predicted===1&&after.matched===0}
}
export default {async fetch(request,env){
 const path=new URL(request.url).pathname;
 if((request.method==='GET'||request.method==='HEAD')&&(path==='/tn03'||path.startsWith('/tn03/'))){
  return projectFile(request,path,env?.BUCKET)
 }
 if((request.method==='GET'||request.method==='HEAD')&&path==='/'){
  const url=new URL(request.url);
  if(url.searchParams.get('nhan')!=='1')return new Response(null,{status:302,headers:{...headers,Location:'/tn03/'+url.search}});
 }
 if(request.method==='GET'){
  if(Object.hasOwn(files,path)){
   const [s,type,b]=files[path];
   return new Response(b?Uint8Array.from(atob(s),c=>c.charCodeAt(0)):s,{headers:{...headers,'Content-Type':type}})
  }
  if(path==='/phong-ky-thuat'||path==='/')return new Response(page,{headers:{...headers,'content-type':'text/html; charset=utf-8'}});
  if(path==='/shared.js')return new Response(shared,{headers:{...headers,'content-type':'application/javascript; charset=utf-8'}});
  if(path==='/check')return send(check());
  return new Response('Không tìm thấy',{status:404,headers});
 }
 if(path!=='/analyze'||request.method!=='POST'||request.headers.get('content-type')!=='application/json'||request.headers.get('x-m1')!=='review'||request.headers.get('sec-fetch-site')==='cross-site')return send({error:'Yêu cầu không hợp lệ.'},400);
 try{
  if(!request.body||Number(request.headers.get('Content-Length'))>49152)return send({error:'Phiếu vượt giới hạn.'},413);
  const reader=request.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});
  let n=0,raw='';
  for(;;){const {done,value}=await reader.read();if(done)break;
    n+=value.byteLength;if(n>49152){await reader.cancel();return send({error:'Phiếu vượt giới hạn.'},413)}
    raw+=decoder.decode(value,{stream:true})}
  const {ticket,history}=JSON.parse(raw+decoder.decode());
  const a=T.analyze(ticket);
  const prev=a.learn?H.clean(history):[];
  const hint=a.learn?H.assess(prev,a.signature,a.id):null;
  return send({analysis:a,hint,at:new Date().toISOString()})
 }catch{return send({error:'Không đọc được phiếu hoặc lịch sử. Kiểm tra lại tệp M1.'},422)}
}};
