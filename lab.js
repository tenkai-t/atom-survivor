// Course-specific formations, boss pattern and health. Laboratory results stay local to this mode.
const courses=[
  ['plasma','周回する球を当てよう','少しだけ近づいて、球の通り道に敵を入れよう。','Ne',820,2,'#ef83ff'],
  ['prism','光の反射を使いこなそう','左右の壁で反射させて、列の敵をまとめて貫こう。','Ag',3400,3,'#81f5ff'],
  ['cloud','追尾弾で敵を追おう','散らばる敵の間を抜けて、背後の敵も狙おう。','Xe',1500,1,'#72c3ff'],
  ['shat','凍った敵を砕こう','凍結から粉砕までの間は、敵から距離を取ろう。','N',750,4,'#b7e5ff'],
  ['aqua','光の柱で列を一掃しよう','柱が当たる場所を通って、電子を集めよう。','Au',800,5,'#ffad74'],
  ['nova','星の殻で弾を消そう','回る盾を弾に合わせ、爆発が起きるまで守ろう。','He',1600,0,'#ffdc80']
].map(([k,tag,tip,boss,hp,attack,color],idx)=>({
  k,idx,name:FU.find(f=>f.k===k).n,tag,tip,boss,hp,attack,color
}));
const labStats=read('as_laboratory_v1',{});
function courseIcon(c,k,col){
  const g=c.getContext('2d');g.translate(56,56);g.strokeStyle=col;g.lineWidth=3;
  glow(g,0,0,55,col,.22);g.shadowBlur=9;g.shadowColor=col;
  const n={plasma:4,cloud:9,prism:5,shat:6,aqua:3,nova:12}[k];
  for(let i=0;i<n;i++){
    g.save();g.rotate(TAU*i/n+.35);g.beginPath();
    if(k==='plasma'||k==='cloud'){
      g.arc(0,0,33,0,TAU/n);g.lineWidth=1;g.stroke();ball(g,33,0,k==='cloud'?5:10,col);ball(g,33,0,3,'white');
    }else if(k==='shat'){
      g.moveTo(0,0);g.lineTo(43,0);g.moveTo(36,-11);g.lineTo(25,0);g.lineTo(36,11);g.stroke();
    }else if(k==='prism'){
      g.moveTo(0,-43);g.lineTo(26,24);g.lineTo(-12,17);g.stroke();
    }else if(k==='aqua'){
      g.moveTo(0,-46);g.bezierCurveTo(34,-8,-34,-8,0,-46);g.fillStyle=col;g.fill();
    }else{g.moveTo(0,-17);g.lineTo(5,-35-i%2*10);g.lineTo(11,-13);g.stroke()}
    g.restore();
  }
  ball(g,0,0,8,'white');
}
hooks.lab=()=>{
  st='title';
  menu('融合ラボ','3分チャレンジ',`<p>プロトンで好きな融合技を作り、3分以内にボスを倒そう。記録はラボ専用だよ。</p>
  <div class="lablist">${courses.map(l=>`<button data-lab="${l.k}" style="--lc:${l.color}">
    <canvas width="112" height="112"></canvas><span><b>${l.name}</b><small>${l.tag}</small>
    ${labStats[l.k]?'<small class="gold">✓ クリア　最速 '+prettyTime(labStats[l.k])+'</small>':''}</span>${icon('next')}</button>`).join('')}</div>`);
  ov.querySelectorAll('[data-lab]').forEach((b,i)=>{
    const l=courses[i];courseIcon(b.querySelector('canvas'),l.k,l.color);b.onclick=()=>courseIntro(l);
  });
};
const prettyTime=t=>clock(t)+'.'+Math.floor(t*10)%10;
function courseIntro(l){
  const f=FU.find(f=>f.k===l.k);
  menu(l.name,'融合ラボ',`<div class="box center"><canvas id="courseIcon" width="112" height="112"></canvas>
   <h3>${materials(f).map(u=>u.n).join(' ＋ ')}</h3>
   <p>${f.d}</p><p class="gold">${l.tip}</p></div>
   <div class="box"><h3>シールド1枚と素材2つで出発</h3>
   ${pairs([['15秒ごと','素材を1段階強化'],['1分'+(l.k==='plasma'||l.k==='cloud'?'30':'15')+'秒','融合して大技を試そう'],['2分',l.boss+'（'+names[EL.indexOf(l.boss)]+'）登場'],['3分以内','ボスを倒せば成功！']])}</div>
   ${button('try','実験スタート','primary','play')}`,{try:()=>start(l,l.k)},hooks.lab);
  courseIcon($('courseIcon'),l.k,l.color);
}
hooks.prepare=s=>{
  s.cc=0;s.ds=s.dp=0;s.shield=1;s.nextReward=15;s.formation=0;
  for(const u of materials(recipe(s)))s.u[u.k]=1;
  s.evoText=s.lab.tag;s.evoT=2.6
};
function labTick(s){
  if(s.t+1e-8>=s.nextReward&&!s.u[s.lab.k]){
    if(Math.abs(s.t-s.nextReward)<.04)s.t=s.nextReward;
    s.queue.push({kind:'timed',lv:s.lvl,at:s.nextReward});
    s.nextReward+=15;
  }
  if(s.t+1e-8>=117&&!s.announced){
    s.announced=true;warn('まもなくボス登場　'+s.lab.boss,2.6);
  }
}
hooks.timed=s=>{
  const f=recipe(s),options=materials(f).filter(u=>s.u[u.k]<mx(u));
  return options.length?options:[{...f,t:'f'}]
};
hooks.labInfo=s=>s.lab.tip+(s.u[s.lab.k]?'':' 次の素材・融合まで '+Math.max(0,Math.ceil(s.nextReward-s.t))+'秒');
function labPace(s){
  return s.boss?3.4:[1.65,2.65,2.8,2.25,1.95,2.15][s.lab.idx]*(s.t<50?1.1:.88)
}
function labSpawn(s){
  const j=s.formation++,type=s.lab.k;
  const put=(x,y,k='C',v=86,hp=2,vx=0)=>{
    const r=k==='Fe'?21:15;
    mk(k,Math.min(W-r,Math.max(r,x)),y,r,hp,v,false);
    const e=s.en.at(-1);e.vx=vx;e.labUnit=true;
  };
  const t=s.t,wide=t>45,hp=wide?4:2;
  if(s.boss){
    put((j%2?.22:.78)*W,-18,'C',85,3);return;
  }
  switch(type){
    case 'plasma':
      for(const dir of [-1,1])put(s.px+dir*(70+Math.sin(j)*18),-18,'C',94,hp,-dir*3);
      break;
    case 'prism':
      for(let i=0;i<4;i++)put((.125+i*.25)*W,-18-i*12,i%2?'Ag':'C',75,hp);
      break;
    case 'cloud':
      for(let i=0;i<3;i++)put((.17+i*.33)*W,-16-i*30,'Mg',90,hp,(i===1?1:j%2?1:-1)*20);
      break;
    case 'shat':
      for(let i=-1;i<=1;i++)put(W*(j%2?.33:.67)+i*41,-22-Math.abs(i)*18,'Fe',58,wide?7:3);
      break;
    case 'aqua':
      for(let i=0;i<3;i++)put(W*(.22+j%3*.28),-18-i*40,'C',88,hp);
      break;
    case 'nova':
      put(W*(.18+(j*3%5)*.16),-22,'Cl',65,hp);
      const e=s.en.at(-1);e.ss=1.7;e.sI=3.4;
      break;
  }
}
function labBoss(s,dt){
  const l=s.lab;
  if(!s.boss&&s.t+1e-8>=120&&!s.entered){
    s.t=Math.abs(120-s.t)<.04?120:s.t;s.entered=true;
    s.en=[];s.eb=[];s.bl=[];
    s.boss={k:l.boss,c:l.color,x:W/2,y:-55,ty:SAT+165,r:41,hp:l.hp,mh:l.hp,t:0,ph:0,fl:0,cd:2.4};
    warn('BOSS   '+l.boss+'  '+names[EL.indexOf(l.boss)],2);
    snd(210,.45,'sine',.08,-100);
  }
  const b=s.boss;
  if(b){
    b.t+=dt;b.fl=Math.max(0,b.fl-dt);b.y=Math.min(b.ty,b.y+125*dt);
    b.x=W/2+Math.sin(b.t*(l.k==='aqua'?.35:.64))*W*(l.k==='plasma'?.18:.27);
    if(b.y>=b.ty){
      b.cd-=dt;
      if(b.cd<=0){
        b.cd=[2.1,2.25,2.7,2.4,3,2.3][l.attack];
        const dir=Math.atan2(s.py-b.y,s.px-b.x);
        switch(l.attack){
          case 0:case 1:for(let i=0;i<10;i++)ebul(b.x,b.y,i*TAU/10+b.t*.3,92+l.attack*17);break;
          case 2:for(let i=-1;i<=1;i++)ebul(b.x,b.y,dir+i*.5,95);break;
          case 3:for(let i=-2;i<=2;i++)ebul(b.x,b.y,Math.PI/2+i*.24,115);break;
          case 4:s.bl.push({x:s.px,w:34,t:0,tel:1.35,dur:.33});break;
          case 5:for(let i=-1;i<=1;i++)s.eb.push({x:b.x+i*40,y:b.y,vx:0,vy:100,w:3,a:60,ph:i});break;
        }
      }
    }
    for(const q of s.bu){
      if(!q.dead&&Math.hypot(q.x-b.x,q.y-b.y)<b.r+3){
        q.dead=true;hb(s.dmg*(q.dm||1)*(s.bt>0?2:1)*(Math.random()<s.crit?2:1),1);
      }
    }
    if(b.hp<=0&&s.t<=180.000001){s.bd=1;s.boss=null;over('win');return}
    if(Math.hypot(s.px-b.x,s.py-b.y)<b.r+(s.hr||12))hitP('boss');
  }
  if(s.done)return;
  if(s.t+1e-8>=180){s.t=180;over('timeout');return}
  ebStep(dt);
  s.eb=s.eb.filter(q=>!q.dead&&q.x>-16&&q.x<W+16&&q.y<H+16&&q.y>-16)
}
hooks.labEnd=(s,why)=>{
  const k=s.lab.k;
  if(why==='win'&&(!labStats[k]||s.t<labStats[k])){
    s.record=true;labStats[k]=s.t;write('as_laboratory_v1',labStats);
  }
};
hooks.summary=s=>`<small class="gold">${s.record?'最速記録を更新！ ':''}${labStats[s.lab.k]?'最速 '+prettyTime(labStats[s.lab.k]):'ラボ専用記録'}</small>`;
