// Node 22+, no packages. Default listener is loopback only.
import {createServer} from 'node:http';
import {randomBytes} from 'node:crypto';
import {createReadStream} from 'node:fs';
import {stat,realpath} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,sep,extname} from 'node:path';
import {Readable} from 'node:stream';
import {emitKeypressEvents} from 'node:readline';
import {gateway} from './handler.mjs';

const root=await realpath(fileURLToPath(new URL('../',import.meta.url)));
const local=process.env.M1_HOSTED!=='1',port=local?8787:Number(process.env.PORT||8787);
const handler=gateway();
async function hiddenKey(){
  if(!process.stdin.isTTY)return '';
  console.log('Dán khóa OpenAI API ở cửa sổ riêng này rồi nhấn Enter. Ký tự sẽ được ẩn. Ctrl+C để thoát.');
  const term=process.stdin;emitKeypressEvents(term);term.setRawMode(true);term.resume();
  return new Promise(resolve=>{
    let value='';
    function key(s,k){
      if(k.ctrl&&k.name==='c')process.exit(0);
      if(k.name==='return'||k.name==='enter'){
        term.off('keypress',key);term.setRawMode(false);term.pause();resolve(value.trim());
      }else if(k.name==='backspace')value=value.slice(0,-1);
      else if(s&&!k.ctrl&&!k.meta)value+=s;
    }
    term.on('keypress',key)
  });
}
const env={OPENAI_API_KEY:process.env.OPENAI_API_KEY||(local?await hiddenKey():''),
 OPENAI_MODEL:process.env.OPENAI_MODEL,M1_ORIGIN:process.env.M1_ORIGIN,
 M1_ACCESS_CODE:process.env.M1_ACCESS_CODE||(local?randomBytes(16).toString('hex'):'')};
if(!env.OPENAI_API_KEY||env.M1_ACCESS_CODE.length<16||env.M1_ACCESS_CODE===env.OPENAI_API_KEY||env.M1_ACCESS_CODE.startsWith('sk-')){
  console.error('Cần OPENAI_API_KEY và mã M1_ACCESS_CODE riêng ít nhất 16 ký tự khi triển khai từ xa.');process.exit(1)
}
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.jpeg':'image/jpeg','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf','.pdf':'application/pdf','.mp4':'video/mp4','.vtt':'text/vtt','.glb':'model/gltf-binary','.csv':'text/csv','.json':'application/json','.xlsx':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','.docx':'application/vnd.openxmlformats-officedocument.wordprocessingml.document','.md':'text/plain; charset=utf-8'};
const server=createServer(async(req,res)=>{
 const stop=code=>{res.writeHead(code);res.end()};
 try{
   if(local&&!['127.0.0.1:8787','localhost:8787'].includes(req.headers.host))return stop(403);
   const url=new URL(req.url,'http://127.0.0.1:'+port);
   if(url.pathname==='/ask'||url.pathname==='/health'){
     const abort=new AbortController();
     res.on('close',()=>{if(!res.writableEnded)abort.abort()});
     const r=await handler(new Request(url,{method:req.method,headers:req.headers,signal:abort.signal,
       ...(req.method==='POST'?{body:Readable.toWeb(req),duplex:'half'}:{})}),env);
     res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));return
   }
   if(!local||!['GET','HEAD'].includes(req.method))return stop(404);
   const name=decodeURIComponent(url.pathname).slice(1)||'index.html';
   if(!/^(?:(?:assets|data|docs|media|slides)\/[\w./-]+|[\w-]+\.(?:html|md))$/.test(name)||name.includes('..'))return stop(404);
   const file=await realpath(resolve(root,name)),type=types[extname(file)];
   if(!type||!file.startsWith(root+sep))return stop(404);
   const entry=await stat(file);if(!entry.isFile())return stop(404);
   res.setHeader('content-type',type);res.setHeader('X-Content-Type-Options','nosniff');
   const range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
   const start=range?Number(range[1]):0,end=Math.min(range&&range[2]?Number(range[2]):entry.size-1,entry.size-1);
   if(start>end)return stop(416);
   res.setHeader('Content-Length',end-start+1);res.setHeader('Accept-Ranges','bytes');
   if(range){res.statusCode=206;res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+entry.size)}
   if(req.method==='HEAD')return res.end();
   createReadStream(file,{start,end}).on('error',()=>res.destroy()).pipe(res);
 }catch{if(!res.headersSent)stop(404);else res.destroy()}
});
server.on('error',e=>{console.error(e.code==='EADDRINUSE'?'Cổng 8787 đang được dùng. Hãy đóng phiên cũ rồi thử lại.':'Không thể chạy máy chủ M1.');process.exit(1)});
server.listen(port,local?'127.0.0.1':'0.0.0.0',()=>{
 console.log('Máy chủ GPT cho M1 đang chạy. Ctrl+C để dừng.');
 if(local)console.log('Mở http://127.0.0.1:8787/#hoi-dap hoặc trang GitHub Pages. Bấm GPT và nhập mã kết nối riêng dưới đây. Không chiếu mã này lên màn hình chung.\n'+env.M1_ACCESS_CODE);
});

