// Levels and boss clears are independent tracks. An old top-ten run proves a prefix of each.
const ends=[2,10,18,36,54,86,118];
const period=n=>ends.findIndex(end=>n<=end)+1;
const prizeNames=['流星','二重星','オーロラ','星の花','銀河','星の冠','虹の環'];
const progress=read('as_collection_v1',{reached:1,bosses:[]});
const defeated=new Set((Array.isArray(progress.bosses)?progress.bosses:[]).filter(k=>EL.includes(k)));
function storeCollection(){
  write('as_collection_v1',{reached:progress.reached,bosses:[...defeated]})
}
hooks.restore=()=>{
  let max=0,lv=1;
  for(const entry of rank){
    if(Number.isInteger(entry.b))max=Math.max(max,entry.b);
    if(Number.isInteger(entry.l))lv=Math.max(lv,entry.l+1)
  }
  for(const n of [1,3,10,20,30])if(ach[n===1?'ボス撃破':'ボス'+n+'体撃破'])max=Math.max(max,n);
  for(let i=0;i<Math.min(118,max);i++)defeated.add(EL[i]);
  for(let i=0;i<118;i++)if(ach[names[i]+'に到達'])lv=Math.max(lv,i+1);
  progress.reached=numberOf(Math.max(+progress.reached||1,bestLv,lv));
  storeCollection();
};
hooks.boss=k=>{if(!defeated.has(k)){defeated.add(k);storeCollection()}};
hooks.reach=lv=>{
  if(lv<=progress.reached||lv>118)return;
  progress.reached=lv;storeCollection();
  const p=ends.indexOf(lv);
  if(p<0)return;
  S.reward='第'+(p+1)+'周期 完成！ 「'+prizeNames[p]+'」を獲得';
  S.notices.unshift(S.reward);
};
hooks.goal=()=>{
  const n=progress.reached;
  if(n===1)return 'He ヘリウムに進化しよう';
  if(n===118)return '118元素コンプリート！';
  const p=period(n+1);
  return '次は '+label(n+1)+'　・　第'+p+'周期 あと'+(ends[p-1]-n)+'種'
};
const countPrizes=()=>ends.filter(e=>e<=progress.reached).length;
hooks.rewards=opts=>{
  opts.find(a=>a[1]==='tr')[2].push(...prizeNames.slice(0,Math.min(countPrizes(),3)));
  opts.find(a=>a[1]==='au')[2].push(...prizeNames.slice(3,countPrizes()));
};
hooks.rewardHint=()=>`<small class="gold">周期のごほうび　${countPrizes()} / 7　${countPrizes()<7?'次は '+symbol(ends[countPrizes()])+' で「'+prizeNames[countPrizes()]+'」':'すべて獲得！'}</small>`;
hooks.trailColor=(id,t)=>id===6?'#ffed8c':id===7?'#a29aff':id===8?`hsl(${t*155%360},90%,72%)`:null;
function rewardTrail(x,y,id){
  ctx.save();const t=S.t;
  for(let j=0;j<20;j++){
    const col=hooks.trailColor(id,t+j*.047),d=id===6?0:Math.sin(t*7+j*.24)*7;
    ctx.globalAlpha=1-j/20;
    ball(ctx,x+d,y+10+j*2.9,id===6?2:2.6,col);
    if(id===7)ball(ctx,x-d,y+10+j*2.9,2,'#ff9ee4');
  }
  ctx.restore();
}
function rewardAura(c,x,y,t,id,k){
  c.save();c.translate(x,y);c.scale(k,k);
  const n=[6,12,5,16][id-5]||6;
  for(let i=0;i<n;i++){
    const a=t+TAU*i/n,r=id===5?22+Math.cos(t*3)*5:id===6?18+10*(i%3)/2:23;
    const xx=Math.cos(a)*r,yy=Math.sin(a)*(id===6?r*.46:r);
    if(id===7)glint(c,xx,yy,5,'#ffe488');
    else ball(c,xx,yy,id===5?3.6:2,id===5?'#f7acff':id===6?'#ad9bff':`hsl(${i*360/n},90%,70%)`)
  }
  c.restore();
}
const extraRefs={
  Be:['NASA ・ 宇宙望遠鏡の鏡','https://science.nasa.gov/mission/webb/webbs-mirrors/'],
  Ni:['造幣局 ・ 貨幣の資料','https://www.mint.go.jp/media/2025/04/202504_hakubutsukan_goannai.pdf#page=58'],
  Ho:['NIST ・ ホルミウムガラス','https://www.nist.gov/publications/holmium-oxide-glass-wavelengths-standards']
};
const refLink=(text,url)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${text} ↗</a>`;
function sources(n){
  return `<details class="box refs"><summary>参考資料を開く</summary>
    ${refLink('文部科学省「一家に1枚周期表」','https://www.mext.go.jp/stw/series.html')}
    ${refLink('英国王立化学会 ・ '+symbol(n),'https://periodic-table.rsc.org/element/'+n+'/')}
    ${extraRefs[symbol(n)]?refLink(...extraRefs[symbol(n)]):''}
    ${n>=113?refLink('IUPAC ・ 新元素の命名','https://iupac.org/iupac-announces-the-names-of-the-elements-113-115-117-and-118/'):''}
    <small>外部資料の閲覧には通信が必要です。</small></details>`
}
function detail(n,back){
  const k=symbol(n),reached=progress.reached>=n,b=defeated.has(k);
  menu('元素図鑑','第'+period(n)+'周期',`<div class="box center elementView">
    <div class="emblem ${reached?'found':''}"><small>原子番号 ${n}</small><b>${k}</b></div>
    <small>${yomi(n-1)}</small><h2>${names[n-1]}</h2>
    <p>${notes[k]}</p></div>
    <div class="box"><h4>通常モードの記録</h4>${pairs([['自機の進化',reached?'✓ 到達済み':'Lv.'+n+' で到達'],['ボス撃破',b?'★ 撃破済み':'記録なし']])}
    <small>電子を集めて別の元素に進化する仕組みや、技の融合はゲームの中の設定だよ。</small></div>
    <div class="row equal">${button('prev','前の元素','','back')}${button('next','次の元素','','next')}</div>
    ${sources(n)}`,{prev:()=>detail(n===1?118:n-1,back),next:()=>detail(n===118?1:n+1,back)},back);
}
function cell(n,css=''){
  const k=symbol(n),b=defeated.has(k),found=n<=progress.reached;
  return `<button data-element="${n}" aria-label="${n+' '+label(n)+(found?' 到達済み':' 未到達')+(b?' 撃破済み':'')}" class="tile ${found?'found':''}" style="${css}">
    <span>${n}${b?'<em>★</em>':''}</span><b>${k}</b></button>`;
}
function tableCells(){
  let markup='';
  for(let i=1;i<=18;i++)markup+=`<span style="grid-column:${i};grid-row:1">${i}</span>`;
  for(let n=1;n<=118;n++){
    const p=period(n),ll=n>=57&&n<=71,ac=n>=89&&n<=103;
    let col=n-(ends[p-2]||0),row=p+1;
    if(p===1&&n===2)col=18;
    if((p===2||p===3)&&col>=3)col+=10;
    if(ll||ac)row=p+4;
    else if(p>=6&&col>17)col-=14;
    markup+=cell(n,'grid-column:'+col+';grid-row:'+row);
  }
  return `<div class="scrolltable"><div class="periodic">${markup}
    <small style="grid-column:3;grid-row:7">57–71</small><small style="grid-column:3;grid-row:8">89–103</small>
    <small style="grid-column:1/3;grid-row:10">ランタノイド</small><small style="grid-column:1/3;grid-row:11">アクチノイド</small>
  </div></div><small>左右に動かして、元素をタップしよう。</small>`
}
function perPeriod(p){
  const start=(ends[p-2]||0)+1,end=ends[p-1],got=Math.max(0,Math.min(progress.reached,end)-start+1);
  return `<div class="periods">${ends.map((_,i)=>`<button data-period="${i+1}" class="${p===i+1?'on':''}">${i+1}</button>`).join('')}</div>
  <div class="spread"><h3>第${p}周期　${symbol(start)} ～ ${symbol(end)}</h3><small>${got} / ${end-start+1}</small></div>
  <div class="elementGrid">${Array.from({length:end-start+1},(_,i)=>cell(i+start)).join('')}</div>
  <div class="box prize">${icon('trophy')}第${p}周期 ${p<=3?'軌跡':'オーラ'}「${prizeNames[p-1]}」 ${end<=progress.reached?'獲得済み':'まであと'+(end-start+1-got)+'種'}</div>`;
}
function album(mode='list',p=period(progress.reached),scroll=0,offset=0){
  st='title';
  const n=progress.reached,rate=(n*100/118).toFixed(1);
  menu('元素図鑑',rate+'%',`<div class="box">
    <div class="spread"><h3>到達　${n} / 118</h3><small class="gold">★ ボス撃破　${defeated.size} / 118</small></div>
    <progress max="118" value="${n}"></progress><small>${hooks.goal()}</small></div>
    <div class="row equal">${button('periods','周期ごと',mode==='list'?'on':'')}${button('table','周期表',mode==='table'?'on':'')}</div>
    ${mode==='table'?tableCells():perPeriod(p)}
    <div class="legend"><span class="accent">● 到達</span><span>○ 未到達</span><span class="gold">★ ボス撃破</span></div>
    <small>暗いマスもタップで読めるよ。通常モードで進化すると光ります。</small>
    ${button('closet','きせかえを見る','','suit')}`,{periods:()=>album('list',p),table:()=>album('table',p),closet:custom},title,'panel album '+mode+'View');
  ov.querySelectorAll('[data-period]').forEach(b=>b.onclick=()=>album('list',+b.dataset.period));
  const sc=ov.querySelector('.scrolltable');if(sc)sc.scrollLeft=offset;ov.scrollTop=scroll;
  ov.querySelectorAll('[data-element]').forEach(b=>b.onclick=()=>{
    const y=ov.scrollTop,x=sc?.scrollLeft||0;
    detail(+b.dataset.element,()=>album(mode,p,y,x));
  });
}
hooks.album=()=>album();
