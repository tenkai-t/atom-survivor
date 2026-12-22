// Ingredients represent individual game pieces. A formation owns its participants only until it breaks or completes.
const Chemistry=(()=>{
  const {recipes,primary,chains,byKey}=ReactionBook;
  Object.assign(ET,{H:{c:'#60cfff'},O:{c:'#ff7287'}});
  ET.Cl.c='#6de5bd';
  const duration=2.15, logKey='as_compounds_v1';
  const known=new Set(Object.keys(read(logKey,{})).filter(k=>recipes.some(r=>r.id===k)));
  const formula=r=>r.formula;
  function plan(r,members,x,y){
    const points=members.map(e=>({dx:e.x-x,dy:e.y-y}));
    return {r,members,x,y,points,time:0};
  }
  function turn(a,t){
    const q=Math.min(1,t/duration),v=Math.max(0,(q-.36)/.64);
    const theta=.32*q+v*v*3.9,scale=1-v*v;
    const co=Math.cos(theta)*scale,si=Math.sin(theta)*scale;
    a.members.forEach((e,i)=>{
      const {dx,dy}=a.points[i];
      e.x=a.x+dx*co-dy*si;e.y=a.y+dx*si+dy*co;
    });
  }
  function link(c,a){
    const {x,y,r,members,time}=a,p=time/duration,color=r.chain?'#ffcf52':'#7ceaff';
    c.save();
    glow(c,x,y,20+24*p,color,.3+.45*p);
    for(const e of members){
      c.strokeStyle=color;c.lineWidth=r.chain?2.7:1.7;
      if(r.chain){c.setLineDash([10,4]);c.lineDashOffset=-time*28}
      c.beginPath();c.moveTo(e.x,e.y);c.lineTo(x,y);c.stroke();c.setLineDash([]);
      const f=(p*4)%1;glint(c,x*f+e.x*(1-f),y*f+e.y*(1-f),3,'#fff');
    }
    Crystals.ring(c,x,y,13,color,-Math.PI/2,TAU*p,2.6);
    glint(c,x,y,5+8*p,'#fff');c.restore();
  }
  function begin(s,r,team){
    const x=team.reduce((n,e)=>n+e.x,0)/team.length,y=team.reduce((n,e)=>n+e.y,0)/team.length;
    s.reaction=plan(r,team,x,y);
    for(const e of team)e.linking=true;
    snd(r.chain?820:510,.32,'sine',.045,170);
  }
  function release(s){
    const a=s.reaction;
    if(!a)return;
    for(const e of a.members){
      e.linking=false;
      e.bx=e.x-(e.z?Math.sin(s.t*(e.sws||2)+e.ph)*(e.swa||40):0);
    }
    s.reaction=null;s.reactReady=s.t+7;s.chainReady=s.t+1.7;
  }
  function shattered(s,e,nuke){
    if(s.reaction?.members.includes(e)){
      release(s);
      if(!nuke){
        s.stops++;s.score+=50;txt(e.x,e.y-28,'反応阻止 +50','#88ffe9');
        snd(760,.18,'triangle',.06,470);
      }
    }
    if(!e.product||nuke||s.lab)return;
    const points=e.reward;
    s.products++;s.score+=points;
    txt(e.x,e.y-28,ReactionBook.sub(e.k)+' 撃破 +'+points,'#ffdc7b');
    snd(980,.35,'sine',.07,580);
    const msg=benefit(s,e);
    if(msg){
      s.benefits++;s.notices.unshift(msg);
      s.rings.push({x:e.x,y:e.y,R:e.k==='SiO2'?200:e.k==='CH4'?165:78,l:.5,m:.5,c:'#8effcc'});
      snd(770,.25,'triangle',.04,530);
    }
  }
  function benefit(s,e){
    switch(e.k){
      case 'H2O':
        if(!s.noSh&&s.shield<5&&Math.random()<.15){s.shield++;return '水　シールド ＋1'}
        break;
      case 'NaCl':
        gainXP(s,12);return '塩化ナトリウム　経験値 ＋12';
      case 'CH4':{
        const victims=s.en.filter(o=>!o.el&&!o.product&&!o.dead&&Math.hypot(o.x-e.x,o.y-e.y)<=165);
        for(const o of victims)kill(o);
        return 'メタン爆発　周囲の敵を撃破';
      }
      case 'SiO2':{
        const n=s.eb.length;
        s.eb=s.eb.filter(q=>Math.hypot(q.x-e.x,q.y-e.y)>200);
        return '水晶　敵弾を'+(n-s.eb.length)+'発消去';
      }
      case 'Fe3O4':
        s.collectAll=true;return '磁鉄鉱　電子をすべて回収';
      case 'CaCO3':
        if(Math.random()<.15){
          s.queue.push({kind:'pearl',lv:s.lvl});return '真珠　ボーナス強化';
        }
    }
  }
  function product(s,r,k,x,y,ingredient=false){
    const heavy=['FeO','CaO','PbO','Fe3O4'].includes(k);
    const hp=Math.ceil((ingredient?2:heavy?7:4)+s.t/30+s.lvl*.36+s.bd*1.2);
    mk(k,x,y,ingredient?24:r.out.length>1?25:32,hp,heavy?48:71,k==='H2O');
    const e=s.en.at(-1);
    Object.assign(e,{product:r,cast:1.25,volley:0,ar:heavy?3:0,ph:-s.t*2,
      reward:Math.floor(r.points/r.out.filter(o=>byKey[o]).length),terminal:r.chain});
    if(k==='AgCl')e.mirror=true;
    if(['MgCl2','Al2O3'].includes(k))e.wall=3;
    return e;
  }
  function finish(s,a){
    const {r,x,y,members}=a;
    release(s);
    s.en=s.en.filter(e=>!members.includes(e));
    if(r.chain)s.chains++;
    r.out.forEach((k,i)=>{
      const ox=r.out.length===1?0:(i%2?1:-1)*32,oy=i>1?62:0;
      if(byKey[k]){
        const e=product(s,r,k,x+ox,y+oy);
        if(i)e.cast+=.55;
        if(r.chain&&k==='CO2')e.stealth=s.t+.9;
      }else mk(k,x+ox,y+oy,19,2,114,false);
    });
    if(!known.has(r.id)){
      known.add(r.id);write(logKey,Object.fromEntries([...known].map(k=>[k,true])));
    }
    const color=r.chain?'#ffda75':r.c;
    s.rings.push({x,y,R:70,l:.47,m:.47,c:color});burst(x,y,19,color,110);
    txt(x,y-43,(r.chain?'連鎖！ ':'')+r.formula.split(' → ')[1],color);
    snd(r.chain?820:660,.38,'sine',.055,680);
  }
  const complexFirst=[...primary].sort((a,b)=>b.parts.length-a.parts.length);
  function nearby(s,onlyChains){
    const candidates=s.en.filter(e=>!e.wave&&!e.el&&!e.intro&&!e.terminal&&e.fz<=0&&
      e.y>SAT+140&&e.y<Math.min(H*.58,s.py-165)&&e.x>56&&e.x<W-56);
    if(candidates.length<2)return false;
    for(const r of onlyChains?chains:complexFirst){
      if(candidates.length<r.parts.length)continue;
      for(const e of candidates){
        if(e.k!==r.parts[0])continue;
        const group=[e];
        for(const k of r.parts.slice(1)){
          const other=candidates.find(o=>o.k===k&&!group.includes(o)&&
            group.every(g=>Math.hypot(o.x-g.x,o.y-g.y)<(onlyChains?145:96)));
          if(!other)break;
          group.push(other);
        }
        if(group.length===r.parts.length){begin(s,r,group);return true}
      }
    }
    return false;
  }
  function invite(s){
    // New players meet NaCl first. Thereafter rotate through undiscovered entries.
    const index=s.recipeIndex++;
    let r=s.target;
    s.target=null;
    if(!r){
      const pool=index%3===2?chains:primary;
      const fresh=pool.filter(o=>!known.has(o.id));
      const candidates=fresh.length?fresh:pool;
      r=(!index&&!known.size)?primary[0]:candidates[Math.floor(Math.random()*candidates.length)];
    }
    const x=s.px>=W/2?Math.max(96,W*.285):Math.min(W-96,W*.715);
    const y=Math.min(s.py-125,SAT+192),radius=r.parts.length>=5?56:45;
    const team=r.parts.map((k,i)=>{
      const angle=TAU*i/r.parts.length,px=x-Math.cos(angle)*radius,py=y+Math.sin(angle)*radius;
      if(byKey[k])return product(s,byKey[k],k,px,py,true);
      mk(k,px,py,r.parts.length>5?18:21,Math.ceil(1.4+s.t/44+s.bd*.5),91,false);
      const e=s.en.at(-1);
      ReactionSkills.atom(e);
      if(k==='Cl')e.sf=1.45;
      if(k==='Mg')e.vx=(s.px-e.x)*e.vy/(s.py-e.y);
      return e;
    });
    begin(s,r,team);
  }
  function step(s,dt){
    if(s.lab)return;
    const a=s.reaction;
    if(a){
      if(s.boss||a.members.some(e=>e.dead||!s.en.includes(e))){release(s);return}
      if(a.members.some(e=>e.fz>0))return;
      a.time+=dt;turn(a,a.time);
      if(a.time>=duration)finish(s,a);
      return;
    }
    if(s.boss||s.ev||s.t<s.chainReady||s.t<s.nextScan||s.wv<3.8||s.py<SAT+305||
      s.en.some(e=>e.wave&&e.y<SAT+340))return;
    s.nextScan=s.t+.18;
    if(!s.target&&s.en.some(e=>e.product&&!e.terminal)&&nearby(s,true))return;
    if(s.t<s.reactReady)return;
    if(s.t>=s.nextGroup){
      invite(s);s.nextGroup=s.t+13.5;
    }else nearby(s,false);
  }
  const {pattern,advance}=ReactionSkills;
  function resize(s,sx,sy){
    const a=s.reaction;if(!a)return;
    a.x*=sx;a.y*=sy;
    for(const p of a.points){p.dx*=sx;p.dy*=sy}
  }
  return {recipes,formula,known,turn,plan,link,pattern,duration,step,shattered,advance,resize};
})();
