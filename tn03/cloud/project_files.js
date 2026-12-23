// Files for the complete project stay under /tn03/. The technician API remains separate.
function byteRange(header,size){
 if(!header)return null;
 const m=/^bytes=(\d*)-(\d*)$/i.exec(header.trim());
 if(!m||(!m[1]&&!m[2]))return null;
 const start=m[1]?Number(m[1]):Math.max(0,size-Number(m[2]));
 const end=m[1]&&m[2]?Math.min(size-1,Number(m[2])):size-1;
 return start> end||start>=size?false:{offset:start,length:end-start+1}
}
async function projectFile(request,path,bucket){
 const head=request.method==='HEAD';
 if(path==='/tn03'){
   const url=new URL(request.url);
   return new Response(null,{status:308,headers:{Location:'/tn03/'+url.search}})
 }
 const key=path==='/tn03/'?path+'index.html':path;
 if(!Object.hasOwn(projectFiles,key))return new Response('Không tìm thấy',{status:404,headers});
 const [mime,value,size]=projectFiles[key];
 const h={...headers,'Content-Type':mime};
 if(size<=0){
   const data=size===0?value:Uint8Array.from(atob(value),c=>c.charCodeAt(0));
   return new Response(head?null:data,{headers:h})
 }
 const etag='"'+value+'"';
 Object.assign(h,{'Accept-Ranges':'bytes','ETag':etag,'Cache-Control':'private, max-age=0, must-revalidate'});
 if(request.headers.get('if-none-match')===etag)return new Response(null,{status:304,headers:h});
 const validator=request.headers.get('if-range');
 const range=validator&&validator!==etag?null:byteRange(request.headers.get('range'),size);
 if(range===false)return new Response(null,{status:416,headers:{...h,'Content-Range':'bytes */'+size}});
 if(range)h['Content-Range']='bytes '+range.offset+'-'+(range.offset+range.length-1)+'/'+size;
 h['Content-Length']=String(range?.length??size);
 const opts={headers:h,status:range?206:200};
 if(head)return new Response(null,opts);
 const obj=await bucket?.get('tn03/'+value,range?{range}:undefined);
 if(!obj)return new Response('Tệp chưa sẵn sàng.',{status:503,headers});
 return new Response(obj.body,opts)
}
