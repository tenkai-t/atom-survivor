const cv=document.getElementById('c'),ctx=cv.getContext('2d'),ov=document.getElementById('ov');
let W,H,SAT=0;
function rs(){
  const D=Math.min(devicePixelRatio||1,2), oldW=W,oldH=H;
  W=Math.min(innerWidth,Math.max(390,Math.min(600,Math.floor(innerHeight*.68))));
  H=innerHeight;PZ.style.right=((innerWidth-W)/2+9)+'px';cv.width=W*D;cv.height=H*D;cv.style.width=W+'px';
  ctx.setTransform(D,0,0,D,0,0);
  const pad=getComputedStyle(document.getElementById('probe'));
  SAT=parseFloat(pad.paddingTop)||0;
  SAB=parseFloat(pad.paddingBottom)||0;
  if(oldW&&S&&(oldW!==W||oldH!==H)) resizeField(oldW,oldH);
  space();
}
let SAB=0;
let best=0,ach={},bossTotal=0,bestLv=1,rank=[],pname='';
try{best=+localStorage.getItem('as_best')||0;ach=JSON.parse(localStorage.getItem('as_ach')||'{}');if(ach['Og到達']){ach['オガネソンに到達']=1;delete ach['Og到達']}bossTotal=+localStorage.getItem('as_bk')||0;bestLv=+localStorage.getItem('as_blv')||1}catch(e){}try{rank=JSON.parse(localStorage.getItem('as_rank')||'[]')||[];pname=localStorage.getItem('as_name')||''}catch(e){}
function save(){try{localStorage.setItem('as_best',best);localStorage.setItem('as_ach',JSON.stringify(ach));localStorage.setItem('as_bk',bossTotal);localStorage.setItem('as_blv',bestLv)}catch(e){}}
const EL=['H','He','Li','Be','B','C','N','O','F','Ne','Na','Mg','Al','Si','P','S','Cl','Ar','K','Ca','Sc','Ti','V','Cr','Mn','Fe','Co','Ni','Cu','Zn','Ga','Ge','As','Se','Br','Kr','Rb','Sr','Y','Zr','Nb','Mo','Tc','Ru','Rh','Pd','Ag','Cd','In','Sn','Sb','Te','I','Xe','Cs','Ba','La','Ce','Pr','Nd','Pm','Sm','Eu','Gd','Tb','Dy','Ho','Er','Tm','Yb','Lu','Hf','Ta','W','Re','Os','Ir','Pt','Au','Hg','Tl','Pb','Bi','Po','At','Rn','Fr','Ra','Ac','Th','Pa','U','Np','Pu','Am','Cm','Bk','Cf','Es','Fm','Md','No','Lr','Rf','Db','Sg','Bh','Hs','Mt','Ds','Rg','Cn','Nh','Fl','Mc','Lv','Ts','Og'];
let ac;
function snd(f,d=.1,t='square',v=.05,s=0){if(!prefs.vol||document.hidden||!window.AudioContext&&!window.webkitAudioContext)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();const n=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type=t;o.frequency.setValueAtTime(f,n);if(s)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+s),n+d);g.gain.setValueAtTime(v*prefs.vol/100,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g);g.connect(ac.destination);o.start();o.stop(n+d)}catch(e){}}
const UP=[
 {k:'rapid',e:'Li',n:'連射',max:5,d:'発射間隔 -15%',f:s=>s.fi*=.85},
 {k:'shots',e:'Ne',n:'マルチショット',max:4,d:'弾が1本増える',f:s=>s.shots++},
 {k:'pierce',e:'W',n:'貫通弾',max:3,d:'弾が敵を1体多く貫通',f:s=>s.pierce++},
 {k:'mag',e:'Nd',n:'ネオジム磁石',max:4,d:'電子を遠くから吸い寄せる',f:s=>s.mag+=45},
 {k:'shield',e:'Ti',n:'チタン装甲',max:3,d:'衝突を1回無効化',f:s=>s.shield++},
 {k:'dmg',e:'Pu',n:'高火力',max:5,d:'弾のダメージ +1',f:s=>s.dmg++},
 {k:'crit',e:'Au',n:'会心',max:3,d:'15%の確率でダメージ2倍',f:s=>s.crit+=.15},
 {k:'heavy',e:'Bi',n:'重元素弾【ハイリスク】',max:2,d:'火力+3／発射間隔が遅くなる',f:s=>{s.dmg+=Math.round(3*(s.hrm||1));s.fi*=1.35}},
 {k:'over',e:'Rn',n:'過熱炉【ハイリスク】',max:2,d:'連射が大幅UP／操作が重くなる',f:s=>{s.fi*=Math.pow(.6,s.hrm||1);s.fs=(s.fs||14)*.7}},
 {k:'giant',e:'Gd',n:'巨大化【ハイリスク】',max:2,d:'貫通+1・火力+1／当たり判定が大きくなる',f:s=>{s.pierce+=Math.round(s.hrm||1);s.dmg+=Math.round(s.hrm||1);s.hr=(s.hr||12)+4}},
 {k:'rad',e:'Ra',n:'放射性崩壊【ハイリスク】',max:1,d:'経験値+2／シールドを全て失う',f:s=>{s.xm=(s.xm||0)+Math.round(2*(s.hrm||1));s.shield=0}},
 {k:'cat',e:'Pt',n:'白金触媒',max:3,d:'電子1個の経験値 +1',f:s=>{}},
 {k:'nuke',e:'U',n:'核分裂',max:3,d:'今すぐ画面の敵を全消去',f:s=>{s.en.slice().forEach(e=>kill(e,true))}},
 {k:'orbit',e:'e⁻',n:'電子軌道',max:4,d:'周回する電子が敵を攻撃(電子+1)',f:s=>{}},
 {k:'laser',e:'He',n:'ヘリウムレーザー',max:3,d:'定期的に縦へ貫通レーザー',f:s=>{}},
 {k:'blast',e:'H₂',n:'水素爆発',max:3,d:'周囲を爆破。ナトリウムに2倍',f:s=>{}},
 {k:'arc',e:'Cu',n:'アーク放電',max:3,d:'敵を渡る雷撃。鉄に2倍',f:s=>{}},
 {k:'freeze',e:'N₂',n:'液体窒素',max:3,d:'敵を凍結。凍ったウランは分裂しない',f:s=>{}},
 {k:'acid',e:'HCl',n:'酸の雨',max:3,d:'酸の雲が敵に継続ダメージ（腐食）',f:s=>{}},
 {k:'flame',e:'O₂',n:'火炎放射',max:3,d:'前方の扇形を焼き続ける近距離技',f:s=>{}},
 {k:'sat',e:'Mo',n:'衛星砲台',max:4,d:'自動で撃つドローンが周回',f:s=>{}},
 {k:'refl',e:'Ag',n:'反射ビーム',max:3,d:'壁で跳ね返るレーザー',f:s=>{}},
 {k:'gamma',e:'γ',n:'ガンマ線バースト',max:3,d:'エネルギーを溜めて、画面全体の敵に割合ダメージ',f:s=>{}},
 {k:'ion',e:'Na⁺',n:'イオンバリア',max:3,d:'周回する盾が敵の弾を消す（触れた敵にもダメージ）',f:s=>{}},
 {k:'shower',e:'β',n:'電子シャワー',max:3,d:'敵を追尾する電子の弾を連射',f:s=>{}}
];
const SKK=['orbit','laser','blast','arc','freeze','acid','flame','sat','refl','gamma','ion','shower'];
UP.forEach(u=>u.t=SKK.includes(u.k)?'s':u.k==='nuke'?'x':'p');
const FU=[{k:'aqua',e:'王水',n:'王水',d:'燃える酸の柱を連続で落とす',a:'acid',b:'flame'},{k:'shat',e:'粉砕',n:'粉砕',d:'全ての敵を凍らせて砕く',a:'freeze',b:'blast'},{k:'plasma',e:'プラズマ',n:'プラズマ球',d:'4つの巨大な球が周回して放電',a:'orbit',b:'arc'},{k:'prism',e:'プリズム',n:'プリズム',get d(){return PRISM_ANGLES.length+'本の反射ビームを放つ'},a:'laser',b:'refl'},{k:'nova',e:'超新星',n:'超新星',d:'回転する星の殻が弾を消し、定期的に画面全体を大爆発させる',a:'gamma',b:'ion'},{k:'cloud',e:'電子雲',n:'電子雲',d:'電子の群れが周回しながら、追尾する電子を連射する',a:'sat',b:'shower'}];
const RW=[{k:'rw_rv',t:'r',e:'Pu',n:'復活',d:'死んだ時に1回だけ復活（1ゲーム1回のみ）',ok:s=>s.revGot<1,f:s=>{s.rev++;s.revGot++}},{k:'rw_bt',t:'r',e:'Cs',n:'短時間ブースト',d:'30秒だけ火力と連射が2倍',ok:s=>true,f:s=>{s.bt=30}},{k:'rw_sc',t:'r',e:'Au',n:'ボーナス得点',d:'+1000点',ok:s=>true,f:s=>{s.score+=1000}}];
const TL={s:['技','#fa6'],p:['パッシブ','#7df'],x:['使い切り','#ccc'],r:['報酬','#5f9'],f:['融合','#f8a']};
const BON={3:['Li','連射UP',s=>s.fi*=.9],6:['C','火力+1',s=>s.dmg++],8:['O','シールド+1',s=>s.shield++],10:['Ne','貫通+1',s=>s.pierce++],12:['Mg','磁力UP',s=>s.mag+=40],16:['S','火力+1',s=>s.dmg++],18:['Ar','連射UP',s=>s.fi*=.9]};
(()=>{const P=[['連射UP',s=>s.fi=Math.max(.07,s.fi*.92)],['火力+1',s=>s.dmg++],['シールド+1',s=>{if(s.shield<5)s.shield++}],['磁力UP',s=>s.mag+=30],['貫通+1',s=>{if(s.pierce<6)s.pierce++}]];for(let l=21,i=0;l<=118;l+=4,i++){const p=P[i%5];BON[l]=[EL[l-1],p[0],p[1]]}})();
const ET={C:{c:'#8f7fd8'},Na:{c:'#f5a742'},Fe:{c:'#9fb4c8'},U:{c:'#7fe36a'},Cl:{c:'#c8e84a'},Mg:{c:'#e8f0ff'},Au:{c:'#ffd23a'},P:{c:'#ff6a5a'},Hg:{c:'#cfd8e8'},Ra:{c:'#7ff0c8'},Ag:{c:'#e0e0f0'},Pb:{c:'#7a7a92'},Xe:{c:'#9ad0ff'},Br:{c:'#d2584a'},Cs:{c:'#f0a0ff'}};
const AC=[['初撃破',s=>s.kills>=1,'敵を1体倒す'],['10コンボ',s=>s.maxc>=10,'10コンボを出す'],['30コンボ',s=>s.maxc>=30,'30コンボを出す'],['50コンボ',s=>s.maxc>=50,'50コンボを出す'],['かすり名人',s=>s.graze>=10,'1回のプレイでかすり10回'],['かすり達人',s=>s.graze>=50,'1回のプレイでかすり50回'],['かすりの神',s=>s.graze>=100,'1回のプレイでかすり100回'],['炭素に到達',s=>s.lvl>=6,'C（炭素）まで進化'],['ネオンに到達',s=>s.lvl>=10,'Ne（ネオン）まで進化'],['カルシウムに到達',s=>s.lvl>=20,'Ca（カルシウム）まで進化'],['鉄に到達',s=>s.lvl>=26,'Fe（鉄）まで進化'],['銀に到達',s=>s.lvl>=47,'Ag（銀）まで進化'],['金に到達',s=>s.lvl>=79,'Au（金）まで進化'],['オガネソンに到達',s=>s.lvl>=118,'Og（オガネソン）まで進化'],['1000点',s=>s.score>=1000,'1000点を取る'],['5000点',s=>s.score>=5000,'5000点を取る'],['10000点',s=>s.score>=10000,'10000点を取る'],['100000点',s=>s.score>=100000,'100000点を取る'],['200000点',s=>s.score>=200000,'200000点を取る'],['300000点',s=>s.score>=300000,'300000点を取る'],['500000点',s=>s.score>=500000,'500000点を取る'],['60秒生存',s=>s.t>=60,'60秒生き残る'],['3分生存',s=>s.t>=180,'3分生き残る'],['10分生存',s=>s.t>=600,'10分生き残る'],['20分生存',s=>s.t>=1200,'20分生き残る'],['ボス撃破',s=>s.bd>=1,'ボスを1体倒す'],['ボス3体撃破',s=>s.bd>=3,'1回のプレイでボス3体'],['ボス10体撃破',s=>s.bd>=10,'1回のプレイでボス10体'],['ボス20体撃破',s=>s.bd>=20,'1回のプレイでボス20体'],['ボス30体撃破',s=>s.bd>=30,'1回のプレイでボス30体'],['エリート撃破',s=>(s.elk||0)>=1,'エリート敵を倒す'],['エリート5体',s=>(s.elk||0)>=5,'1回のプレイでエリート5体'],['エリート10体',s=>(s.elk||0)>=10,'1回のプレイでエリート10体'],['融合',s=>FU.some(f=>s.u[f.k]),'技を融合させる'],['最大強化',s=>UP.some(u=>(s.u[u.k]||0)>=mx(u)),'強化を最大まで育てる'],['ハイリスク',s=>['heavy','over','giant','rad'].some(k=>s.u[k]),'ハイリスク強化を選ぶ'],['復活',s=>s.revUsed,'復活を使う']];
let S,st='title',tx=0,shake=0,flash=0,toast=null;
const stars=Array.from({length:50},()=>({x:Math.random(),y:Math.random(),z:Math.random()*2+.5}));
function reset(){S={t:0,score:0,kills:0,combo:0,maxc:0,cT:0,graze:0,lvl:1,xp:0,need:10,px:W/2,py:H-130-SAB,fi:.42,fT:0,shots:1,pierce:0,mag:50,shield:0,dmg:1,inv:0,en:[],bu:[],or:[],pa:[],fl:[],sp:.5,wv:12,bi:0,bd:0,boss:null,eb:[],bl:[],lb:0,u:{},crit:0,cd:{},orb:0,beam:null,arcs:[],rings:[],zn:[],mgT:0,rf:null,bomb:0,bombGot:0,rev:0,revGot:0,bt:0,shT:0,nvT:0,pq:0,queue:[],notices:[],waveCount:0,openCount:0,done:false};tx=W/2;ty=H-130-SAB}
function burst(x,y,n,c,sp=160){for(let i=0;i<n && S.pa.length<360;i++){const a=Math.random()*6.28,v=Math.random()*sp;S.pa.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.5+Math.random()*.4,c})}}
function txt(x,y,s,c){if(S.fl.length<35)S.fl.push({x,y,s,c,l:.8})}
function mk(k,x,y,r,hp,vy,z){S.en.push({k,x,y,r,hp,mh:hp,vy,z,ph:Math.random()*6,bx:x,g:false,fz:0})}
function spawn(){const s=S;
  if(s.openCount<5){
    const j=s.openCount++, x=Math.min(W-18,Math.max(18,s.px+[0,7,-10,5,-3][j]));
    mk('C',x,j===0?Math.min(s.py*.37,190):-17,17,1,105,false);
    s.en[s.en.length-1].intro=true;
    return;
  }
  if(s.lab){labSpawn(s);return}
  const pool=['C','C','C'];if(s.t>8)pool.push('Na','Mg');if(s.t>16)pool.push('Fe','Au');if(s.t>26)pool.push('Cl','P');if(s.t>36)pool.push('U');if(s.bd>=1)pool.push('Hg');if(s.bd>=2)pool.push('Ra');if(s.bd>=3)pool.push('Ag');if(s.bd>=4)pool.push('Pb');if(s.bd>=5)pool.push('Xe');if(s.bd>=6)pool.push('Br');if(s.bd>=7)pool.push('Cs');const k=pool[Math.floor(Math.random()*pool.length)];let r=14+Math.random()*18,hp=Math.ceil(r/24+s.t/18),vy=Math.min(260,70+Math.random()*60+s.t*1.5),z=Math.random()<.2;if(k==='Na'){r=12+Math.random()*6;hp=Math.ceil(hp*.6);vy*=1.5;z=true}if(k==='Fe'){r=24+Math.random()*10;hp=hp*2+2;vy*=.7;z=false}if(k==='U'){r=20+Math.random()*8;hp++;z=false}if(k==='Hg'){r=16;hp=Math.ceil(hp*1.3);z=true}if(k==='Ra'){r=20;z=false}if(k==='Ag'){r=20;hp=hp*2;vy*=.9;z=false}if(k==='Pb'){r=30+Math.random()*8;hp=hp*3+3;vy*=.5;z=false}if(k==='Xe'){r=15;hp=Math.ceil(hp*.9);z=false}if(k==='Br'){r=17;z=false}if(k==='Cs'){r=22;hp=hp+2;z=false}if(k==='Au'){r=11;hp=2;vy*=1.8;z=false}if(k==='Cl'){r=18;hp=Math.ceil(hp*1.2);vy*=.8;z=false}if(k==='P'){r=18+Math.random()*6;z=false}if(k==='Mg'){r=14;hp=Math.ceil(hp*.8);vy*=1.3;z=false}hp=Math.ceil(hp*(1+s.bd*.1+(s.lvl-1)*.07));vy=Math.min(330,vy*(1+Math.min(s.bd,40)*.012));mk(k,r+Math.random()*(W-2*r),-r,r,hp,vy,z);const e=s.en[s.en.length-1];if(k==='Mg')e.vx=(s.px-e.x)*e.vy/(s.py+40);if(k==='Hg'){e.swa=90;e.sws=3}if(k==='Ra')e.rg=2;if(k==='Xe')e.bk=1.2;if(k==='Br')e.hm=2.2;if(k==='Cl')e.sf=1.5;{const hd=['Fe','Ag','Pb','Cs','Cl'].includes(k);e.ar=Math.floor((s.bd+(hd?3:0))/3)+(hd?1:0)}if(s.t>12&&k!=='Cl'&&k!=='Ra'&&k!=='Br'&&Math.random()<Math.min(.65,.22+s.bd*.03)){e.ss=1+Math.random()*2;e.sI=Math.max(1.8,3.6-s.bd*.05)}}
function hurt(e,d,w){if(e.dead)return;if(w&&e.k===w){d*=2;txt(e.x,e.y-e.r,'弱点!','#f8a')}if(S.cc===1)d*=1+.5*Math.max(0,1-Math.hypot(e.x-S.px,e.y-S.py)/260);e.hp-=d;if(e.hp<=0)kill(e)}
function skills(dt){const s=S,u=s.u;for(const e of s.en)if(e.fz>0)e.fz-=dt;
 if(s.beam){s.beam.l-=dt;if(s.beam.l<=0)s.beam=null}
 for(const a of s.rings)a.l-=dt;s.rings=s.rings.filter(a=>a.l>0);for(const a of s.arcs)a.l-=dt;s.arcs=s.arcs.filter(a=>a.l>0);
 if(u.orbit){const n=u.orbit+1;s.orb+=dt*4;for(let i=0;i<n;i++){const a=s.orb+i*6.283/n,ox=s.px+Math.cos(a)*48,oy=s.py+Math.sin(a)*48;if(s.boss&&Math.hypot(s.boss.x-ox,s.boss.y-oy)<s.boss.r+7&&(!s.boss.oh||s.t-s.boss.oh>.4)){s.boss.oh=s.t;hb(1+u.orbit)}for(const e of s.en.slice()){if(Math.hypot(e.x-ox,e.y-oy)<e.r+7&&(!e.oh||s.t-e.oh>.4)){e.oh=s.t;burst(ox,oy,3,'#9ef',80);snd(500,.03,'sine',.02);hurt(e,1+u.orbit)}}}}
 const cd=(k,t,f)=>{s.cd[k]=(s.cd[k]??t)-dt*(s.cdf||1);if(s.cd[k]<=0){s.cd[k]=t;f()}};
 if(u.laser)cd('laser',7-u.laser*.9,()=>{const w=24+u.laser*14;s.beam={x:s.px,w,l:.35};snd(1500,.3,'sawtooth',.06,-1200);shake=Math.max(shake,5);if(s.boss&&Math.abs(s.boss.x-s.px)<w/2+s.boss.r)hb(8+u.laser*4);for(const e of s.en.slice())if(Math.abs(e.x-s.px)<w/2+e.r)hurt(e,4+u.laser*3)});
 if(u.blast)cd('blast',6-u.blast*.9,()=>{const R=70+u.blast*35;s.rings.push({owner:"blast",x:s.px,y:s.py,R,l:.4,m:.4,c:'#fa6'});snd(120,.3,'sawtooth',.1,-60);shake=Math.max(shake,8);if(s.boss&&Math.hypot(s.boss.x-s.px,s.boss.y-s.py)<R+s.boss.r)hb(6+u.blast*3);for(const e of s.en.slice())if(Math.hypot(e.x-s.px,e.y-s.py)<R+e.r)hurt(e,3+u.blast*2,'Na')});
 if(u.arc)cd('arc',5-u.arc*.7,()=>{let cur={x:s.px,y:s.py};const hit=new Set(),pts=[[cur.x,cur.y]];for(let i=0;i<2+u.arc*2;i++){let b=null,bd=300;for(const e of s.en){if(hit.has(e))continue;const d=Math.hypot(e.x-cur.x,e.y-cur.y);if(d<bd){bd=d;b=e}}if(!b)break;hit.add(b);pts.push([b.x,b.y]);cur=b}if(!hit.size)return;s.arcs.push({owner:"arc",p:pts,l:.3});snd(900,.15,'sawtooth',.05,300);hit.forEach(e=>hurt(e,3+u.arc*2,'Fe'))});
 if(u.freeze)cd('freeze',8-u.freeze*1.2,()=>{const t=1.2+u.freeze*.8;for(const e of s.en){e.fz=t;e.fzSource="freeze"};s.rings.push({owner:"freeze",x:s.px,y:s.py,R:Math.max(W,H),l:.5,m:.5,c:'#8cf'});snd(300,.4,'sine',.08,600)})}
function drawE(e){const c=ET[e.k].c,f=e.fz>0,n={U:8,Fe:6,Na:5,Cl:6,Mg:3,Au:4,P:9,Hg:10,Ra:12,Ag:5,Pb:4,Xe:3,Br:7,Cs:11}[e.k]||7;ctx.save();ctx.translate(e.x,e.y);ctx.rotate(S.t*(e.k==='Na'?3:.6)+e.ph);const g=ctx.createRadialGradient(-e.r*.3,-e.r*.3,e.r*.1,0,0,e.r);g.addColorStop(0,f?'#dff':c);g.addColorStop(.35,f?'#8cf':c);g.addColorStop(1,'#1a1530');ctx.fillStyle=g;ctx.strokeStyle=f?'#cff':c;ctx.lineWidth=2;ctx.shadowColor=c;ctx.shadowBlur='UAuP'.includes(e.k)?14:6;ctx.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n,r=i%2?e.r*({U:.75,Mg:.45,P:.6,Au:.65,Xe:.5,Cs:.55,Ra:.7}[e.k]||.9):e.r*(e.k==='U'?1.1:1);ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();ctx.fillStyle='#fff';ctx.font='bold '+Math.max(11,e.r*.7)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=2.8;ctx.strokeStyle='#090f31a8';ctx.strokeText(e.k,e.x,e.y+1);ctx.fillText(e.k,e.x,e.y+1);if(e.mh>1){ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(e.x-e.r,e.y+e.r+4,e.r*2,4);ctx.fillStyle=c;ctx.fillRect(e.x-e.r,e.y+e.r+4,e.r*2*Math.max(0,e.hp)/e.mh,4)}if(e.ar)drawArmor(e);if(e.el){ctx.strokeStyle='#fd4';ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,e.r+6,0,6.28);ctx.stroke()}}
function bx(b){return W/2+Math.sin(b.t*(.8+S.bi*.1))*(W/2-b.r-10)}
function ebul(x,y,a,v){if(S.eb.length>350)return;S.eb.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v})}
const TRIP=(()=>{const a=[];for(let i=0;i<11;i++)for(let j=i+1;j<11;j++)for(let k=j+1;k<11;k++)a.push([i,j,k]);const h=p=>((p[0]*7+p[1]*13+p[2]*29+1)*2654435761)%1009;return a.sort((x,y)=>h(x)-h(y))})();
const PAIRS=(()=>{const a=[];for(let i=0;i<11;i++)for(let j=i+1;j<11;j++)a.push([i,j]);const h=p=>((p[0]*7+p[1]*13+1)*2654435761)%997;return a.sort((x,y)=>h(x)-h(y))})();
function mkRec(i){let a=i*977+31;const R=()=>{a=a+1831565813|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const ids=i<11?[i]:i<66?PAIRS[i-11]:TRIP[i-66];
 return{mv:(i%5===4&&i>=4)?4:Math.floor(R()*4),ms:.7+R()*.8,mods:ids.map(t=>({t,c:1+R()*1.5,n:Math.floor(R()*10),rt:.7+R()*.9,v:.8+R()*.45,a:R()*6.28,d:R()<.5?1:-1,x:R()}))}}
function bossMove(b,dt){const s=S,r=b.rec,m=r.mv,A=W/2-b.r-10;if(b.y<b.ty-2&&!b.dm){b.x=W/2;return}
 if(m===0)b.x=W/2+Math.sin(b.t*.8*r.ms)*A;
 else if(m===1)b.x=W/2+Math.sin(b.t*.9*r.ms)*A*Math.cos(b.t*.37);
 else if(m===2)b.x+=(Math.max(b.r,Math.min(W-b.r,s.px))-b.x)*Math.min(1,dt*.9*r.ms);
 else if(m===3){b.tp=(b.tp===undefined?2.5:b.tp)-dt;if(b.tp<=0){b.tp=3.2;b.fl=.25;b.x=b.r+Math.random()*(W-2*b.r);snd(700,.2,'sine',.06,-400)}}
 else{if(!b.dm){b.x=W/2+Math.sin(b.t*.6)*A;b.dc=(b.dc===undefined?3:b.dc)-dt;if(b.dc<=0){b.dm=1;b.dt=.8;b.lx=s.px}}
  else if(b.dm===1){b.dt-=dt;b.fl=.05;b.x+=(b.lx-b.x)*Math.min(1,dt*8);if(b.dt<=0)b.dm=2}
  else if(b.dm===2){b.y+=560*dt;if(b.y>=s.py-110){b.dm=3;shake=Math.max(shake,12);snd(90,.3,'sawtooth',.1,-40);for(let i=0;i<10;i++)ebul(b.x,b.y,i*.628,170)}}
  else{b.y-=220*dt;b.x+=(W/2+Math.sin(b.t*.6)*A-b.x)*Math.min(1,dt*4);if(b.y<=b.ty){b.y=b.ty;b.dm=0;b.dc=3}}}}
function bossAtk(b,dt){const s=S;if(b.y<b.ty-2||b.dm)return;b.ph+=dt;const py=b.y+b.r*.5,a0=Math.atan2(s.py-b.y,s.px-b.x),v0=135+Math.min(s.bi,40)*2.5;
 for(const m of b.rec.mods){m.c-=dt;if(m.c>0)continue;const v=v0*m.v,t=m.t;
  if(t===0){m.c=.11/m.rt;if(b.ph%5<3.2){m.a+=.4*m.d;const k=1+m.n%3;for(let i=0;i<k;i++)ebul(b.x,py,m.a+i*6.283/k,v)}}
  else if(t===1){m.c=1.6/m.rt;const n=8+m.n*2,o=Math.random()*6.28;for(let i=0;i<n;i++)ebul(b.x,py,o+i*6.283/n,v*.85);snd(200,.15,'square',.05,-60)}
  else if(t===2){m.c=1.1/m.rt;const n=3+m.n%5;for(let i=0;i<n;i++)ebul(b.x,py,a0+(i-(n-1)/2)*.22,v*1.15);snd(260,.08,'square',.04,-100)}
  else if(t===3){m.c=2/m.rt;const n=8+m.n%3,g=Math.floor(Math.random()*(n-2));for(let i=0;i<n;i++)if(i!==g&&i!==g+1)s.eb.push({x:(i+.5)*W/n,y:py,vx:0,vy:v*.8});snd(220,.15,'square',.04,-80)}
  else if(t===4){m.c=.28/m.rt;s.eb.push({x:Math.random()*W,y:-10,vx:0,vy:v*(.9+Math.random()*.4)})}
  else if(t===5){m.c=.7/m.rt;for(let i=-1;i<=1;i++)s.eb.push({x:b.x+i*34,y:py,vx:0,vy:v*.75,w:3+m.x*3,a:80+m.x*60,ph:i})}
  else if(t===6){m.c=2.8/m.rt;const k=1+m.n%3;for(let i=0;i<k;i++){const a=a0+(i-(k-1)/2)*.6;s.eb.push({x:b.x,y:py,vx:Math.cos(a)*95*m.v,vy:Math.sin(a)*95*m.v,h:1.6})}}
  else if(t===7){m.c=1.5/m.rt;const a=a0+(Math.random()-.5)*1.2;s.eb.push({x:b.x,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v,sp:.9+m.x*.5,sn:6+m.n})}
  else if(t===8){m.c=3.2/m.rt;const k=1+(m.n%3>1?1:0);for(let i=0;i<k;i++)s.bl.push({x:i?Math.random()*W:s.px,w:26+m.x*20,t:0,tel:.9,dur:.35});snd(120,.5,'sine',.06,300)}
  else if(t===9){m.c=.9/m.rt;const a=Math.random()*6.28;s.eb.push({x:b.x,y:py,vx:Math.cos(a)*60,vy:Math.sin(a)*60+20,g:1.1})}
  else{m.c=1.4/m.rt;const sd=Math.random()<.5?1:-1,y0=b.y+60+Math.random()*Math.max(40,s.py-b.y-190);for(let i=0;i<3;i++)s.eb.push({x:sd>0?-8:W+8,y:y0+i*46,vx:sd*v*1.1,vy:0})}m.c/=1+Math.min(.6,s.bi*.006)}}
function ebStep(dt){const s=S;for(const q of s.eb.slice()){if(s.done)return;if(q.dead)continue;q.t=(q.t||0)+dt;
 if(q.w)q.x+=Math.cos(q.t*q.w+q.ph)*q.a*dt;
 if(q.h&&q.t<4.5){const d=Math.atan2(s.py-q.y,s.px-q.x),c=Math.atan2(q.vy,q.vx);let df=d-c;df=Math.atan2(Math.sin(df),Math.cos(df));const n=c+Math.max(-q.h*dt,Math.min(q.h*dt,df)),sp=Math.hypot(q.vx,q.vy);q.vx=Math.cos(n)*sp;q.vy=Math.sin(n)*sp}
 if(q.g!==undefined&&!q.go&&q.t>q.g){q.go=1;const a=Math.atan2(s.py-q.y,s.px-q.x);q.vx=Math.cos(a)*190;q.vy=Math.sin(a)*190}
 if(q.sp!==undefined&&q.t>q.sp){q.dead=true;for(let i=0;i<q.sn;i++)ebul(q.x,q.y,i*6.283/q.sn+q.t,110);continue}
 q.x+=q.vx*dt;q.y+=q.vy*dt;if(Math.hypot(q.x-s.px,q.y-s.py)<(s.hr||12)+(q.m?6:0)){q.dead=true;hitP(q.m?'meteor':q.h?'homing':'shot')}}
 for(const L of s.bl){L.t+=dt;if(L.t>L.tel&&L.t<L.tel+L.dur&&Math.abs(s.px-L.x)<L.w/2+(s.hr||12))hitP('laser')}s.bl=s.bl.filter(L=>L.t<L.tel+L.dur)}
const PZ=document.getElementById('pz');
function behave(e,dt){const s=S;if(e.fz>0)return;
 if(e.ss!==undefined){e.ss-=dt;if(e.ss<=0&&e.y>30&&e.y<s.py-100){e.ss=e.sI;const n=1+(s.bd>=5?1:0)+(s.bd>=15?1:0),a=Math.atan2(s.py-e.y,s.px-e.x);for(let i=0;i<n;i++)ebul(e.x,e.y,a+(i-(n-1)/2)*.28,115+Math.min(s.bd,30)*2)}}
 if(e.elf!==undefined){e.elf-=dt;if(e.elf<=0&&e.y>0&&e.y<s.py-100){e.elf=2.2;const a=Math.atan2(s.py-e.y,s.px-e.x);for(let i=-2;i<=2;i++)ebul(e.x,e.y,a+i*.25,130)}}
 if(e.rg!==undefined){e.rg-=dt;if(e.rg<=0&&e.y>20&&e.y<s.py-120){e.rg=2.6;for(let i=0;i<8;i++)ebul(e.x,e.y,i*.785+s.t,105)}}
 if(e.bk!==undefined){e.bk-=dt;if(e.bk<=0){e.bk=1.6;e.x=Math.max(e.r,Math.min(W-e.r,e.x+(Math.random()-.5)*160));e.bx=e.x;burst(e.x,e.y,6,'#aef',90)}}
 if(e.hm!==undefined){e.hm-=dt;if(e.hm<=0&&e.y>20&&e.y<s.py-140){e.hm=2.8;const a=Math.atan2(s.py-e.y,s.px-e.x);for(const o of[-.25,.25])s.eb.push({x:e.x,y:e.y,vx:Math.cos(a+o)*90,vy:Math.sin(a+o)*90,h:1.2})}}}
function hitP(cause){const s=S;if(st!=='play'||s.inv>0)return;saveP(null,cause)}
function saveP(e,cause){const s=S;if(s.done||st!=="play"||e?.dead)return false;if(s.shield>0){s.shield--;s.inv=1.2;if(e)kill(e,true);shake=10;txt(s.px,s.py-30,'BLOCK','#7df');snd(200,.2,'triangle',.1,-100);if(s.cc===2)counter();return true}
  if(s.rev>0){s.rev--;s.revUsed=1;clr(2.5,'REVIVE!');return true}
 over(e?.wave?"wave":e?.k||cause);return false}
function clr(inv,t){const s=S;s.inv=inv;shake=18;flash=.8;s.eb=[];s.bl=[];s.en.slice().forEach(e=>kill(e,true));if(s.boss)hb(s.boss.mh*.12);s.rings.push({x:s.px,y:s.py,R:Math.max(W,H),l:.6,m:.6,c:'#fff'});txt(s.px,s.py-40,t,'#fe5');snd(160,.5,'sawtooth',.12,-100)}
function sd(ax,ay,bx,by,x,y){const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy||1;let t=((x-ax)*dx+(y-ay)*dy)/l;t=Math.max(0,Math.min(1,t));return Math.hypot(ax+dx*t-x,ay+dy*t-y)}
function near(s,x,y){let b=null,bd=1e9;for(const e of s.en){const d=Math.hypot(e.x-x,e.y-y);if(d<bd){bd=d;b=e}}if(s.boss&&Math.hypot(s.boss.x-x,s.boss.y-y)<bd)b=s.boss;return b}
function chainArc(n,d){const s=S;let cur={x:s.px,y:s.py};const hit=new Set(),pts=[[cur.x,cur.y]];for(let i=0;i<n;i++){let b=null,bd=320;for(const e of s.en){if(hit.has(e))continue;const q=Math.hypot(e.x-cur.x,e.y-cur.y);if(q<bd){bd=q;b=e}}if(!b)break;hit.add(b);pts.push([b.x,b.y]);cur=b}if(!hit.size)return;s.arcs.push({p:pts,l:.3});snd(900,.15,'sawtooth',.05,300);hit.forEach(e=>hurt(e,d))}
const GL=(()=>{try{const c=document.createElement('canvas').getContext('2d');c.font='16px system-ui';return Math.abs(c.measureText('\u26E8').width-c.measureText('\uFFFF').width)>.01}catch(e){return false}})();
function drawArmor(e){const x=e.x,y=e.y-e.r-11;ctx.save();ctx.textBaseline='middle';ctx.font='bold 14px system-ui';ctx.lineJoin='round';
 if(GL){ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.65)';const t='\u26E8'+e.ar;ctx.strokeText(t,x,y);ctx.fillStyle='#8cf';ctx.fillText(t,x,y)}
 else{const ax=x-9;ctx.strokeStyle='#8cf';ctx.fillStyle='rgba(20,40,80,.8)';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(ax-6,y-7);ctx.lineTo(ax+6,y-7);ctx.lineTo(ax+6,y+1);ctx.quadraticCurveTo(ax+6,y+7,ax,y+9);ctx.quadraticCurveTo(ax-6,y+7,ax-6,y+1);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(ax,y-4);ctx.lineTo(ax,y+4);ctx.moveTo(ax-3,y);ctx.lineTo(ax+3,y);ctx.stroke();ctx.textAlign='left';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.65)';ctx.strokeText(e.ar,ax+9,y+1);ctx.fillStyle='#8cf';ctx.fillText(e.ar,ax+9,y+1)}
 ctx.restore()}
function satB(b){ctx.save();ctx.translate(b.x,b.y);ctx.rotate(Math.atan2(b.vy,b.vx)+1.5708);ctx.fillStyle='#9f9';ctx.fillRect(-2,-7,4,12);ctx.restore()}
function beam(a0,nb,d,bd){const s=S;let x=s.px,y=s.py,dx=Math.cos(a0),dy=Math.sin(a0);const pts=[[x,y]];for(let k=0;k<=nb;k++){const tw=dx>0?(W-x)/dx:dx<0?(0-x)/dx:1e9,tt=dy<0?(0-y)/dy:1e9,t=Math.min(tw,tt),nx=x+dx*t,ny=y+dy*t;pts.push([nx,ny]);if(t===tt||k===nb)break;dx=-dx;x=nx;y=ny}for(let i=1;i<pts.length;i++){const A=pts[i-1],B=pts[i];for(const e of s.en.slice())if(sd(A[0],A[1],B[0],B[1],e.x,e.y)<e.r+6)hurt(e,d);if(s.boss&&sd(A[0],A[1],B[0],B[1],s.boss.x,s.boss.y)<s.boss.r+6)hb(bd)}return pts}
function counter(){const s=S,R=210,d=8+s.dmg*3+s.bd*2;s.rings.push({x:s.px,y:s.py,R,l:.5,m:.5,c:'#7df'});shake=Math.max(shake,12);s.eb=s.eb.filter(q=>Math.hypot(q.x-s.px,q.y-s.py)>R);for(const e of s.en.slice())if(Math.hypot(e.x-s.px,e.y-s.py)<R+e.r)hurt(e,d);if(s.boss&&Math.hypot(s.boss.x-s.px,s.boss.y-s.py)<R+s.boss.r)hb(d*1.5+s.boss.mh*.02,1)}
function gammaBurst(pct,flat,bp,bf,clr){const s=S;flash=Math.max(flash,.45);shake=Math.max(shake,clr?16:9);snd(clr?80:140,.5,'sawtooth',.12,-50);s.rings.push({x:s.px,y:s.py,R:Math.max(W,H),l:.5,m:.5,c:clr?'#fd6':'#cfc'});if(clr)s.eb=[];for(const e of s.en.slice())hurt(e,flat+e.mh*pct);if(s.boss)hb(s.boss.mh*bp+bf)}
function elB(b){ctx.save();ctx.fillStyle='#9ef';ctx.shadowColor='#9ef';ctx.shadowBlur=8;ctx.beginPath();ctx.arc(b.x,b.y,3.5,0,6.28);ctx.fill();ctx.restore()}
function elite(){const s=S,k=['Fe','Cl','Hg','Ag','P'][Math.floor(Math.random()*5)],r=34,hp=Math.ceil((14+s.t/6)*(1+s.bd*.12+(s.lvl-1)*.05));mk(k,r+Math.random()*(W-2*r),-r,r,hp,55,false);const e=s.en[s.en.length-1];e.el=1;e.ar=1+Math.floor(s.bd/3);e.elf=1.5;txt(W/2,SAT+130,'ELITE!','#fd4');snd(300,.3,'sawtooth',.08,200)}
function skills2(dt){const s=S,u=s.u,my=Math.max(SAT+110,s.py-170);
 const cd=(k,t,f)=>{s.cd[k]=(s.cd[k]??t)-dt*(s.cdf||1);if(s.cd[k]<=0){s.cd[k]=t;f()}};
 if(s.bt>0)s.bt-=dt;if(s.noSh&&s.shield>0)s.shield=0;if(s.cc===2){if(s.shield<4){s.rgT=(s.rgT||0)+dt;if(s.rgT>=25){s.rgT=0;s.shield++;txt(s.px,s.py-40,'シールド再生','#7df');snd(520,.2,'triangle',.07,300)}}else s.rgT=0}if(s.rf2){for(const r of s.rf2)r.l-=dt;s.rf2=s.rf2.filter(r=>r.l>0)}
 if(s.rf){s.rf.l-=dt;if(s.rf.l<=0)s.rf=null}
 for(const z of s.zn){z.l-=dt;if(z.dn){if(z.w>0)z.w-=dt;else if(Math.hypot(z.x-s.px,z.y-s.py)<z.R)hitP('zone');continue}z.tk-=dt;if(z.tk<=0){z.tk=z.iv;for(const e of s.en.slice())if(Math.abs(e.x-z.x)<z.R+e.r&&e.y>z.y-20)hurt(e,z.d);if(s.boss&&Math.abs(s.boss.x-z.x)<z.R+s.boss.r)hb(z.d*1.2)}}
 s.zn=s.zn.filter(z=>z.l>0);
 const rt=()=>s.en.length?s.en[Math.floor(Math.random()*s.en.length)].x:60+Math.random()*(W-120);
 if(u.acid)cd('acid',6.5-u.acid*.9,()=>{s.zn.push({owner:'acid',x:rt(),y:SAT+120,R:60+u.acid*14,l:5,tk:0,iv:.5,d:1+u.acid*1.5,c:'#8f4'})});
 if(u.aqua)cd('aqua',2.5,()=>{s.zn.push({owner:'aqua',x:rt(),y:SAT+120,R:125,l:5,tk:0,iv:.25,d:5.0,c:'#f84'})});
 const pull=f=>{for(const e of s.en){e.x+=(s.px-e.x)*f*.6;e.y+=(my-e.y)*f;e.bx=e.x}};
 if(u.flame){s.f2=(s.f2||0)-dt;if(s.f2<=0){s.f2=.2;const R=110+u.flame*22,A=.5+u.flame*.05;for(const e of s.en.slice()){const dx=e.x-s.px,dy=e.y-s.py;if(Math.hypot(dx,dy)<R+e.r&&dy<0&&Math.abs(Math.atan2(dx,-dy))<A)hurt(e,.7+u.flame*.6)}const b=s.boss;if(b){const dx=b.x-s.px,dy=b.y-s.py;if(Math.hypot(dx,dy)<R+b.r&&dy<0&&Math.abs(Math.atan2(dx,-dy))<A+.1)hb(.8+u.flame*.7)}}}
 if(u.sat){const n=u.sat;s.sa=(s.sa||0)+dt*1.8;cd('sat',Math.max(.3,.7-u.sat*.1),()=>{for(let i=0;i<n;i++){const a=s.sa+i*6.283/n,x=s.px+Math.cos(a)*62,y=s.py+Math.sin(a)*62,t=near(s,x,y),g=t?Math.atan2(t.y-y,t.x-x):-1.5708;s.bu.push({x,y,vx:Math.cos(g)*560,vy:Math.sin(g)*560,p:0,h:null,dm:.45,sat:1})}snd(760,.02,'square',.01,-200)})}
 if(u.refl)cd('refl',6-u.refl*.7,()=>{const a0=-1.5708+(Math.random()-.5)*1.4;let x=s.px,y=s.py,dx=Math.cos(a0),dy=Math.sin(a0);const pts=[[x,y]];for(let k=0;k<=1+u.refl;k++){const tw=dx>0?(W-x)/dx:dx<0?(0-x)/dx:1e9,tt=dy<0?(0-y)/dy:1e9,t=Math.min(tw,tt),nx=x+dx*t,ny=y+dy*t;pts.push([nx,ny]);if(t===tt||k===1+u.refl)break;dx=-dx;x=nx;y=ny}s.rf={p:pts,l:.4};snd(1300,.25,'sawtooth',.06,-900);shake=Math.max(shake,4);for(let i=1;i<pts.length;i++){const A=pts[i-1],B=pts[i];for(const e of s.en.slice())if(sd(A[0],A[1],B[0],B[1],e.x,e.y)<e.r+6)hurt(e,3+u.refl*2);if(s.boss&&sd(A[0],A[1],B[0],B[1],s.boss.x,s.boss.y)<s.boss.r+6)hb(5+u.refl*3)}});
 if(u.shat)cd('shat',5.5,()=>{for(const e of s.en){e.fz=2.4;e.fzSource="shat"};s.shT=2.2;s.rings.push({x:s.px,y:s.py,R:Math.max(W,H),l:.5,m:.5,c:'#8cf'});snd(300,.4,'sine',.08,600)});
 if(s.shT>0){s.shT-=dt;if(s.shT<=0){s.rings.push({x:s.px,y:s.py,R:300,l:.5,m:.5,c:'#fff'});shake=Math.max(shake,12);snd(110,.5,'sawtooth',.12,-60);for(const e of s.en.slice())if(e.fz>0)hurt(e,e.mh*.6+15);if(s.boss)hb(s.boss.mh*.05+15)}}
 if(u.plasma){s.pl=(s.pl||0)+dt*3;const pm=s.cc===1?1.3:1;for(let i=0;i<4;i++){const a=s.pl+i*1.571,ox=s.px+Math.cos(a)*82,oy=s.py+Math.sin(a)*82;for(const e of s.en.slice())if(Math.hypot(e.x-ox,e.y-oy)<e.r+14&&(!e.ph2||s.t-e.ph2>.3)){e.ph2=s.t;burst(ox,oy,3,'#f8f',90);hurt(e,24.3*pm)}if(s.boss&&Math.hypot(s.boss.x-ox,s.boss.y-oy)<s.boss.r+14&&(!s.boss.ph2||s.t-s.boss.ph2>.3)){s.boss.ph2=s.t;hb(12.15*pm)}}cd('pla',2,()=>chainArc(7,29.16*pm))}
 if(u.cloud){s.cl=(s.cl||0)+dt*3.2;for(let i=0;i<8;i++){const a=s.cl+i*.785,ox=s.px+Math.cos(a)*66,oy=s.py+Math.sin(a)*66;for(const e of s.en.slice())if(Math.hypot(e.x-ox,e.y-oy)<e.r+10&&(!e.ph3||s.t-e.ph3>.25)){e.ph3=s.t;burst(ox,oy,2,'#9ef',80);hurt(e,8)}if(s.boss&&Math.hypot(s.boss.x-ox,s.boss.y-oy)<s.boss.r+10&&(!s.boss.ph3||s.t-s.boss.ph3>.25)){s.boss.ph3=s.t;hb(5)}}cd('cloudfire',.3,()=>{for(let i=0;i<8;i++){const a=s.cl+i*.785;s.bu.push({x:s.px+Math.cos(a)*66,y:s.py+Math.sin(a)*66,vx:Math.cos(a)*300,vy:Math.sin(a)*300,p:0,h:null,dm:.7,hm:1,lf:3})}})}
 if(u.prism)cd('prism',2,()=>{const pb=s.cc===5?1.3:1,tg=s.boss||near(s,s.px,s.py);let ba=tg?Math.atan2(tg.y-s.py,tg.x-s.px):-1.5708;ba=Math.max(-2.8,Math.min(-.34,ba));s.rf2=[];for(const da of PRISM_ANGLES)s.rf2.push({p:beam(ba+da,4,37.0*pb,48.1*pb),l:.4});snd(1100,.3,'sawtooth',.07,-700);shake=Math.max(shake,5)});
 if(u.gamma){const T=9-u.gamma*1.2;s.gc=(s.gc||0)+dt;if(s.gc>=T){s.gc=0;gammaBurst(.12+.04*u.gamma,6+4*u.gamma,.02+.01*u.gamma,6,false)}}
 if(u.nova){s.nc=(s.nc||0)+dt;if(s.nc>=4.5){s.nc=0;gammaBurst(.55,30,.1,40,true)}}
 if(u.ion||u.nova){const nv=!!u.nova,n=nv?6:1+u.ion,R=nv?58:46+u.ion*2,w=nv?.62:.7;s.ia=(s.ia||0)+dt*(nv?3.2:2.2);
  for(const q of s.eb){const dx=q.x-s.px,dy=q.y-s.py;if(Math.abs(Math.hypot(dx,dy)-R)<12){const ang=Math.atan2(dy,dx);for(let i=0;i<n;i++){let df=ang-(s.ia+i*6.283/n);df=Math.atan2(Math.sin(df),Math.cos(df));if(Math.abs(df)<w/2){q.dead=true;burst(q.x,q.y,2,'#9cf',60);break}}}}
  for(const e of s.en.slice()){const dx=e.x-s.px,dy=e.y-s.py;if(Math.abs(Math.hypot(dx,dy)-R)<e.r+8&&(!e.ib||s.t-e.ib>.4)){const ang=Math.atan2(dy,dx);for(let i=0;i<n;i++){let df=ang-(s.ia+i*6.283/n);df=Math.atan2(Math.sin(df),Math.cos(df));if(Math.abs(df)<w/2+.2){e.ib=s.t;hurt(e,nv?8:2+u.ion*1.5);break}}}}}
 if(u.shower)cd('shower',Math.max(.5,1.7-u.shower*.3),()=>{const n=3+u.shower;for(let i=0;i<n;i++){const a=-1.5708+(i-(n-1)/2)*.5;s.bu.push({x:s.px,y:s.py-10,vx:Math.cos(a)*420,vy:Math.sin(a)*420,p:0,h:null,dm:.7,hm:1,lf:3.2})}snd(1000,.05,'sine',.02,300)});
 for(const b of s.bu){if(!b.hm)continue;b.lf-=dt;if(b.lf<=0){b.dead=true;continue}const t=near(s,b.x,b.y);if(t){const d=Math.atan2(t.y-b.y,t.x-b.x),c=Math.atan2(b.vy,b.vx),df=Math.atan2(Math.sin(d-c),Math.cos(d-c)),nn=c+Math.max(-6*dt,Math.min(6*dt,df));b.vx=Math.cos(nn)*430;b.vy=Math.sin(nn)*430}}
 if(s.lab)return;
 s.elT=(s.elT===undefined?32:s.elT)-dt;if(s.elT<=0&&!s.boss){s.elT=Math.max(18,34-s.bd*.6);elite()}
 s.evT=(s.evT===undefined?45:s.evT)-dt;
 if(s.evT<=0&&!s.boss&&!s.ev){s.evT=Math.max(28,45-s.bd);const k=Math.floor(Math.random()*3);s.ev={k,t:0,n:0,g:0};warn(['隕石群　上からの隕石に注意','レーザー　赤い帯から離れよう','放射線　赤い円の外へ'][k]);flash=.25;snd(220,.4,'sawtooth',.1,-120);if(k===2)for(let i=0;i<3;i++)s.zn.push({x:60+Math.random()*(W-120),y:SAT+170+Math.random()*Math.max(60,H-SAT-360),R:62,l:9,w:1.4,dn:1,c:'#f33'})}
 const v=s.ev;if(v){v.t+=dt;if(v.k===0&&v.t<7){v.n-=dt;if(v.n<=0){v.n=.3;s.eb.push({x:Math.random()*W,y:-10,vx:(Math.random()-.5)*160,vy:250,m:1})}}if(v.k===1&&v.g<4&&v.t>=v.g*2.2){v.g++;for(let j=0;j<4;j++)s.bl.push({x:(j+.5)*W/4+(Math.random()-.5)*W/10,w:34,t:0,tel:1,dur:.5})}if(v.t>9)s.ev=null}}
function drawFx2(){const s=S,u=s.u;
 if((u.gamma||u.nova)&&st!=='dead'){const T=u.nova?4.5:9-u.gamma*1.2,c=u.nova?s.nc:s.gc;ctx.save();ctx.strokeStyle=u.nova?'#fd6':'#cfc';ctx.lineWidth=3;ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(s.px,s.py,36,-1.5708,-1.5708+6.283*Math.min(1,(c||0)/T));ctx.stroke();ctx.restore()}
 if((u.ion||u.nova)&&st!=='dead'){const nv=!!u.nova,n=nv?6:1+u.ion,R=nv?58:46+u.ion*2,w=nv?.62:.7;ctx.save();ctx.strokeStyle=nv?'#fd6':'#9cf';ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=8;ctx.lineWidth=5;ctx.globalAlpha=.85;for(let i=0;i<n;i++){const a=(s.ia||0)+i*6.283/n;ctx.beginPath();ctx.arc(s.px,s.py,R,a-w/2,a+w/2);ctx.stroke()}ctx.restore()}
 if(s.cc===2&&s.shield<4&&s.rgT>0&&st!=='dead'){ctx.save();ctx.strokeStyle='#7df';ctx.globalAlpha=.6;ctx.lineWidth=2;ctx.beginPath();ctx.arc(s.px,s.py,22,-1.5708,-1.5708+6.283*s.rgT/25);ctx.stroke();ctx.restore()}
 if(s.cc===1&&st!=='dead'){ctx.save();ctx.globalAlpha=.14;ctx.strokeStyle='#9ef';ctx.lineWidth=1.5;ctx.setLineDash([4,6]);ctx.beginPath();ctx.arc(s.px,s.py,260,0,6.28);ctx.stroke();ctx.restore()}
 if(s.bt>0&&st!=='dead'){ctx.save();ctx.strokeStyle='#fd4';ctx.lineWidth=3;ctx.shadowColor='#fd4';ctx.shadowBlur=10;ctx.beginPath();ctx.arc(s.px,s.py,30,-1.5708,-1.5708+6.283*s.bt/30);ctx.stroke();ctx.restore()}
 for(const z of s.zn){ctx.save();ctx.fillStyle=z.c;ctx.strokeStyle=z.c;if(z.dn){if(z.w<=0){ctx.globalAlpha=.35+Math.sin(s.t*10)*.1;ctx.beginPath();ctx.arc(z.x,z.y,z.R,0,6.28);ctx.fill()}else{ctx.globalAlpha=.6;ctx.lineWidth=2;ctx.setLineDash([6,6]);ctx.beginPath();ctx.arc(z.x,z.y,z.R,0,6.28);ctx.stroke()}}
  else{ctx.globalAlpha=.16;ctx.fillRect(z.x-z.R,z.y,z.R*2,H-z.y);ctx.globalAlpha=.55;ctx.beginPath();ctx.ellipse(z.x,z.y,z.R,22,0,0,6.28);ctx.fill();ctx.globalAlpha=.5;ctx.lineWidth=2;for(let i=0;i<7;i++){const x=z.x-z.R+((i*37+s.t*160)%(z.R*2)),y=z.y+((i*53+s.t*300)%(H-z.y));ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-4,y+14);ctx.stroke()}}ctx.restore()}
 if(s.rf){ctx.save();ctx.globalAlpha=Math.min(1,s.rf.l*3);ctx.strokeStyle='#cff';ctx.lineWidth=4;ctx.shadowColor='#6df';ctx.shadowBlur=12;ctx.beginPath();s.rf.p.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.stroke();ctx.restore()}
 if(u.flame&&st!=='dead'){const R=110+u.flame*22,A=.5+u.flame*.05,g=ctx.createRadialGradient(s.px,s.py,5,s.px,s.py,R);g.addColorStop(0,'rgba(255,200,80,.7)');g.addColorStop(1,'rgba(255,80,20,0)');ctx.save();ctx.globalAlpha=.7+Math.sin(s.t*30)*.2;ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(s.px,s.py-8);ctx.arc(s.px,s.py-8,R,-1.5708-A,-1.5708+A);ctx.closePath();ctx.fill();ctx.restore()}
 if(s.rf2)for(const r of s.rf2){ctx.save();ctx.globalAlpha=Math.min(1,r.l*3);ctx.strokeStyle='#fdf';ctx.lineWidth=4;ctx.shadowColor='#f8f';ctx.shadowBlur=12;ctx.beginPath();r.p.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.stroke();ctx.restore()}
 ctx.save();if(u.cloud){ctx.fillStyle='#9ef';ctx.shadowColor='#9ef';ctx.shadowBlur=10;for(let i=0;i<8;i++){const a=(s.cl||0)+i*.785;ctx.beginPath();ctx.arc(s.px+Math.cos(a)*66,s.py+Math.sin(a)*66,7,0,6.28);ctx.fill()}}
 if(u.sat){ctx.fillStyle='#9f9';for(let i=0;i<u.sat;i++){const a=(s.sa||0)+i*6.283/u.sat;ctx.fillRect(s.px+Math.cos(a)*62-4,s.py+Math.sin(a)*62-4,8,8)}}
 if(u.plasma){ctx.fillStyle='#f8f';ctx.shadowColor='#f8f';ctx.shadowBlur=14;for(let i=0;i<4;i++){const a=(s.pl||0)+i*1.571;ctx.beginPath();ctx.arc(s.px+Math.cos(a)*82,s.py+Math.sin(a)*82,14,0,6.28);ctx.fill()}}ctx.restore()}
function hb(d,raw){const b=S.boss;if(!b)return;if(S.cc===1&&!raw)d*=1+.5*Math.max(0,1-Math.hypot(b.x-S.px,b.y-S.py)/260);b.hp-=d;b.fl=.08;burst(b.x,b.y+b.r*.5,2,'#fff',80)}
// Survival uses one boss per element, with score and time gates.
function bossStep(dt){const s=S;if(s.lab){labBoss(s,dt);return}const thr=Math.round(1000+500*s.bi+12*s.bi*s.bi);
 if(!s.boss&&s.bi<118&&s.score>=thr&&s.t-s.lb>=30){const BN=[EL[Math.min(s.bi,117)],'hsl('+(s.bi*47%360)+',75%,68%)'],hp=Math.round((400+s.bi*110)*(1+(s.lvl-1)*.06));s.boss={k:BN[0],c:BN[1],x:W/2,y:-80,ty:SAT+170,r:40+(s.bi%6)*4,hp,mh:hp,t:0,fT:2,fl:0,p:s.bi%5,a:0,ph:0,f2:1,dm:0,rec:mkRec(s.bi)};flash=.5;warn('BOSS  /  '+BN[0]+'　'+names[s.bi],2.1);snd(150,.8,'sawtooth',.12,-60)}
 const b=s.boss;
 if(b){b.t+=dt;if(b.y<b.ty)b.y+=90*dt;bossMove(b,dt);if(b.fl>0)b.fl-=dt;
  bossAtk(b,dt);
  for(const q of s.bu){if(!q.dead&&Math.hypot(q.x-b.x,q.y-b.y)<b.r+3){q.dead=true;hb(s.dmg*(q.dm||1)*(s.dmgm||1)*(s.bt>0?2:1)*(Math.random()<s.crit?2:1),1);snd(260,.03,'square',.02)}}
  if(b.hp>0&&Math.hypot(b.x-s.px,b.y-s.py)<b.r+(s.hr||12))hitP('boss'); if(s.done)return;
  if(b.hp<=0){s.boss=null;s.lb=s.t;s.bi++;s.bd++;bossTotal++;hooks.boss(b.k);save();if(s.bd===3||s.bd===12){txt(W/2,SAT+270,'技の枠 +1!','#fa6');toast={s:'技の枠が増えた！',l:2.5}}if(s.bd===2||s.bd===6){txt(W/2,SAT+300,'パッシブ枠 +1!','#7df');toast={s:'パッシブの枠が増えた！',l:2.5}}s.score+=1000*s.bd;burst(b.x,b.y,60,b.c,350);shake=22;flash=1;snd(100,.8,'sawtooth',.14,-70);txt(W/2,SAT+200,'BOSS撃破! +'+1000*s.bd,'#fe5');s.eb=[];s.bl=[];s.en.slice().forEach(e=>kill(e,true));for(let i=0;i<14;i++)s.or.push({x:b.x+(Math.random()-.5)*120,y:b.y+Math.random()*40,vy:50+Math.random()*60});if(!s.noSh&&s.shield<4)s.shield++}}
 ebStep(dt);
 s.eb=s.eb.filter(q=>!q.dead&&q.x>-20&&q.x<W+20&&q.y<H+20&&q.y>-20)}
function drawB(b){ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.t*.7);const g=ctx.createRadialGradient(0,0,b.r*.1,0,0,b.r);g.addColorStop(0,b.fl>0?'#fff':'#ddd');g.addColorStop(.4,b.c);g.addColorStop(1,'#1a1530');ctx.fillStyle=g;ctx.strokeStyle=b.c;ctx.lineWidth=3;ctx.shadowColor=b.c;ctx.shadowBlur=22;ctx.beginPath();const N=12+(S.bi%13)*2;for(let i=0;i<N;i++){const a=i*2*Math.PI/N,r=i%2?b.r*.82:b.r*1.1;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fill();ctx.stroke();ctx.rotate(-b.t*1.4);ctx.beginPath();ctx.arc(0,0,b.r*.55,0,6.28);ctx.stroke();ctx.restore();ctx.fillStyle='#fff';ctx.font='bold '+b.r*.7+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(b.k,b.x,b.y+2);ctx.save();const y=SAT+72;ctx.textBaseline='bottom';ctx.font='bold 12px system-ui';ctx.fillText('BOSS   '+b.k+'    '+Math.ceil(100*Math.max(0,b.hp)/b.mh)+'%',W/2,y-1);ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(W*.25,y,W*.5,8);ctx.fillStyle='#f55';ctx.fillRect(W*.25,y,W*.5*Math.max(0,b.hp)/b.mh,8);ctx.restore()}

function core(c,x,y,r,sh){if(!sh){c.arc(x,y,r,0,6.28);return}const pl=(n,f)=>{for(let i=0;i<n;i++){const a=i*6.283/n-1.5708,q=f(i);c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}};if(sh===1)pl(4,()=>r*1.3);if(sh===2)pl(6,()=>r*1.1);if(sh===3)pl(8,i=>i%2?r*.5:r*1.5);if(sh===4)pl(3,()=>r*1.4);if(sh===5)pl(12,i=>i%2?r*.55:r*1.45);if(sh===6)pl(5,()=>r*1.2);if(sh===7)pl(10,i=>i%2?r*.6:r*1.5);if(sh===8)[[-.5,-1.4],[.5,-1.4],[.5,-.5],[1.4,-.5],[1.4,.5],[.5,.5],[.5,1.4],[-.5,1.4],[-.5,.5],[-1.4,.5],[-1.4,-.5],[-.5,-.5]].forEach(p=>c.lineTo(x+p[0]*r,y+p[1]*r));if(sh===9)pl(8,i=>i%2?r*.35:r*1.7);if(sh===10)pl(16,i=>i%4<2?r*1.4:r*1.05);if(sh===11)for(let i=0;i<24;i++){const t=i/24*6.283,hx=16*Math.pow(Math.sin(t),3),hy=-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t));c.lineTo(x+hx*r/12,y+hy*r/12-r*.1)}c.closePath()}
function aura(c,x,y,t,pc,ac,k){k=k||1;const a=SEL.au;if(!a)return;if(a>=5){rewardAura(c,x,y,t,a,k);return}c.save();c.strokeStyle=pc;c.fillStyle=pc;c.lineWidth=1.5;
 if(a===1){c.globalAlpha=.5;c.beginPath();c.arc(x,y,(15+Math.sin(t*4)*3)*k,0,6.28);c.stroke()}
 else if(a===2){c.globalAlpha=.6;c.setLineDash([4,5]);c.beginPath();c.arc(x,y,22*k,t,t+6.28);c.stroke();c.beginPath();c.arc(x,y,28*k,-t*1.3,-t*1.3+6.28);c.stroke()}
 else if(a===3){const g=c.createRadialGradient(x,y,2,x,y,30*k);g.addColorStop(0,pc);g.addColorStop(1,'transparent');c.globalAlpha=.45;c.fillStyle=g;c.beginPath();c.arc(x,y,30*k,0,6.28);c.fill()}
 else{c.globalAlpha=.9;for(let i=0;i<4;i++){const q=t*1.5+i*1.571;c.fillRect(x+Math.cos(q)*24*k-2,y+Math.sin(q)*24*k-2,4,4)}}
 c.restore()}
function mark(c,x,y,r,sym){const m=SEL.mk;if(!m)return;c.save();c.fillStyle='#0a1330';c.strokeStyle='#0a1330';c.lineWidth=2;if(m===1){c.font='bold '+Math.round(r*1.05)+'px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(sym,x,y+1)}else if(m===2){c.beginPath();c.arc(x,y,r*.28,0,6.28);c.fill()}else{c.beginPath();c.moveTo(x-r*.45,y);c.lineTo(x+r*.45,y);c.moveTo(x,y-r*.45);c.lineTo(x,y+r*.45);c.stroke()}c.restore()}
function bdraw(c,x,y,col,t){c.fillStyle=col;if(t===1){c.beginPath();c.arc(x,y,3.5,0,6.28);c.fill()}else if(t===2){c.beginPath();c.moveTo(x,y-8);c.lineTo(x+5,y);c.lineTo(x,y+8);c.lineTo(x-5,y);c.fill()}else if(t===3){c.fillRect(x-1,y-8,2,16);c.fillRect(x-6,y-1,12,2)}else if(t===4){c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.arc(x,y,4,0,6.28);c.stroke()}else if(t===5){c.fillRect(x-4,y-8,2,14);c.fillRect(x+2,y-8,2,14)}else if(t===6){c.beginPath();c.moveTo(x,y-8);c.lineTo(x+5,y+6);c.lineTo(x-5,y+6);c.fill()}else if(t===7){c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.moveTo(x-5,y-5);c.lineTo(x+5,y+5);c.moveTo(x+5,y-5);c.lineTo(x-5,y+5);c.stroke()}else c.fillRect(x-2,y-8,4,12)}
function trail(x,y,c){const t=SEL.tr;if(!t)return;if(t>=6){rewardTrail(x,y,t);return}if(t===1){const g=ctx.createLinearGradient(0,y,0,y+60);g.addColorStop(0,c);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-3,y+8,6,60)}else if(Math.random()<.5&&S.pa.length<300){S.pa.push({x:x+(Math.random()-.5)*10,y:y+10,vx:(Math.random()-.5)*(t===4?90:30),vy:t===2?80+Math.random()*80:t===5?20:30,l:t===3?.9:t===5?1.4:.45,c})}}
function drawFx(){const s=S,u=s.u;for(const L of s.bl){drawLaser(L)}for(const q of s.eb){const cc=q.h?'#ff714c':q.sp!==undefined?'#ff935c':q.g!==undefined?'#ed61b0':q.w?'#ff304e':'#ff4675';ctx.fillStyle=cc;ctx.shadowColor=cc;ctx.shadowBlur=8;ctx.beginPath();const r=q.h?8:q.m?11:7;ctx.moveTo(q.x-r,q.y);ctx.lineTo(q.x,q.y-r);ctx.lineTo(q.x+r,q.y);ctx.lineTo(q.x,q.y+r);ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#ffd0d4';ctx.lineWidth=1.25;ctx.stroke()}ctx.shadowBlur=0;if(s.boss)drawB(s.boss);if(s.beam){const b=s.beam;ctx.globalAlpha=Math.min(1,b.l*4);ctx.fillStyle='#bff';ctx.fillRect(b.x-b.w/2,0,b.w,s.py);ctx.globalAlpha=1}
 for(const r of s.rings){const k=1-r.l/r.m;ctx.globalAlpha=r.l/r.m*.8;ctx.strokeStyle=r.c;ctx.lineWidth=5;ctx.beginPath();ctx.arc(r.x,r.y,r.R*k,0,6.28);ctx.stroke()}ctx.globalAlpha=1;
 for(const a of s.arcs){ctx.globalAlpha=Math.min(1,a.l*3);ctx.strokeStyle='#ff8';ctx.lineWidth=3;ctx.beginPath();a.p.forEach((q,i)=>{const x=q[0]+(i?(Math.random()-.5)*8:0),y=q[1]+(i?(Math.random()-.5)*8:0);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.stroke()}ctx.globalAlpha=1;
 if(u.orbit){const n=u.orbit+1;ctx.fillStyle=COLS[SEL.ac];ctx.shadowColor=COLS[SEL.ac];ctx.shadowBlur=10;for(let i=0;i<n;i++){const a=s.orb+i*6.283/n;ctx.beginPath();ctx.arc(s.px+Math.cos(a)*48,s.py+Math.sin(a)*48,7,0,6.28);ctx.fill()}ctx.shadowBlur=0}}
function chips(){const s=S;ctx.textBaseline='middle';ctx.textAlign='left';ctx.font='bold 11px system-ui';
 const row=(y,lab,col,items,slots)=>{let x=8;const L=lab+items.length+'/'+slots;ctx.fillStyle=col;ctx.fillText(L,x,y);x+=ctx.measureText(L).width+8;for(let i=0;i<slots;i++){const it=items[i],t=it?it.e+' '+it.l:'○',w=Math.max(18,ctx.measureText(t).width+10);if(x+w>W-4)break;ctx.fillStyle=it?(it.mx?'#a62':'#12305a'):'rgba(255,255,255,.08)';ctx.fillRect(x,y-9,w,18);ctx.strokeStyle=col;ctx.lineWidth=1;ctx.strokeRect(x,y-9,w,18);ctx.fillStyle='#fff';ctx.fillText(t,x+5,y);x+=w+4}};
 const sk=[],ps=[];for(const u of UP){const l=s.u[u.k];if(!l)continue;const o={e:u.e,l:l>=mx(u)?'MAX':l,mx:l>=mx(u)};if(u.t==='s')sk.push(o);else if(u.t==='p')ps.push(o)}for(const f of FU)if(s.u[f.k])sk.push({e:f.e,l:'★',mx:1});
 row(H-SAB-47,'技 ','#fa6',sk,slotsS());row(H-SAB-23,'パッシブ ','#7df',ps,slotsP());ctx.textBaseline='top'}
function wave(){
  const s=S, gap=s.gap, r=Math.min(40,W/6*.44);
  for(let i=0;i<6;i++){
    if(i===gap||i===gap+1)continue;
    const hp=Math.ceil((1+s.t/22)*(1+s.bd*.1+(s.lvl-1)*.07));
    mk('C',(i+.5)*W/6,-r,r,hp,110,false);
    s.en.at(-1).wave=true;s.en.at(-1).gap=gap;
  }
  s.waveCount++;
}
function kill(e,nuke){const s=S;if(e.dead)return;e.dead=true;s.en=s.en.filter(o=>o!==e);if(e.k==='U'&&!nuke&&!(e.fz>0)){for(let i=0;i<3;i++)mk('C',e.x+(i-1)*18,e.y,10,1,e.vy+40,false);txt(e.x,e.y-20,'核分裂!','#7f6')}s.kills++;if(e.intro&&!prefs.taught&&!s.lab)s.hint=4;if(e.el&&!nuke){s.elk=(s.elk||0)+1;s.pq=(s.pq||0)+1;for(let i=0;i<15;i++)s.or.push({x:e.x+(Math.random()-.5)*60,y:e.y,vy:40+Math.random()*50});txt(e.x,e.y-30,'ELITE撃破!','#fd4')}if(e.k==='Cs'&&!nuke){for(let i=0;i<12;i++)ebul(e.x,e.y,i*.524,120);s.rings.push({x:e.x,y:e.y,R:60,l:.3,m:.3,c:'#f9f'});snd(140,.2,'sawtooth',.08,-60)}if(e.k==='Au'||e.k==='Pb')for(let i=0;i<(e.k==='Pb'?9:5);i++)s.or.push({x:e.x+(Math.random()-.5)*30,y:e.y,vy:40+Math.random()*40});if(e.k==='P'&&!nuke){s.rings.push({x:e.x,y:e.y,R:100,l:.35,m:.35,c:'#f86'});snd(150,.2,'sawtooth',.08,-60);for(const o of s.en.slice())if(Math.hypot(o.x-e.x,o.y-e.y)<100+o.r)hurt(o,3)}s.combo++;s.cT=1.6;s.maxc=Math.max(s.maxc,s.combo);const m=1+Math.min(7,Math.floor(s.combo/4));s.score+=Math.round(10*m);if(!nuke&&s.rings.length<16){
  s.rings.push({x:e.x,y:e.y,R:e.r*(e.el?2.7:1.6),l:.25,m:.25,c:ET[e.k].c});
}
burst(e.x,e.y,8,ET[e.k].c,130);burst(e.x,e.y,6,'#fff3b0',160);const n=e.intro?2:1+Math.floor(Math.random()*2)+(e.mh>3?1:0)+((s.cc===1&&Math.hypot(e.x-s.px,e.y-s.py)<150)?1:0);for(let i=0;i<n;i++)s.or.push({x:e.x+(Math.random()-.5)*20,y:e.y,vy:e.intro?Math.max(160,H*.27):40+Math.random()*30});if(!nuke){if(s.combo%10===0)s.comboPulse=.7;shake=Math.max(shake,4);snd(180+Math.min(s.combo,20)*20,.12,'sawtooth',.06,-80)}}
const UPK=k=>UP.find(u=>u.k===k);
function mx(u){const c=S.cc;return u.max+((c===5&&(u.k==='laser'||u.k==='refl'))?1:0)-((c===5&&u.k==='shots')?1:0)}
function cnt(t){let n=0;for(const u of UP)if(u.t===t&&S.u[u.k])n++;if(t==='s')for(const f of FU)if(S.u[f.k])n++;return n}
function slotsS(){return Math.max(1,2+(S.bd>=3?1:0)+(S.bd>=12?1:0)+(S.ds||0))}
function slotsP(){return Math.max(1,3+(S.bd>=2?1:0)+(S.bd>=6?1:0)+(S.dp||0))}
function pickLv(l){return l<=6||(l<=20&&l%2===0)||(l<=50&&l%3===0)||l%4===0}
// Run one simulation step. Upgrades are queued until the end of the frame.
function upd(dt){
 const s=S;s.t+=dt;if(s.lab)labTick(s);const k=Math.min(1,dt*(s.fs||14));s.px+=(tx-s.px)*k;s.py+=(ty-s.py)*k;s.px=Math.max(16,Math.min(W-16,s.px));s.py=Math.max(SAT+100,Math.min(H-SAB-80,s.py));if(s.inv>0)s.inv-=dt;
 s.cT-=dt;if(s.cT<=0)s.combo=0;
 skills(dt);skills2(dt);if(s.done)return;s.fT-=dt;if(s.fT<=0){s.fT=s.fi/(s.bt>0?2:1);for(let i=0;i<s.shots;i++){const o=i-(s.shots-1)/2;s.bu.push({x:s.px+o*10,y:s.py-16,vx:o*30,p:s.pierce,h:null})}snd(900,.04,'square',.012,-300)}
 s.sp-=dt;if(s.sp<=0){s.sp=s.lab?labPace(s):Math.max(.16,.95-s.t*.01-s.bd*.02)*(.7+Math.random()*.6)*(s.boss?2.2:1);spawn()}
  if(!s.lab)s.wv-=dt;
  if(s.wv<1.5&&s.gap==null&&!s.boss){
    s.gap=Math.floor(Math.random()*5);
    s.gapTime=s.waveCount?1.6:3;
  }
  if(s.wv<=0){s.wv=16+Math.random()*6;if(!s.boss&&s.gap!=null)wave();s.gap=null}
  for(const k of ['gapTime','hint','comboPulse','alertTime','evoT'])if(s[k]>0)s[k]-=dt;
 for(const b of s.bu){b.y+=(b.vy===undefined?-720*(s.bsp||1):b.vy)*dt;b.x+=b.vx*dt}
 for(const e of s.en){e.y+=e.vy*dt*(e.fz>0?.15:1);if(e.vx)e.x+=e.vx*dt*(e.fz>0?.15:1);behave(e,dt);if(e.sf!==undefined&&!(e.fz>0)){e.sf-=dt;if(e.sf<=0&&e.y>0&&e.y<s.py-80){e.sf=Math.max(1.1,2.2-s.bd*.08);const a=Math.atan2(s.py-e.y,s.px-e.x);for(let i=-1;i<=1;i++)ebul(e.x,e.y,a+i*.26,150)}}if(e.z)e.x=e.bx+Math.sin(s.t*(e.sws||2)+e.ph)*(e.swa||40)}
 for(const b of s.bu){for(const e of s.en){if(b.h===e||b.dead||e.dead)continue;if(Math.hypot(b.x-e.x,b.y-e.y)<e.r+3){e.hp-=Math.max(1,s.dmg*(b.dm||1)*(s.dmgm||1)*(s.bt>0?2:1)*(Math.random()<s.crit?2:1)-(e.ar||0));burst(b.x,b.y,3,'#7df',80);snd(300,.04,'square',.02);if(b.p>0){b.p--;b.h=e}else b.dead=true;if(e.hp<=0){kill(e)}if(b.dead)break}}}
 bossStep(dt);if(s.done)return;s.bu=s.bu.filter(b=>!b.dead&&b.y>-20&&b.y<H+30&&b.x>-30&&b.x<W+30);
 for(const e of s.en.slice()){if(e.dead)continue;const d=Math.hypot(e.x-s.px,e.y-s.py),hit=e.r+(s.hr||12);
  if(d<hit&&s.inv<=0){if(!saveP(e))return}
  else if(!e.g&&d<e.r+34&&d>=hit){e.g=true;s.graze++;if(s.gx){s.xp=Math.min(s.need-1,s.xp+s.gx)}s.score+=Math.round(25*(1+Math.min(7,Math.floor(s.combo/4))));s.combo++;s.cT=1.6;s.maxc=Math.max(s.maxc,s.combo);txt(e.x,s.py-34,'NEAR!','#ff0');snd(1200,.08,'sine',.07,500)}}
 s.en=s.en.filter(e=>e.y<H+60);
  for(const o of s.or){
    o.y+=o.vy*dt;
    const d=Math.hypot(o.x-s.px,o.y-s.py);
    if(d<s.mag){const k=Math.min(1,460*dt/Math.max(d,1));o.x+=(s.px-o.x)*k;o.y+=(s.py-o.y)*k}
    if(d>=22)continue;
    o.got=true;s.hint=0;
    if(!prefs.taught&&!s.lab){prefs.taught=true;storePrefs()}
    s.xp+=1+(s.u.cat||0)+(s.xm||0);s.score++;
    snd(800+Math.min(s.xp,12)*60,.06,'sine',.05);
    while(s.xp>=s.need){
      s.xp-=s.need;s.lvl++;s.need=8+Math.floor(s.lvl*3.6+s.lvl*s.lvl*.06);
      evolution(s);
    }
  }
 s.or=s.or.filter(o=>!o.got&&o.y<H+20);
 for(const p of s.pa){p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt}s.pa=s.pa.filter(p=>p.l>0);
 for(const f of s.fl){f.y-=40*dt;f.l-=dt}s.fl=s.fl.filter(f=>f.l>0);
 if(!s.lab)for(const a of AC){if(!ach[a[0]]&&a[1](s)){ach[a[0]]=1;save();s.notices.push('実績解除　'+a[0]);snd(1000,.2,'triangle',.08,600)}}
  while(s.pq>0){s.pq--;s.queue.push({kind:'elite',lv:s.lvl})}
  if(s.queue.length&&st==='play')nextPick();

}
function draw(){
 ctx.save();ctx.textBaseline='alphabetic';ctx.fillStyle='#070b1a';ctx.fillRect(0,0,W,H);
 if(!prefs.shake)shake=0;if(shake>0){ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);shake*=.88;if(shake<.3)shake=0}
 const tt=S?S.t:performance.now()/1000;
 ctx.fillStyle='#9bd';for(const a of stars){const y=(a.y*H+tt*20*a.z)%H;ctx.globalAlpha=.25*a.z;ctx.fillRect(a.x*W,y,a.z,a.z)}ctx.globalAlpha=1;
 if(S){const s=S;
  for(const o of s.or){ctx.fillStyle='#fe5';ctx.shadowColor='#fe5';ctx.shadowBlur=8;ctx.beginPath();ctx.arc(o.x,o.y,5,0,6.28);ctx.fill();ctx.strokeStyle='#fff9ba';ctx.lineWidth=1;ctx.stroke()}ctx.shadowBlur=0;
  for(const b of s.bu){(b.hm?elB(b):b.sat?satB(b):bdraw(ctx,b.x,b.y,COLS[SEL.col],SEL.bl))}
  for(const e of s.en)drawE(e);drawFx();drawFx2();
  for(const p of s.pa){ctx.globalAlpha=Math.max(0,p.l*2);ctx.fillStyle=p.c;ctx.fillRect(p.x-2,p.y-2,4,4)}ctx.globalAlpha=1;
  if(st!=='dead'){const bl=s.inv>0&&Math.floor(s.t*20)%2;if(!bl){const pc=COLS[SEL.col],ac=COLS[SEL.ac];trail(s.px,s.py,pc);aura(ctx,s.px,s.py,s.t,pc,ac);ctx.shadowColor=pc;ctx.shadowBlur=16;ctx.fillStyle='#fff';ctx.beginPath();core(ctx,s.px,s.py,9,s.cc);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle=ac;ctx.globalAlpha=.6;ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(s.px,s.py,17,7,s.t*3,0,6.28);ctx.stroke();ctx.globalAlpha=1;ctx.fillStyle=ac;ctx.beginPath();ctx.arc(s.px+Math.cos(s.t*5)*17*Math.cos(s.t*3)-Math.sin(s.t*5)*7*Math.sin(s.t*3),s.py+Math.cos(s.t*5)*17*Math.sin(s.t*3)+Math.sin(s.t*5)*7*Math.cos(s.t*3),3,0,6.28);ctx.fill();ctx.strokeStyle='#64fffc';ctx.lineWidth=1.1;ctx.beginPath();ctx.arc(s.px,s.py,s.hr||12,0,6.283);ctx.stroke();mark(ctx,s.px,s.py,9,EL[Math.min(s.lvl-1,117)]);for(let i=0;i<s.shield;i++){ctx.strokeStyle='#5f9';ctx.lineWidth=2;ctx.beginPath();ctx.arc(s.px,s.py,26+i*5,0,6.28);ctx.stroke()}}}
  for(const f of s.fl){ctx.globalAlpha=Math.min(1,f.l*2);ctx.fillStyle=f.c;ctx.font='bold 20px system-ui';ctx.textAlign='center';const fw=Math.min(W/2-8,ctx.measureText(f.s).width/2);ctx.fillText(f.s,Math.max(fw+4,Math.min(W-fw-4,f.x)),f.y,W-8)}ctx.globalAlpha=1;
  drawHUD(s);
 }
 ctx.restore();
 if(flash>0){ctx.fillStyle='rgba(255,255,255,'+(prefs.flash?flash*.38:0)+')';ctx.fillRect(0,0,W,H);flash-=.05}
}
let ty=0,bx0=0,by0=0,gx0=0,gy0=0,dr=false;
function pdn(e){dr=true;gx0=e.clientX;gy0=e.clientY;if(S){bx0=S.px;by0=S.py;tx=S.px;ty=S.py}}
function mv(e){if(!dr||!S)return;tx=Math.max(16,Math.min(W-16,bx0+e.clientX-gx0));ty=Math.max(SAT+100,Math.min(H-SAB-80,by0+e.clientY-gy0))}
const COLS=['#7df','#fe5','#5f9','#f8a','#fa6','#c9f'];
const CH=[{n:'プロトン',eq:'なし',pa:'強化カードが4択になる',de:'なし',sl:'技±0／パッシブ±0'},{n:'エレクトロン',us:100000,eq:'技：電子軌道 Lv1',pa:'小さくて速い・技の間隔-15%・近接ボーナス（敵に近いほど技のダメージ最大+50%、近距離で倒すと電子+1）・プラズマ球の威力+30%',de:'弾の火力-30%',sl:'技+1／パッシブ-1'},{n:'ニュートロン',us:150000,eq:'シールド2・貫通弾+1',pa:'反撃ブロック（シールドが割れると衝撃波で敵と弾を消す）・シールド自動再生（25秒ごとに+1、上限4）',de:'動きが遅い・当たり判定が大きい',sl:'技±0／パッシブ+1'},{n:'ポジトロン',ub:10,eq:'火力+2',pa:'ハイリスク強化の効果が1.5倍',de:'シールドが手に入らない',sl:'技-1／パッシブ+1'},{n:'ニュートリノ',ub:30,eq:'なし',pa:'当たり判定が半分・かすりで経験値が大量に入る',de:'シールドが手に入らない・火力-20%',sl:'技±0／パッシブ-1'},{n:'フォトン',ub:50,eq:'技：レーザー Lv1',pa:'弾速2倍・レーザーと反射ビームの最大Lv+1・プリズムの威力+30%',de:'マルチショットの上限が3',sl:'技±0／パッシブ-1'}];
function unl(i){const c=CH[i];return c.us?best>=c.us:c.ub?bossTotal>=c.ub:true}
function lockTxt(c){return c.us?'ハイスコア'+c.us+'で解放（現在'+best+'）':'ボス累計'+c.ub+'体で解放（現在'+bossTotal+'）'}
function applyCh(){if(!unl(SEL.c))SEL.c=0;SEL.sh=SEL.c;const s=S,c=s.cc=SEL.c;s.ds=0;s.dp=0;
 if(c===1){s.u.orbit=1;s.ds=1;s.dp=-1;s.hr=9;s.fs=20;s.cdf=1/.85;s.dmgm=.7}
 if(c===2){s.shield=2;s.pierce=1;s.dp=1;s.fs=9;s.hr=16}
 if(c===3){s.dmg+=2;s.hrm=1.5;s.noSh=1;s.ds=-1;s.dp=1}
 if(c===4){s.hr=6;s.gx=3;s.noSh=1;s.dmgm=.8;s.dp=-1}
 if(c===5){s.u.laser=1;s.bsp=2;s.dp=-1}}
let SEL={c:0,col:0,ac:0,sh:0,bl:0,tr:0,mk:0,au:0};try{Object.assign(SEL,JSON.parse(localStorage.getItem('as_sel')||'{}'))}catch(e){}for(const k of['col','ac'])if(!(SEL[k]<COLS.length))SEL[k]=0;SEL.sh=SEL.c;if(SEL.mk>1)SEL.mk=0;
function sv(){try{localStorage.setItem('as_sel',JSON.stringify(SEL))}catch(e){}}

function esc(t){return String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function cleanName(value){return (value||'').trim().slice(0,8).replace(/[\uD800-\uDBFF]$/,'').trimEnd()}
function rememberName(value){
  pname=cleanName(value);
  try{localStorage.setItem('as_name',pname);return true}catch{return false}
}
function addRank(s){
  // Keep the exact run, including on ties. Editing a name never inserts a second score.
  const entry=s.rankEntry={n:cleanName(pname)||'GUEST',s:s.score,c:s.cc,l:Math.min(s.lvl-1,117),b:s.bd,d:Date.now()};
  rank.push(entry);
  rank.sort((a,b)=>b.s-a.s||a.d-b.d);
  const i=rank.indexOf(entry);
  rank=rank.slice(0,10);
  if(i<10)write('as_rank',rank);
  return i
}
function renameScore(entry,value){
  const name=cleanName(value),i=rank.indexOf(entry);
  if(i>=0){
    // Never replace a newer ranking from another tab with this screen's copy.
    const rows=read('as_rank',null);
    if(!Array.isArray(rows)||JSON.stringify(rows[i])!==JSON.stringify(entry))
      return '記録を読み直してください';
    rows[i].n=name||'GUEST';
    if(!write('as_rank',rows))return '保存できませんでした';
  }
  entry.n=name||'GUEST';
  if(entry===S.rankEntry&&!rememberName(name))return '次回の名前を保存できませんでした';
  return ''
}
