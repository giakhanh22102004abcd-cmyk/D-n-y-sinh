"""Create an independent HTML copy for a classroom without a local web server."""
from pathlib import Path
from base64 import b64encode
import json,re,sys
root=Path(__file__).resolve().parents[1]
def read(p):return (root/p).read_text(encoding='utf-8')
def data(p,mime):
    return 'data:'+mime+';base64,'+b64encode((root/p).read_bytes()).decode('ascii')
def inline(s):return '<script>'+s.replace('</script','<\\/script')+'</script>'
css=read('assets/main.css')
for f in (root/'assets/fonts').glob('*.woff2'):
    css=css.replace('fonts/'+f.name,data(f,'font/woff2'))
html=read('index.html').replace('<link rel="stylesheet" href="assets/main.css">','<style>'+css+'</style>').replace('assets/logo.svg',data('assets/logo.svg','image/svg+xml'))
embedded={str(f.relative_to(root).as_posix()):data(f,'image/webp') for f in (root/'assets').rglob('*.webp')}
for f,m in [('data/TN03.xlsx','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'),('assets/M1.glb','model/gltf-binary'),('luyen-tap.html','text/html')]:
    embedded[f]=data(f,m)
lic='\n\n'.join(read(f) for f in ['assets/vendor/Lucide-LICENSE.txt','assets/vendor/Three-LICENSE.txt','assets/fonts/OFL.txt'])
html=html.replace('<body>', '<body>\n<!--\n'+lic.replace('--','—')+'\n-->\n'+inline('''const EMBEDDED='''+json.dumps(embedded)+''';
function resolveAsset(file){
 const addr=EMBEDDED[file];
 if(!addr)return file;
 if(addr.startsWith("blob:"))return addr;
 const [mime,content]=addr.split(",");
 const bytes=Uint8Array.from(atob(content),c=>c.charCodeAt(0));
 return EMBEDDED[file]=URL.createObjectURL(new Blob([bytes],{type:mime.slice(5).split(";")[0]}))
}
'''))
def resolve(m):
    p=m[1];s=read(p)
    if p=='assets/app.js':
        for img in ["'+src+'.webp","'+file+'.webp","'+p.file+'","z01.webp","setup.webp"]:
            s=s.replace('assets/photos/'+img,"'+resolveAsset('assets/photos/"+img+"')+'")
        s=s.replace('href="assets/M1.glb"','href="\'+resolveAsset(\'assets/M1.glb\')+\'"').replace('href="data/TN03.xlsx"','href="\'+resolveAsset(\'data/TN03.xlsx\')+\'"')
        s=s.replace('href="\'+href+\'"','href="\'+resolveAsset(href)+\'"')
        s=s.replace("i<2?'download'","i<2?'download=\"'+href.split('/').pop()+'\"'")
        s=s.replace('download>\'+icon(\'Download\')+\'Tải GLB','download="M1.glb">\'+icon(\'Download\')+\'Tải GLB')
        s=s.replace('download>\'+icon(\'Download\')+\'Tải 3D','download="M1.glb">\'+icon(\'Download\')+\'Tải 3D')
        s=s.replace('download>Tải Excel mẫu','download="TN03.xlsx">Tải Excel mẫu')
        s=s.replace('download>\'+icon(\'Download\')+\'Tải ảnh','download="\'+p.file+\'">\'+icon(\'Download\')+\'Tải ảnh')
    if p=='assets/scene.js':
        s=s.replace("'assets/m1-'+mode+'.webp'","resolveAsset('assets/m1-'+mode+'.webp')")
    if p=='assets/app.js':
        s=s.replace("'assets/m1-'+Number(v==='open')+'.webp'","resolveAsset('assets/m1-'+Number(v==='open')+'.webp')")
    return inline(s)
html=re.sub(r'<script src="([^"]+)"></script>',resolve,html)
out=Path(sys.argv[1] if len(sys.argv)>1 else 'TN03-3D.html')
out.write_text(html,encoding='utf-8')
print(out,out.stat().st_size)
