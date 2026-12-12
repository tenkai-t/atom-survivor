const PRISM_ANGLES=[-.28,-.21,-.14,-.07,0,.07,.14,.21,.28];
const recipe=s=>FU.find(f=>f.k===s.goal);
const materials=f=>[UPK(f.a),UPK(f.b)];
const need=(f,s)=>materials(f).filter(u=>!s.u[u.k]);
const remaining=(f,s)=>materials(f).reduce((n,u)=>n+Math.max(0,mx(u)-(s.u[u.k]||0)),0);
const full=()=>cnt('s')>=slotsS();
function slotNote(){
  const next=[3,12].find(n=>S.bd<n);
  return next?'あとボス'+(next-S.bd)+'体で技枠＋1':'技枠は最大です';
}
function parts(f,s){
  return materials(f).map(u=>`<span>${u.n} <b>${s.u[u.k]||0}/${mx(u)}</b></span>`).join(' ');
}
function guidance(f,s){
  if(s.u[f.k])return '融合完成！';
  if(!remaining(f,s))return st==='pick'?'融合カードを選ぼう':'次の強化で融合可能';
  if(need(f,s).length>slotsS()-cnt('s'))return '枠不足 ・ '+slotNote();
  return 'あと'+remaining(f,s)+'回強化 → 次の選択で融合';
}
hooks.guideBar=s=>{
  const f=recipe(s);
  if(f&&s.lab)return `<div class="guide fixed"><b>${s.u[f.k]?'融合完成！ '+f.n:guidance(f,s)}</b>${s.u[f.k]?'':'<small>'+parts(f,s)+'</small>'}</div>`;
  return `<button id="guide" class="guide">${icon('target')}<span>${f?'目標　'+f.n+'<small>'+guidance(f,s)+'</small>':'融合ガイド'}${f&&!s.u[f.k]?'<small>'+parts(f,s)+'</small>':''}</span>${icon('next')}</button>`
};
function fusionList(back){
  const s=S;
  const ordered=FU.slice().sort((a,b)=>(b.k===s.goal)-(a.k===s.goal));
  menu('融合ガイド',slotNote(),`<p>狙いたい融合を1つ選ぼう。2つの技が最大になると、次の選択で融合できるよ。</p>
  <div class="recipes">${ordered.map(f=>`<button class="recipe ${f.k===s.goal?'on':''}" data-f="${f.k}">
    <span class="spread"><b>${f.n}</b><em>${s.u[f.k]?'完成済み':f.k===s.goal?'目標を解除':'目標にする'}</em></span>
    <small>${f.d}</small>${s.u[f.k]?'':'<span class="mats">'+parts(f,s)+'</span><small>'+guidance(f,s)+'</small>'}
  </button>`).join('')}</div>${button('close','もどる')}`,{close:back},back);
  ov.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{
    const f=FU.find(f=>f.k===b.dataset.f);
    s.goal=(s.goal===f.k||s.u[f.k])?'':f.k;
    // Only the guaranteed fusion slot may change. The random offers stay exactly the same.
    if(s.cards?.[0]?.t==='f'&&s.goal&&remaining(f,s)===0)s.cards[0]={...f,t:'f'};
    back()
  });
}
hooks.card=(u,s)=>{
  if(u.t==='f')return '<small class="gold">素材2つが1つになり、技枠が1つ空く</small>';
  const f=recipe(s);if(!f||s.u[f.k]||u.t!=='s')return '';
  if([f.a,f.b].includes(u.k))return '<small class="gold">★ 目標の技　'+f.n+' へ</small>';
  const missing=need(f,s);
  if(!s.u[u.k]&&cnt('s')===slotsS()-1&&missing.length){
    return '<small class="risk">この技を取ると '+missing.map(x=>x.n).join('・')+' が入らないよ。'+slotNote()+'</small>'
  }
  return ''
};
function replacements(s){
  const f=recipe(s);
  if(!f||s.lab||s.swapped||s.u[f.k]||!full()||need(f,s).length!==1)return [];
  return UP.filter(u=>u.t==='s'&&s.u[u.k]&&u.k!==f.a&&u.k!==f.b);
}
hooks.swapBtn=()=>replacements(S).length?button('replace','技を入れ替える ・ 残り1回','swap','swap'):'';
hooks.bindGuide=back=>bind({guide:()=>fusionList(back),replace:chooseSwap});
function chooseSwap(){
  const s=S,opts=replacements(s);
  if(!opts.length)return;
  const to=need(recipe(s),s)[0];
  menu('技の入れ替え','残り1回',`<div class="box">今回の強化を使い、選んだ技を <b class="accent">${to.n} Lv1</b> に交換します。手放す技を選んでください。</div>
  ${opts.map(u=>button('lose-'+u.k,u.n+' Lv'+s.u[u.k]+' を手放す')).join('')}${button('cancel','キャンセル')}`,{cancel:showPick},showPick);
  for(const u of opts)$('lose-'+u.k).onclick=()=>menu('入れ替えの確認','',`<div class="box">
    <p>${u.n} Lv${s.u[u.k]} を失います。</p><h3>→ ${to.n} Lv1</h3><p>このプレイでの入れ替えはこれが最後です。</p></div>
    ${button('accept','入れ替える','primary')}${button('cancel','キャンセル')}`,{
      cancel:showPick,accept:()=>{
        if(st!=='pick'||!s.current||!replacements(s).includes(u))return;
        removeSkill(s,u.k);s.u[to.k]=1;s.swapped=true;commitPick({t:'swap'})
      }
    },chooseSwap);
}
function removeSkill(s,key){
  delete s.u[key];delete s.cd[key];
  for(const arr of ['rings','arcs','zn'])s[arr]=s[arr].filter(a=>a.owner!==key);
  const clean={laser:['beam'],refl:['rf'],flame:['f2'],sat:['sa'],ion:['ia'],gamma:['gc']};
  for(const k of clean[key]||[])delete s[k];
  if(key==='sat'||key==='shower')s.bu=s.bu.filter(b=>!b[key==='sat'?'sat':'hm']);
  if(key==='orbit')s.orb=0;
  for(const o of s.boss?[...s.en,s.boss]:s.en){
    if(key==='orbit')delete o.oh;
    if(key==='ion')delete o.ib;
    if(o.fzSource===key)o.fz=0;
  }
}
hooks.fuse=f=>{
  const s=S;
  removeSkill(s,f.a);removeSkill(s,f.b);s.u[f.k]=1;
  // Fire on the first frame after the reveal, then resume the original cooldown.
  for(const k of ['pla','aqua','shat','prism','cloudfire'])if(({pla:'plasma',cloudfire:'cloud'}[k]||k)===f.k)s.cd[k]=0;
  if(f.k==='nova')s.nc=4.5;
  st='fusion';s.fusing=f;
  screen(`<div class="reveal"><h4>F U S I O N</h4><div class="combine"><b>${UPK(f.a).e}</b><b>${UPK(f.b).e}</b></div><h1>${f.n}</h1><p>融合成功　技枠 ＋1</p></div>`,'panel');
  snd(320,.5,'sine',.1,740);
  setTimeout(()=>{if(S===s&&st==='fusion'&&s.fusing===f)endFusion()},1050)
};
function endFusion(){
  const s=S;
  if(st!=='fusion')return;
  s.fusing=null;s.inv=Math.max(2,s.inv);
  burst(s.px,s.py,38,'#bdf6ff',220);
  nextPick()
}
