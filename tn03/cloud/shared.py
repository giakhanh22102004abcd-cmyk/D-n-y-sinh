from project_files import bundle
from static import allfiles,with_nav
from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
site=Path(__file__).resolve().parent
def assemble():
 (site/'worker').mkdir(exist_ok=True)
 result=['const window={};']
 for name in ['faults','repair-guide','repair-ticket','repair-history']:
  result.append((root/f'assets/{name}.js').read_text())
 result.append("const shared="+json.dumps("\n".join(result[1:]),ensure_ascii=False)+";")
 result.append("const bench="+(root/'data/kiem-chung.json').read_text().strip()+";")
 result.append("const peaks="+json.dumps([[a[0],*map(float,a[1:5])] for l in (root/'data/bang-6.csv').read_text(encoding='utf-8-sig').splitlines()[1:] if (a:=l.split(','))])+";")
 result.append(allfiles())
 result.append(bundle())
 result.append((site/'project_files.js').read_text())
 result.append((site/'api.js').read_text())
 result.append("const page="+json.dumps(with_nav((site/'cloud.html').read_text(),'room'),ensure_ascii=False)+";")
 (site/'worker/index.js').write_text('\n'.join(result))
if __name__=='__main__':assemble()
