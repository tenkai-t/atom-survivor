"""Check migration from a query-blind worker and the next in-game update."""
import os
import re
import shutil
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
version = re.search(r'name="atom-release" content="([^"]+)"', (root / 'index.html').read_text())[1]
legacy_worker = """
self.addEventListener('install',e=>e.waitUntil(
  caches.open('atom-survivor-v2.5.0').then(c=>c.add('./'))));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(u.pathname==='/atom-survivor/')e.respondWith(caches.match('./'));
});
"""


class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        # Multiple releases can be generated within one second.
        del self.headers['If-Modified-Since']
        super().do_GET()

    def log_message(self, *args):
        pass


with TemporaryDirectory() as tmp, sync_playwright() as pw:
    site = Path(tmp) / 'atom-survivor'
    site.mkdir()
    (site / 'index.html').write_text('<script>navigator.serviceWorker.register("./sw.js")</script>old')
    (site / 'sw.js').write_text(legacy_worker)
    server = ThreadingHTTPServer(('127.0.0.1', 0), lambda *a: Handler(*a, directory=tmp))
    Thread(target=server.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}/atom-survivor/'
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    page = browser.new_page(viewport=dict(width=393, height=852), is_mobile=True, has_touch=True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url)
    page.wait_for_function("!!navigator.serviceWorker.controller")
    page.evaluate("""()=>{
        localStorage.as_best='300972';localStorage.as_name='てん';
        localStorage.as_rank=JSON.stringify([{s:300972,l:49,n:'てん'}]);
        localStorage.as_sel=JSON.stringify({col:1,bl:3});
    }""")
    for file in root.iterdir():
        if file.is_file():
            shutil.copyfile(file, site / file.name)
    assert page.evaluate("fetch('./?v=new').then(r=>r.text())").endswith('old')
    page.goto(url + 'update.html')
    page.locator('#st').wait_for()
    assert page.inner_text('.release') == 'v' + version
    assert page.evaluate("""best===300972 && rank[0].s===best && pname==='てん' &&
        JSON.parse(localStorage.as_sel).bl===3""")
    page.click('#st')
    assert page.evaluate("""()=>{
        const original=ctx.drawImage;
        let magnet=false;
        ctx.drawImage=function(image,x,y,...args){
            if(image.src?.includes('crystals.webp')&&x===448&&y===0)magnet=true;
            original.call(this,image,x,y,...args);
        };
        mk('Fe',180,200,30,3,0,false);draw();
        ctx.drawImage=original;
        return magnet;
    }""")

    def deploy(number):
        for filename in ('sw.js', 'index.html', 'update.html'):
            (site / filename).write_text((root / filename).read_text().replace(version, number))
        page.evaluate('async()=>{await (await navigator.serviceWorker.ready).update()}')

    deploy('99.0.1')
    page.wait_for_function('updatePending')
    assert page.evaluate("st==='play'")
    for button in ['pz', 'qt', 'quit']:
        page.click('#' + button)
    page.get_by_text('v99.0.1', exact=True).wait_for()
    deploy('99.0.2')
    page.get_by_text('v99.0.2', exact=True).wait_for()
    page.context.set_offline(True)
    page.goto(url + 'index.html')
    assert page.inner_text('.release') == 'v99.0.2'
    assert page.evaluate('best===300972')
    assert not errors, errors
    browser.close()
    server.shutdown()
    print('Legacy migration, Fe sprite, safe update timing and offline restart passed')

