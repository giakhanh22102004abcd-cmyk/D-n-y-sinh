"""Bundle the original project routes. Large, immutable files are content-addressed in R2."""
from pathlib import Path
import base64,hashlib,json

ROOT=Path(__file__).resolve().parents[1]
BINARY={'.mp4':'video/mp4','.mp3':'audio/mpeg','.pdf':'application/pdf',
        '.glb':'model/gltf-binary','.jpg':'image/jpeg','.jpeg':'image/jpeg',
        '.png':'image/png','.webp':'image/webp','.docx':'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}
TYPES={'.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.vtt':'text/vtt',
       '.csv':'text/csv','.md':'text/plain','.txt':'text/plain','.html':'text/html',
       '.json':'application/json','.cjs':'text/plain','.woff2':'font/woff2',
       '.xlsx':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}

def bundle():
    files=[ROOT/name for name in ('index.html','luyen-tap.html','tests/evidence-bench.cjs')]
    for directory in ('assets','docs','media','slides','data'):
        files.extend(sorted((ROOT/directory).rglob('*')))
    rows={}
    for f in files:
        if not f.is_file() or f.is_symlink():continue
        suffix=f.suffix.lower()
        key='/tn03/'+f.relative_to(ROOT).as_posix()
        raw=f.read_bytes()
        if suffix in BINARY:
            rows[key]=[BINARY[suffix],hashlib.sha256(raw).hexdigest(),len(raw)]
        elif suffix in TYPES:
            if suffix in ('.woff2','.xlsx'):
                rows[key]=[TYPES[suffix],base64.b64encode(raw).decode(),-1]
            else:
                content=raw.decode('utf8')
                if suffix in ('.html','.js'):
                    content=content.replace('https://giakhanh22102004abcd-cmyk.github.io/tn03/','https://tn03-kiem-tra-m1.ai-fafe.chatgpt.site/tn03/')
                    content=content.replace('github.com/giakhanh22102004abcd-cmyk/giakhanh22102004abcd-cmyk.github.io/', 'github.com/giakhanh22102004abcd-cmyk/D-n-y-sinh/')
                rows[key]=[TYPES[suffix]+'; charset=utf-8',content,0]
    return 'const projectFiles='+json.dumps(rows,ensure_ascii=False,separators=(',',':'))+';'
