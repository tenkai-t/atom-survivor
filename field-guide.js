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
  const atoms=Object.keys(tactics);
  let scene=null;
  function open(back,mode='chem',index=0){
    const chem=mode==='chem',r=Chemistry.recipes[index],key=atoms[index];
    const options=chem?Chemistry.recipes.map(q=>q.k):atoms;
    const label=chem?r.name:names[EL.indexOf(key)];
    const art=chem?r.k:key;
    const choices=options.map((k,i)=>{
      const id=Crystals.keys.indexOf(k);
      return `<button data-entry="${i}" aria-pressed="${i===index}" class="${i===index?'on':''}">
        <span style="background-position:${id%5*25}% ${Math.floor(id/5)*25}%"></span>
        ${chem?Chemistry.recipes[i].label:k}${chem&&Chemistry.known.has(k)?'<i aria-label="発見済み"></i>':''}</button>`
    }).join('');
    menu('敵と化学反応',chem?'発見 '+Chemistry.known.size+' / 5':'全17種',`
      <div class="row equal">${button('chemTab','化学反応',chem?'on':'')}${button('atomTab','敵の特徴',chem?'':'on')}</div>
      <div class="box exhibit" style="--gem:${ET[art].c}">
        <div class="spread"><h3>${label}</h3><small>${chem?Chemistry.formula(r):key}</small></div>
        <canvas id="displayCase" width="640" height="320" aria-label="${label}の動き"></canvas>
        <p>${chem?r.hint:tactics[key]}</p>
      </div>
      <div class="specimens">${choices}</div>
      ${chem?`<div class="box">
        <h3>光の線がつながったら</h3>
        <p>合体前に1体倒すと <b class="accent">＋50点</b>。合体を待って化合物を倒せば <b class="gold">＋200点</b>。</p>
        <small>通常モードで合体すると発見済みの印がつきます。表示はゲーム用の組み合わせで、実際の化学反応式とは異なります。</small>
      </div>`:`<small>金の飾りがあるエリートは5方向に発射。通常モードのボスは残りHPが50％と20％になると姿が変わり、点線の方向に弾を放ちます。</small>`}`,
      {chemTab:()=>open(back),atomTab:()=>open(back,'atoms')},back,'panel fieldGuide');
    ov.querySelectorAll('[data-entry]').forEach(b=>b.onclick=()=>open(back,mode,+b.dataset.entry));
    const c=$('displayCase').getContext('2d');
    c.setTransform(2,0,0,2,0,0);
    scene={c,key,recipe:chem?r:null,start:performance.now()/1000};
    paint(scene.start);
  }
  function paint(now){
    if(!scene||!scene.c.canvas.isConnected){scene=null;return}
    const {c,key,recipe:r}=scene,t=Math.max(0,now-scene.start)%5.25;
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
        return {k,x:x-Math.cos(a)*76,y:y+Math.sin(a)*43};
      });
      const a=Chemistry.plan(r,team,x,y);a.time=Math.max(0,t-.53);
      Chemistry.turn(a,a.time);Chemistry.link(c,a);
      for(const e of team){
        const size=31-Math.max(0,a.time-1.12)*11;
        Crystals.sprite(c,e.k,e.x,e.y,size,t);
      }
    }else{
      const offset=r.k==='H2O'?Math.sin(u*2)*28:0;
      glow(c,x+offset,y,81,r.c,.46);
      Crystals.sprite(c,r.k,x+offset,y,49+Math.max(0,1-u*3)*11,t);
      if(u<.55)Crystals.ring(c,x,y,22+u*125,r.c,0,TAU,1.6);
      for(let n=0;n<2;n++){
        const age=u-.46-n*1.14;if(age<0)continue;
        Chemistry.pattern(r.k,n,(dx,dy,a,v)=>{
          c.save();c.translate(x+dx+Math.cos(a)*v*age,y+dy+Math.sin(a)*v*age);c.rotate(Math.PI/4);
          c.fillStyle='#f54570';c.strokeStyle='#ffbbcf';c.fillRect(-4,-4,8,8);c.strokeRect(-4,-4,8,8);c.restore();
        });
      }
    }
  }
  return {open,paint};
})();
