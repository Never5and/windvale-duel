
const PI=Math.PI,TAU=2*PI,roof=[[42,3,508,494],[590,79,405,412],[1064,100,457,388],[55,512,522,496],[589,589,413,410],[1047,600,462,398]];
const troops=[0,1,2,4,5,6,8,9,10,11,12,13];
let cameraKick=0,activeTime=0,lastCD=4,lastMini=0,windLane=0;
function rect(c,x,y,w,h,r){
 c.beginPath();
 if(c.roundRect){c.roundRect(x,y,w,h,r);return}
 r=Math.max(0,Math.min(r,Math.abs(w)/2,Math.abs(h)/2));
 c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();
}
function oval(c,x,y,rx,ry,fill,stroke,width=1){
 if(rx<.01||ry<.01)return;
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
function line(c,x,y,a,b,color,width=1){
 c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineWidth=width;c.strokeStyle=color;c.stroke();
}
function textAt(c,txt,x,y,h,color='#fff',stroke='#0c1931',weight=900){
 c.save();c.textAlign='center';c.textBaseline='middle';
 c.font=weight+' '+h+'px "Arial Black",Arial,"Microsoft YaHei",sans-serif';
 c.lineJoin='round';c.lineWidth=Math.max(2,h*.20);
 if(stroke){c.strokeStyle=stroke;c.strokeText(txt,x,y)}
 c.fillStyle=color;c.fillText(txt,x,y);c.restore();
}
function star(c,x,y,r,n,fill,rot=0,f=.34){
 c.beginPath();for(let k=0;k<2*n;k++){const a=k*PI/n+rot,d=k%2?r*f:r;c.lineTo(x+d*Math.cos(a),y+d*Math.sin(a))}c.closePath();
 c.fillStyle=fill;c.fill();
}
function glow(c,x,y,r,tone){
 if(r<=0)return;
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,tone);g.addColorStop(1,tone.slice(0,7)+'00');
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
}
function meter(c,x,y,w,h,hp,s,shield=false){
 const r=h*.34,pad=Math.max(1.1,h*.145);
 rect(c,x-w/2,y-h/2,w,h,r);c.fillStyle='#101c32';c.fill();
 c.strokeStyle='#0a1323';c.lineWidth=pad*.62;c.stroke();
 c.save();
 rect(c,x-w/2+pad,y-h/2+pad,w-pad*2,h-pad*2,r*.6);c.clip();
 c.fillStyle='#2c3441';c.fillRect(x-w/2,y-h/2,w,h);
 const len=(w-2*pad)*clamp(hp,0,1);
 c.fillStyle=shield?'#f5bb34':s?'#ea383b':'#1373ed';c.fillRect(x-w/2+pad,y-h/2,len,h);
 c.fillStyle=shield?'#fff1b0':s?'#ff8170':'#56d5ff';c.fillRect(x-w/2+pad,y-h/2,len,h*.46);
 c.restore();
}
function castleSprite(c,b,x,y,size){
 const k=b.s*3+(b.id===BASE?0:b.id===POST?1:2);
 const [sx,sy,sw,sh]=roof[k];
 const h=size*sh/sw;
 const off=b.id===7?.36:.335;
 const bottom=y+size*off;
 c.save();
 c.translate(x,bottom);
 const recoil=Math.max(0,b.atk/.31);
 if(recoil>0)c.translate(-dir(b.s)*Math.sin(recoil*PI)*size*.033,0);
 if(b.hit>.055)c.translate(Math.sin(b.hit*82)*size*.018,0);
 oval(c,0,-size*.063,size*.49,size*.149,'#19261952');
 oval(c,0,-size*.061,size*.4,size*.111,'#1f271b7d');
 if(b.wait>0){c.globalAlpha=.56;c.translate(0,-size*.08*b.wait)}
 c.drawImage(img.buildings,sx,sy,sw,sh,-size*.5,-h,size,h);
 if(b.stun>0){
  oval(c,0,-size*.34,size*.53,size*.44,'#96f6ff50','#d2ffffbb',size*.019);
  frost(c,0,-size*.45,size*.19);
 }
 if(b.chill>0)frost(c,size*.25,-h*.62,size*.125);
 if(b.hit>.04){glow(c,size*.05,-h*.44,size*.47,'#ffe59683')}
 if(b.hp/b.hmax<.42&&prefs.frames){
  for(let j=0;j<4;j++){
   const a=(activeTime*.79+j*.26)%1;
   c.globalAlpha=(1-a)*.62;
   oval(c,-size*(.2+a*.09),-size*(.42+a*.52),size*(.035+.05*a),size*(.035+.05*a),'#252238');
  }
  c.globalAlpha=1;
  glow(c,-size*.22,-size*.42,size*.2,'#ff7029ef');
 }
 c.restore();
 return bottom-h;
}
function frost(c,x,y,r){
 c.save();c.translate(x,y);
 for(let j=0;j<6;j++){
  c.rotate(PI/3);line(c,0,0,0,r,'#faffff',r*.14);
  line(c,0,r*.55,r*.25,r*.79,'#c7ffff',r*.11);
  line(c,0,r*.55,-r*.25,r*.79,'#c7ffff',r*.11);
 }
 c.restore();
}
function troopSprite(c,u,x,y,size,ghost=false){
 const data=C[u.id],ix=troops.indexOf(u.id);if(ix<0)return;
 const flight=data.flight?Math.min(size*.35,Math.max(0,y-size*.88-bh*.122)):0;
 const leap=!!u.moving&&u.atk<=.02;
 const motion=u.stun?0:Math.abs(Math.sin(u.walk*.095));
 const bounce=data.flight?Math.sin(activeTime*5.3+u.uid)*size*.044:leap?motion*size*.049:0;
 const bottom=Math.max(size*1.06,y+size*.17-flight-bounce);
 const frame=u.atk>.065?3:leap&&u.stun<=0?(Math.floor(u.walk/18)%2?2:1):0;
 const src=img['unit'+Math.floor(ix/4)],step=src.naturalWidth/4;
 c.save();
 c.translate(x,y+size*.095);
 oval(c,0,0,size*.40,size*.137,'#18261560');
 oval(c,0,0,size*.385,size*.116,u.s?'#ef3b47a3':'#0a79ffb5',u.s?'#ffc1a3':'#adf4ff',size*.024);
 if(u.hurry&&prefs.frames){
  const d=dir(u.s);
  for(let j=0;j<3;j++){
   const f=(activeTime*3+j*.3)%1;
   line(c,-d*size*f*.5,-j*size*.126,-d*size*(.52+f*.55),-j*size*.126,'#ffed9abb',size*.028)
  }
 }
 c.translate(0,bottom-y-size*.095);
 if(u.wait>0||ghost)c.globalAlpha*=.67;
 if(u.wait>0)c.translate(0,-size*u.wait*.24);
 if(u.hit>.04)c.translate(-dir(u.s)*size*.032,0);
 const sign=u.facing||dir(u.s);
 if(u.atk>.05)c.translate(sign*Math.sin(u.atk/.31*PI)*size*.09,0);
 c.scale(sign,1);
 c.drawImage(src,Math.round(step*frame)+1,Math.round(step*(ix%4))+1,Math.floor(step)-2,Math.floor(step)-2,-size*.5,-size,size,size);
 if(u.hit>.07)glow(c,-size*.02,-size*.45,size*.43,'#fffdd689');
 if(u.shield){
  oval(c,0,-size*.438,size*.485,size*.52,'#ffde6f1f','#ffec8ccc',size*.026);
 }
 if(u.stun>0){oval(c,0,-size*.46,size*.49,size*.51,'#80dfff66','#92eaff',size*.025);frost(c,.06*size,-size*.49,size*.21)}
 else if(u.slow>0||u.chill>0)frost(c,size*.28,-size*.62,size*.105);
 if(u.wait>0)oval(c,0,-size*.12,size*(.42-u.wait*.14),size*.13,null,'#fff4cbbb',size*.034);
 c.restore();
 return bottom-size;
}
function rubble(c,b,x,y,sz){
 oval(c,x,y+sz*.045,sz*.45,sz*.16,'#42392788');
 for(let k=0;k<9;k++){
  c.save();c.translate(x+Math.cos(k*3.4)*sz*.31,y+(k-5)*sz*.024);
  c.rotate(Math.sin(k*32)*.54);rect(c,-sz*.11,-sz*.061,sz*.19,sz*.117,sz*.02);c.fillStyle=k%2?'#73685b':'#a39684';c.fill();
  line(c,-sz*.098,-sz*.048,sz*.06,-sz*.048,'#d1c5a3',sz*.022);c.restore();
 }
 const d=dir(b.s);
 line(c,x,y,x+d*sz*.08,y-sz*.31,'#593411',sz*.031);
 c.beginPath();c.moveTo(x+d*sz*.078,y-sz*.32);c.lineTo(x+d*sz*.27,y-sz*.23);c.lineTo(x+d*sz*.046,y-sz*.17);c.fillStyle=TEAM[1-b.s];c.fill();
}
function entities(c,g,sx,sy,ox,oy,sz,detail=true){
 const all=g.towers.concat(g.units).sort((a,b)=>(C[a.id].flight?1:0)-(C[b.id].flight?1:0)||a.y-b.y||a.uid-b.uid);
 const bars=[];
 for(const a of all){
  const data=C[a.id],main=data.main,sz0=data.size*sz;
  const size=Math.min(sz0,sy*H*(a.id===BASE?.279:main?.19:.218));
  const x=ox+a.x*sx;
  let y=oy+a.y*sy;
  if(data.siege){
   const near=all.find(b=>b.s!==a.s&&b.id===a.id&&b.l===a.l&&Math.abs(a.x-b.x)<112&&Math.abs(a.y-b.y)<57);
   if(near){
    const sign=Math.abs(a.y-near.y)<1?dir(a.s):Math.sign(a.y-near.y);
    y+=sign*(1-Math.abs(a.x-near.x)/112)*(1-Math.abs(a.y-near.y)/57)*size*.29;
   }
  }
  if(x<-size||x>vw+size)continue;
  if(a.hp<=0){if(main)rubble(c,a,x,y,size);continue}
  const top=data.static?castleSprite(c,a,x,y,size):troopSprite(c,a,x,y,size);
  if(!top)continue;
  const scale=clamp(sz,.54,3.3);
  if(main){
   const cap=a.id===BASE?1.16:1;
   const w=detail?Math.min(size*.88,118*scale*cap):size*.86;
   const h=detail?Math.min(size*.18,21*scale):Math.max(4,w*.13);
   const ty=Math.max(oy+sy*H*.132,top-(detail?3:1)*sz);
   bars.push({a,x,y:ty,w,h,label:detail,main:true});
  }else{
   const w=Math.max(detail?20:10,Math.min(size*.65,51*scale)),h=Math.max(3.1,(detail?7.6:6)*sz);
   bars.push({a,x,y:top+h*.1,w,h,label:false,main:false});
  }
 }
 for(const {a,x,y,w,h,label,main} of bars){
  meter(c,x,y,w,h,a.hp/a.hmax,a.s);
  if(a.shield>0&&!main)meter(c,x,y-h*.85,w,h*.68,Math.min(1,a.shield/(C[a.id].shield||a.hmax*.2)),a.s,true);
  if(label)textAt(c,Math.ceil(a.hp),x,y+Math.max(.6,h*.03),Math.max(9,h*.86),'#ffffff','#10213c');
 }
}
function environmental(g){
 const c=ctx,f=activeTime,m=fieldX(MID);
 if(prefs.frames){
  for(let i=0;i<33;i++){
   const a=(f*.124+Math.sin(i*7)*1.313+3)%1,y=a*bh;
   if(Math.abs(y/py-LANES[0])<65||Math.abs(y/py-LANES[1])<65)continue;
   const x=m+(Math.sin(i*42.12)*31+Math.sin(i+f*2.2)*3.2)*px;
   c.globalAlpha=.25+.25*Math.sin(f*3.3+i);
   oval(c,x,y,(2+i%4)*unitScale,1.36*unitScale,'#e5ffff');
  }
  c.globalAlpha=1;
 }
 const l=Math.floor(g.time/25)%2,y=LANES[l]*py;
 const pulse=prefs.frames?.5+.5*Math.sin(f*4.2):.5;
 const w=130*px,h=78*py;
 c.save();c.translate(m,y);
 c.globalAlpha=.6+pulse*.28;
 for(const j of [-.5,.5]){
  const yy=h*j;
  line(c,-w*.46,yy,w*.46,yy,'#ffa72add',unitScale*7);
  line(c,-w*.46,yy,w*.46,yy,'#fff298',unitScale*2.6);
 }
 c.fillStyle='#ffe59022';c.fillRect(-w*.5,-h*.45,w,h*.9);
 for(const d of [-1,1]){
  for(let n=0;n<2;n++){
   const a=unitScale*8,t=(n+1)*11*px+d*0+unitScale*5+pulse*4;
   c.beginPath();c.moveTo(d*(t+a),-a);c.lineTo(d*t,0);c.lineTo(d*(t+a),a);c.strokeStyle='#fff4a0';c.lineJoin='round';c.lineWidth=unitScale*3.4;c.stroke();
  }
 }
 c.restore();
 for(let s=0;s<2;s++)for(let l=0;l<2;l++)if(g.p[s].gust[l]>0){
  c.save();c.globalAlpha=Math.min(1,g.p[s].gust[l]*3);
  const y=LANES[l]*py;
  for(let j=0;j<27;j++){
   const t=(f*1.3+j*.371)%1;
   const x=fieldX(from(s,115+t*1520)),v=y+Math.sin(j*17)*51*py;
   c.globalAlpha=(1-Math.abs(t-.5)*2)*.82;
   line(c,x,v,x+dir(s)*Math.sin(t*PI)*52*px,v,ACCENT[s],unitScale*(j%3+1));
  }
  c.restore();
 }
}


function zones(g){
 const c=ctx;
 for(const z of g.fields){
  const x=fieldX(z.x),y=z.y*py;
  c.save();c.globalAlpha=Math.min(1,z.life);
  oval(c,x,y,z.r*px,z.r*py,'#2bff9e48','#b1ffb5',3*unitScale);
  for(let i=0;i<12;i++){
   const a=activeTime*1.38+i*PI/6;const r=z.r*(.54+.32*Math.cos(i*7));
   const xx=x+Math.cos(a)*r*px,yy=y+Math.sin(a)*r*py;
   line(c,xx-unitScale*6,yy,xx+unitScale*6,yy,'#ceff8f',unitScale*3.1);
   line(c,xx,yy-unitScale*6,xx,yy+unitScale*6,'#ceff8f',unitScale*3.1);
  }
  c.restore();
 }
 for(const v of g.casts){
  if(v.id===GUST)continue;
  const c0=C[v.id],x=fieldX(v.x),y=v.y*py,t=1-v.wait/c0.deploy;
  const tone=v.id===3?'#ff8642':v.id===14?'#91f9ff':'#91ffaa';
  oval(c,x,y,c0.area*px,c0.area*py,tone+'45',tone,unitScale*3.5);
  oval(c,x,y,c0.area*t*px,c0.area*t*py,null,'#fff3d5',unitScale*2.4);
 }
}
function shots(g){
 const c=ctx,s=unitScale;
 for(const p of g.shots){
  const t=clamp(1-p.wait/p.duration,0,1),k=C[p.id].bolt;
  const x0=fieldX(p.x),x1=fieldX(p.tx),y0=p.y*py-C[p.id].size*s*(C[p.id].flight?.69:.32),y1=p.ty*py-s*21;
  const x=x0+(x1-x0)*t,y=y0+(y1-y0)*t-Math.sin(PI*t)*s*(k==='bomb'?74:k==='cannon'?34:12);
  const dx=x1-x0,dy=y1-y0;
  const a=Math.atan2(dy-Math.cos(t*PI)*s*(k==='bomb'?227:40),dx);
  c.save();c.translate(x,y);c.rotate(a);
  if(k==='bomb'||k==='cannon'){
   const r=s*(k==='bomb'?12.7:9.8);
   line(c,-r*2.7,0,0,0,'#ffcc7a9c',r*.92);glow(c,-r*.78,0,r*2.4,'#ffb344a5');
   oval(c,0,0,r,r,'#293342','#ffce6b',s*2.3);oval(c,-r*.22,-r*.33,r*.43,r*.29,'#798599');
  }else if(k==='arrow'){
   line(c,-s*33,0,0,0,'#472715',s*4.5);
   line(c,-s*34,-s,0,-s,'#fce087',s*2);
   c.beginPath();c.moveTo(s*8,0);c.lineTo(-s*6,-s*5);c.lineTo(-s*6,s*5);c.closePath();c.fillStyle='#f8ffff';c.fill();
   line(c,-s*29,0,-s*37,s*4,TEAM[p.s],s*4);
  }else{
   const col=k==='leaf'?'#73ff92':k==='spark'?'#9ac5ff':'#72fbff';
   glow(c,0,0,20*s,col+'a6');
   line(c,-26*s,0,0,0,col,4*s);
   star(c,0,0,11*s,4,'#fffdf4',t*6);
  }
  c.restore();
 }
 for(const v of g.casts){
  if(v.id===GUST)continue;
  const t=clamp(1-v.wait/C[v.id].deploy,0,1);
  const x=fieldX(v.x)-(1-t)*s*220*dir(v.s),y=v.y*py-(1-t)*bh*1.02;
  if(v.id===3){
   for(let j=7;j>=0;j--){
    const r=(31-j*3)*s;
    glow(c,x-j*s*9*dir(v.s),y-j*s*17,r*1.8,'#ff842ac9');
    oval(c,x-j*s*9*dir(v.s),y-j*s*17,r,r*.97,j%2?'#ffa31a':'#ffda41');
   }
   oval(c,x,y,s*24,s*24,'#b83115','#fff6a1',3*s);
   star(c,x,y,18*s,5,'#ff9f29',activeTime*5);
  }else if(v.id===14)frost(c,x,y,28*s);
 }
}
const volume={play:.8,smack:.28,arrow:.2,frost:.22,bomb:.28,cannon:.21,spark:.2,leaf:.21,ruin:1,ready:.56,cross:.3,heal:.26,gust:.78};
const snd={play:'play',smack:'strike',arrow:'arrow',frost:'freeze',bomb:'boom',cannon:'boom',spark:'arrow',leaf:'arrow',ruin:'break',ready:'wind',cross:'wind',gust:'wind',heal:'wind'};
function cues(g){
 const number=g.tick<0?Math.ceil(-g.tick/TICK):0;
 if(number!==lastCD){
  if(number>0)sound.play('tick',.93);else if(g.time<.5)sound.play('gong',.69);
  lastCD=number;
 }
 for(const e of g.events){
  if(e.n<=lastEvent)continue;
  lastEvent=e.n;
  if(g.tick-e.t>TICK*.65)continue;
  if(e.type==='gust'&&e.cap===1)sound.play('boom',.64);
  if(e.type==='gust'&&e.cap===2)sound.play('freeze',.7);
  if(e.type==='cast')sound.play(e.id===3?'boom':e.id===14?'freeze':'wind',.88,160);
  else if(snd[e.type])sound.play(snd[e.type],volume[e.type]||.48,e.type==='play'?50:150);
  if(e.type==='double')ribbon('双倍能量');
  if(e.type==='extra')ribbon('加时赛 · 下一座塔决胜',-1,2240);
  if(e.type==='ruin')ribbon(TITLE[e.s]+'攻破'+(e.l===-1?'主堡':e.l?'下路炮塔':'上路炮塔'));
  if(e.type==='ready'&&!(e.s===1&&mode==='ai'))ribbon(chief(e.s).skill+'已就绪',e.s,1340);
  if(e.type==='gust')ribbon(TITLE[e.s]+' · '+(e.l?'下路':'上路')+V.leader(e.cap).skill,-1,1240);
  if(e.type==='start'&&prefs.guide)ribbon('金色风桥 · 过桥获得护盾',-1,1620);
  if(e.type==='heal'||e.type==='cross'||e.type==='ruin'||e.type==='cast'||e.type==='ready')needsUI=true;
 }
}
function effects(g){
 const c=ctx,s=unitScale;
 const damage=new Map();
 for(const event of g.events)if(event.type==='towerHit'){
  const key=event.x*1000+event.y;
  const last=damage.get(key);
  const total=event.value+(last&&event.t-last.earliest<=.24*TICK?last.total:0);
  damage.set(key,{n:event.n,total,earliest:total===event.value?event.t:last.earliest});
 }
 for(const e of g.events){
  const age=(g.tick-e.t)/TICK,kind=e.type;
  const big=['cast','ruin'].includes(kind),minor=['smack','arrow','frost','spark','leaf','cannon','bomb','poof','shield','arc'].includes(kind);
  if(kind==='towerHit'&&age>=0&&age<.77){
   const hit=damage.get(e.x*1000+e.y);if(!hit||hit.n!==e.n)continue;
   const t=age/.77,a=e.s===0?1:-1;
   c.save();c.globalAlpha=Math.min(1,3*(1-t));
   const tx=fieldX(e.x)+(57+(e.n%3)*11+18*t)*s*a,ty=e.y*py-(18+54*t)*s;
   textAt(c,'−'+hit.total,tx,ty,Math.max(11,(hit.total>=160?24:19)*s),hit.total>=160?'#ffce6b':'#fff8da','#371f20');
   c.restore();continue;
  }
  if(kind==='gust'&&age<.75){
   const tone=V.leader(e.cap).tone;
   const y=LANES[e.l]*py,band=py*115;
   c.save();c.globalAlpha=Math.max(0,(1-age/.75))*.63;
   let grad=c.createLinearGradient(0,y-band,0,y+band);
   grad.addColorStop(0,tone+'00');grad.addColorStop(.5,tone+'d9');grad.addColorStop(1,tone+'00');
   c.fillStyle=grad;c.fillRect(0,y-band,vw,band*2);
   for(let j=0;j<18;j++){
    const x=fieldX((j+.5)*W/18),yy=y+(j%3-1)*22*s;
    if(e.cap===2)frost(c,x,yy,(.4+age)*24*s);
    else if(e.cap===3)star(c,x,yy,19*s,4,'#fff7bc',0,.32);
    else line(c,x,yy,x+55*dir(e.s)*px,yy,'#fff8be',s*3.5);
   }
   c.restore();
  }
  if(!big&&!minor&&!['cross','play','heal','blessing'].includes(kind))continue;
  const duration=big?.79:minor?.34:.48;
  if(age>duration||age<0)continue;
  const t=age/duration,k=1-Math.pow(1-t,3);
  const x=fieldX(e.x),y=e.y*py,r=big?(C[e.id]?.area||130):kind==='heal'?168:kind==='play'?59:kind==='bomb'?79:kind==='cross'?55:40;
  if(x<-r*px-33||x>vw+r*px+33)continue;
  const cold=kind==='frost'||kind==='cast'&&e.id===14||e.cap===2;
  const good=kind==='leaf'||kind==='heal'||kind==='cast'&&e.id===15||e.cap===3;
  const hue=cold?'#a2fcff':good?'#8bffae':kind==='play'?ACCENT[e.s]:kind==='poof'?'#fdf7e5':'#ffbd43';
  c.save();c.globalAlpha=clamp(1-t*t,0,1);
  if(kind==='arc'){
   let a=x,b=y-14*s;
   for(let i=1;i<=7;i++){
    const nx=x+(fieldX(e.ex)-x)*i/7,ny=y+(e.ey-e.y)*py*i/7-14*s+(i===7?0:Math.sin(i*5.72+e.n)*14*s);
    line(c,a,b,nx,ny,'#399dff',s*8);line(c,a,b,nx,ny,'#d4ffff',s*3);a=nx;b=ny;
   }
  }else{
   if(big||!minor||kind==='bomb'||kind==='shield'){
    oval(c,x,y,r*px*k,r*py*k,hue+'15',hue,Math.max(1,s*(big?7:4)*(1-t)));
   }
   if(big||kind==='bomb')glow(c,x,y,s*r*(.54+k*.66),cold?'#78faffcc':good?'#96ff7fc9':'#ff8b1af4');
   if(minor&&kind!=='poof')star(c,x,y-s*22,s*(e.big?55:27)*(1-t),5,'#fffbcc',e.n+t*1.8);
   const count=prefs.frames?(big?29:minor?6:10):big?7:3;
   for(let j=0;j<count;j++){
    const a=j*2.4+e.n*2.47,d=k*(.38+Math.abs(Math.sin(22.76*j+e.n))*.78);
    const xx=x+Math.cos(a)*r*s*d,yy=y+Math.sin(a)*r*s*d*.63-12*s-s*Math.sin(t*PI)*(12+4*(j%6));
    const q=(big?10:kind==='poof'?8:5)*s*(1-t*.6);
    if(kind==='poof'||kind==='ruin'&&j%2===0)oval(c,xx,yy,q*1.6,q*1.45,j%2?'#f9f6ddbc':'#fff9f3a0');
    else if(cold&&big&&j%3===0)frost(c,xx,yy,q*1.8);
    else if(good){line(c,xx-q,yy,xx+q,yy,'#deff9c',q*.58);line(c,xx,yy-q,xx,yy+q,'#deff9c',q*.58)}
    else star(c,xx,yy,q*(j%2?1.3:1),4,j%2?hue:'#fffad5',a+t*2);
   }
   if(kind==='ruin')textAt(c,'+1',x,y-38*s-74*k*s,53*s,'#ffe079','#581d0c');
  }
  c.restore();
 }
}


function spellMap(s){
 const w=pw*.948,h=Math.min(bh*.657,w*.535);
 return {x:paneX(s)+(pw-w)/2,y:(bh-h)*.537,w,h};
}
function aimAt(s,id,x,y){
 if(x<paneX(s)||x>=paneX(s)+pw||y<0||y>bh)return null;
 if(isSpell(id)){
  const m=spellMap(s);
  if(x<m.x-4||x>m.x+m.w+4||y<m.y-4||y>m.y+m.h+4)return null;
  return V.place(game,s,id,clamp((x-m.x)/m.w*W,0,W),clamp((y-m.y)/m.h*H,0,H));
 }
 const point=V.place(game,s,id,(x+x0)/px,y/py);
 return point;
}
function deployOverlay(g,s){
 const c=ctx,sel=selected[s];if(!sel)return;
 const id=sel.id,spell=isSpell(id),v=aim[s],left=paneX(s);
 let kx=px,ky=py,ox=-x0,oy=0;
 c.save();c.beginPath();c.rect(left,0,pw,bh);c.clip();
 if(spell){
  const m=spellMap(s);
  kx=m.w/W;ky=m.h/H;ox=m.x;oy=m.y;
  c.fillStyle='#041831c7';c.fillRect(left,0,pw,bh);
  c.save();rect(c,ox,oy,m.w,m.h,12*unitScale);c.clip();
  c.drawImage(img.field,ox,oy,m.w,m.h);
  entities(c,g,kx,ky,ox,oy,Math.min(kx*1.25,ky*1.28),false);
  c.restore();rect(c,ox,oy,m.w,m.h,12*unitScale);c.strokeStyle=ACCENT[s];c.lineWidth=3*unitScale;c.stroke();
  for(const b of g.towers)if(b.hp>0){
   const bx=ox+b.x*kx,by=oy+b.y*ky;
   if(b.s!==s&&id!==15)oval(c,bx,by,48*kx,48*ky,null,'#fff08bea',2*unitScale);
  }
 }else{
  const l=v&&!v.err?v.l:null;
  const fill=TEAM[s];
  for(let j=0;j<2;j++){
   const y0=j===0?bh*.118:DIV*py,y1=j===0?DIV*py:bh*.89;
   rect(c,left+pw*.035,y0+3,pw*.93,y1-y0-6,13*unitScale);
   c.fillStyle=fill+(l===j?'4d':'21');c.fill();
   c.setLineDash([12*unitScale,7*unitScale]);c.strokeStyle=l===j?'#fff2a8':ACCENT[s];c.lineWidth=2.4*unitScale;c.stroke();c.setLineDash([]);
   if(id===GUST){
    textAt(c,(j?'下路 · ':'上路 · ')+chief(s).skill,left+pw*.53,LANES[j]*py,Math.max(14,26*unitScale),'#ffe78b');
   }
  }
 }
 if(v&&!v.err&&id!==GUST){
  const a=C[id],x=ox+v.x*kx,y=oy+v.y*ky,sz=a.size*unitScale;
  const r=a.area||a.range;
  if(spell||r>90)oval(c,x,y,r*kx,r*ky,'#fff6a32f','#fff5be',Math.max(1.6,2.5*unitScale));
  if(spell){
   const rad=unitScale*13;
   line(c,x-rad,y,x+rad,y,'#fff',2.8*unitScale);line(c,x,y-rad,x,y+rad,'#fff',2.8*unitScale);
   oval(c,x,y,6*unitScale,6*unitScale,null,'#fff',1.8*unitScale);
  }else{
   oval(c,x,y,sz*.55,sz*.23,TEAM[s]+'76','#fff6a7',3*unitScale);
   const u={uid:0,s,id,hp:1,hmax:1,atk:0,walk:0,wait:0,facing:dir(s)};
   if(a.static){c.globalAlpha=.69;castleSprite(c,u,x,y,sz)}
   else troopSprite(c,u,x,y,sz,true);
  }
 }
 c.restore();
}
function render(g,now){
 if(!g||!loaded||!img.field)return;
 const c=ctx;
 activeTime=phase==='fight'?now/1000:activeTime;
 c.clearRect(0,0,bw,bh);c.lineCap='round';c.lineJoin='round';
 environmental(g);zones(g);
 entities(c,g,px,py,-x0,0,unitScale,true);
 shots(g);effects(g);
 for(const s of mySides())if(selected[s])deployOverlay(g,s);
 if(viewW/vh>2.6&&now-lastMini>85){
  lastMini=now;
  for(const s of mySides())miniDraw(g,s);
 }
}
function interpolate(g,prev,now){
 if(!prev||prev.tick>=g.tick||g.tick-prev.tick>8||g.result||phase!=='fight')return g;
 let a=clamp((now-received)/(1000*(g.tick-prev.tick)/TICK),0,1);
 if(a>=.995)return g;
 const mid={...g},lookup=new Map(prev.units.map(u=>[u.uid,u]));
 mid.units=g.units.map(u=>{
  const v=lookup.get(u.uid);if(!v)return u;
  return {...u,x:v.x+(u.x-v.x)*a,y:v.y+(u.y-v.y)*a,walk:v.walk+(u.walk-v.walk)*a};
 });
 mid.shots=g.shots.map(p=>({...p,wait:Math.min(p.duration,p.wait+(1-a)*(g.tick-prev.tick)/TICK)}));
 return mid;
}

