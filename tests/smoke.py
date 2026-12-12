"""Run against a disposable local origin with Python Playwright and Chromium."""
import json
import os
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
handler = partial(SimpleHTTPRequestHandler, directory=str(root.parent))
server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/{root.name}/"
errors = []

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    page = browser.new_page(viewport={"width": 375, "height": 667}, has_touch=True)
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.goto(url)
    page.evaluate("async () => {await navigator.serviceWorker.ready}")
    page.evaluate("""() => {
       localStorage.setItem('as_blv','26');
       localStorage.setItem('as_bk','54');
       localStorage.setItem('as_best','190000');
       localStorage.setItem('as_rank',JSON.stringify([{n:'Player',s:80000,c:0,l:25,b:4,d:1}]));
       localStorage.setItem('as_sel',JSON.stringify({c:5}));
    }""")
    page.reload()
    assert page.evaluate("progress.reached===26 && defeated.size===4 && SEL.c===5")
    page.click("#album")
    page.click("#table")
    assert page.evaluate("""() => {
      const cells=[...document.querySelectorAll('.tile')];
      return cells.length===118 && new Set(cells.map(b=>b.style.gridArea)).size===118 &&
        EL.every((k,i)=>notes[k] && yomi(i));
    }""")
    page.click('[data-element="118"]')
    assert "オガネソン" in page.inner_text("body")
    page.context.set_offline(True)
    page.reload()
    page.click("#st")
    page.click("#pz")
    page.click("#guide")
    page.click('[data-f="prism"]')
    assert page.evaluate("remaining(recipe(S),S)===7")
    page.click("#rs")
    # Simulate corner cases synchronously so live animation frames cannot advance during an assertion.
    assert page.evaluate("""() => {
      start(); S.u={orbit:2,acid:3}; S.cd.acid=1; S.zn.push({owner:'acid'});
      S.cc=0; S.goal='plasma'; S.queue.push({kind:'level',lv:5}); nextPick();
      $('replace').click(); $('lose-acid').click(); $('cancel').click();
      if(S.swapped||!S.u.acid) return false;
      $('replace').click(); $('lose-acid').click(); $('accept').click();
      return S.u.arc===1 && S.u.orbit===2 && !S.u.acid && !S.cd.acid && !S.zn.length && S.swapped;
    }""")
    before = page.evaluate("JSON.stringify({...localStorage})")
    for idx in range(6):
        result = page.evaluate("""idx=>{
          const l=courses[idx];
          start(l,l.k);
          let t=0, bossCount=0;
          for(let tick=0; tick<181*60 && !S.done; tick++){
            if(st==='pick'){
              document.querySelector('.card').click();
              if(st==='fusion'){t=S.t; endFusion()}
              continue;
            }
            // Isolate clock and reward logic from the player's ability to dodge.
            S.inv=1;
            upd(1/60);
            if(S.boss && !bossCount)bossCount=S.t;
          }
          return [t,bossCount,S.cause]
        }""", idx)
        assert result[0] in (75,90) and result[1] == 120 and result[2] in ("win","timeout"), result
        print("Lab", idx+1, result)
    after = page.evaluate("JSON.stringify({...localStorage})")
    saved = json.loads(after)
    saved.pop("as_laboratory_v1", None)
    assert saved == json.loads(before)
    assert page.evaluate("""()=>{
      start(); S.lvl=118; evolution(S); S.lvl++; evolution(S);
      return progress.reached===118 && countPrizes()===7 && symbol(S.lvl)==='Og';
    }""")
    # A tied score belongs to this run, not to the first row with that score.
    page.evaluate("() => {start(); S.score=80000; over('shot')}")
    page.wait_for_selector(".results #pn")
    original = page.evaluate("JSON.parse(localStorage.as_rank)")
    assert [r["n"] for r in original] == ["Player", "GUEST"]
    page.locator("#pn").evaluate("""input => {
      input.value='あお';
      input.dispatchEvent(new InputEvent('input',{isComposing:true}));
    }""")
    assert page.evaluate("JSON.parse(localStorage.as_rank)") == original
    page.locator("#pn").evaluate("input => input.dispatchEvent(new CompositionEvent('compositionend'))")
    assert page.evaluate("JSON.parse(localStorage.as_rank)[1].n") == "あお"
    page.click("#rk")
    assert page.evaluate("JSON.parse(localStorage.as_rank)") == [original[0], dict(original[1], n="あお")]
    page.click('[data-edit="1"]')
    page.fill("#pn", "みどり")
    page.press("#pn", "Enter")
    page.click("#back")
    assert page.input_value("#pn") == "みどり"
    page.fill("#pn", "  ")
    page.click("#go")
    assert page.evaluate("JSON.parse(localStorage.as_rank)") == original
    # Reopen a guest score created before a player name was set. Cancelling is a no-op.
    page.evaluate("localStorage.setItem('as_name','そら')")
    page.reload()
    page.click("#rank")
    page.click('[data-edit="1"]')
    assert page.input_value("#pn") == "そら"
    page.fill("#pn", "別の名前")
    page.click("#cancel")
    assert page.evaluate("JSON.parse(localStorage.as_rank)") == original
    page.click('[data-edit="1"]')
    page.click("#saveName")
    page.reload()
    page.click("#rank")
    assert page.evaluate("JSON.parse(localStorage.as_rank)") == [original[0], dict(original[1], n="そら")]
    assert "そら" in page.locator(".score-row").last.inner_text()
    for width,height in [(375,667),(390,844),(430,932),(1366,850)]:
        page.set_viewport_size({"width":width,"height":height})
        page.evaluate("title()")
        assert page.evaluate("ov.scrollWidth<=innerWidth && $('st').getBoundingClientRect().bottom<innerHeight")
    browser.close()
    assert not errors, errors
server.shutdown()
print("All smoke checks passed")
