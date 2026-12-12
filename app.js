const $=id=>document.getElementById(id);
const num=n=>Number(n).toLocaleString('ja-JP');
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(Math.max(0,t)%60)).padStart(2,'0');
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const write=(key,v)=>{try{localStorage.setItem(key,JSON.stringify(v));return true}catch{return false}};
const prefs={vol:45,flash:true,shake:true,taught:false,...read('as_settings',{})};
function storePrefs(){write('as_settings',prefs)}
const hooks={};
const skinLimit={c:5,bl:7,au:8,tr:8,mk:1,col:5,ac:5};
for(const [k,max] of Object.entries(skinLimit))if(!Number.isInteger(SEL[k])||SEL[k]<0||SEL[k]>max)SEL[k]=0;
if(!Array.isArray(rank))rank=[];
rank=rank.filter(row=>row&&Number.isFinite(row.s)&&Number.isInteger(row.l));
if(!ach||typeof ach!=='object')ach={};
const icons={
 gear:'M10 2h4l.8 2.8 1.6.9 2.8-.6 2 3.5-2 2.1v2.5l2 2.2-2 3.5-2.8-.6-1.6.9L14 22h-4l-.8-2.8-1.6-.9-2.8.6-2-3.5 2-2.2v-2.5l-2-2.1 2-3.5 2.8.6 1.6-.9z M15.4 12a3.4 3.4 0 1 1-6.8 0 3.4 3.4 0 0 1 6.8 0',
 trophy:'M6 3h12v5c0 5-3 8-6 8S6 13 6 8z M6 5H2q0 7 6 7m10-7h4q0 7-6 7m-4 4v5m-4 0h8',
 rank:'M3 20h5v-9H3z M9.5 20h5V5h-5z M16 20h5v-6h-5z',
 suit:'M8 3l-6 4 2.7 5L7 11v10h10V11l2.3 1L22 7l-6-4q-4 6-8 0z',
 lab:'M8 3h8m-6 0v7L3 19q-.6 2 2 2h14q2.6 0 2-2l-7-9V3M7 14h10M10 17h.1m4 1h.1',
 book:'M3 5q5-2 9 1 4-3 9-1v15q-4-2-9 1-4-3-9-1z M12 6v15M6 9h3m6 0h3M6 13h3m6 0h3',
 play:'M7 4L20 12 7 20Z',
 back:'M14 5l-7 7 7 7',next:'M10 6l6 6-6 6',
 swap:'M3 8h17l-4-4M21 16H4l4 4',
 star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
 lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
 check:'M4 12l5 5L20 6',
 edit:'M4 16L16 4a2.83 2.83 0 0 1 4 4L8 20l-5 1z M14 6l4 4',
 home:'M3 11l9-8 9 8m-16-1v11h5v-7h4v7h5V10',
 target:'M12 2v4m0 12v4M2 12h4m12 0h4M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9a3 3 0 1 1 4.4 2.65Q12 12 12 14m0 3v.1'
};
function icon(k){return `<svg aria-hidden="true" viewBox="0 0 24 24" class="ic" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" fill="${k==='play'?'currentColor':'none'}"><path d="${icons[k]}"/></svg>`}
function button(id,txt,kind='',glyph=''){return `<button type="button" id="${id}" class="${kind}">${glyph?icon(glyph):''}${txt}</button>`}
function bind(map){for(const [key,fn] of Object.entries(map))if($(key))$(key).onclick=()=>fn()}
function screen(content,kind='',events={}){
  stopDrag();
  PZ.hidden=true;ov.className=kind;ov.innerHTML=`<section class="shell">${content}</section>`;ov.scrollTop=0;
  cv.hidden=st==='title';sky.classList.toggle('dim',st!=='title'||kind!=='home');
  bind(events);
}
function header(text,sub=''){return `<header>${button('back','<span class="sr">もどる</span>','round','back')}<h2>${text}</h2><span>${sub}</span></header>`}
function menu(text,sub,body,events={},back=title,kind='panel'){
  screen(header(text,sub)+body,kind,{back,...events});
}
function logo(){
 const glyph={
 A:'M0 40L14 0H29L43 40H31L28 31H14L11 40ZM17 22H25L21 9Z',
 T:'M0 0H40V10H26V40H14V10H0Z',
 O:'M7 0H35L42 7V33L35 40H7L0 33V7ZM12 10V30H30V10Z',
 M:'M0 40V0H14L23 17L32 0H46V40H35V16L23 36L11 16V40Z',
 S:'M7 0H38V10H11V15H32L39 22V33L32 40H0V30H27V25H7L0 18V7Z',
 U:'M0 0H12V30H28V0H40V33L33 40H7L0 33Z',
 R:'M0 40V0H34L41 7V22L34 28L43 40H29L21 29H12V40ZM12 10V19H29V10Z',
 V:'M0 0H13L22 28L31 0H44L29 40H15Z',
 I:'M0 0H12V40H0Z'
 };
 function line(word,x,y,k){
   let offset=0;
   return `<g transform="translate(${x} ${y}) skewX(-10) scale(${k})">${[...word].map((char,i)=>{
      const path=`<path transform="translate(${offset} 0)" d="${glyph[char]}"/>`;
      offset+=({I:12,V:44,O:42,M:46,A:43,R:43}[char]||40)+5;return path
   }).join('')}</g>`;
 }
 return `<svg role="img" aria-label="ATOM SURVIVOR" viewBox="0 0 364 114" class="logo" fill-rule="evenodd">
 <defs><linearGradient id="shine" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#b8dcff"/></linearGradient>
 <linearGradient id="ice" x2="0" y2="1"><stop stop-color="#86ffff"/><stop offset=".6" stop-color="#4edefe"/><stop offset="1" stop-color="#589bff"/></linearGradient></defs>
 <g fill="url(#shine)">${line('ATOM',44,3,1.55)}</g>
 <g fill="url(#ice)">${line('SURVIVOR',10,72,1.025)}</g></svg>`
}
const styles=['強化を4つから選べる万能型','敵に近づくほど技が強くなる','シールドが自動で回復','リスクを力に変える高火力型','小さな体でかすりを狙う','レーザーを極める光の使い手'];
function title(){
  st='title';if(!unl(SEL.c))SEL.c=0;
  SEL.sh=SEL.c;const ch=CH[SEL.c];
  const target=hooks.goal();
  screen(`<div class="toprow">
    <div class="record">${icon('trophy')}<div><small>BEST SCORE</small><b>${num(best)}</b></div></div>
    <div class="row">${button('help','<span class="sr">遊び方</span>','round','help')}${button('gear','<span class="sr">設定</span>','round','gear')}</div>
    </div>
    <div class="brand">${logo()}<div class="kicker">アトム・サバイバー</div></div>
    <canvas id="hero" aria-hidden="true"></canvas>
    <button class="pilot" id="chars"><span><b>${ch.n}</b><small>${styles[SEL.c]}</small></span><span>キャラ変更 ${icon('swap')}</span></button>
    <div class="goal">${icon('target')}${target}</div>
    ${button('st','スタート','primary','play')}
    <div class="twins">${hooks.lab?button('lab','融合ラボ','violet','lab'):''}${hooks.album?button('album','元素図鑑','blue','book'):''}</div>
    <nav>${button('skin','きせかえ','','suit')}${button('ach','実績','','trophy')}${button('rank','ランキング','','rank')}</nav>`,'home',
    {st:start,chars:characters,gear:settings,help:help,skin:custom,ach:achv,rank:rankScr,lab:hooks.lab,album:hooks.album});
  animateHero(0);
}
function characters(i=SEL.c){
  st='title';
  const c=CH[i],ok=unl(i);
  const need=c.us?'最高スコア あと '+num(c.us-best)+' 点':'累計ボス あと '+(c.ub-bossTotal)+' 体';
  menu('キャラ変更',CH.filter((_,i)=>unl(i)).length+' / 6',`
    <div class="spread"><small>最高到達　${label(Math.max(bestLv,progress.reached))}</small><small>ボス累計　${num(bossTotal)} 体</small></div><div class="roster">${CH.map((ch,j)=>`<button class="${i===j?'on':''}" data-ch="${j}"><canvas width="120" height="96"></canvas>${ch.n}${!unl(j)?icon('lock'):j===SEL.c?icon('check'):''}</button>`).join('')}</div>
    <div class="box"><h3>${c.n}</h3><p>${styles[i]}</p>
    ${pairs([['初期装備',c.eq],['特性',c.pa],['弱点',c.de],['所持枠',c.sl]])}</div>
    ${ok?button('choose','このキャラを選ぶ','primary'):`<div class="box gold">${need} で解放</div>`}
    <label class="spread">プレイヤー名 ${inputName()}</label>`,{choose:()=>{SEL.sh=SEL.c=i;sv();title()}});
  bindName();ov.querySelectorAll('[data-ch]').forEach((b,j)=>{
    b.onclick=()=>characters(j);atom(b.querySelector('canvas').getContext('2d'),60,48,.47,j+1,j,COLS[j],COLS[j],true)
  });
}
function pairs(p){return '<dl>'+p.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')+'</dl>'}
function inputName(){return '<input id="pn" maxlength="8" aria-label="プレイヤー名" placeholder="GUEST" enterkeyhint="done" autocomplete="off" autocapitalize="off" spellcheck="false">'}
function bindName(){
  const input=$('pn');
  input.value=pname;
  input.oninput=input.onchange=e=>{if(!e.isComposing)rememberName(input.value)};
  input.addEventListener('compositionend',()=>rememberName(input.value));
}
function settings(back=title){
  menu('設定','',`<div class="box">
    <label class="spread">プレイヤー名 ${inputName()}</label>
    <label class="spread">効果音 <output id="val">${prefs.vol}%</output><input id="vol" type="range" min="0" max="100" value="${prefs.vol}"></label>
    ${[['shake','画面の揺れ'],['flash','フラッシュ']].map(([key,t])=>`<label class="spread">${t}<input id="${key}" type="checkbox" ${prefs[key]?'checked':''}></label>`).join('')}
    </div>${button('ok','完了','primary')}`,{ok:back},back);
  bindName();
  $('vol').oninput=e=>{$('val').textContent=(prefs.vol=+e.target.value)+'%';storePrefs()};
  $('vol').onchange=()=>snd(540,.12,'sine',.1);
  for(const k of ['flash','shake'])$(k).onchange=e=>{prefs[k]=e.target.checked;storePrefs()};
}
function help(){
  menu('遊び方','',[
    ['01　ドラッグで移動','指を置いた位置から動かすと自機も移動。弾は自動で上に飛ぶよ。敵や赤いひし形の弾をよけよう。'],
    ['02　黄色い電子で進化','敵を倒すと黄色い電子が落ちるよ。近づいて集めると H（水素）から He（ヘリウム）へ進化！'],
    ['03　技を融合','強化画面で技を集めよう。決まった2つの技を最大まで育てると、次の強化で融合できるよ。'],
    ['04　ボスに挑戦','最初のボスは30秒以上生き残り、1,000点に達すると登場。シールドがないときに当たるとゲームオーバー。ギリギリで敵をかすめると点数アップ！'],
    ['05　融合ラボで練習','好きな技を3分で試そう。ラボは専用の記録に残り、通常モードのキャラ解放やランキングには影響しないよ。'],
    ['06　周期表を集めよう','通常モードで進化した元素は図鑑で光るよ。周期をそろえると、きせかえで使える軌跡やオーラをもらえるよ。']
  ].map(([t,p])=>`<div class="box"><h3>${t}</h3><p>${p}</p></div>`).join('')+button('done','もどる'),{done:title})
}
function achv(){
  const count=AC.filter(a=>ach[a[0]]).length;
  menu('実績',count+' / '+AC.length,`<progress value="${count}" max="${AC.length}"></progress><div class="list">${AC.map(a=>`<div class="item ${ach[a[0]]?'lit':''}">${icon(ach[a[0]]?'trophy':'lock')}<div><b>${a[0]}</b><small>${a[2]}</small></div></div>`).join('')}</div>`);
}
const isGuest=e=>!String(e.n??'').trim()||e.n==='GUEST';
const runInfo=e=>`${CH[e.c]?.n||''} ・ ${symbol(e.l+1)} ・ ボス ${+e.b}体`;
function scoreNameForm(result=false){
  return `<div class="score-name">
    <div class="spread"><label for="pn">${result?'今回の名前':'プレイヤー名'}</label>
      <small id="nameStatus" role="status">8文字まで${result?' ・ 自動保存':''}</small></div>
    <div class="row">${inputName()}${button('saveName',result?'決定':'保存','blue','check')}</div>
  </div>`
}
function bindScoreName(entry,onSaved){
  const input=$('pn'),status=$('nameStatus'),submit=$('saveName');
  // On results, save committed text even if the next tap goes straight to retry.
  // Editing a historical guest run always requires an explicit save.
  input.value=isGuest(entry)?(onSaved?cleanName(pname):''):entry.n;
  function saveName(){
    const error=renameScore(entry,input.value);
    status.textContent=error||'保存しました';
    status.className=error?'gold':'accent';
    return !error
  }
  if(!onSaved){
    input.oninput=input.onchange=e=>{if(!e.isComposing)saveName()};
    input.addEventListener('compositionend',saveName);
  }
  submit.onclick=()=>{
    if(!saveName())return;
    input.value=isGuest(entry)?'':entry.n;
    input.blur();
    onSaved?.()
  };
  input.onkeydown=e=>{
    if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){e.preventDefault();submit.click()}
  };
}
function rankScr(back=title,selected=null){
  menu('ランキング','端末内 TOP 10',rank.length?`<div class="list scores">${rank.map((e,i)=>{
    const current=e===S.rankEntry,edit=isGuest(e)||current;
    return `<div class="score-row ${current||e===selected?'lit':''}">
      <strong>${i+1}</strong><b dir="auto">${esc(e.n||'GUEST')}</b><b>${num(e.s)}</b>
      <small>${runInfo(e)}</small>
      ${edit?`<button class="edit-name" data-edit="${i}">${icon('edit')}<span class="sr">${i+1}位の</span>${isGuest(e)?'名前を入力':'名前を変更'}</button>`:''}
    </div>`
  }).join('')}</div>`:'<p class="center">まだ記録がありません</p>',{},back);
  for(const btn of ov.querySelectorAll('[data-edit]')){
    const i=+btn.dataset.edit,entry=rank[i];
    btn.onclick=()=>{
      const close=()=>rankScr(back,entry);
      menu(isGuest(entry)?'名前を入力':'名前を変更',`${i+1}位`,`
        <div class="center"><div class="score">${num(entry.s)}</div><p>${runInfo(entry)}</p></div>
        ${scoreNameForm()}${button('cancel','キャンセル','plain')}`,{cancel:close},close);
      bindScoreName(entry,close);
      $('pn').focus();$('pn').select()
    }
  }
  if(selected)ov.querySelectorAll('.score-row')[rank.indexOf(selected)]?.scrollIntoView({block:'center'});
}
function custom(){
  const opts=[['メインカラー','col',COLS],['サブカラー','ac',COLS],['刻印','mk',['なし','元素']],['弾','bl',['┃','●','◆','✦','○','‖','▲','✕']],['オーラ','au',['なし','パルス','リング','グロー','きらめき']],['軌跡','tr',['なし','ライン','火花','もや','ひろがり','ながれ']]];
  hooks.rewards?.(opts);
  menu('きせかえ',CH[SEL.c].n,`<canvas id="pv" width="300" height="155"></canvas>
   <div id="options">${opts.map(([t,key,a])=>`<div class="group"><h4>${t}</h4>${a.map((v,i)=>`<button data-key="${key}" data-n="${i}" aria-label="${t} ${v}" aria-pressed="${SEL[key]===i}" ${a===COLS?'style="--dot:'+v+'" class="dot"':''}>${a===COLS?'':v}</button>`).join('')}</div>`).join('')}</div>
   ${hooks.rewardHint?.()||''}${button('ok','完了','primary')}`,{ok:title});
  $('options').onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    SEL[b.dataset.key]=+b.dataset.n;sv();
    for(const opt of $('options').querySelectorAll('[data-key="'+b.dataset.key+'"]'))opt.setAttribute('aria-pressed',opt===b);
  };preview(0);
}
function preview(t){
 const cv=$('pv');if(!cv)return;
 const c=cv.getContext('2d'),pc=COLS[SEL.col],sc=COLS[SEL.ac];
 c.clearRect(0,0,300,155);
 const y=76+Math.sin(t*2)*4;c.save();c.translate(150,y);c.scale(1.55,1.55);
 if(SEL.tr){
   for(let i=0;i<26;i++){const q=(i*7.2+t*43)%50;
     c.globalAlpha=1-q/50;ball(c,SEL.tr===1?0:Math.sin(i*45)*Math.min(q/3,SEL.tr===4?15:5),q+7,1.5,hooks.trailColor?.(SEL.tr,t+q*.02)||pc)}
   c.globalAlpha=1;
 }
 aura(c,0,0,t,pc,sc,1);c.shadowBlur=16;c.shadowColor=pc;c.fillStyle='#fff';c.beginPath();core(c,0,0,10,SEL.sh);c.fill();c.shadowBlur=0;
 c.strokeStyle=sc;c.beginPath();c.ellipse(0,0,19,7,t,0,TAU);c.stroke();mark(c,0,0,10,'H');bdraw(c,0,-23-(t*32%40),pc,SEL.bl);c.restore();
}

// A pick queue keeps simultaneous upgrades separate and preserves the draw while reading the guide.
function evolution(s){
  const bo=BON[s.lvl];let desc='';
  if(bo&&!((s.noSh||s.shield>=5)&&bo[1].includes('シールド')||s.pierce>=6&&bo[1]==='貫通+1')){
    bo[2](s);desc=bo[1];
  }
  if(!s.lab)hooks.reach?.(s.lvl);
  const text=label(s.lvl)+(desc?'　'+desc:'');
  if(pickLv(s.lvl))s.queue.push({kind:'level',lv:s.lvl,desc});
  else{s.score+=50*s.lvl;s.evoText='進化！ '+text;s.evoT=1.65}
  snd(700,.18,'triangle',.06,500)
}
function roll(s){
  if(s.current.kind==='timed')return hooks.timed(s);
  const valid=u=>{
    const n=s.u[u.k]||0;
    if(n>=mx(u)||u.k==='shield'&&s.noSh)return false;
    if(u.t==='x'||n)return true;
    return u.t==='s'?!s.lab&&cnt('s')<slotsS():cnt('p')<slotsP();
  };
  const list=UP.filter(u=>valid(u)&&(!s.lab||u.t!=='s')).sort(()=>Math.random()-.5);
  const ready=s.lab?[]:FU.filter(f=>!s.u[f.k]&&[f.a,f.b].every(k=>s.u[k]>=mx(UPK(k))));
  const f=ready.find(f=>f.k===s.goal)||ready[0];
  if(f)list.unshift({...f,t:'f'});
  const n=s.cc===0?4:3;
  if(list.length<n)list.push(...RW.filter(r=>r.ok(s)).sort(()=>Math.random()-.5));
  return list.slice(0,n);
}
function nextPick(){
  const s=S;
  if(s.done)return;
  if(!s.queue.length){resume();return}
  st='pick';s.current=s.queue.shift();s.cards=roll(s);
  showPick();
}
function showPick(){
  const s=S,r=s.current,elite=r.kind==='elite',timed=r.kind==='timed';
  screen(`<div class="spread"><div><small class="accent">${elite?'エリート撃破':timed?'融合ラボ ・ '+clock(r.at):'進化！　Lv.'+r.lv}</small><h2>${timed?s.lab.name:label(r.lv)}</h2></div>
   <div class="slots">技 ${cnt('s')}/${slotsS()}　パッシブ ${cnt('p')}/${slotsP()}${r.desc?'<small>★ '+r.desc+'</small>':''}</div></div>
   ${hooks.guideBar?.(s)||''}
   <h4>${timed?'素材を育てて融合しよう':'強化を1つ選ぼう'}</h4>
   <div class="cards">${s.cards.map((u,i)=>{
     const lv=(s.u[u.k]||0)+1,fu=u.t==='f',f=FU.find(f=>f.a===u.k||f.b===u.k);
     const tag=hooks.card?.(u,s)||'';
     return `<button data-i="${i}" class="card ${tag?'tagged':''}" style="--tint:${TL[u.t][1]}">
      <span class="symbol">${u.e}</span><span><b><em>[${TL[u.t][0]}]</em> ${u.n} ${fu?'融合する':u.max?'Lv'+lv+'/'+mx(u):''}</b>
      <small>${u.d}</small>${tag||(!f?'':`<small class="minor">＋ ${UPK(f.a===u.k?f.b:f.a).n} → ${f.n}</small>`)}</span></button>`
   }).join('')}</div>${hooks.swapBtn?.()||''}`,'panel picking');
  ov.querySelectorAll('[data-i]').forEach((btn,i)=>btn.onclick=()=>{
    if(st!=='pick'||!btn.isConnected||S.current!==r)return;
    commitPick(s.cards[i]);
  });
  hooks.bindGuide?.(showPick);
}
function commitPick(u){
  const s=S;
  if(!s.current||s.done)return;
  s.current=null;s.cards=null;s.inv=Math.max(1,s.inv);
  if(u.t==='f'){
    return hooks.fuse(u);
  }else if(u.t==='r')u.f(s);
  else if(u.t!=='swap'){s.u[u.k]=(s.u[u.k]||0)+1;u.f(s)}
  snd(600,.15,'triangle',.08,500);nextPick()
}
function pause(){
  if(st!=='play')return;
  st='paused';pauseMenu();
}
function pauseMenu(){
  const s=S,items=UP.filter(u=>s.u[u.k]&&u.t!=='x').map(u=>u.n+' Lv'+s.u[u.k]);
  menu('一時停止',clock(s.t),`${button('rs','再開','primary','play')}
    ${hooks.guideBar?.(s)||''}
    <div class="box"><h3>${s.lab?'融合ラボ ・ '+s.lab.name:CH[s.cc].n}</h3>
    ${s.lab?'<p>'+hooks.labInfo(s)+'</p>':''}
    ${pairs([['元素',label(s.lvl)+'  Lv.'+s.lvl],['経験値',s.xp+' / '+s.need],['攻撃',Math.round(s.dmg*(s.dmgm||1)*10)/10+' × '+s.shots+'発'],['シールド',s.shield],['技・強化',[...items,...fused(s)].join('、')||'なし']])}</div>
    ${button('gear','設定','','gear')}${button('qt','タイトルへ戻る','','home')}`,
    {rs:resume,gear:()=>settings(pauseMenu),qt:()=>menu('プレイを終了','',`<p>今回のプレイを終了しますか？</p>${button('quit','終了してタイトルへ')}${button('cancel','プレイに戻る','primary')}`,{quit:title,cancel:pauseMenu},pauseMenu)},resume);
  hooks.bindGuide?.(pauseMenu);
}
const fused=s=>FU.filter(f=>s.u[f.k]).map(f=>f.n);
function causeText(why){
  return ({
    wave:'炭素の列に接触。次は光るすき間へ移動しよう。',
    shot:'敵の弾に当たった。赤いひし形を横にかわそう。',
    homing:'追尾弾に当たった。大きく弧を描いてよけよう。',
    zone:'危険エリアに入った。赤い円の外へ移動しよう。',
    laser:'レーザーに当たった。赤い帯が見えたら横へ移動しよう。',
    boss:'ボスに接触。動く方向を見て距離を取ろう。',
    meteor:'隕石に当たった。画面上の動きに注目しよう。',
    timeout:'時間切れ。融合したらボスに攻撃を集中させよう。'
  })[why]||((names[EL.indexOf(why)]||'敵')+'に接触。敵の正面から少し横へよけよう。')
}
function over(why){
  const s=S;if(s.done)return;
  s.done=true;s.cause=why;st='dead';stopDrag();PZ.hidden=true;shake=12;flash=.55;
  snd(why==='win'?460:120,.52,'triangle',.1,why==='win'?440:-90);
  burst(s.px,s.py,42,'#7df',300);
  if(s.lab)hooks.labEnd(s,why);
  else{
    s.record=s.score>best;best=Math.max(best,s.score);bestLv=Math.max(bestLv,s.lvl);
    save();s.rk=s.score>0?addRank(s):99
  }
  setTimeout(()=>{if(S===s&&st==='dead')results()},510)
}
function results(){
  const s=S,l=s.lab,a=fused(s),win=s.cause==='win';
  const summ=l?hooks.summary(s):`<small class="gold">${s.record?'自己ベスト更新！':s.rk<10?'端末ランキング '+(s.rk+1)+'位':'BEST　'+num(best)}</small>`;
  screen(`<div class="center"><h4>${l?l.name+' ・ 融合ラボ':'SURVIVAL'}</h4>
    <h1>${win?'LAB CLEAR':s.cause==='timeout'?'TIME UP':'GAME OVER'}</h1>
    <div class="score">${l?clock(s.t):num(s.score)}</div>${summ}
    <p>到達　${label(s.lvl)}　Lv.${s.lvl}</p></div>
    ${s.rankEntry?scoreNameForm(true)+(s.rk>=10?'<small class="center">今回はTOP 10圏外です。名前は次回も使えます。</small>':''):''}
    <div class="box tip">${win?'実験成功！ 同じ融合を通常モードでも狙おう。':causeText(s.cause)}
      ${!l&&s.lvl===1?'<small>He まであと '+Math.max(0,s.need-s.xp)+' 経験値。黄色い電子を集めよう。</small>':''}
      ${!l&&s.reward?'<small class="gold">'+s.reward+'</small>':''}</div>
    ${button('go','もう1回','primary','play')}
    ${l?button('normal','この技を通常モードで狙う','','target'):''}
    <details class="box"><summary>プレイの詳細</summary>${pairs([['生存時間',clock(s.t)],['撃破数',s.kills],['最大コンボ',s.maxc],['かすり',s.graze],['ボス撃破',s.bd+'体'],['完成した融合技',a.join('、')||'なし'],['使用した技',UP.filter(u=>u.t==='s'&&s.u[u.k]).map(u=>u.n).join('、')||'なし'],...(!l?[['最高到達',label(bestLv)],['実績',AC.filter(a=>ach[a[0]]).length+' / '+AC.length]]:[])])}</details>
    <div class="row equal">${l?button('courses','コース選択'):button('hm','キャラ変更')+button('rk','ランキング')+button('sx','Xで投稿')}</div>
    ${button('home','タイトルへ','plain','home')}`,'panel results',{
      go:()=>start(l,s.goal),normal:()=>start(null,l.k),courses:hooks.lab,
      hm:characters,home:title,rk:()=>rankScr(results),sx:shareX
    });
  if(s.rankEntry)bindScoreName(s.rankEntry)
}
function shareX(){
  const t='アトム・サバイバーで '+S.score+' 点！ '+label(S.lvl)+'（Lv'+S.lvl+'）／ボス'+S.bd+'体撃破 #アトムサバイバー';
  window.open('https://twitter.com/intent/tweet?text='+encodeURIComponent(t)+'&url='+encodeURIComponent(location.href),'_blank','noopener,noreferrer')
}
function start(lab=null,goal=''){
  reset();S.lab=lab;S.goal=goal;toast=null;shake=flash=0;
  if(lab)hooks.prepare(S);else applyCh();
  resume();snd(500,.12,'triangle',.07,400)
}
let last=0,pointer=null;
function resume(){
  stopDrag();ov.innerHTML='';ov.className='h';cv.hidden=false;PZ.hidden=false;
  sky.classList.add('dim');st='play';last=performance.now();
  if(document.hidden)pause();
}
function stopDrag(){dr=false;pointer=null}
function resizeField(w,h){
  const sx=W/w,sy=H/h;
  for(const arr of [S.en,S.eb,S.or,S.bu,S.bl,S.zn,S.boss?[S.boss]:[]]){
    for(const obj of arr){obj.x*=sx;if('y' in obj)obj.y*=sy;if('bx' in obj)obj.bx*=sx}
  }
  S.px*=sx;S.py*=sy;tx=S.px;ty=S.py;stopDrag();
}
function loop(n){
  requestAnimationFrame(loop);
  const dt=Math.min(.033,Math.max(0,(n-last)/1000));last=n;
  if(st==='title'){animateHero(n/1000);preview(n/1000);return}
  if(st==='play'){
    upd(dt);
    if(st==='pick')draw();
    if(toast){toast.l-=dt;if(toast.l<=0)toast=null}
    if(!toast&&S.notices.length)toast={s:S.notices.shift(),l:1.7};
  }
  if(st==='dead'&&ov.className==='h'){
    for(const p of S.pa){p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt}
  }
  if(st==='play'||ov.className==='h'||dt===0)draw();
}
function boot(){
  hooks.restore?.();rs();reset();title();
  addEventListener('resize',rs);
  cv.onpointerdown=e=>{
    if(st!=='play'||pointer!==null)return;
    pointer=e.pointerId;cv.setPointerCapture(pointer);pdn(e)
  };
  cv.onpointermove=e=>{if(pointer===e.pointerId&&st==='play')mv(e)};
  cv.onpointercancel=cv.onpointerup=cv.onlostpointercapture=e=>{if(pointer===e.pointerId)stopDrag()};
  PZ.onclick=pause;
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else last=performance.now()});
  addEventListener('pagehide',pause);
  addEventListener('keydown',e=>{if(e.key==='Escape'&&st==='play')pause()});
  last=performance.now();requestAnimationFrame(loop);
}
