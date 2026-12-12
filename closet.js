// The editor owns only a draft. It shares rendering, never the battle simulation.
let closet=null;
function prizeCard(i,fresh=false){
  const owned=i<countPrizes(),left=ends[i]-progress.reached;
  const hint=owned?(fresh?'獲得！':'獲得済み'):'あと'+left+'種';
  return `<button class="prize-card" data-prize="${i}">
    <canvas width="138" height="90" aria-hidden="true"></canvas>
    <span><small>第${i+1}周期　${hint}</small>${i<3?'軌跡':'オーラ'}「${prizeNames[i]}」</span>
    <b>${owned?'':icon('lock')}試着する</b></button>`
}
function bindPrizes(cc,open){
  const s=Skins.equipped(cc);
  for(const b of ov.querySelectorAll('[data-prize]')){
    const i=+b.dataset.prize;
    partArt(b.querySelector('canvas'),cc,s,i<3?'trail':'aura',Skins.rewards[i]);
    b.onclick=()=>open(i)
  }
}
function custom({reward=-1,back=title,cc=SEL.c}={}){
  const before=Skins.equipped(cc);
  const d=closet={cc,before,draft:{...before},back,compare:false,real:false,shield:true,symbol:'H',
    prior:{trail:before.trail,aura:before.aura},path:[],shots:[],time:0,delay:.17,burst:0,turn:0,pen:null,tab:'sets',controller:new AbortController()};
  if(Skins.rewards[reward]){
    d.tab='fx';d.draft[reward<3?'trail':'aura']=Skins.rewards[reward];d.turn=2.3
  }
  screen(`<div class="ward-head">${button('back','<span class="sr">もどる</span>','round','back')}<h2>きせかえ</h2><span>${CH[cc].n}</span></div>
    <div class="showcase">
      <canvas id="pv" aria-label="ドラッグで自機を動かす"></canvas>
      <div class="show-title"><strong id="styleName"></strong><small id="styleHint"></small></div>
      ${button('before','変更前','hold','swap')}
      <div class="view-controls">${button('zoom','拡大')}${button('real','実戦サイズ')}</div>
      ${button('guard','シールド','guard')}${button('symbol','H','sym')}
    </div>
    <div id="wardTabs" class="ward-tabs"></div>
    <div id="parts"></div>
    <div class="ward-bottom">
      <div id="trial" hidden><span role="status"></span>${button('undoTrial','外す')}</div>
      <div id="note" role="status" hidden></div><div class="actions">
      ${button('undo','もとに戻す')}${button('apply','これに決定','primary','check')}</div></div>
    <dialog id="wardDialog" aria-labelledby="diaTitle"></dialog>`,'wardrobe',{
    undoTrial:()=>{
      for(const k of ['aura','trail'])if(Skins.locked(d.draft[k]))d.draft[k]=d.prior[k];
      showParts()
    },
    back:exitWardrobe,undo:()=>{d.draft={...before};showParts()},
    apply:()=>{
      if(!Skins.equip(cc,d.draft)){notice('装備を保存できませんでした');return}
      finishWardrobe()
    },
    zoom:()=>resizePreview(false),real:()=>resizePreview(true),
    guard:()=>{d.shield=!d.shield;syncPreview()},
    symbol:()=>{d.symbol={H:'He',He:'In',In:'H'}[d.symbol];syncPreview()}
  });
  $('before').title='押している間だけ変更前の姿を表示';
  bindDemo(d);showParts();preview(performance.now()/1000);
  if(d.tab==='fx')$('parts').querySelector('[data-id="'+Skins.rewards[reward]+'"]').scrollIntoView({block:'nearest'})
}
function notice(text){
  const note=$('note');note.textContent=text;note.hidden=!text
}
function finishWardrobe(){
  const d=closet;const el=$('wardDialog');if(el.open)el.close();d.controller.abort();closet=null;d.back()
}
function askWardrobe(title,content,yes,run,no='キャンセル'){
  const el=$('wardDialog');
  el.innerHTML=`<h3 id="diaTitle">${title}</h3>${content}
    <div class="dialog-actions">${button('acceptWard',yes,'primary')}${button('cancelWard',no)}</div>`;
  $('acceptWard').onclick=()=>{if(run()!==false&&el.open)el.close()};
  $('cancelWard').onclick=()=>el.close();
  el.showModal();
  // The iOS keyboard resizes the visual viewport independently of the page.
  if(window.visualViewport){
    const fitDialog=()=>{
      const v=visualViewport;
      el.style.top=(v.offsetTop+v.height/2)+'px';
      el.style.maxHeight=Math.max(128,v.height-22)+'px'
    };
    fitDialog();
    visualViewport.addEventListener('resize',fitDialog);
    visualViewport.addEventListener('scroll',fitDialog);
    el.addEventListener('close',()=>{
      visualViewport.removeEventListener('resize',fitDialog);
      visualViewport.removeEventListener('scroll',fitDialog)
    },{once:true})
  }
}
function exitWardrobe(){
  const d=closet;
  if(Skins.equal(d.before,d.draft))return finishWardrobe();
  askWardrobe('試着を終わりますか？','<p>装備は変更前のままになります。</p>','変更を破棄',finishWardrobe,'試着に戻る')
}
function resizePreview(real){
  const d=closet;d.real=real;d.path=[];d.shots=[];d.delay=0;syncPreview()
}
function syncPreview(){
  const d=closet,s=d.compare?d.before:d.draft;
  const key=['trail','aura'].find(k=>Skins.locked(d.draft[k]));
  $('trial').hidden=!key;$('apply').disabled=!!key;
  if(key){
    const i=Skins.rewards.indexOf(d.draft[key]),end=ends[i];
    const msg=$('trial').querySelector('span');
    msg.innerHTML=`${label(end)}に到達すると「${prizeNames[i]}」を解放<wbr><b>（あと${end-progress.reached}種）</b>`
  }
  for(const b of $('parts').querySelectorAll('[data-save]'))b.disabled=!!key;
  $('styleName').textContent=Skins.labelOf(s);
  $('styleHint').textContent=d.compare?'変更前の装備':key?'試着のみ':Skins.equal(d.before,s)?'装備中':'試着中';
  $('symbol').textContent=d.symbol;$('symbol').hidden=s.mark!=='element';
  $('symbol').setAttribute('aria-label','刻印の見本を切り替え　'+d.symbol);
  $('guard').hidden=!d.real;
  for(const [key,v] of Object.entries({zoom:!d.real,real:d.real,before:d.compare,guard:d.shield}))$(key).setAttribute('aria-pressed',v)
}
function choosePart(key,id){
  const d=closet;
  // Only one locked preview at a time. Keep every other edit, including the previous effect.
  if(Skins.locked(id)){
    const other=key==='aura'?'trail':'aura';
    if(Skins.locked(d.draft[other]))d.draft[other]=d.prior[other];
    if(!Skins.locked(d.draft[key]))d.prior[key]=d.draft[key]
  }
  d.draft[key]=id;
  if(key==='trail')d.turn=2.3;
  if(key==='shot'){d.delay=0;d.burst=4}
  showParts()
}
function setCards(d){
  return `<div class="set-grid">${Object.entries(Skins.sets).map(([key,set])=>{
    const s=set.look,accent=Skins.color(s.sub),main=Skins.color(s.main);
    return `<button data-set="${key}" style="--main:${main};--accent:${accent}" aria-pressed="${Skins.equal(s,d.draft)}">
      <canvas width="380" height="184" aria-hidden="true"></canvas>
      <span class="set-title">${set.name}</span>${icon('check')}
    </button>`
  }).join('')}</div>`
}
function swatch(c,cc,s,t,scale=1){
  const w=c.canvas.width,h=c.canvas.height,r=Math.min(h*.242,w*.119)*scale;
  c.clearRect(0,0,w,h);c.save();
  glow(c,w*.52,h*.5,r*3.7,Skins.color(s.main),s.finish==='eclipse'?.1:.24);
  for(let i=1;i<=25;i++)ball(c,(i*.8371%1)*w,(i*i*.4919%1)*h,i%3*.43+.6,'#b6cfff88');
  for(const [x,y] of [[.18,.36],[.79,.68]])glint(c,w*x,h*y,6,Skins.color(s.sub));
  c.translate(w*.5,h*.5);c.scale(r/30,r/30);
  if(s.trail!=='off'){
    const p=Array.from({length:25},(_,i)=>({x:-123+i*5,y:48-i*2+7*Math.sin(i*.26),t:t-(24-i)/39}));
    Skins.tail(c,p,s,t)
  }
  Skins.body(c,0,0,30,t,cc,s);
  c.restore()
}
function renderSetCards(d){
  for(const btn of $('parts').querySelectorAll('[data-set]')){
    const id=btn.dataset.set,s=Skins.sets[id].look;
    const t={star:2.72,frost:1.02,cherry:.61,sun:2.97,neon:.17,dawn:1.37}[id];
    swatch(btn.querySelector('canvas').getContext('2d'),d.cc,s,t);
    btn.onclick=()=>{
      d.draft={...s,base:id};
      d.delay=0;d.burst=2;d.turn=s.trail==='off'?0:2.3;
      syncPreview();notice('');
      for(const el of $('parts').querySelectorAll('[data-set]'))el.setAttribute('aria-pressed',el===btn)
    }
  }
}
function setupTabs(d,items){
  $('wardTabs').innerHTML=Object.entries(items).map(([id,name])=>`<button data-tab="${id}" aria-pressed="${id===d.tab}">${name}</button>`).join('');
  for(const el of $('wardTabs').children)el.onclick=()=>{
    d.tab=el.dataset.tab;$('parts').scrollTop=0;showParts()
  };
}
const partLabels={main:'メインカラー',sub:'サブカラー',finish:'核の質感',orbit:'電子の軌道',mark:'刻印',shot:'通常弾',power:'演出の強さ',aura:'オーラ',trail:'軌跡'};
function samples(key,prizes=false){
  const d=closet,isColor=key==='main'||key==='sub';
  const entries=Object.entries(Skins.parts[key]).filter(([id])=>Skins.rewards.includes(id)===prizes);
  return `<div class="part-grid type-${key}">${entries.map(([id,v])=>{
    const name=isColor?v[0]:v,locked=Skins.locked(id);
    const sample=isColor?`<span class="pigment" style="background:${v[1]}"></span>`:key==='power'?'':'<canvas width="138" height="90" aria-hidden="true"></canvas>';
    const lock=locked?'<i class="lock">'+icon('lock')+'</i>':'';
    return `<button data-part="${key}" data-id="${id}" aria-pressed="${id===d.draft[key]}" aria-label="${partLabels[key]}　${name}${locked?'　試着のみ':''}">${lock}${sample}${name}${icon('check')}</button>`
  }).join('')}</div>`
}
function prizeGrid(){
  return `<section class="part-block prize-grid">
    <div class="spread"><h4>周期のごほうび</h4><small>${countPrizes()} / 7 獲得</small></div>
    <div><span>軌跡</span>${samples('trail',true)}</div>
    <div><span>オーラ</span>${samples('aura',true)}</div>
  </section>`
}
function partGrid(key){
  const d=closet;
  const extra=key==='main'?button('swapColors','色を入れ替え','','swap'):
    key==='shot'?button('burst','試し撃ち','','play'):'';
  return `<section class="part-block"><div class="spread"><h4>${partLabels[key]}</h4>${extra}</div>
    ${samples(key)}
    ${key==='mark'&&d.draft.mark==='element'?'<small>プレビュー左下の記号を押すと H・He・In を切り替えられます。</small>':''}
  </section>`
}
function partArt(canvas,cc,s,key,id){
  const c=canvas.getContext('2d'),item={...s,[key]:id};
  c.save();c.translate(canvas.width/2,canvas.height/2);
  if(id==='off'){
    c.strokeStyle='#889dc3';c.lineWidth=3;c.beginPath();c.moveTo(-13,0);c.lineTo(13,0);c.stroke()
  }else if(key==='shot')Skins.shot(c,0,0,item,3.35);
  else if(key==='trail'){
    const path=Array.from({length:29},(_,i)=>({x:i*3.85-54,y:Math.cos(i*.15)*16,t:2-(28-i)*.023}));
    c.scale(1,1.32);Skins.tail(c,path,item,2);ball(c,53,-8,4.5,'#fff')
  }else if(key==='orbit')Skins.body(c,0,0,18,1.32,cc,{...item,mark:'off',aura:'off'});
  else if(key==='aura'){
    c.scale(.56,.56);Skins.aura(c,item,.5,Skins.color(item.main),Skins.color(item.sub),false)
  }
  else Skins.sampleCore(c,cc,item,key==='mark');
  c.restore()
}
function drawFavorites(d){
  const slots=Skins.favorites(d.cc);
  $('parts').innerHTML=`<div class="shelf-head"><h4>${CH[d.cc].n}のお気に入り</h4><small>${slots.filter(Boolean).length} / 3</small></div>
    <div class="saved-slots">${slots.map((slot,i)=>slot?`
      <div class="saved">
        <button class="load-look" data-slot="${i}"><canvas width="210" height="146" aria-hidden="true"></canvas>
          <span><b>${esc(slot.name)}</b><small>試着する</small></span></button>
        <button data-save="${i}">上書き</button>
        <button data-remove="${i}" aria-label="${i+1}番を削除">${icon('trash')}</button>
      </div>`:`<button class="empty-slot" data-save="${i}"><span>0${i+1}</span>${icon('plus')}この組み合わせを保存</button>`).join('')}</div>
    <small>保存した見た目をタップして試着。装備するときは「これに決定」を押してね。</small>`;
  for(const b of $('parts').querySelectorAll('[data-slot]')){
    const slot=slots[+b.dataset.slot];
    swatch(b.querySelector('canvas').getContext('2d'),d.cc,slot.look,1.46);
    b.onclick=()=>{
      d.draft={...slot.look};d.delay=0;d.turn=1.9;d.burst=2;
      syncPreview();notice('「'+slot.name+'」を試着中')
    }
  }
  function update(i,value){
    if(!Skins.saveFavorite(d.cc,i,value)){
      $('wardDialog').querySelector('[role="status"]').textContent='保存できませんでした';return false
    }
    showParts();notice(value?'「'+value.name+'」を保存しました':'お気に入りから削除しました')
  }
  for(const b of $('parts').querySelectorAll('[data-save]')){
    const i=+b.dataset.save,slot=slots[i];
    b.onclick=()=>{
      const title=slot?'「'+esc(slot.name)+'」を上書き？':'お気に入りに保存';
      askWardrobe(title,`<p>${CH[d.cc].n} ・ ${i+1}番</p><label for="lookName">名前（12文字まで）</label>
        <input id="lookName" maxlength="12" autocomplete="off" enterkeyhint="done" placeholder="名前をつける"><small role="status"></small>`,
        slot?'上書きする':'保存する',()=>{
          const name=$('lookName').value.trim()||'お気に入り '+(i+1);
          return update(i,{name,look:d.draft})
        });
      const name=$('lookName');
      name.value=slot?.name||Skins.labelOf(d.draft).slice(0,12);name.focus();name.select();
      name.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){e.preventDefault();name.blur()}}
    }
  }
  for(const b of $('parts').querySelectorAll('[data-remove]')){
    const i=+b.dataset.remove;
    b.onclick=()=>askWardrobe('「'+esc(slots[i].name)+'」を削除？',
      `<p>${CH[d.cc].n}の${i+1}番を空にします。装備はそのままです。</p><small role="status"></small>`,
      '削除する',()=>update(i,null))
  }
}
function showParts(){
  const d=closet,panel=$('parts'),scroll=panel.scrollTop;
  notice('');
  setupTabs(d,{sets:'セット',body:'本体',shot:'弾',fx:'演出',saved:'お気に入り'});
  if(d.tab==='sets'){panel.innerHTML=setCards(d);renderSetCards(d)}
  else if(d.tab==='saved')drawFavorites(d);
  else{
    const sections={body:['main','sub','finish','orbit','mark'],shot:['shot'],fx:['power','aura','trail']};
    panel.innerHTML=(d.tab==='fx'?prizeGrid():'')+sections[d.tab].map(partGrid).join('');
    for(const b of panel.querySelectorAll('[data-part]')){
      const {part,id}=b.dataset,canvas=b.querySelector('canvas');
      if(canvas)partArt(canvas,d.cc,d.draft,part,id);
      b.onclick=()=>choosePart(part,id)
    }
    bind({swapColors:()=>{
      const s=d.draft;[s.main,s.sub]=[s.sub,s.main];showParts()
    },burst:()=>{d.delay=0;d.burst=5}})
  }
  syncPreview();panel.scrollTop=scroll
}
function bindDemo(d){
  const el=$('pv'),hold=$('before'),signal=d.controller.signal;
  const compare=v=>{if(closet===d&&d.compare!==v){d.compare=v;syncPreview()}};
  hold.onpointerdown=e=>{hold.setPointerCapture(e.pointerId);compare(true)};
  hold.onpointermove=e=>{
    const r=hold.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)compare(false)
  };
  hold.onpointercancel=hold.onpointerup=hold.onlostpointercapture=hold.onblur=()=>compare(false);
  hold.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();compare(true)}};
  hold.onkeyup=()=>compare(false);
  const drag=e=>{
    if(d.pen!==e.pointerId)return;
    const r=el.getBoundingClientRect();d.target=[e.clientX-r.left,e.clientY-r.top]
  };
  el.onpointerdown=e=>{
    if(d.pen!==null)return;
    d.pen=e.pointerId;el.setPointerCapture(e.pointerId);drag(e)
  };
  el.onpointermove=drag;
  el.onpointercancel=el.onpointerup=el.onlostpointercapture=e=>{if(e.pointerId===d.pen)d.pen=null};
  window.addEventListener('blur',()=>{compare(false);d.pen=null},{signal});
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!$('wardDialog').open){e.preventDefault();exitWardrobe()}
  },{signal})
}
function demoSky(w,h){
  const layer=document.createElement('canvas'),c=fit(layer,w,h);
  c.fillStyle='#030b21';c.fillRect(0,0,w,h);
  glow(c,w*.56,h*.47,h,'#2545a5',.38);
  c.save();c.translate(w*.52,h*.51);c.rotate(-.36);c.scale(1,.18);
  glow(c,0,0,w*.9,'#515adf',.28);c.restore();
  for(let i=1;i<115;i++){
    const x=(i*.75837%1)*w,y=(i*i*.15807%1)*h;
    if(i%21===0)glint(c,x,y,2+i%3,'#abbfff');
    else ball(c,x,y,i%4*.2+.32,['#628de8','#bedaef94','#4d6399'][i%3])
  }
  return layer
}
function demoField(c,w,h,t){
  for(let i=0;i<4;i++){
    const x=(i%2?w*.81:w*.12)+13*Math.sin(t+i),y=(i*53+t*42)%(h+22)-8;
    c.save();c.globalAlpha=Math.min(1,Math.max(0,(y-29)/24));
    drawThreat(c,{x,y});
    const u=(i%2?w*.7:w*.28)+5*Math.cos(t+i),v=(i*63+t*65+18)%(h+15);
    c.globalAlpha=Math.min(1,Math.max(0,(v-29)/24));drawElectron(c,u,v);c.restore()
  }
}
function preview(now){
  const d=closet,el=$('pv');if(!d||!el||$('wardDialog').open)return;
  const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;
  if(d.w!==w||d.h!==h){
    d.w=w;d.h=h;d.x=w/2;d.y=h*.45;d.path=[];d.shots=[];
    d.ctx=fit(el,w,h);d.sky=demoSky(w,h)
  }
  const dt=Math.min(.05,Math.max(0,now-(d.last??now)));d.last=now;d.time+=dt;
  d.turn=Math.max(0,d.turn-dt);
  const t=d.time,c=d.ctx,s=d.compare?d.before:d.draft;
  c.drawImage(d.sky,0,0,w,h);

  const rad=d.real?9:Math.min(36,h*.17,w*.114),reach=d.real?24:rad*1.26;
  const wave=d.turn>0?Math.sin(Math.PI*d.turn/2.3):0;
  const swing=d.real?.22:.067;
  const tx=w/2+Math.sin(1.18*t+2*wave)*w*(swing+wave*.16);
  const ty=h*.433+Math.sin(2.36*t+4*wave)*h*(.044+.12*wave);
  const [x,y]=d.pen===null?[tx,ty]:d.target,follow=d.pen===null?1-Math.exp(-dt*6):1;

  const px=d.x;
  const bottom=d.pen===null?h-53-(d.real?26:rad*[1,1.3,1.1,1.5,1.4,1.45][d.cc]):h-reach;
  d.x+=(Math.max(reach,Math.min(w-reach,x))-d.x)*follow;
  d.y+=(Math.max(reach,Math.min(bottom,y))-d.y)*follow;
  d.tilt=(d.tilt||0)*.8+Math.max(-1,Math.min(1,(d.x-px)*.38))*.2;
  Skins.track(d.path,d.x,d.y,t);
  if(d.real){Skins.underlay(c,d.x,d.y,s,t,d.path);demoField(c,w,h,t)}
  else Skins.tail(c,d.path,s,t);
  d.delay-=dt;
  if(d.delay<=0){
    d.shots.push({x:d.x,y:d.y-rad-5});
    d.delay=d.burst>0?.115:.48;if(d.burst>0)d.burst--
  }
  d.shots=d.shots.filter(b=>{
    b.y-=dt*(d.real?325:122);
    Skins.shot(c,b.x,b.y,s,d.real?1:1.46);return b.y>-12
  });
  if(d.real)Skins.pilot(c,d.x,d.y,t,d.cc,s,d.symbol,[12,9,16,12,6,12][d.cc],d.shield?1:0,d.tilt);
  else Skins.body(c,d.x,d.y,rad,t,d.cc,s,d.symbol,false,d.tilt)
}
