import http from 'node:http';
import {Readable} from 'node:stream';
import worker from './worker/index.js';
const port=Number(process.env.PORT||process.argv[process.argv.indexOf('--port')+1])||5173;
http.createServer(async(req,res)=>{
 try{
  const args={method:req.method,headers:req.headers};
  if(req.method==='POST'){args.body=Readable.toWeb(req);args.duplex='half'}
  const out=await worker.fetch(new Request('http://localhost'+req.url,args));
  res.writeHead(out.status,Object.fromEntries(out.headers));res.end(Buffer.from(await out.arrayBuffer()))
 }catch{res.writeHead(400);res.end('Request error')}
}).listen(port,'0.0.0.0',()=>console.log('Local: http://localhost:'+port));
