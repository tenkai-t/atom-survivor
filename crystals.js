// Shared textures for the battlefield and the field guide. The collision radius is independent of the glints.
const Crystals=(()=>{
  const keys='C Mg Fe Hg Au P Na Cl NaCl U Ra Ag Pb Xe Br Cs H O H2O CO2 FeO MgO ice violet solar'.split(' ');
  const extra=('HCl CH4 H2O2 FeCl3 Na2O AgCl Fe3O4 MgCl2 PbO Ag2O NaBr AgBr CsCl CO BrCl SiO2 CaCO3 Fe2O3 '+
    'H2CO3 MgCO3 NaOH N S Ca K Cu Si Al F NH3 NO2 SO2 NaF CaO KCl CuSO4 H2SO4 CaF2 KOH Al2O3 CuO Na2CO3 HNO3 Ca(OH)2 NH4Cl').split(' ');
  const atlas=new Image();
  atlas.src='./reactions.webp?v='+gameRelease;
  const img=new Image();
  img.src='./crystals.webp?v='+gameRelease;
  const colors={ice:'#71cfff',violet:'#ce87ff',solar:'#ffb74c'};
  function sprite(c,key,x,y,r,t,seed=0,label=''){
    const i=keys.indexOf(key),a=t*2.8+seed,col=ET[key]?.c||colors[key];
    const wave=Math.sin(a),liquid=key==='Hg'||key==='H2O';
    c.save();c.translate(x,y);
    c.rotate((key==='Na'||key==='Cl'?.135:.058)*wave);
    c.scale(1+wave*(liquid?.09:.028),1-wave*(liquid?.07:.014));
    // Fit the widest facet just outside the hit circle.
    const size=r*(key==='C'?1.17:1.105);
    const j=i<0?extra.indexOf(key):-1;
    const ready=j>=0?atlas.naturalWidth>0:i>=0&&img.naturalWidth>0;
    if(ready&&j>=0)c.drawImage(atlas,j%9*176,Math.floor(j/9)*176,176,176,-size,-size,2*size,2*size);
    else if(ready)c.drawImage(img,i%5*224,Math.floor(i/5)*224,224,224,-size,-size,2*size,2*size);
    else {ball(c,0,0,r,col);ball(c,0,0,r*.86,'#111531')}
    if(j>=0||label||!ready||r<19){
      if(!label&&ready){
        const g=c.createRadialGradient(0,0,r*.29,0,0,r*.60);
        g.addColorStop(0,'#090b1a');g.addColorStop(.48,'#090b1afa');g.addColorStop(1,'#090b1a00');
        ball(c,0,0,r*.77,g);
      }
      if(j>=0)label=ReactionBook.sub(key);
      c.font='800 '+Math.max(10,r*(j>=0&&key.length>2?.56:.78))+'px system-ui';
      c.fillStyle='#fff';c.strokeStyle='#070a1c';c.lineWidth=j>=0?Math.max(2.5,r*.105):1.7;
      c.textAlign='center';c.textBaseline='middle';
      c.strokeText(label||key,0,.03*r,1.43*r);c.fillText(label||key,0,.03*r,1.43*r);
    }
    const light=Math.sin(a*1.43);
    if(light>.48)glint(c,r*(.42*Math.cos(a*1.43)-.28),-r*.66,r*(light-.48)*.66,'#f4fcff');
    if(liquid)ball(c,.72*r,(-.65+.18*wave)*r,r*.085,'#e3f5ff');
    c.restore();
  }
  function ring(c,x,y,r,col,start,len,w){
    c.beginPath();c.lineWidth=w;c.strokeStyle=col;c.arc(x,y,r,start,start+len);c.stroke();
  }
  function cracks(c,e){
    if(e.hp>e.mh*.55)return;
    c.save();c.translate(e.x,e.y);c.scale(e.r,e.r);
    c.strokeStyle='#effaffea';c.lineWidth=1.25/e.r;
    for(let i=0;i<(e.hp<=e.mh*.25?3:1);i++){
      c.rotate(2.08);
      c.beginPath();c.moveTo(.07,-.87);c.lineTo(-.13,-.72);c.lineTo(.02,-.63);c.lineTo(-.12,-.45);
      c.moveTo(-.13,-.72);c.lineTo(-.29,-.66);c.stroke();
    }
    c.restore();
  }
  function enemy(c,e,t){
    const {x,y,r,k}=e, col=ET[k].c,a=t*3+e.ph;
    const charge=Math.min(e.ss??9,e.sf??9,e.elf??9,e.hm??9,e.rg??9,e.cast??9,e.dashIn??9,e.bk??9);
    c.save();
    if(e.el||e.product||e.linking||k==='Au'||e.fz>0)glow(c,x,y,r*1.78,e.fz>0?'#91eeff':col,.44);
    if(e.thrust>0||k==='Mg'||k==='Na'){
      const trail=e.thrust>0?2.3:1.16+.16*Math.cos(a*4);
      c.fillStyle=col+'65';c.beginPath();c.moveTo(x-.35*r,y-.52*r);c.lineTo(x,y-r*trail);c.lineTo(x+.35*r,y-.52*r);c.fill();
    }
    if(e.warpX!=null){
      c.setLineDash([3,4]);ring(c,e.warpX,y+Math.max(0,e.bk??e.cast)*e.vy,r,'#94e4ff',0,TAU,1.4);c.setLineDash([]);
    }
    if(charge<=.55&&e.fz<=0&&!e.linking&&y<S.py-70){
      const q=Math.max(0,charge)/.55;
      glow(c,x,y,r*2.1,'#ff9965',.64);
      ring(c,x,y,r+3+q*9,'#ffbd8c',-Math.PI/2,TAU*(1-q),2);
      if(e.dashIn<=.55){
        c.setLineDash([3,5]);c.strokeStyle='#ffc35e';c.beginPath();c.moveTo(x,y+r);c.lineTo(x,y+r+94);c.stroke();c.setLineDash([]);
      }
    }
    ReactionSkills.effects(c,e,t);
    if(e.product&&e.product.benefit&&!e.linking){
      glint(c,x+r*.74,y-r*.76,7,'#83ffd6');
    }
    c.save();
    if((k==='CO'&&Math.sin(t*3)>.1||e.stealth>t)&&!e.linking){
      ring(c,x,y,r,'#bde1ff',0,TAU,1.2);c.globalAlpha=.32;
    }
    sprite(c,k,x,y,r,e.fz>0?0:t,e.ph);
    c.restore();
    cracks(c,e);
    if(e.hitUntil>t)ring(c,x,y,r,'#fff9',0,TAU,2);
    if(e.fz>0){ball(c,x,y,r,'#65eaff44');ring(c,x,y,r,'#cfffff',0,TAU,2)}
    if(e.weak)glint(c,x+.64*r,y-.55*r,7,'#ffed91');
    if(e.el||e.guard>0||e.mirror||e.k==='Cs'||e.k==='Cl'){
      const tint=e.el?'#ffdc73':e.mirror?'#e6faff':col;
      const n=e.el?4:2;
      for(let i=0;i<n;i++){
        const angle=a*(e.el?.5:1)+TAU*i/n;
        ring(c,x,y,r+4,tint,angle,4.3/n,e.el?2.8:1.35);
        if(e.el)glint(c,x+Math.cos(angle)*(r+4),y+Math.sin(angle)*(r+4),4,tint);
      }
    }
    if(e.mh>1){
      const w=r*1.72,h=e.el?3:2;
      c.fillStyle='#05091ce6';c.fillRect(x-w/2-1,y+r+4,w+2,h+2);
      c.fillStyle=e.el?'#ffe38d':col;c.fillRect(x-w/2,y+r+5,w*Math.max(0,e.hp/e.mh),h);
    }
    c.restore();if(e.ar)drawArmor(e);
  }
  function shatter(s,e){
    const list=s.shards;
    for(let i=0;i<(e.el||e.product?12:6)&&list.length<96;i++){
      const a=e.ph+i*2.4,v=48+i%4*32;
      list.push({x:e.x,y:e.y,a,vx:Math.cos(a)*v,vy:Math.sin(a)*v-38,l:.46,c:i%3?ET[e.k].c:'#ebfaff',r:Math.min(8,e.r*.29)});
    }
  }
  function debris(c,s){
    c.save();
    for(const p of s.shards){
      c.save();c.translate(p.x,p.y);c.rotate(p.a);c.globalAlpha=Math.min(1,p.l*3);
      c.fillStyle=p.c;c.beginPath();c.moveTo(0,-p.r);c.lineTo(p.r*.54,p.r);c.lineTo(-p.r*.36,p.r*.43);c.fill();c.restore();
    }
    c.restore();
  }
  return {sprite,enemy,ring,cracks,shatter,debris,keys,colors,has:k=>keys.includes(k)||extra.includes(k),loaded:()=>img.naturalWidth>0&&atlas.naturalWidth>0};
})();
