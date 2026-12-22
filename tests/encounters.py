"""Regression checks for the ordinary survival loop and the offline field guide."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
handler = partial(SimpleHTTPRequestHandler, directory=str(root))
server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
Thread(target=server.serve_forever, daemon=True).start()
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    p = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    p.on("pageerror", lambda err: errors.append(str(err)))
    p.goto(f"http://127.0.0.1:{server.server_port}/")
    p.evaluate("async () => { await navigator.serviceWorker.ready }")
    p.evaluate("localStorage.as_compounds_v1=JSON.stringify({NaCl:true,H2O:true,CO2:true,FeO:true,MgO:true})")
    p.reload()
    p.click("#album")
    p.click("#fieldGuide")
    assert "発見 5 / 50" in p.inner_text("header")
    for width, height in [(320, 568), (390, 844), (768, 1024)]:
        p.set_viewport_size(dict(width=width, height=height))
        for tab, count in [("chemTab", 6), ("normal", 35), ("chain", 15), ("atomTab", 25)]:
            p.click("#"+tab)
            assert p.evaluate("""count => {
              for(let i=0;i<count;i++){
                if(i&&i%10===0)$('nextPage').click();
                document.querySelector('[data-entry="'+i+'"]').click();
                if(ov.scrollWidth>innerWidth || $('displayCase').getBoundingClientRect().width<160)return false;
                for(let t=0;t<5;t+=.5) FieldGuide.paint(performance.now()/1000+t);
              }
              return true
            }""",count)
    p.set_viewport_size(dict(width=390, height=844))
    p.click("#back")
    p.click("#back")
    assert p.evaluate("""() => {
      const check=(ok,msg)=>{if(!ok)throw new Error(msg)};
      const setup=i=>{
        start();prefs.vol=0;
        Object.assign(S,{t:6,sp:999,inv:999,fT:999,wv:6,target:Chemistry.recipes[i]});
        upd(.01);
      };
      for(let i=0;i<50;i++){
        setup(i);
        const recipe=Chemistry.recipes[i];
        check(S.reaction.r===recipe,'scheduled '+i);
        const team=S.reaction.members;
        pause();$('fieldGuide').click();
        check(st==='paused'&&document.querySelector('.exhibit h3').textContent===recipe.name,'pause guide');
        $('back').click();$('rs').click();
        check(st==='play'&&S.reaction.members===team,'resume');
        team[0].fz=.6;
        upd(.02);check(!S.reaction.time,'frozen');
        kill(team[0]);check(S.score>=60 && S.stops===1 && !S.reaction,'interruption');
        check(!S.en.some(e=>e.linking),'release');
        kill(team[1]);check(S.stops===1,'duplicate');
        setup(i);clr(2,'clear');check(!S.stops&&!S.reaction,'clear');
        setup(i);
        for(let j=0;j<111;j++)upd(.02);
        const c=S.en[0];draw();
        check(!S.reaction&&S.en.map(e=>e.k).join()===recipe.out.join()&&c.k===recipe.k&&!S.kills&&!S.or.length,'product '+i);
        for(let j=0;j<65;j++)upd(.02);
        if(i<5)check(S.eb.length===[6,5,6,8,4][i],'attack '+i);
        check(S.chains===Number(recipe.chain),'chain '+i);
        check([...recipe.parts,...recipe.out].every(k=>Crystals.has(k)),'sprite '+i);
        check(S.en.reduce((sum,e)=>sum+(e.reward||0),0)===recipe.points,'points '+i);
        const score=S.score;
        hurt(c,999);check(S.products===1&&S.score===score+10+c.reward,'reward '+i);
      }
      const make=k=>{
        setup(Chemistry.recipes.findIndex(r=>r.id===k));
        for(let j=0;j<111;j++)upd(.02);
        return S.en[0];
      };
      const old=Math.random;
      try{
        for(const [chance,expected] of [[.149,1],[.15,0]]){
          Math.random=()=>chance;
          kill(make('H2O'));check(S.shield===expected,'shield chance');
          kill(make('CaCO3'));check(S.queue.filter(o=>o.kind==='pearl').length===expected,'pearl chance');
        }
        Math.random=()=>0;
        const water=make('H2O');S.noSh=1;kill(water);check(!S.shield,'no shield');
        const full=make('H2O');S.shield=5;kill(full);check(S.shield===5,'shield limit');
        const pearl=make('CaCO3');gainXP(S,10);kill(pearl);
        check(S.queue.map(o=>o.kind).join()==='level,pearl','queued rewards');
        kill(make('NaCl'));check(S.lvl===2&&S.xp===2,'salt bonus');
        const methane=make('CH4');
        for(const d of [50,100,130,185])mk('C',methane.x+d,methane.y,14,10,50,false);
        S.en[3].el=true;
        kill(methane);check(S.en.length===2&&S.en[0].el,'methane radius');
        const quartz=make('SiO2');
        for(const d of [190,201])ebul(quartz.x+d,quartz.y,0,50);
        kill(quartz);check(S.eb.length===1&&S.eb[0].x===quartz.x+201,'quartz radius');
        const magnet=make('Fe3O4');
        for(let j=0;j<26;j++)S.or.push({x:15,y:120,vy:8});
        kill(magnet);upd(.02);check(!S.or.length&&S.lvl>=3&&S.queue.length,'magnet');
        for(const key of Object.keys(ReactionBook.benefits)){
          kill(make(key),true);check(!S.products&&!S.benefits&&!S.collectAll,'no perk for clear '+key);
        }
        const co=make('CO');mk('O',co.x+36,co.y,14,5,77,false);
        S.t+=1.8;Chemistry.step(S,.01);check(!S.reaction,'wave priority');
        S.wv=10;Chemistry.step(S,.01);
        check(S.reaction?.r.id==='chain-CO2','natural chain');
      }finally{Math.random=old}
      start();Object.assign(S,{t:18,nextGroup:99,wv:8});
      mk('Na',115,170,16,2,120,false);mk('Cl',320,170,20,2,100,false);
      Chemistry.step(S,.02);check(!S.reaction,'far');
      S.t+=.25;S.en[1].x=162;Chemistry.step(S,.02);check(S.reaction?.r.k==='NaCl','near');
      for(const gap of [0,1,2,3,4]){
        start();S.gap=gap;wave();S.gap=null;check(S.en.length===4,'row');
        const center=W*(gap+1)/6;
        mk('Na',center,0,16,2,110,false);
        for(let j=0;j<190;j++){
          S.t+=.02;
          for(const e of S.en)crystalMove(S,e,.02);
          openPassage(S,.02);
          if(j>78)check(Math.abs(S.en[4].x-center)>=W/6,'gap '+gap);
        }
        draw();
      }
      start();S.t=31;S.score=1100;S.inv=300;
      for(let j=0;j<100;j++)bossStep(.033);
      const b=S.boss;
      for(const phase of [2,3]){
        S.eb=[];b.hp=b.mh*(phase===2?.5:.2);
        bossStep(.02);draw();check(b.phase===phase&&b.charge>0&&!S.eb.length,'warning');
        for(let j=0;j<62;j++)bossStep(.02);
        check(S.eb.length===phase*4,'phase volley');
      }
      b.hp=0;bossStep(.02);draw();check(S.bd===1&&!S.boss,'boss death');
      title();
      return Chemistry.known.size===50
    }""")
    p.context.set_offline(True)
    p.reload()
    p.click("#album")
    p.click("#fieldGuide")
    assert "発見 50 / 50" in p.inner_text("header")
    assert p.evaluate("""async()=>{const im=new Image();im.src='./crystals.webp';await im.decode();return im.naturalWidth===1120}""")
    p.click("#chain")
    p.click('[data-entry="4"]')
    p.click("#aim")
    assert p.evaluate("S.target.id==='chain-Fe3O4'")
    assert p.evaluate("""async()=>{const im=new Image();im.src='./reactions.webp';await im.decode();return im.naturalWidth===1584}""")
    assert not errors, errors
    browser.close()
server.shutdown()
print("Encounters, boss phases, waves and offline field guide passed")

