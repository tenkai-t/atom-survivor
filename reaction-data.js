// Each token is an enemy, not a laboratory reagent. Duplicate tokens require distinct enemies.
const ReactionBook=(()=>{
  const tiers=[
    ['NORMAL','#95e4ff',200],['RARE','#8dffaf',350],['EPIC','#d7a6ff',600],
    ['CHAIN','#ffda76',1000],['LEGEND','#ff998a',2000]
  ];
  const benefits={
    H2O:'15%でシールド＋1',NaCl:'経験値＋12',CH4:'周囲の通常敵を一掃',
    SiO2:'周囲の敵弾を消去',Fe3O4:'画面内の電子を全回収',CaCO3:'15%で強化を1つ選択'
  };
  const atoms={
    N:['#869dff','青紫の三日月。左右に揺れながら降りてくる。'],
    S:['#ffdf61','黄色の結晶。放射状の弾を距離を取ってかわそう。'],
    Ca:['#ffeadd','白い結晶。装甲があるので早めに狙おう。'],
    K:['#bc91ff','紫の稲妻。高速で降下するので進路を空けよう。'],
    Cu:['#ffa076','銅色の結晶。こちらを狙う弾を横にかわそう。'],
    Si:['#b5ddff','透明な六角形。酸素2体と合わさると水晶になる。'],
    Al:['#d7e7ff','銀色の翼。小刻みに左右に揺れる。'],
    F:['#d4ff61','黄緑の結晶。両側に広がる3方向の弾に注意。']
  };
  const sub=k=>k.replace(/[0-9]/g,n=>'₀₁₂₃₄₅₆₇₈₉'[n]);
  const recipes=[];
  function add(k,name,parts,c,hint,chain=false,out=[k],legend=false){
    const a=parts.split(' '), counts={};
    for(const p of a)counts[p]=(counts[p]||0)+1;
    const tier=legend?4:chain?3:a.length<3?0:a.length===3?1:2;
    const [rank,tint,points]=tiers[tier];
    const format=list=>Object.entries(list).map(([p,n])=>(n>1?n:'')+sub(p)).join(' + ');
    const result={};for(const p of out)result[p]=(result[p]||0)+1;
    const r={id:chain?'chain-'+k:k,k,name,c,parts:a,chain,out,rank,tint,points,hint,
      benefit:benefits[k],label:sub(k),formula:format(counts)+' → '+format(result)};
    recipes.push(r);return r;
  }
  add('NaCl','塩化ナトリウム','Na Cl','#8fffe5','左右に結晶の壁を放つ。中央を抜けよう。');
  add('H2O','水','H H O','#75d4ff','左右に揺れながら水滴を扇状に放つ。弾の間へ。');
  add('CO2','二酸化炭素','C O O','#d09aff','左右に弾が広がる。中央に移動しよう。');
  add('FeO','酸化鉄(II)','Fe O','#ffad6e','装甲を外す瞬間に全周へ発射。通過後に集中攻撃。');
  add('MgO','酸化マグネシウム','Mg O','#ffe6a6','十字と斜めの光弾を交互に放つ。少しずつ横へ。');
  add('HCl','塩化水素','H Cl','#75ffb0','酸の雨が上から降る。縦の弾の列をよけよう。');
  add('CH4','メタン','C H H H H','#88c0ff','足元の予告円から出よう。倒すと半径165内の通常敵を巻き込む。');
  add('H2O2','過酸化水素','H H O O','#94fbff','泡が順番に破裂して小さな弾になる。泡から離れよう。');
  add('FeCl3','塩化鉄(III)','Fe Cl Cl Cl','#ffbe76','3本の光線がゆっくり回る。点線を見て光線の間へ。');
  add('Na2O','酸化ナトリウム','Na Na O','#ffa461','下に突進し、停止時に十字の弾を放つ。');
  add('AgCl','塩化銀','Ag Cl','#d4eaff','白い輪が現れると弾を1発反射する。撃って横へ移動。');
  add('Fe3O4','磁鉄鉱','Fe Fe Fe O O O O','#9db7ff','磁場が自機の弾を引き寄せる。近くから狙おう。');
  add('MgCl2','塩化マグネシウム','Mg Cl Cl','#8eedff','六角形の壁が現れる。3発当てると壁が壊れる。');
  add('PbO','酸化鉛(II)','Pb O','#ffdc66','近くの敵に一時的な装甲を与える。先に倒そう。');
  add('Ag2O','酸化銀','Ag Ag O','#ddeaff','近くの敵を回復する。銀色の光が届く前に倒そう。');
  add('NaBr','臭化ナトリウム','Na Br','#ff916d','3つの残像を作る。HPバーのある本体を狙おう。');
  add('AgBr','臭化銀','Ag Br','#ffde84','弾を当てると光の地雷を残す。赤い円から離れよう。');
  add('CsCl','塩化セシウム','Cs Cl','#cd95ff','結晶が砕け、点線の位置に再び現れる。');
  add('CO','一酸化炭素','C O','#c5d6ea','一時的に透ける。残った輪郭を見てよけよう。');
  add('BrCl','一塩化臭素','Br Cl','#ff9d90','赤と緑の弾が二重らせんを描く。交差点から離れよう。');
  add('SiO2','水晶','Si O O','#bdefff','斜めに屈折する弾を放つ。倒すと半径200内の敵弾が消える。');
  add('CaCO3','真珠','Ca C O O O','#ffcee6','真珠の主成分は炭酸カルシウム。真珠を囲む円形の弾に注意。');
  add('Fe2O3','酸化鉄(III)','Fe Fe O O O','#ff9163','斜めにずれる三角形の弾幕を放つ。');
  add('NH3','アンモニア','N H H H','#92abff','三角形の弾が広がる。少し離れてから隙間へ。');
  add('NO2','二酸化窒素','N O O','#f09670','左右2本の弾列が交差する。外側を通ろう。');
  add('SO2','二酸化硫黄','S O O','#ffde5c','黄色い結晶から両側に揺れる弾が飛ぶ。');
  add('NaF','フッ化ナトリウム','Na F','#c8ff78','中央から外側へ扇状に弾を放つ。');
  add('CaO','酸化カルシウム','Ca O','#c6ecff','装甲をまとって落下し、四方に氷のような弾を放つ。');
  add('KCl','塩化カリウム','K Cl','#d4a0ff','星形に弾を放つ。次の星は少し回転する。');
  add('CuSO4','硫酸銅(II)','Cu S O O O O','#7cbcff','花びらのような4対の弾が広がる。');
  add('H2SO4','硫酸','H H S O O O O','#ff9fc7','赤い円が時間差で現れる。移動を続けよう。');
  add('CaF2','フッ化カルシウム','Ca F F','#ddff69','左右から細い弾列が降りる。真下を抜けよう。');
  add('KOH','水酸化カリウム','K O H','#ddaaff','左右の翼から弧を描く弾を放つ。');
  add('Al2O3','酸化アルミニウム','Al Al O O O','#ff8faf','防壁を壊して、放射弾のすき間へ。');
  add('CuO','酸化銅(II)','Cu O','#ffb983','銅色の結晶から3方向へ速い弾を放つ。');
  const primary=recipes.slice();
  const byKey=Object.fromEntries(primary.map(r=>[r.k,r]));
  function chain(k,parts,name,c,hint,out=[k],legend=false){
    const base=byKey[k];
    const r=add(k,name||base.name,parts,c||base.c,hint||base.hint,true,out,legend);
    if(!base)byKey[k]=r;
    return r;
  }
  chain('H2CO3','H2O CO2','炭酸','#ffb4ef','虹色の泡が時間差で弾ける。泡の近くは避けよう。');
  chain('MgCO3','MgO CO2','炭酸マグネシウム','#97ffd2','白い結晶が壁になる。消えるまで両端を使おう。');
  chain('NaOH','Na2O H2O','水酸化ナトリウム','#75eaff','2体に分かれて危険な円を残す。円の外側へ。',['NaOH','NaOH']);
  chain('CO2','CO O',null,null,'透明な結晶が現れて全方位に発射。');
  chain('Fe3O4','FeO Fe2O3',null,null,'強い磁場が自機の弾を引き寄せる。撃破で電子を全回収。',['Fe3O4'],true);
  chain('H2O','H2O2 H2O2','過酸化水素の分解',null,'水2体と酸素の原子2体に分かれる。水を狙うとシールドのチャンス。',['H2O','H2O','O','O']);
  chain('CaCO3','CaO CO2',null,null,null,['CaCO3'],true);
  chain('H2O2','H2O O');
  chain('H2SO4','SO2 H2O2');
  chain('CuSO4','CuO SO2 O');
  chain('Fe2O3','FeO Fe O O');
  chain('Na2CO3','Na2O CO2','炭酸ナトリウム','#b2ffed','小さな結晶が分裂し、扇形に飛ぶ。');
  chain('HNO3','NO2 NO2 H2O2','硝酸','#ff8994','2体から交互に弾の雨が降る。列のすき間へ。',['HNO3','HNO3']);
  chain('Ca(OH)2','CaO H2O','水酸化カルシウム','#e7eeff','白い結晶から渦巻き状の弾を放つ。');
  chain('NH4Cl','NH3 HCl','塩化アンモニウム','#c0aaff','雪の結晶のように6本の弾が広がる。');
  for(const [k,[c]] of Object.entries(atoms))ET[k]={c};
  for(const r of recipes)ET[r.k]={c:r.c};
  return {recipes,primary,chains:recipes.slice(primary.length),atoms,byKey,benefits,sub};
})();
