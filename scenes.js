// Space is painted once per resize. Only the hero and live battle need animation.
const TAU=Math.PI*2, sky=document.getElementById('sky');
function fit(c,w,h){
  const k=Math.min(devicePixelRatio||1,2);
  c.width=w*k;c.height=h*k;
  const g=c.getContext('2d');g.setTransform(k,0,0,k,0,0);
  return g;
}
function glow(c,x,y,r,color,alpha=1){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,'transparent');
  c.save();c.globalAlpha=alpha;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
}
function ball(c,x,y,r,col){
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
}
function glint(c,x,y,r,col){
  glow(c,x,y,r*1.6,col,.34);
  c.fillStyle=col;c.beginPath();
  for(let i=0;i<8;i++){const q=i*TAU/8,l=(i%2?.14:i%4===0?.78:1)*r;c.lineTo(x+Math.cos(q)*l,y+Math.sin(q)*l)}
  c.closePath();c.fill();
}
function space(){
  const w=innerWidth,h=innerHeight,c=fit(sky,w,h);
  let seed=31524;
  const R=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  c.fillStyle='#030716';c.fillRect(0,0,w,h);
  c.globalCompositeOperation='lighter';
  glow(c,w*.41,h*.3,h*.69,'#0b2250',.65);
  glow(c,w*.92,h*.5,h*.55,'#331674',.5);
  glow(c,w*.08,h*.5,h*.56,'#064180',.45);
  for(let i=0;i<120;i++){
    const p=R();
    glow(c,w*p,(.63-p*.35+R()*.18)*h,R()*h*.22,p>.56?'#42168e':'#125dc7',.08*R());
  }
  for(let i=0;i<Math.min(2100,w*h/660);i++){
    const x=R()*w,y=h*R(),r=R(),col=R()<.35?'#77afff':'#dbf5ff';
    if(r>.983)glint(c,x,y,2+R()*4,col);
    else{c.globalAlpha=.2+.65*R();ball(c,x,y,.27+r*.73,col);c.globalAlpha=1}
  }
  for(const [x,y,len] of [[.09,.27,.19],[.8,.18,.23],[.92,.36,.13],[.17,.4,.1],[.7,.08,.13]]){
    c.save();c.translate(x*w,y*h);c.rotate(-.62);
    const l=len*Math.min(w,660),g=c.createLinearGradient(0,0,l,0);
    g.addColorStop(0,'#91d8ffae');g.addColorStop(1,'transparent');c.fillStyle=g;
    c.fillRect(0,0,l,1);glow(c,0,0,4,'#a8f4ff',.9);c.restore();
  }
  // A thin blue atmosphere and a textured night side.
  c.globalCompositeOperation='source-over';
  const r=Math.max(h*.68,w*1.06),y=h*.444+r;
  const grd=c.createRadialGradient(w/2,y,0,w/2,y,r+h*.13);
  for(const [k,col] of [[-.15,'#04091b'],[-.04,'#09112c'],[-.008,'#112b62'],[0,'#3d8dce'],[.002,'#85eaff'],[.005,'#3495ec'],[.02,'#145dd591'],[.115,'#0b43d200']]){
    grd.addColorStop((r+k*h)/(r+.13*h),col);
  }
  c.fillStyle=grd;c.fillRect(0,0,w,h);
  c.save();c.translate(w/2,y);c.globalCompositeOperation='lighter';
  for(let i=0;i<2100;i++){
    const q=(R()-.5)*w/r-Math.PI*.5,rad=r-h*.14*R()**2;
    c.beginPath();c.strokeStyle=R()>.8?'#6fd4ff29':'#2c62b71c';c.lineWidth=R()*1.4;
    c.arc(0,0,rad,q,q+R()**4*.04);c.stroke();
  }
  c.restore();glow(c,w*.67,h*.46,66,'#75bdff',.38);
  const fade=c.createLinearGradient(0,h*.44,0,h);
  fade.addColorStop(0,'#04081900');fade.addColorStop(.42,'#050a20e0');fade.addColorStop(1,'#030615ee');
  c.fillStyle=fade;c.fillRect(0,h*.44,w,h*.56);
}
function atom(c,x,y,k,t,sh,main,accent,small=false){
  c.save();c.translate(x,y);c.scale(k,k);c.globalCompositeOperation='lighter';
  glow(c,0,0,100,main,.21);
  const rings=[[-.26,main],[.91,'#a785ff'],[-1.13,accent]];
  for(let front=0;front<=1;front++){
    if(front===1){
      c.globalCompositeOperation='source-over';
      const g=c.createRadialGradient(-9,-13,1,0,0,32);
      g.addColorStop(0,'white');g.addColorStop(.34,'#e3fcff');g.addColorStop(.76,main);g.addColorStop(1,'#0f459b');
      c.shadowBlur=22;c.shadowColor=main;c.fillStyle=g;c.strokeStyle='#ecffff';c.lineWidth=1.4;
      c.beginPath();core(c,0,0,29,sh);c.fill();c.stroke();c.shadowBlur=0;
      if(!small){mark(c,0,0,22,'H');aura(c,0,0,t,main,accent,2.15)}
      c.globalCompositeOperation='lighter';
    }
    for(let i=0;i<3;i++){
      const [ang,col]=rings[i],a=ang+.085*Math.sin(t*.8+i*2),q=(t*(.9+i*.17)+i*2.1)%TAU;
      c.save();c.rotate(a);
      const x=95*Math.cos(q),y=32*Math.sin(q),p=front?0:Math.PI;
      c.beginPath();c.ellipse(0,0,95,32,0,p,p+Math.PI);
      c.lineWidth=front?1.55:1.15;c.globalAlpha=front?.88:.62;
      c.shadowBlur=small?0:9;c.shadowColor=col;c.strokeStyle=col;c.stroke();
      if(!small){
        c.beginPath();c.ellipse(0,0,101,36,0,p,p+Math.PI);
        c.lineWidth=.55;c.globalAlpha=.36;c.stroke();c.globalAlpha=.95;
      }
      if((front&&y>=0)||(!front&&y<0)){
        const size=front?6:4.6;glow(c,x,y,size*3.6,col,.88);
        ball(c,x,y,size,col);ball(c,x-1,y-1,size*.61,'white');
      }
      c.restore();
    }
  }
  c.restore();
}
function animateHero(t){
  const el=document.getElementById('hero');
  if(!el)return;
  let w=el.clientWidth,h=el.clientHeight;
  if(!w||!h)return;
  const g=el._size===w+'x'+h?el.getContext('2d'):fit(el,w,h);
  el._size=w+'x'+h;g.clearRect(0,0,w,h);
  const k=Math.min(w/245,h/198);
  atom(g,w/2,h*.49+Math.sin(t*1.5)*2,k,t,SEL.sh,COLS[SEL.col],COLS[SEL.ac]);
}
function drawLaser(L){
  const active=L.t>L.tel,x=L.x-L.w/2;
  ctx.save();ctx.fillStyle=active?'#ff416b':'#ff395139';ctx.fillRect(x,0,L.w,H);
  if(!active){
    ctx.strokeStyle='#ff657a';ctx.lineWidth=1.5;ctx.setLineDash([8,6]);ctx.strokeRect(x,0,L.w,H);
    ctx.fillStyle='#ff436662';ctx.fillRect(x,0,L.w,Math.min(H,H*L.t/L.tel));
  }else{ctx.fillStyle='#ffedf1';ctx.fillRect(x+3,0,L.w-6,H)}
  ctx.restore();
}
function warn(msg,time=1.7){S.alert=msg;S.alertTime=time}
function barText(y,msg,color,size=14){
  ctx.save();ctx.font='bold '+size+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
  const half=Math.min(W/2-8,ctx.measureText(msg).width/2+14);
  ctx.fillStyle='#071024ea';ctx.strokeStyle=color+'88';ctx.lineWidth=1;
  ctx.beginPath();ctx.roundRect(W/2-half,y-15,half*2,30,10);ctx.fill();ctx.stroke();
  ctx.fillStyle=color;ctx.fillText(msg,W/2,y,2*half-10);ctx.restore();
}
function drawHUD(s){
  ctx.save();
  if(s.gapTime>0){
    const gap=s.gap??s.en.find(e=>e.wave)?.gap;
    if(gap!=null){
      const x=W*(gap+1)/6;ctx.fillStyle='#4dffd21c';ctx.fillRect(x-W/6,SAT+100,W/3,H-SAT-180-SAB);
      ctx.strokeStyle='#63ffe3';ctx.lineWidth=2;
      for(let i=0;i<3;i++){const y=SAT+145+12*i+Math.sin(s.t*6)*5;ctx.beginPath();ctx.moveTo(x-10,y+7);ctx.lineTo(x,y);ctx.lineTo(x+10,y+7);ctx.stroke()}
      if(s.waveCount<2){ctx.fillStyle='#aaffed';ctx.textAlign='center';ctx.font='bold 13px system-ui';ctx.fillText('すき間',x,SAT+136)}
    }
  }
  ctx.fillStyle='#03091ad9';ctx.fillRect(0,0,W,SAT+56);ctx.fillRect(0,H-SAB-64,W,64+SAB);
  const y=SAT+7;
  ctx.textAlign='left';ctx.textBaseline='top';ctx.font='bold 21px system-ui';ctx.fillStyle='#fff';
  ctx.fillText(num(s.score),13,y);
  ctx.font='bold 10px system-ui';ctx.fillStyle='#98badd';
  ctx.fillText(s.lab?'LAB  /  '+s.lab.name:'STAGE '+(s.bd+1)+'   BEST '+num(best),14,y+27,152);
  ctx.textAlign='right';ctx.font='bold 20px system-ui';ctx.fillStyle='#63f9ff';
  ctx.fillText(symbol(s.lvl),W-64,y);
  ctx.font='bold 11px system-ui';ctx.fillStyle='#bbd7f1';ctx.fillText('Lv.'+s.lvl,W-64,y+26);
  ctx.textAlign='center';ctx.font='bold 15px system-ui';ctx.fillStyle='#f7fbff';
  ctx.fillText(clock(s.lab?Math.ceil(180-s.t-1e-8):s.t),W*.54,y+6);
  ctx.fillStyle='#1c3457';ctx.fillRect(0,y+44,W,5);
  ctx.fillStyle='#ffe275';ctx.fillRect(0,y+44,W*Math.min(1,s.xp/s.need),5);
  let row=y+(s.boss?94:71);
  if(s.lvl===1&&!s.boss){barText(row,'H 水素  →  He ヘリウム     '+s.xp+' / '+s.need,'#ffe486',13);row+=35}
  if(s.alertTime>0)barText(row,'⚠   '+s.alert,'#ff999b',15);
  else if(s.hint>0)barText(row,'黄色い電子を集めよう','#ffe486');
  else if(s.evoT>0)barText(row,s.evoText,'#80fbff');
  else if(toast)barText(row,toast.s,'#82efb8',13);
  if(s.combo>=2){
    const m=1+Math.min(7,Math.floor(s.combo/4)), pulse=Math.max(0,s.comboPulse||0);
    ctx.fillStyle=m>=4?'#ff9bc4':'#ffce85';ctx.textAlign='right';
    ctx.font='italic 900 '+(16+Math.floor(pulse*12))+'px system-ui';
    ctx.fillText(s.combo+' COMBO ×'+m,W-12,H-SAB-90,148);
  }
  ctx.textAlign='left';ctx.fillStyle='#ffdb7b';ctx.font='bold 12px system-ui';
  ctx.fillText((s.rev?'復活 ×1  ':'')+(s.bt>0?'強化中 '+Math.ceil(s.bt)+'秒':''),9,H-SAB-85);
  chips();ctx.restore();
}
