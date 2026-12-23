import http from 'node:http';
import {Readable} from 'node:stream';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import worker from './worker/index.js';

// The worker verifies that the path belongs to the build manifest before calling get.
function localBucket(url){
 return {async get(key,{range}={}){
  const file=new URL('..'+url.pathname.slice('/tn03'.length),import.meta.url);
  if(!file.href.startsWith(new URL('../',import.meta.url).href))return null;
  const data=url.pathname==='/tn03/docs/quy-dinh/tt-84-goc.pdf'
    ? Buffer.concat(await Promise.all([0,1].map(i=>readFile(new URL('./originals/tt-84.part'+i,import.meta.url)))))
    : await readFile(file);
  if(key!=='tn03/'+createHash('sha256').update(data).digest('hex'))return null;
  return {body:range?data.subarray(range.offset,range.offset+range.length):data}
 }}
}
const port=Number(process.env.PORT||process.argv[process.argv.indexOf('--port')+1])||5173;
http.createServer(async(req,res)=>{
 try{
  const args={method:req.method,headers:req.headers};
  if(req.method==='POST'){args.body=Readable.toWeb(req);args.duplex='half'}
  const url=new URL('http://localhost'+req.url);
  const out=await worker.fetch(new Request(url,args),{BUCKET:localBucket(url)});
  res.writeHead(out.status,Object.fromEntries(out.headers));res.end(Buffer.from(await out.arrayBuffer()))
 }catch{res.writeHead(400);res.end('Request error')}
}).listen(port,'0.0.0.0',()=>console.log('Local: http://localhost:'+port));
