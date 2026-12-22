// Additional abilities are limited to survival mode. Lab spawn scripts keep their original timing.
function crystalMove(s,e,dt){
  if(e.linking)return;
  const step=dt*(e.fz>0?.15:1);
  let speed=1;
  if(!s.lab&&e.fz<=0){
    if(e.k==='Na'&&e.y>SAT+78&&!e.dashed&&e.y<s.py-120){
      if(e.dashIn==null){e.z=false;e.dashIn=.58}
      speed=.28;
      if((e.dashIn-=dt)<=0){delete e.dashIn;e.thrust=.38;e.dashed=true}
    }else if(e.dashIn!=null){delete e.dashIn;e.dashed=true}
    if(e.thrust>0){speed=Math.min(2.15,470/e.vy);e.thrust-=dt}
    if(e.k==='Fe'&&e.y>SAT+90&&!e.braced){
      e.braced=true;e.ar=(e.ar||0)+2;e.guard=1.55;
    }
    if(e.guard>0&&(e.guard-=dt)<=0)e.ar-=2;
    if(e.k==='Ag'&&e.y>SAT+105&&!e.reflected)e.mirror=true;
    if(e.k==='Xe'&&e.bk<=.55&&e.warpX==null){
      e.warpX=Math.max(e.r,Math.min(W-e.r,e.x+(e.x>W/2?-1:1)*W*.27));
    }
    if(e.product)Chemistry.advance(e,dt);
  }
  e.y+=e.vy*step*speed;
  if(e.vx)e.x+=e.vx*step;
  behave(e,dt);
  if(e.sf!==undefined&&e.fz<=0){
    e.sf-=dt;
    if(e.sf<=0&&e.y>0&&e.y<s.py-80){
      e.sf=Math.max(1.1,2.2-s.bd*.08);
      const a=Math.atan2(s.py-e.y,s.px-e.x);
      for(let i=-1;i<=1;i++)ebul(e.x,e.y,a+i*.26,150);
    }
  }
  if(e.z)e.x=e.bx+Math.sin(s.t*(e.sws||2)+e.ph)*(e.swa||40);
  if(!s.lab&&!e.wave)e.x=Math.max(e.r,Math.min(W-e.r,e.x));
}
function silverDeflect(s,e,b){
  if(!e.mirror||e.fz>0||e.y>=s.py-120||e.hp<=1||b.sat)return false;
  b.dead=true;e.mirror=false;e.reflected=true;
  ebul(e.x,e.y,Math.atan2(s.py-e.y,s.px-e.x),118);
  txt(e.x,e.y-28,'反射','#cceeff');return true;
}
function gapPlan(s){
  // Prefer an approach that is already clear, with a small variation between waves.
  let best=Infinity,index=0;
  for(let i=0;i<5;i++){
    const x=W*(i+1)/6;
    let cost=Math.random()*1.5+Math.abs(s.px-x)/W;
    for(const e of s.en)if(e.y<H*.65&&Math.abs(x-e.x)<W/6+e.r)cost++;
    if(cost<best){best=cost;index=i}
  }
  return index;
}
function openPassage(s,dt){
  const row=s.en.filter(e=>e.wave);
  const gap=s.gap??row[0]?.gap;
  if(gap==null)return;
  const x=W*(gap+1)/6;
  // Only clear the moving opening, never promise safety in the entire column.
  for(const e of s.en){
    if(e.wave||e.linking||!e.vy)continue;
    const dy=row.length?Math.min(...row.map(w=>Math.abs(w.y-e.y))):Math.abs(e.y);
    if(dy>e.r+210)continue;
    const side=gap===0?1:gap===4?-1:e.x<x?-1:1;
    const goal=x+side*(W/6+e.r+3);
    const dx=(goal-e.x)*side;
    if(dx<=0)continue;
    const shift=side*Math.min(dx,dt*235);
    e.x+=shift;e.bx+=shift;
  }
}
function drawPassage(c,s){
  const row=s.en.filter(e=>e.wave);
  const gap=s.gap??row[0]?.gap;
  if(gap==null)return;
  const x=W*(gap+1)/6,half=W/6-5,y=Math.max(SAT+125,...row.map(e=>e.y));
  c.save();
  if(row.length){
    for(const e of row){
      const next=row.find(o=>Math.abs(o.x-e.x-W/6)<2);
      if(!next||Math.abs(next.y-e.y)>e.r)continue;
      c.strokeStyle='#b380fa99';c.lineWidth=4;c.beginPath();c.moveTo(e.x,e.y);c.lineTo(next.x,next.y);c.stroke();
    }
  }
  const grad=c.createLinearGradient(0,y-38,0,y+38);
  grad.addColorStop(0,'#5fffe600');grad.addColorStop(.5,'#5fffe626');grad.addColorStop(1,'#5fffe600');
  c.fillStyle=grad;c.fillRect(x-half,y-38,2*half,76);
  c.strokeStyle='#62fadd';c.lineWidth=2;
  for(const side of [-1,1]){
    const edge=x+side*half;
    c.beginPath();c.moveTo(edge-side*8,y-22);c.lineTo(edge,y-22);c.lineTo(edge,y+22);c.lineTo(edge-side*8,y+22);c.stroke();
  }
  c.textAlign='center';c.font='bold 13px system-ui';c.fillStyle='#aaffec';
  c.fillText('すき間',x,y-5);
  for(let i=0;i<2;i++){
    const h=y+3+9*i+Math.sin(s.t*5)*3;
    c.beginPath();c.moveTo(x-9,h+6);c.lineTo(x,h);c.lineTo(x+9,h+6);c.stroke();
  }
  c.restore();
}

// Keep each element's original attack script. Hold it during a phase-change telegraph.
function phaseStep(b,dt){
  if(b.hp<=0||b.dm||b.y<b.ty-2)return;
  const phase=b.hp<=b.mh*.2?3:b.hp<=b.mh*.5?2:1;
  if(phase>(b.phase||1)){
    b.phase=phase;b.charge=1.25;b.offset=phase===2?.22:0;
    warn(phase===2?'第2形態　放射弾':'最終形態　放射弾',1.2);
    burst(b.x,b.y,16,b.c,135);snd(230,.52,'triangle',.055,470);
  }
  if(b.charge>0){
    b.charge-=dt;
    if(b.charge<=0){
      const n=b.phase*4;
      for(let i=0;i<n;i++)ebul(b.x,b.y,TAU*i/n+b.offset,112+b.phase*9);
      snd(280,.26,'triangle',.07,-160);
    }
  }else bossAtk(b,dt);
}
function crystalBoss(c,b){
  const {x,y,r,t}=b,phase=b.phase||1;
  const key=['ice','violet','solar'][phase-1],col=Crystals.colors[key];
  c.save();
  glow(c,x,y,r*1.94,col,b.fl>0?.88:.46);
  if(b.charge>0){
    for(let i=0;i<phase*4;i++){
      const a=TAU*i/(phase*4)+b.offset;
      c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#ffab7a';
      for(let j=0;j<5;j++)c.fillRect(r+8+j*11,-1,5,2);
      c.restore();
    }
  }
  if(b.dm===1){
    c.fillStyle='#ff627830';c.fillRect(b.lx-r,y,2*r,H-y);
  }
  Crystals.sprite(c,key,x,y,r,t,0,b.k);
  for(let i=0;i<phase*2;i++){
    const a=t*.87+TAU*i/(phase*2),d=r+6+2*Math.sin(t*4);
    glint(c,x+d*Math.cos(a),y+d*Math.sin(a),5,col);
  }
  if(b.fl>0)Crystals.ring(c,x,y,r*.68,'#e7ffffbb',0,TAU,2);
  Crystals.cracks(c,b);
  c.restore();
}
