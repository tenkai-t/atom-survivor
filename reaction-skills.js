const ReactionSkills=(()=>{
  function atom(e){
    switch(e.k){
      case 'N':case 'Al':e.z=true;e.sws=e.k==='Al'?4:2;e.swa=e.k==='Al'?25:45;break;
      case 'S':e.rg=1.7;break;
      case 'Ca':e.ar=2;break;
      case 'K':e.vy=Math.min(365,e.vy*1.6);break;
      case 'Cu':e.ss=1.45;e.sI=2.4;break;
      case 'F':e.sf=1.65;break;
    }
  }
  // Reuse projectile layouts in the guide. The callback chooses damage or preview rendering.
  function pattern(k,n,shoot,chain=false){
    const down=Math.PI/2;
    const ring=(count,v,angle=0)=>{for(let i=0;i<count;i++)shoot(0,0,i*TAU/count+angle,v)};
    const fan=(count,gap,v,angle=down)=>{for(let i=0;i<count;i++)shoot(0,6,angle+(i-(count-1)/2)*gap,v)};
    switch(k){
      case 'NaCl':case 'CaF2':
        for(const side of [-1,1])for(let j=0;j<3;j++)shoot(side*(35+j*16),0,down,k==='CaF2'?165:126);
        break;
      case 'H2O':fan(5,.32,130,down+(n%2?-.14:.14));break;
      case 'CO2':
        if(chain){ring(10,117,.16);break}
        for(const side of [-1,1])for(let j=0;j<3;j++)shoot(18*side,0,down+side*(.15+.23*j),116);
        break;
      case 'FeO':ring(8,102,.19);break;
      case 'MgO':case 'Na2O':case 'CaO':ring(4,163,(n%2)*Math.PI/4);break;
      case 'HCl':case 'HNO3':
        for(let i=-3;i<=3;i++)shoot(i*41+(n%2?18:0),-58,down,149,{tint:k==='HCl'?'#49efaf':'#ff657d'});
        break;
      case 'H2O2':case 'H2CO3':case 'Na2CO3':
        for(let i=-1;i<=1;i++)shoot(i*20,0,down+i*.49,95,{sp:1.28+i*.34,sn:k==='H2CO3'?6:4});
        break;
      case 'BrCl':case 'SO2':case 'KOH':
        for(const side of [-1,1])for(let j=0;j<3;j++)shoot(side*23,-20*j,down,128,
          {w:4,ph:j*.64,a:side*126,tint:side>0&&k==='BrCl'?'#55f790':'#ff556c'});
        break;
      case 'SiO2':
        for(const side of [-1,1])for(const slope of [.19,.52])shoot(0,0,down+side*slope,137,{bend:side});
        break;
      case 'CaCO3':ring(10,98,.12+n*.33);break;
      case 'Fe2O3':case 'NH3':fan(3,.48,131,down+.16*(n%2?1:-1));break;
      case 'NO2':
        for(const side of [-1,1])for(let j=0;j<3;j++)shoot(side*52,-14*j,down+side*.4,140);
        break;
      case 'NaF':fan(7,.24,141);break;
      case 'KCl':ring(5,130,n*.48);break;
      case 'CuSO4':ring(4,120,.22);ring(4,120,-.22);break;
      case 'CuO':fan(3,.35,195);break;
      case 'Ca(OH)2':ring(7,113,n*.32);break;
      case 'NH4Cl':case 'Al2O3':ring(6,142,n*.3);break;
    }
  }
  function zone(s,x,y,R,delay=.96,duration=.45){
    if(s.zn.filter(z=>z.dn).length>=6)return;
    s.zn.push({x,y,R,l:delay+duration,w:delay,dn:1,c:'#ff5377'});
  }
  function hit(s,e,b){
    if(!e.product||e.linking)return false;
    if(e.wall>0){e.wall--;b.dead=true;burst(b.x,b.y,4,'#92eeff',60);return true}
    if(e.k==='AgBr'&&!(e.mine>s.t)){
      zone(s,e.x,e.y,46,.95,1.45);e.mine=s.t+1.9;
    }
    return false;
  }
  function arms(e,draw){
    const a=(e.beamLife>0?(1.45-e.beamLife)*.56:0)+.28;
    for(let i=0;i<3;i++){
      const angle=a+i*TAU/3;
      draw(e.x+Math.cos(angle)*274,e.y+Math.sin(angle)*274);
    }
  }
  function advance(e,dt){
    const s=S,k=e.k;
    if(k==='Fe3O4'){
      const R=e.terminal?225:155;
      for(const b of s.bu)if(!b.dead&&Math.hypot(b.x-e.x,b.y-e.y)<R)b.x+=(e.x-b.x)*dt*3;
    }
    if(e.beamLife>0){
      e.beamLife-=dt;
      if(e.beamLife>0)arms(e,(x,y)=>{if(sd(e.x,e.y,x,y,s.px,s.py)<(s.hr||12)+3)hitP('laser')});
    }
    e.cast-=dt;
    if(k==='Na2O'&&e.cast<.33&&e.cast>0&&e.y<s.py-116)e.y+=dt*268;
    if(k==='CsCl'&&e.cast<.55&&e.warpX==null)e.warpX=W-e.x;
    if(e.cast>0||e.y>s.py-105)return;
    const n=e.volley++;
    e.cast=k==='MgO'?1.15:k==='Ca(OH)2'?1.45:2.3;
    switch(k){
      case 'CH4':zone(s,s.px,s.py,72);break;
      case 'NaOH':zone(s,e.x,e.y+110,54,1,2.7);break;
      case 'H2SO4':zone(s,s.px,s.py,48);zone(s,W-s.px,s.py-95,50,1.4);break;
      case 'FeCl3':e.beamLife=1.45;e.cast=3.4;break;
      case 'MgCO3':
        for(let i=-1;i<=1;i++)zone(s,e.x+i*50,e.y+95,28,1,1.9);
        break;
      case 'AgCl':e.mirror=true;break;
      case 'CsCl':
        burst(e.x,e.y,8,e.product.c);e.x=e.bx=e.warpX;delete e.warpX;burst(e.x,e.y,8,e.product.c);break;
      case 'PbO':case 'Ag2O':
        for(const o of s.en)if(o!==e&&Math.hypot(o.x-e.x,o.y-e.y)<146){
          if(k==='PbO')o.coated=s.t+2;else o.hp=Math.min(o.mh,o.hp+2);
        }
        s.rings.push({x:e.x,y:e.y,R:146,m:.65,l:.65,c:e.product.c});break;
      case 'CO':case 'Fe3O4':case 'NaBr':case 'MgCl2':case 'AgBr':return;
      default:
        pattern(k,n,(dx,dy,a,v,traits)=>{
          if(s.eb.length>=330)return;
          const y=k==='HCl'||k==='HNO3'?SAT+58:e.y+dy;
          s.eb.push({x:e.x+dx,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,...traits});
        },e.terminal);
        if(k==='FeO')e.ar=0;
    }
    snd(325,.12,'triangle',.035,-135);
  }
  function effects(c,e,t){
    if(e.coated>t)Crystals.ring(c,e.x,e.y,e.r+3,'#ffda7b',0,TAU,2);
    if(!e.product||e.linking)return;
    const {x,y,k,r}=e;
    c.save();
    if(e.wall>0){
      c.strokeStyle='#9df';c.lineWidth=e.wall;
      c.beginPath();for(let i=0;i<6;i++)c.lineTo(x+(r+4)*Math.cos(i*TAU/6),y+(r+4)*Math.sin(i*TAU/6));
      c.closePath();c.stroke();
    }
    if(k==='Fe3O4'){
      for(let i=0;i<3;i++)Crystals.ring(c,x,y,(e.terminal?225:155)*(1-(t*.6+i/3)%1),i%2?'#85acff66':'#ff708766',0,TAU,1.5);
    }
    if(k==='NaBr'){
      c.globalAlpha=.63;
      for(let i=0;i<3;i++)Crystals.sprite(c,k,x+69*Math.cos(t+i*TAU/3),y+49*Math.sin(t+i*TAU/3),r,t);
    }
    if(k==='Na2O'&&e.cast<.92&&e.cast>0){
      c.strokeStyle='#ffab66';c.setLineDash([4,5]);c.beginPath();c.moveTo(x,y);c.lineTo(x,y+136);c.stroke();
    }
    if(k==='FeCl3'&&(e.beamLife>0||e.cast<=1&&e.cast>0)){
      c.strokeStyle=e.beamLife>0?'#ff6379':'#ffc080';c.lineWidth=e.beamLife>0?6:2;
      if(!(e.beamLife>0))c.setLineDash([6,5]);
      arms(e,(xx,yy)=>{c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.stroke()});
    }
    c.restore();
  }
  return {atom,advance,pattern,hit,effects};
})();
