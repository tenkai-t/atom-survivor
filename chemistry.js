// Ingredients represent individual game pieces. A formation owns its participants only until it breaks or completes.
const Chemistry=(()=>{
  const recipes=[
    {k:'NaCl',label:'NaCl',name:'塩化ナトリウム',parts:['Na','Cl'],c:'#8fffe5',hint:'左右に結晶の壁を放つ。中央の通り道を抜けよう。'},
    {k:'H2O',label:'H₂O',name:'水',parts:['H','H','O'],c:'#75d4ff',hint:'左右に揺れながら水滴を扇状に放つ。弾の間に入ろう。'},
    {k:'CO2',label:'CO₂',name:'二酸化炭素',parts:['C','O','O'],c:'#d09aff',hint:'左右から弾が広がる。真下にいるとかわしやすい。'},
    {k:'FeO',label:'FeO',name:'酸化鉄(II)',parts:['Fe','O'],c:'#ffad6e',hint:'装甲を外す瞬間に全周へ発射。弾の通過後に集中攻撃しよう。'},
    {k:'MgO',label:'MgO',name:'酸化マグネシウム',parts:['Mg','O'],c:'#ffe6a6',hint:'十字と斜めの光弾を交互に放つ。少しずつ横に動こう。'}
  ];
  for(const r of recipes)ET[r.k]={c:r.c};
  Object.assign(ET,{H:{c:'#60cfff'},O:{c:'#ff7287'}});
  ET.Cl.c='#6de5bd';
  const duration=2.15, logKey='as_compounds_v1';
  const known=new Set(Object.keys(read(logKey,{})).filter(k=>recipes.some(r=>r.k===k)));
  const formula=r=>r.parts.join(' + ')+' → '+r.label;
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
    const {x,y,r,members,time}=a,p=time/duration;
    c.save();
    glow(c,x,y,20+24*p,r.c,.3+.45*p);
    for(const e of members){
      c.strokeStyle=r.c;c.lineWidth=1.65;
      c.beginPath();c.moveTo(e.x,e.y);c.lineTo(x,y);c.stroke();
      const f=(p*4)%1;glint(c,x*f+e.x*(1-f),y*f+e.y*(1-f),3,'#fff');
    }
    Crystals.ring(c,x,y,13,r.c,-Math.PI/2,TAU*p,2.6);
    glint(c,x,y,5+8*p,'#fff');c.restore();
  }
  function begin(s,r,team){
    const x=team.reduce((n,e)=>n+e.x,0)/team.length,y=team.reduce((n,e)=>n+e.y,0)/team.length;
    s.reaction=plan(r,team,x,y);
    for(const e of team)e.linking=true;
    snd(510,.32,'sine',.045,170);
  }
  function release(s){
    const a=s.reaction;
    if(!a)return;
    for(const e of a.members){
      e.linking=false;
      e.bx=e.x-(e.z?Math.sin(s.t*(e.sws||2)+e.ph)*(e.swa||40):0);
    }
    s.reaction=null;s.reactReady=s.t+7;
  }
  function shattered(s,e,nuke){
    if(s.reaction?.members.includes(e)){
      release(s);
      if(!nuke){
        s.stops++;s.score+=50;txt(e.x,e.y-28,'反応阻止 +50','#88ffe9');
        snd(760,.18,'triangle',.06,470);
      }
    }
    if(e.product&&!nuke){
      s.products++;s.score+=200;
      txt(e.x,e.y-28,e.product.label+' 撃破 +200','#ffdc7b');
      snd(980,.35,'sine',.07,580);
    }
  }
  function finish(s,a){
    const {r,x,y,members}=a;
    release(s);
    // No kill events or free drops for consumed atoms.
    s.en=s.en.filter(e=>!members.includes(e));
    const hp=Math.ceil((r.k==='FeO'?7:4)+s.t/30+s.lvl*.36+s.bd*1.2);
    mk(r.k,x,y,31,hp,r.k==='FeO'?48:71,r.k==='H2O');
    const e=s.en.at(-1);
    Object.assign(e,{product:r,cast:1.25,volley:0,ar:r.k==='FeO'?3:0,ph:-s.t*2});
    if(!known.has(r.k)){
      known.add(r.k);write(logKey,Object.fromEntries([...known].map(k=>[k,true])));
    }
    s.rings.push({x,y,R:70,l:.47,m:.47,c:r.c});burst(x,y,19,r.c,110);
    txt(x,y-43,r.label+' 誕生',r.c);snd(660,.38,'sine',.055,680);
  }
  function nearby(s){
    const candidates=s.en.filter(e=>!e.wave&&!e.el&&!e.intro&&!e.product&&e.fz<=0&&
      e.y>SAT+140&&e.y<Math.min(H*.52,s.py-175)&&e.x>50&&e.x<W-50);
    for(const e of candidates){
      for(const r of recipes){
        if(e.k!==r.parts[0])continue;
        const group=[e];
        for(const k of r.parts.slice(1)){
          const other=candidates.find(o=>o.k===k&&!group.includes(o)&&
            group.every(g=>Math.hypot(o.x-g.x,o.y-g.y)<92));
          if(!other)break;
          group.push(other);
        }
        if(group.length===r.parts.length){begin(s,r,group);return true}
      }
    }
    return false;
  }
  function invite(s){
    // Periodic small formations let players learn every combination even before later elements unlock.
    const r=recipes[s.recipeIndex++%recipes.length];
    const x=s.px>=W/2?W*.285:W*.715,y=Math.min(s.py-125,SAT+185);
    const team=r.parts.map((k,i)=>{
      const a=TAU*i/r.parts.length;
      mk(k,x-Math.cos(a)*45,y+Math.sin(a)*45,21,Math.ceil(1.4+s.t/44+s.bd*.5),91,false);
      const e=s.en.at(-1);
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
    if(s.boss||s.t<s.reactReady||s.t<s.nextScan||s.wv<3.8||s.py<SAT+305||
      s.en.some(e=>e.wave&&e.y<SAT+340))return;
    s.nextScan=s.t+.18;
    if(nearby(s))return;
    if(s.t>=s.nextGroup){
      invite(s);s.nextGroup=s.t+13.5;
    }
  }
  function pattern(k,n,shoot){
    const down=Math.PI/2;
    switch(k){
      case 'NaCl':
        for(const side of [-1,1])for(let j=0;j<3;j++)shoot(side*(35+j*16),0,down,126);
        break;
      case 'H2O':
        for(let j=-2;j<=2;j++)shoot(0,9,down+j*.32+(n%2?-.14:.14),130);
        break;
      case 'CO2':
        for(const side of [-1,1])for(let j=0;j<3;j++)shoot(18*side,0,down+side*(.15+.23*j),116);
        break;
      case 'FeO':
        for(let j=0;j<8;j++)shoot(0,0,j*TAU/8+.19,102);
        break;
      case 'MgO':
        for(let j=0;j<4;j++)shoot(0,0,j*down+(n%2)*Math.PI/4,163);
    }
  }
  function advance(e,dt){
    e.cast-=dt;
    if(e.cast>0||e.y>S.py-105)return;
    pattern(e.k,e.volley++,(dx,dy,a,v)=>ebul(e.x+dx,e.y+dy,a,v));
    if(e.k==='FeO')e.ar=0;
    e.cast=e.k==='MgO'?1.15:2.3;
    snd(325,.12,'triangle',.035,-135);
  }
  function resize(s,sx,sy){
    const a=s.reaction;if(!a)return;
    a.x*=sx;a.y*=sy;
    for(const p of a.points){p.dx*=sx;p.dy*=sy}
  }
  return {recipes,formula,known,turn,plan,link,pattern,duration,step,shattered,advance,resize};
})();
