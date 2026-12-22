"""Run from the repository root after installing Playwright and Chromium."""
import contextlib, json, sys, os, shutil, threading
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
os.chdir(root)
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
shots=Path(os.environ['SHOTS']) if os.getenv('SHOTS') else None
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=browser.new_page(viewport={'width':1376,'height':960},reduced_motion='reduce')
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('response',lambda r: errors.append([r.url, r.status]) if r.status>=400 else None)
    page.on('request',lambda r: errors.append('External: '+r.url) if r.url.startswith('http') and not r.url.startswith(url) else None)
    page.set_default_timeout(5000)
    page.goto(url)
    def js(code):return page.evaluate(code)
    def goto(i):
        page.keyboard.press(str(i))
        page.wait_for_function(f'route===sections[{i-1}]')
        page.wait_for_timeout(100)
    def snap(name):
        if shots:page.screenshot(path=str(shots/(name+'.jpg')),quality=87,full_page=True)
    def click(s):page.locator(s).first.click()
    page.wait_for_selector('#plot svg')
    print('Renderer',js("document.querySelector('canvas').hidden?'Fallback':'WebGL'"),flush=True)
    assert js('data.rows.length===17 && data.avg===80.12')
    page.wait_for_timeout(540)
    snap('home')
    if not js('document.querySelector("canvas").hidden'):
        click('[data-do="open"]')
        click('.pin[data-part="2"]')
        assert '26 mm' in page.locator('dialog').inner_text()
        click('dialog [data-isolate]')
        assert js("isopart===2 && stage.classList.contains('large')")
        snap('loadcells')
        click('.isopart [data-isolate="3"]')
        assert js("isopart===3")
        page.keyboard.press('Escape')
        assert js("isopart===-1 && !stage.classList.contains('large')")
        click('.pin[data-part="2"]')
        click('dialog [data-photo]')
        page.keyboard.press('ArrowRight')
        assert js('photo===5')
        page.keyboard.press('Escape')
        click('[data-do="full"]')
        page.keyboard.press('Escape')
        assert not js("stage.classList.contains('large')")
    goto(2)
    snap('parts')
    goto(3)
    page.select_option('#measure','channels')
    assert js("document.querySelectorAll('#plot circle').length===34")
    page.select_option('[data-pick="0"]','R02')
    assert '33,60' in page.locator('#compare').inner_text()
    with page.expect_download() as d:click('[data-do="csv"]')
    assert len(d.value.path().read_text(encoding='utf-8-sig').splitlines())==18
    snap('data')
    goto(4)
    click('[data-do="add"]')
    page.fill('[name=title]','Test <script>');page.fill('[name=body]','Hai kênh lực')
    click('button[type="submit"]')
    assert 'Test <script>' in page.locator('main').inner_text()
    goto(5);click('[data-group="done"]');click('[data-group="forms"]')
    assert js("!!appState.forms[0] && !!appState.done[0]")
    with page.expect_download() as d:click('[data-do="export"]')
    saved=d.value.path()
    assert len(json.loads(saved.read_text())['entries'])==1
    click('[data-group="forms"]');page.once('dialog',lambda q:q.accept())
    page.set_input_files('#backup',saved)
    page.wait_for_function('!!appState.forms[0]')
    page.reload();page.wait_for_function('!!appState.done[0] && appState.entries.length===1')
    goto(6)
    assert len(page.query_selector_all('.ref'))==7
    click('[data-do="import"]');page.set_input_files('#excel',root/'data/TN03.xlsx')
    page.wait_for_function("source==='TN03.xlsx'")
    assert js('data.rows.length===17 && data.avg===80.12 && data.stats.opp===8')
    if len(sys.argv)>1:
        page.set_input_files('#excel',Path(sys.argv[1]).resolve())
        page.wait_for_function('data.rows.length===16 && data.avg===82.29')
        assert js('data.stats.opp===1 && data.wi[2]===78')
        click('[data-do=sample]')
    page.set_input_files('#excel',{'name':'bad.xlsx','mimeType':'application/octet-stream','buffer':b'bad'})
    page.wait_for_selector('dialog[open]')
    assert js('data.rows.length===17')
    page.keyboard.press('Escape')
    js("document.activeElement.blur()")
    page.select_option('#measure','total');js("document.activeElement.blur()")
    for w in [390,768,1024,1280,340]:
        page.set_viewport_size({'width':w,'height':920})
        for i in ([1,2,3,4,5,6] if w in [390,340] else [1,3]):
            goto(i)
            if w==390 and i in [1,2,3]:snap('mobile'+str(i))
            if i==1 and w in [1280,1024]:snap('desktop'+str(w))
            delta=js("document.documentElement.scrollWidth-innerWidth")
            if delta>2:errors.append(f'overflow {w} page{i} by {delta}')
    print('Errors:',errors,flush=True)
    assert not errors
    browser.close()
server.shutdown()
print('PASS')
