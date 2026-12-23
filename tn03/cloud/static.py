from pathlib import Path
import base64,json,re
base=Path(__file__).resolve().parents[1]
site=Path(__file__).resolve().parent

def with_nav(html,section):
 nav=(site/'navigation.html').read_text()
 if section=='room':
  nav=nav.replace('href="/" target="_blank" rel="noopener">Phòng kỹ thuật', 'href="/tram?kiemtra=1#theo-doi">Trạm 3D')
 elif section=='guide':
  nav=nav.replace('href="/docs/du-lieu-kiem-tra.html" target="_blank" rel="noopener">Hướng dẫn', 'href="/tram?kiemtra=1#theo-doi">Trạm 3D')
 return html.replace('<!-- TN03_NAV -->',nav)

def allfiles():
 assets={}
 def put(f,s,mime,b=False):
  assets['/'+f]=[s,mime,b]
 def js(f):
  s=(base/'assets'/f).read_text()
  if f=='live.js':
   s=s.replace("""<div class="actions">'+action('phone','Ghép điện thoại','phone')+action('file','Mở bản ghi','FileUp')+'</div>""",'')
   s=s.replace('Điện thoại có thể nhận trực tiếp hai kênh trên cùng mạng hoặc mở tệp CSV chỉ có tổng lực.', 'Có thể xem mô phỏng nếu chưa nối được USB.')
  if f=='fault-ui.js':
   s=s.replace("'https://tn03-kiem-tra-m1.ai-fafe.chatgpt.site/'","'/'")
   s=s.replace("el('label').textContent=demo?", """el('room').textContent=possible?'Phân tích phiếu':'Phòng kỹ thuật M1';
   el('room').onclick=ev=>{
    if(!possible)return;
    ev.preventDefault();
    const snapshot=health.snapshot(),t=reportTicket(snapshot,selectedEvent(snapshot));
    if(!t)return;
    const child=window.open('/?nhan=1','_blank');
    if(!child){notify('Hãy tải phiếu rồi chọn tệp trong Phòng kỹ thuật.');return}
    const listener=msg=>{
     if(msg.origin===location.origin&&msg.source===child&&msg.data==='ready-for-m1'){
      child.postMessage({ticket:t},location.origin);window.removeEventListener('message',listener)
     }
    };
    window.addEventListener('message',listener);
    setTimeout(()=>window.removeEventListener('message',listener),30000)
   };
   el('label').textContent=demo?""")
   s=s.replace("toStation();","toStation();")
  put('assets/'+f,s,'text/javascript; charset=utf-8')
 for f in ['vendor/three.min.js','mounts.js','model.js','assembly.js','box.js','protocol.js','circuits.js','icons.js','fault-view.js','live.js','fault-ui.js']:js(f)
 for f in ['assets/main.css','assets/live.css','assets/fault-ui.css','docs/reader.css']:
  put(f,re.sub(r'@font-face\{[^}]+\}','',(base/f).read_text()).replace('Be,Arial,sans-serif','system-ui,sans-serif'),'text/css; charset=utf-8')
 for f in ['assets/logo.svg','data/kiem-chung.json','data/bang-6.csv','tests/evidence-bench.cjs','docs/giao-thuc-loi.md','assets/vendor/Three-LICENSE.txt','assets/vendor/Lucide-LICENSE.txt']:
  put(f,(base/f).read_text(),{'svg':'image/svg+xml','json':'application/json','csv':'text/csv; charset=utf-8'}.get(f.rsplit('.',1)[1],'text/plain; charset=utf-8'))
 for f in ['assets/diagnostic-map.webp','data/TN03.xlsx']+['assets/photos/z'+n+'.webp' for n in '02 06 08 14 15 18 23 24'.split()]:
  put(f,base64.b64encode((base/f).read_bytes()).decode(),'image/webp' if f.endswith('.webp') else 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',True)
 for f in ['docs/kiem-tra-loi.html','docs/du-lieu-kiem-tra.html']:
  s=(base/f).read_text().replace('../?kiemtra=','/tram?kiemtra=').replace('../?mach=','/tram?mach=').replace('../#tai-lieu','/docs/du-lieu-kiem-tra.html#kiem-chung')
  for old in ['huong-dan.html','gpt-usb.html','minh-chung.html']:
   s=s.replace('href="'+old+'"','href="du-lieu-kiem-tra.html"')
  s=re.sub('href="(bao-cao|bc-tn03)\\.pdf[^"]*"','href="https://github.com/giakhanh22102004abcd-cmyk/D-n-y-sinh/blob/main/tn03/docs/\\1.pdf"',s)
  s=s.replace('<main id="dau">','<main id="dau"><p>Hai báo cáo PDF cần quyền truy cập kho riêng của dự án.</p>')
  s=re.sub(r'<header>.*?</header>', '<!-- TN03_NAV -->', s, count=1, flags=re.S)
  put(f,with_nav(s,'guide' if f.endswith('du-lieu-kiem-tra.html') else 'reference'),'text/html; charset=utf-8')
 put('tram',with_nav((site/'station.html').read_text(),'station'),'text/html; charset=utf-8')
 put('tn03/',with_nav((site/'home.html').read_text(),'home'),'text/html; charset=utf-8')
 return 'const files='+json.dumps(assets,ensure_ascii=False)+';'
