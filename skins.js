// Stable part IDs. The order in the editor must never change the meaning of an old save.
const Skins=(()=>{
  const key='as_looks_v1';
  const legacy={
    main:['sky','lemon','mint','pink','orange','lilac'],
    mark:['off','element'],
    shot:['bar','dot','gem','spark','hoop','twin','tip','cross'],
    aura:['off','pulse','ring','glow','twinkle','bloom','galaxy','crown','halo'],
    trail:['off','line','fire','mist','spray','stream','meteor','binary','aurora']
  };
  const palette={
    sky:['水色','#77ddff'],lemon:['黄色','#ffee55'],mint:['ミント','#55ff99'],
    pink:['ピンク','#ff88aa'],orange:['みかん','#ffaa66'],lilac:['藤色','#cc99ff'],
    blue:['氷青','#489aff'],white:['白','#effaff'],sakura:['桜色','#ffbfd7'],
    navy:['夜空','#1a2252'],gold:['金色','#ffca55'],iris:['青紫','#8876ff'],
    aqua:['青緑','#39edce'],peach:['桃色','#ff7398'],sun:['夕焼け','#ff7c32']
  };
  const parts={
    main:palette,sub:palette,finish:{glass:'ガラス',ice:'結晶',pearl:'パール',eclipse:'日食',chip:'回路',flame:'炎'},
    orbit:{one:'ひとつ',pair:'交差',triple:'三重',split:'分割',petal:'花びら',lean:'スイング'},
    mark:{off:'なし',element:'元素',star:'星',moon:'月',snow:'雪の結晶'},
    shot:{bar:'光線',dot:'丸',gem:'ひし形',spark:'四つ星',hoop:'リング',twin:'二本線',tip:'三角',cross:'クロス',shard:'氷片',drop:'しずく',wing:'光の羽',comet:'彗星'},
    aura:{off:'なし',pulse:'パルス',ring:'リング',glow:'グロー',twinkle:'きらめき',bloom:'星の花',galaxy:'銀河',crown:'星の冠',halo:'虹の環'},
    trail:{off:'なし',line:'ライン',fire:'火花',mist:'もや',spray:'ひろがり',stream:'ながれ',meteor:'流星',binary:'二重星',aurora:'オーロラ',
      frost:'霜',petals:'花びら',after:'残光',trace:'光の回路',fan:'ほうき星'},
    power:{low:'ひかえめ',normal:'標準',high:'華やか'}
  };
  const rewards=[...legacy.trail.slice(6),...legacy.aura.slice(5)];
  function preset(name,main,sub,finish,orbit,shot,aura,trail){
    return {name,look:{main,sub,finish,orbit,mark:'off',shot,aura,trail,power:'normal'}}
  }
  const sets={
    star:preset('一番星','lemon','sky','glass','one','spark','glow','off'),
    frost:preset('氷の結晶','blue','white','ice','pair','shard','twinkle','frost'),
    cherry:preset('桜星雲','sakura','lilac','pearl','petal','wing','off','petals'),
    sun:preset('金環日食','navy','gold','eclipse','one','hoop','off','after'),
    neon:preset('ネオン回路','aqua','iris','chip','split','twin','off','trace'),
    dawn:preset('夜明けの彗星','sun','peach','flame','lean','comet','glow','fan')
  };
  const original={
    main:legacy.main[SEL.col],sub:legacy.main[SEL.ac],mark:legacy.mark[SEL.mk],
    shot:legacy.shot[SEL.bl],aura:legacy.aura[SEL.au],trail:legacy.trail[SEL.tr],
    finish:'glass',orbit:'one',power:'normal',base:''
  };
  const fields=Object.keys(parts);
  const color=id=>palette[id][1];
  const locked=id=>rewards.indexOf(id)>=countPrizes();
  const equal=(a,b)=>fields.every(f=>a[f]===b[f]);
  function clean(value){
    const out={base:Object.hasOwn(sets,value?.base)?value.base:''};
    for(const f of fields){
      const id=value?.[f];
      out[f]=typeof id==='string'&&Object.hasOwn(parts[f],id)?id:original[f];
      if(locked(out[f]))out[f]='off';
    }
    if(!out.base)out.base=Object.keys(sets).find(k=>equal(sets[k].look,out))||'';
    return out
  }
  function labelOf(s){
    const set=Object.values(sets).find(row=>equal(row.look,s));
    if(set)return set.name;
    return sets[s.base]?sets[s.base].name+'・アレンジ':'マイスタイル'
  }
  // Defer migration until album progress has been restored. Viewing never writes a save.
  const record=i=>read(key,{})?.[i]||{};
  function equipped(i){return clean(record(i).look)}
  function put(i,changes){
    const raw=read(key,{});
    const all=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
    return write(key,{...all,[i]:{...all[i],...changes}})
  }
  function equip(i,s){
    if(locked(s.trail)||locked(s.aura))return false;
    return put(i,{look:clean(s)})
  }

  function favorites(i){
    const saved=record(i).favorites;
    return Array.from({length:3},(_,j)=>{
      const v=saved?.[j];
      return v?.look&&typeof v.name==='string'?{name:v.name.slice(0,12),look:clean(v.look)}:null
    })
  }
  function saveFavorite(i,j,value){
    if(value&&(locked(value.look.aura)||locked(value.look.trail)))return false;
    const list=favorites(i);list[j]=value;
    return put(i,{favorites:list})
  }
  function oval(c,x,y,rx,ry,ang,col){
    c.beginPath();c.ellipse(x,y,rx,ry,ang,0,TAU);c.fillStyle=col;c.fill()
  }
  function ring(c,x,y,r,col,w){
    c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()
  }
  function star(c,x,y,r,col,n=4,inner=.32){
    c.beginPath();for(let i=0;i<2*n;i++){
      const a=i*Math.PI/n-Math.PI/2,d=i%2?inner*r:r;
      c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)
    }
    c.closePath();c.fillStyle=col;c.fill()
  }
  function material(c,s,pc,ac,t,small){
    const type=s.finish;
    c.fillStyle=pc;c.fillRect(-48,-48,96,96);
    if(type==='ice'){
      // Each face is lit independently so the facets survive at thumbnail size.
      const nodes=Array.from({length:8},(_,i)=>{
        const a=i*TAU/8+.21,w=13+5*(i%2);
        return [w*Math.cos(a)-3,w*Math.sin(a)-5,47*Math.cos(a),47*Math.sin(a)]
      });
      function face(points,fill){
        c.beginPath();for(const p of points)c.lineTo(...p);
        c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle='#e7fcff6e';c.lineWidth=.65;c.stroke()
      }
      const tones=['#03184a80','#04195136','#b2fbff46','#e7fdffba','#ffffff76','#f9ffffca','#dbf6ff42','#07175956'];
      for(let i=0;i<8;i++){
        const a=nodes[i],b=nodes[(i+1)%8],p=a.slice(0,2),q=b.slice(0,2);
        face([p,q,b.slice(2)],tones[i]);
        face([p,a.slice(2),b.slice(2)],tones[(i+3)%8]);
        face([p,q,[-4,-3]],tones[(i+6)%8])
      }
    }else if(type==='pearl'){
      const g=c.createRadialGradient(-6,-7,1,0,0,39);
      g.addColorStop(0,'white');g.addColorStop(.33,'#fff6faf0');g.addColorStop(.67,pc);g.addColorStop(1,ac);
      c.fillStyle=g;c.fillRect(-48,-48,96,96);
      oval(c,7,14,18,7,-.42,'#fff9');
      for(let j=0;j<5;j++){
        const a=j*TAU/5+t*.36;
        oval(c,12*Math.cos(a),12*Math.sin(a),6,11,a+Math.PI/2,ac+'60')
      }
      ball(c,0,0,4,'#fff6e7');oval(c,-13,-16,10,4,-.62,'#fff')
    }else if(type==='eclipse'){
      const g=c.createRadialGradient(-5,3,10,-4,3,37);
      g.addColorStop(0,'#02051d');g.addColorStop(.65,pc);g.addColorStop(.84,ac);g.addColorStop(.91,'#fffde3');g.addColorStop(1,ac);
      c.fillStyle=g;c.fillRect(-48,-48,96,96);
      c.strokeStyle=ac+'88';c.lineWidth=.9;c.beginPath();c.arc(-1,1,25,1.28,3.5);c.stroke()
    }else if(type==='chip'){
      c.fillStyle='#041730';c.fillRect(-48,-48,96,96);
      c.fillStyle=pc+'26';c.fillRect(-40,-40,80,80);
      for(let j=0;j<4;j++){
        c.rotate(Math.PI/2);c.beginPath();c.strokeStyle=j%2?ac:pc;c.lineWidth=small?3.2:1.75;
        c.moveTo(0,-37);c.lineTo(0,-21);c.lineTo(8,-13);c.lineTo(12,-13);
        c.moveTo(-8,-30);c.lineTo(-8,-23);c.lineTo(-16,-15);c.lineTo(-16,-6);c.stroke();
        ball(c,12,-13,2.7,'#fff');ball(c,-16,-6,2,pc)
      }
      c.rotate(Math.PI/4);c.strokeStyle=pc;c.lineWidth=2;c.strokeRect(-7,-7,14,14);
      c.fillStyle='#eaffff';c.fillRect(-3,-3,6,6)
    }else{
      const g=c.createLinearGradient(0,-32,5,33);
      g.addColorStop(0,'#ffffd7');g.addColorStop(.25,'#ffdc79');g.addColorStop(.56,pc);g.addColorStop(1,ac);
      c.fillStyle=g;c.fillRect(-48,-48,96,96);
      for(let j=0;j<5;j++){
        const x=j*14-28,h=6*Math.cos(t*2+j)+j%2*10;
        c.beginPath();c.moveTo(x-10,38);c.bezierCurveTo(x-12,14,x+9,8,x-3,-6-h);
        c.bezierCurveTo(x+9,0,x+12,21,x+15,38);c.fillStyle=j%2?ac+'aa':'#fff1a077';c.fill()
      }
      oval(c,-5,-16,18,8,-.24,'#fffad977')
    }
  }
  function paintCore(c,sh,s,t,pc,ac,small){
    c.save();c.beginPath();core(c,0,0,30,sh);c.clip();
    if(s.finish!=='glass'){
      material(c,s,pc,ac,t,small);
      c.restore();
      c.beginPath();core(c,0,0,30,sh);c.strokeStyle=s.finish==='eclipse'?ac:s.finish==='chip'?pc:'#ffffffd9';
      c.lineWidth=small?3.5:s.finish==='eclipse'?2.6:1.5;c.stroke();
      if(s.finish==='eclipse'&&!small){
        const a=-.53+.18*Math.sin(t),r=sh===0?30:27;
        glow(c,r*Math.cos(a),r*Math.sin(a),23,ac,.96);
        star(c,r*Math.cos(a),r*Math.sin(a),10,'#fff6c9')
      }
      return
    }
    const g=c.createRadialGradient(-11,-13,0,0,0,38);
    g.addColorStop(0,'#fff');g.addColorStop(.17,pc);g.addColorStop(.62,pc);g.addColorStop(1,'#071130');
    c.fillStyle=g;c.fillRect(-48,-48,96,96);
    const sheen=c.createLinearGradient(0,-32,0,28);
    sheen.addColorStop(0,'#ffffffa0');sheen.addColorStop(.5,'#ffffff00');sheen.addColorStop(.9,'#03153142');sheen.addColorStop(1,'#ffffff99');
    c.fillStyle=sheen;c.fillRect(-48,-48,96,96);
    if(!small){
      oval(c,-7,-12,21,13,-.31,'#ffffff26');
      oval(c,-12,-15,6.5,3.7,-.55,'#fffffff0');
      ball(c,-4,-20,1.75,'#fff');
      c.strokeStyle='#ffffff91';c.lineWidth=1.3;c.beginPath();c.arc(0,0,26,.6,1.94);c.stroke()
    }
    c.restore();
    c.beginPath();core(c,0,0,30,sh);c.strokeStyle='#ffffffd4';c.lineWidth=small?2.4:1.3;c.stroke()
  }
  function emblem(c,s,sym,small){
    if(s.mark==='off')return;
    c.save();c.fillStyle='#04132d';c.strokeStyle='#ffffffe6';c.lineWidth=small?3:2;c.lineJoin='round';
    if(s.mark!=='element'){
      const ink=s.finish==='chip'||s.finish==='eclipse'||s.main==='navy'?'#fffad7':'#091942';
      if(s.mark==='star')star(c,0,0,16,ink,5,.47);
      if(s.mark==='moon'){
        c.beginPath();c.arc(0,0,14,-1.5,1.78,true);
        c.bezierCurveTo(14,15,16,4,16,3);c.bezierCurveTo(3,10,-7,-8,1,-14);
        c.fillStyle=ink;c.fill()
      }
      if(s.mark==='snow'){
        c.strokeStyle=ink;c.lineWidth=small?4:2.4;c.lineCap='round';
        for(let i=0;i<6;i++){
          c.beginPath();c.moveTo(0,0);c.lineTo(0,-15);c.moveTo(-4,-11);c.lineTo(0,-7);c.lineTo(4,-11);c.stroke();c.rotate(Math.PI/3)
        }
      }
      c.restore();return
    }
    const size=small?(sym.length>1?30:36):24;
    c.font='bold '+size+'px system-ui';c.textAlign='center';c.textBaseline='middle';
    c.strokeText(sym,0,1,46);c.fillText(sym,0,1,46);c.restore()
  }
  function orbit(c,s,t,ac,front,small,tilt){
    const mode=s.orbit,n=mode==='triple'?3:mode==='pair'?2:1;
    for(let j=0;j<n;j++){
      c.save();
      const angle=mode==='triple'?j*Math.PI/3+.29*t:mode==='pair'?(j?-.74:.74):
        mode==='lean'?.32+tilt*.7:mode==='petal'?.28+.28*Math.sin(t):
        s.finish==='eclipse'?.17:-.34+.12*Math.sin(.88*t);
      c.rotate(angle);
      const w=small?57:n>1?68:75,h=small?19:mode==='petal'?30:mode==='lean'?15:24;
      const half=front?0:Math.PI;
      c.globalAlpha=(front?.94:.58)*(small?.74:1);c.strokeStyle=ac;c.lineWidth=small?3:mode==='split'?2.6:1.65;
      if(mode==='split'){c.setLineDash([20,8,4,7]);c.lineDashOffset=-19*t}
      if(s.finish==='eclipse')c.globalAlpha*=.66;
      c.beginPath();c.ellipse(0,0,w,h,0,half,half+Math.PI);c.stroke();
      if(!small&&n===1){
        c.globalAlpha=.28;c.lineWidth=.95;c.beginPath();c.ellipse(0,0,w+4,h+3,0,half,half+Math.PI);c.stroke()
      }
      const dots=mode==='petal'?5:mode==='split'?3:1;
      for(let i=0;i<dots;i++){
        const a=t*(1.9+j*.28)*(mode==='petal'?.48:1)+j*1.37+.65+TAU*i/dots;
        if((Math.sin(a)>=0)!==front)continue;
        const x=w*Math.cos(a),y=h*Math.sin(a),r=small?5:front?6:4.5;
        c.globalAlpha=1;
        if(!small&&s.power!=='low'){
          glow(c,x,y,r*3.4,ac,.9);
          if(mode!=='petal')for(let l=1;l<9;l++){const q=a-l*.048;ball(c,w*Math.cos(q),h*Math.sin(q),r*(9-l)*.045,ac)}
        }
        if(mode==='petal'){
          oval(c,x,y,r*.56,r*1.38,a+t,ac);oval(c,x-1,y,r*.27,r*.82,a+t,'#fff')
        }else{
          ball(c,x,y,r,ac);ball(c,x-r*.15,y-r*.18,r*.51,'#fff')
        }
      }
      c.restore()
    }
  }
  function aura(c,s,t,pc,ac,small){
    const a=s.aura;if(a==='off')return;
    c.save();
    const power=s.power==='low'?.45:s.power==='high'?1.15:.88;
    c.globalAlpha=Math.min(1,power*(small?.58:1));
    if(a==='glow')glow(c,0,0,small?78:106,pc,c.globalAlpha*.63);
    else if(a==='pulse')ring(c,0,0,53+7*Math.sin(3*t),pc,small?3:1.4);
    else if(a==='ring'){
      c.setLineDash([8,11]);c.lineDashOffset=t*12;ring(c,0,0,52,pc,small?3:1.5);c.lineDashOffset=-t*8;ring(c,0,0,64,ac,small?3:1.5)
    }else if(a==='twinkle'){
      for(let i=0;i<5;i++){const q=t+i*TAU/5;star(c,53*Math.cos(q),53*Math.sin(q),6+2*Math.sin(q*4),pc)}
    }else rewardAura(c,0,0,t,legacy.aura.indexOf(a),2.5);
    c.restore()
  }
  function body(c,x,y,r,t,sh,s,sym='H',small=false,tilt=0){
    const pc=color(s.main),ac=s.sub==='navy'?'#6577b6':color(s.sub);
    c.save();c.translate(x,y);c.scale(r/30,r/30);
    if(!small){
      aura(c,s,t,pc,ac,false);
      if(s.power==='high'){
        for(let i=0;i<10;i++){
          const a=t*.53+i*2.4,r=52+15*Math.sin(i*3.5+t);
          star(c,r*Math.cos(a),r*Math.sin(a),2.6+1.8*Math.sin(i+t*3),i%2?pc:ac)
        }
      }
      glow(c,0,0,s.power==='low'?43:64,pc,.53)
    }
    orbit(c,s,t,ac,false,small,tilt);
    paintCore(c,sh,s,t,pc,ac,small);
    orbit(c,s,t,ac,true,small,tilt);
    emblem(c,s,sym,small);
    c.restore()
  }
  function shot(c,x,y,s,k=1){
    const pc=color(s.main),col=s.main==='navy'?(s.sub==='navy'?'#9abaff':color(s.sub)):pc;
    c.save();c.translate(x,y);c.scale(k,k);
    c.fillStyle=c.strokeStyle=col;c.lineWidth=2;
    switch(s.shot){
      case 'shard':
        c.beginPath();c.moveTo(0,-10);c.lineTo(4,2);c.lineTo(1,8);c.lineTo(-3,3);c.closePath();c.fill();
        c.fillStyle='#e0faff';c.beginPath();c.moveTo(0,-10);c.lineTo(1,8);c.lineTo(-3,3);c.fill();break;
      case 'drop':
        c.beginPath();c.moveTo(0,-9);c.bezierCurveTo(-15,12,15,12,0,-9);c.fill();ball(c,-1,1,1.6,'#fff');break;
      case 'wing':
        for(const j of [-1,1]){
          oval(c,3*j,-1,2.5,6,j*.57,col);oval(c,2*j,3,1.5,4,j*1.04,'#fff')
        }break;
      case 'comet':
        c.beginPath();c.moveTo(-4,-3);c.lineTo(0,10);c.lineTo(4,-3);c.fill();
        ball(c,0,-3,4,col);ball(c,0,-4,2.6,'#fff');break;
      case 'spark':
        star(c,0,0,8,col,4,.36);star(c,0,0,4.3,'#fff');break;
      case 'gem':
        c.beginPath();c.moveTo(0,-8);c.lineTo(5,0);c.lineTo(0,8);c.lineTo(-5,0);c.closePath();c.fill();
        c.fillStyle='#fff';c.fillRect(-1.2,-5,2.4,10);break;
      case 'dot':ball(c,0,0,3.6,col);ball(c,0,-.6,1.7,'white');break;
      case 'hoop':ring(c,0,0,4,col,2);break;
      case 'twin':c.fillRect(-4,-7,2.5,14);c.fillRect(1.5,-7,2.5,14);break;
      case 'tip':c.beginPath();c.moveTo(0,-8);c.lineTo(5,6);c.lineTo(-5,6);c.fill();break;
      case 'cross':c.beginPath();c.moveTo(-5,-5);c.lineTo(5,5);c.moveTo(5,-5);c.lineTo(-5,5);c.stroke();break;
      default:c.fillRect(-2,-7,4,13);c.fillStyle='#fff';c.fillRect(-.7,-6,1.4,9)
    }
    c.restore()
  }
  // A time-bounded history is local to each scene and never consumes combat RNG or particles.
  function track(path,x,y,t){
    const last=path.at(-1);
    if(!last||t-last.t>=.014)path.push({x,y,t});
    else if(t===last.t)return;
    while(path.length&&(path[0].t<t-.72||path.length>48))path.shift()
  }
  function tail(c,path,s,t,small=false){
    const id=s.trail;if(id==='off'||path.length<2)return;
    const k=small?.62:1,pc=color(s.main);
    c.save();c.lineCap='round';
    const density=s.power==='low'?2:1;
    for(let i=density;i<path.length;i+=density){
      const p=path[i-density],q=path[i],age=t-q.t,f=1-age/.72,dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);
      if(d<.2||f<=0)continue;
      const amp=Math.min(1,d/(density*1.1)),phase=q.t*15;
      c.globalAlpha=Math.min(1,f*amp*(small?.57:.93)*(s.power==='low'?.62:s.power==='high'?1.28:1));
      const line=(col,width,off=0,end=off)=>{
        c.lineWidth=Math.max(.35,width*k*f);c.strokeStyle=col;c.beginPath();
        c.moveTo(p.x-dy/d*off,p.y+dx/d*off);c.lineTo(q.x-dy/d*end,q.y+dx/d*end);c.stroke()
      };
      if(id==='frost'){
        if(f<.38)continue;
        line(pc,3.5);if(i%3===0)star(c,q.x+Math.sin(phase*3)*7*k,q.y,4*f*k,'#e0f9ff')
      }else if(id==='petals'){
        if(Math.floor(30*q.t)%3===0){
          const x=q.x+15*k*Math.sin(phase*2)*age,y=q.y+age*31*k;
          oval(c,x,y,3.1*k,6*k,phase+t,pc);oval(c,x-1,y,1.6*k,4*k,phase+t,'#fff9')
        }
      }else if(id==='after'){
        line(color(s.sub),6);line('#fffecc',2);
        if(i%5===0)ring(c,q.x,q.y,6*f*k,color(s.sub),k*1.3)
      }else if(id==='trace'){
        c.lineWidth=2*k;c.strokeStyle=pc;c.beginPath();c.moveTo(p.x,p.y);
        c.lineTo(q.x,p.y);c.lineTo(q.x,q.y);c.stroke();
        if(i%6===0)ring(c,q.x,q.y,3*k,color(s.sub),1.6*k)
      }else if(id==='fan'){
        const spread=Math.min(17,d*2)*age*k;
        for(let j=-2;j<=2;j++)line(j%2===0?pc:color(s.sub),j===0?5:2.3,j*spread)
      }else if(id==='meteor'){
        line('#ffba36',7);line('#fff9ae',3);
        if(!small&&s.power!=='low'&&Math.floor(q.t*60)%4===0)star(c,q.x+Math.sin(phase*4)*8,q.y+Math.cos(phase*2)*8,3*f,'#fff6a3')
      }else if(id==='binary'){
        for(const j of [-1,1])line(j===1?'#a29aff':'#ff9ee4',4,j*k*8*Math.sin(15*p.t),j*k*8*Math.sin(phase))
      }else if(id==='aurora'){
        for(let j=-1;j<=1;j++)line('hsl('+((q.t*136+360+j*38)%360)+',90%,69%)',5,j*4*k)
      }else if(id==='line')line(pc,5);
      else if(id==='mist')ball(c,q.x+Math.sin(phase)*6,q.y,9*k*f,pc+'66');
      else{
        const width=(id==='spray'?26:8)*age*k;
        ball(c,q.x+width*Math.sin(phase*8),q.y+width*Math.cos(phase*6),k*(id==='fire'?2.4:3)*f,id==='stream'?color(s.sub):pc)
      }
    }
    c.restore()
  }
  function rings(c,x,y,hr,shield){
    c.save();ring(c,x,y,hr,'#04243a',2.8);ring(c,x,y,hr,'#7ffffe',1.15);
    for(let i=0;i<shield;i++)ring(c,x,y,26+i*5,'#55ff99',2);
    c.restore()
  }
  function underlay(c,x,y,s,t,path){
    tail(c,path,s,t,true);
    c.save();c.translate(x,y);c.scale(.3,.3);aura(c,s,t,color(s.main),color(s.sub),true);c.restore()
  }
  function pilot(c,x,y,t,cc,s,sym,hr,shield,tilt){
    body(c,x,y,Math.min(9,hr*.82),t,cc,s,sym,true,tilt);
    rings(c,x,y,hr,shield)
  }
  function sampleCore(c,cc,s,withMark){
    paintCore(c,cc,s,1,color(s.main),color(s.sub),false);
    if(withMark)emblem(c,s,'H',false)
  }
  return {parts,sets,rewards,color,locked,equal,labelOf,equipped,equip,favorites,saveFavorite,
    body,shot,tail,track,underlay,pilot,sampleCore,aura}
})();
