const FieldGuide=(()=>{
  const tactics={
    C:'横一列で現れたら、緑のすき間へ。星が光る弱い個体を狙って道を作ってもいい。',
    Na:'一度減速してから点線に沿って突進。横へ動くとかわしやすい。',
    Fe:'青い輪が出ている間は装甲が2増える。輪が消えてから集中攻撃しよう。',
    U:'倒すと小さな炭素3体に分裂。凍結中に倒せば分裂を防げる。',
    Cl:'狙いをつけて3方向に発射。オレンジの輪が閉じたら横へ。',
    Mg:'出現時の自機の位置へ一直線に降下。進路から少し離れよう。',
    Au:'高速で落ちる金の結晶。倒すと黄色い電子をたくさん落とす。',
    P:'撃破すると爆発して周りの敵にダメージ。密集したところを狙おう。',
    Hg:'形を変えながら左右に大きく蛇行する。切り返す場所を狙おう。',
    Ra:'回転しながら8方向に発射。弾が広がるのを待って間を抜けよう。',
    Ag:'白い輪が出たら最初の1発を反射。撃ったらすぐ横へ移動しよう。',
    Pb:'重い装甲でゆっくり降下。倒すと大量の電子を落とす。',
    Xe:'水色の点線の円が次の移動先。円の真下から離れよう。',
    Br:'2つの追尾弾が曲がって迫る。大きな弧を描いて逃げよう。',
    Cs:'倒した瞬間に12方向へ発射。距離を取ってから倒そう。',
    H:'水色の球。水素2体と酸素1体が集まると水に変わる。',
    O:'赤いリング。水素、炭素、鉄、マグネシウムと反応する。'
  };
  Object.assign(tactics,Object.fromEntries(Object.entries(ReactionBook.atoms).map(([k,v])=>[k,v[1]])));
  const atoms=Object.keys(tactics);
  const {primary,chains,benefits}=ReactionBook;
  const sections={perks:Object.keys(benefits).map(k=>ReactionBook.byKey[k]),normal:primary,chain:chains,atoms};
  let scene=null;
  function open(back,mode='chem',index=0){
    const current=Chemistry.recipes[index];
    const tab=mode==='atoms'?'atoms':current.chain?'chain':current.benefit?'perks':'normal';
    show(back,tab,tab==='atoms'?index:sections[tab].indexOf(current));
  }
  function show(back,tab,index=0){
    const chem=tab!=='atoms',list=sections[tab],entry=list[index];
    const r=chem?entry:null,k=r?.k||entry;
    const page=Math.floor(index/10),pages=Math.ceil(list.length/10);
    const number=Chemistry.known.size+' / '+Chemistry.recipes.length;
    const buttons=list.slice(page*10,page*10+10).map((v,j)=>{
      const i=page*10+j,key=chem?v.k:v,found=chem&&Chemistry.known.has(v.id);
      return `<button data-entry="${i}" aria-pressed="${i===index}" class="${i===index?'on':''}">
        <canvas width="100" height="100" aria-hidden="true"></canvas>
        ${chem?v.label:key}${found?'<i aria-label="発見済み"></i>':''}</button>`;
    }).join('');
    const filters=Object.entries({perks:'恩恵',normal:'通常',chain:'連鎖'}).map(([id,label])=>
      button(id,label+' '+sections[id].length,tab===id?'on':'')).join('');
    menu('敵と化学反応',chem?'発見 '+number:'全'+atoms.length+'種',`
      <div class="row equal">${button('chemTab','化学反応',chem?'on':'')}${button('atomTab','敵の特徴',chem?'':'on')}</div>
      ${chem?'<div class="row equal tabs">'+filters+'</div>':''}
      <div class="box exhibit" style="--gem:${ET[k].c}">
        <div class="spread"><h3>${r?r.name:names[EL.indexOf(k)]}</h3>
          ${r?`<b style="color:${r.tint}">${r.rank}　＋${num(r.points)}</b>`:`<b>${k}</b>`}</div>
        ${r?`<div class="eq" style="color:${r.chain?'#ffda76':'#d6edff'}">${r.formula}</div>`:''}
        <canvas id="displayCase" width="640" height="320" aria-label="${r?r.name:k}の動き"></canvas>
        ${r?.benefit?`<div class="perk">✦ 撃破時　${r.benefit}</div>`:''}
        <p>${r?r.hint:tactics[k]}</p>
      </div>
      <div class="specimens ${tab==='perks'?'perks':''}">${buttons}</div>
      ${pages>1?`<div class="row pagination">${button('prevPage','前へ')}<b>${page+1} / ${pages}</b>${button('nextPage','次へ')}</div>`:''}
      ${chem&&st==='title'?button('aim','この反応を狙ってスタート','primary','play'):''}
      ${chem?`<small>${r.chain?'金色の点線は連鎖反応。':'水色の線は通常反応。'}1体倒して阻止すると＋50点。${r.out.length>1?'表示点は化合物をすべて倒した時の合計。':''}${st==='title'?'画面下側にいると約6秒で選んだ反応が始まります。':''}発見済みの反応には金の印がつきます。組み合わせはゲーム用で、実際の反応式とは異なります。</small>`:
      '<small>金の飾りがあるエリートは5方向に発射。ボスはHPが50％と20％になると姿が変わり、点線の方向に弾を放ちます。</small>'}`,
      {chemTab:()=>show(back,'perks'),atomTab:()=>show(back,'atoms'),
       perks:()=>show(back,'perks'),normal:()=>show(back,'normal'),chain:()=>show(back,'chain'),
       prevPage:()=>show(back,tab,((page+pages-1)%pages)*10),
       nextPage:()=>show(back,tab,((page+1)%pages)*10),
       aim:()=>{if(st==='title'&&r){start();S.target=r}}},back,'panel fieldGuide');
    const cells=[];
    ov.querySelectorAll('[data-entry]').forEach(b=>{
      const i=+b.dataset.entry;
      b.onclick=()=>show(back,tab,i);
      cells.push([b.querySelector('canvas').getContext('2d'),chem?list[i].k:list[i]]);
    });
    const c=$('displayCase').getContext('2d');c.setTransform(2,0,0,2,0,0);
    scene={c,key:k,recipe:r,start:performance.now()/1000,cells};
    paint(scene.start);
  }
  function paint(now){
    if(!scene||!scene.c.canvas.isConnected){scene=null;return}
    const {c,key,recipe:r}=scene,t=Math.max(0,now-scene.start)%5.55;
    if(scene.cells){
      for(const [g,k] of scene.cells){
        g.clearRect(0,0,100,100);Crystals.sprite(g,k,50,50,43,0);
      }
      if(Crystals.loaded())scene.cells=null;
    }
    c.clearRect(0,0,320,160);
    const x=160,y=80;
    if(!r){
      glow(c,x,y,82,ET[key].c,.42);
      Crystals.sprite(c,key,x+Math.sin(3*t)*(key==='Hg'?54:5),y+4*Math.cos(3*t),58,t);
      return;
    }
    const u=t-Chemistry.duration-.53;
    if(u<0){
      const team=r.parts.map((k,i)=>{
        const a=TAU*i/r.parts.length;
        return {k,x:x-Math.cos(a)*74,y:y+Math.sin(a)*46};
      });
      const a=Chemistry.plan(r,team,x,y);a.time=Math.max(0,t-.53);
      Chemistry.turn(a,a.time);Chemistry.link(c,a);
      for(const e of team){
        const size=(team.length>=5?21:29)-Math.max(0,a.time-1.12)*9;
        Crystals.sprite(c,e.k,e.x,e.y,size,t);
      }
    }else{
      const offset=r.k==='H2O'?Math.sin(u*2)*22:0;
      glow(c,x+offset,y,81,r.c,.46);
      if(r.out.length>1){
        r.out.forEach((k,i)=>Crystals.sprite(c,k,x+(i%2?1:-1)*45,y+(i>1?35:r.out.length>2?-26:0),i>1?18:30,t));
      }else{
        const demo={x,y,r:43,k:r.k,product:r,terminal:r.chain,cast:1-u,beamLife:u-1>0?2.45-u:0,wall:3};
        if(['FeCl3','Fe3O4','NaBr','MgCl2','Al2O3'].includes(r.k))ReactionSkills.effects(c,demo,t);
        Crystals.sprite(c,r.k,x+offset,y,47+Math.max(0,1-u*3)*11,t);
      }
      if(u<.55)Crystals.ring(c,x,y,22+u*125,r.chain?'#ffe184':r.c,0,TAU,1.6);
      for(let n=0;n<2;n++){
        const age=u-.46-n*1.14;if(age<0)continue;
        Chemistry.pattern(r.k,n,(dx,dy,a,v,traits={})=>{
          const sway=traits.w?traits.a*(Math.sin(traits.w*age+traits.ph)-Math.sin(traits.ph))/traits.w:0;
          const bend=traits.bend?Math.max(0,age-.62)*(traits.bend*105-Math.cos(a)*v):0;
          c.save();c.translate(x+dx+Math.cos(a)*v*age+sway+bend,y+dy+Math.sin(a)*v*age);c.rotate(Math.PI/4);
          c.fillStyle=traits.tint||'#f54570';c.strokeStyle='#ffbbcf';c.fillRect(-4,-4,8,8);c.strokeRect(-4,-4,8,8);c.restore();
        },r.chain);
      }
    }
  }
  return {open,paint};
})();
