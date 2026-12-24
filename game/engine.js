/* Windvale · deterministic battle rules shared by the game and the private LAN host. */
(function(root){
'use strict';
const W=1800, H=700, MID=W/2, LANES=[206,472], DIV=339, TICK=30, DT=1/TICK;
const TIME=150, EXTRA=45, DOUBLE=45, CHARGE=18, GUST=16, BASE=17, POST=18;
const dir=s=>1-s*2, from=(s,x)=>s?W-x:x, lane=y=>y>=DIV?1:0, clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const card=(name,cost,role,info,opts)=>Object.assign({
 name,cost,role,info,hp:0,dmg:0,gap:1,range:34,speed:0,detect:230,r:19,num:1,
 size:88,flight:false,sky:false,spell:false,static:false,main:false,aoe:0,deploy:.56
},opts);
const C=[
 card('银牙','4','突进战士','跑出一段距离后冲刺，下一拳造成双倍伤害。',{hp:960,dmg:152,gap:1.04,range:32,speed:95,size:96,r:22,dash:195}),
 card('风弓兔','3','双人射手','两名弓手并肩射击，可对空。让前排替她们挡住火力。',{hp:214,dmg:77,gap:1.11,range:226,detect:300,speed:79,num:2,size:76,r:15,sky:true,bolt:'arrow'}),
 card('铁角犀','5','攻城先锋','专攻建筑。厚甲能吸引炮火，适合掩护后排。',{hp:1810,dmg:196,gap:1.38,range:29,speed:64,size:116,r:28,siege:true,deploy:.84}),
 card('陨火','4','范围法术','短暂延迟后落下，造成 440 点范围伤害，对主堡和炮塔造成 132 点。',{spell:true,area:143,dmg:440,deploy:.8}),
 card('飞鼠队','2','集群近战','四名斥候围攻单个目标。能快速拆掉落单的重甲兵。',{hp:132,dmg:56,gap:.79,range:22,speed:133,num:4,r:13,size:60,deploy:.4}),
 card('轰鸣鸮','4','空中轰炸','从空中投下炸弹，溅射地面目标。能飞越河面。',{hp:650,dmg:142,gap:1.48,range:162,detect:250,speed:83,r:22,size:100,flight:true,bolt:'bomb',aoe:86}),
 card('霜铃猫','4','冰霜法师','冰晶溅射空中和地面敌人，减缓移动和攻击速度。',{hp:485,dmg:86,gap:1.3,range:215,detect:287,speed:73,r:18,size:89,bolt:'frost',aoe:79,slow:1.55,sky:true}),
 card('旋弩台','3','防御建筑','自动射击地面与空中敌人，持续 26 秒。能吸引攻城兵。',{hp:704,dmg:81,gap:.98,range:290,detect:290,r:37,size:114,sky:true,static:true,life:26,bolt:'arrow',deploy:.8}),
 card('赤锤','4','重锤战士','挥锤攻击地面小队，每第三击短暂震晕敌军。',{hp:1090,dmg:144,gap:1.28,range:41,speed:84,size:98,r:22,aoe:93}),
 card('青盾龟','3','护盾卫士','带 480 点护盾入场。护盾耗尽后仍可继续战斗。',{hp:850,shield:480,dmg:82,gap:1.12,range:30,speed:69,size:94,r:24}),
 card('雷翼隼','3','空中突袭','两只隼低空突袭，闪电可弹跳至附近第二个目标。',{hp:241,dmg:66,gap:1.08,range:108,detect:203,speed:122,num:2,flight:true,sky:true,size:72,r:17,bolt:'spark',chain:true}),
 card('芽角鹿','3','治疗辅助','每隔 2 秒恢复周围友军 85 点生命，另能发射光弹对空。',{hp:395,dmg:56,gap:1.17,range:190,detect:262,speed:69,r:17,size:88,sky:true,bolt:'leaf',heal:85}),
 card('重炮熊','5','远程火力','发射重弹，对地面造成高额范围伤害，射速较慢。',{hp:844,dmg:244,gap:1.94,range:232,detect:295,speed:65,size:110,r:24,bolt:'bomb',aoe:93}),
 card('夜影貂','3','疾行刺客','出手极快，首次攻击造成三倍伤害。擅长截杀后排。',{hp:469,dmg:104,gap:.72,range:31,speed:144,size:84,r:18,deploy:.32}),
 card('冰封瓶','3','控制法术','冰封区域内的敌人，部队 3 秒，建筑 1.5 秒。另造成 86 点伤害，对塔 26 点。',{spell:true,area:151,dmg:86,deploy:.44}),
 card('春风','2','支援法术','持续 6 秒。圈中己方部队每秒恢复 45 点生命，并提升 25% 攻速和移速。',{spell:true,area:167,deploy:.22}),
 card('顺风令',0,'统领技','每花费 18 点能量充满一次。选择一路，让该路友军加速 42%，持续 6 秒。',{spell:true,area:0,deploy:.05}),
 card('风谷主堡',0,'主堡','被击中或丢失一座炮塔后开始还击。',{static:true,main:true,sky:true,hp:3120,dmg:114,gap:1.04,range:307,r:64,size:192,bolt:'cannon'}),
 card('前哨炮塔',0,'炮塔','优先射击进入射程的敌人。',{static:true,main:true,sky:true,hp:1860,dmg:78,gap:1.04,range:262,r:48,size:132,bolt:'cannon'})
].map((c,id)=>Object.assign(c,{id,cost:+c.cost}));
const LEADERS=[
  {id:0,name:'银牙',skill:'顺风令',symbol:'wind',tone:'#ffdf6d',info:'让该路己方部队的攻速与移速提升 50%，持续 6 秒。在前锋刚过桥时发动，可快速迫近敌塔。'},
  {id:8,name:'赤锤',skill:'震地锤',symbol:'hammer',tone:'#ffab67',info:'震击该路敌军，造成 100 点伤害并震晕 0.7 秒。可命中空中单位，不伤建筑。适合清理密集小队。'},
  {id:6,name:'霜铃猫',skill:'极寒潮',symbol:'snow',tone:'#98edff',info:'让该路的敌方部队与防御建筑攻速、移速降低 52%，持续 6 秒。不影响主堡。适合掩护部队攻塔。'},
  {id:11,name:'芽角鹿',skill:'森之佑',symbol:'leaf',tone:'#98ff99',info:'为该路友军恢复 24% 最大生命值，并获得 16% 最大生命值的护盾。不影响建筑。适合保护残血前排。'}
];
function leader(n){return LEADERS[Number.isInteger(n)&&n>=0&&n<4?n:0]}
const PRESETS=[
 ['均衡',[0,1,2,3,4,5,6,7]],
 ['快攻',[13,10,8,15,4,1,9,14]],
 ['重装',[2,6,11,14,9,12,10,3]],
 ['制空',[5,10,8,3,1,11,7,15]]
];
function validDeck(d){return Array.isArray(d)&&d.length===8&&new Set(d).size===8&&d.every(i=>Number.isInteger(i)&&i>=0&&i<16)}
function player(deck,cap){
 return {cap:LEADERS.indexOf(leader(cap)),energy:7,charge:0,hand:deck.slice(0,4),queue:deck.slice(4),lock:[0,0,0,0],gust:[0,0],score:0,used:0,spent:0,damage:0,kills:0,wind:0};
}
function actor(g,s,id,x,y,l){
 const c=C[id];
 return {uid:g.next++,s,id,x,y,l,hp:c.hp,hmax:c.hp,shield:c.shield||0,cd:c.main?.18:.28,wait:c.main?0:c.deploy,
  stun:0,slow:0,chill:0,hurry:0,aim:-1,walk:0,run:0,hit:0,atk:0,swings:0,facing:dir(s),active:id!==BASE,
  life:c.life||0,aura:1.2,spawnX:x,passed:from(s,x)>MID+64,offset:0};
}
function fresh(a,b,opts={}){
 const g={tick:opts.instant?0:-TICK*3,time:0,ot:false,result:null,next:1,serial:0,seed:(opts.seed||12539)>>>0,
 p:[player(validDeck(a)?a:PRESETS[0][1],opts.caps?.[0]??0),player(validDeck(b)?b:PRESETS[0][1],opts.caps?.[1]??1)],towers:[],units:[],shots:[],casts:[],fields:[],events:[],
 botAt:[1.05,1.05],botLane:[(opts.seed||0)&1,1-((opts.seed||0)&1)],botPlan:[0,0]};
 for(let s=0;s<2;s++){
  g.towers.push(actor(g,s,BASE,from(s,148),342,-1));
  LANES.forEach((y,l)=>g.towers.push(actor(g,s,POST,from(s,376),y,l)));
 }
 return g;
}
function rand(g){g.seed=(Math.imul(g.seed,1664525)+1013904223)>>>0;return g.seed/4294967296}
function emit(g,type,s,x,y,extra={}){g.events.push(Object.assign({n:++g.serial,t:g.tick,type,s,x,y},extra))}
function tower(g,s,l){return g.towers[s*3+l+1]}
function remaining(g){return g.ot?Math.max(0,TIME+EXTRA-g.time):Math.max(0,TIME-g.time)}
function rate(g){return g.time>=TIME-DOUBLE?2:1}
function place(g,s,id,x,y){
 const c=C[id];
 if(!c||id>GUST||!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>W||y<0||y>H) return {err:'请在战场内落点'};
 const l=lane(y);
 if(id===GUST)return {x:from(s,620),y:LANES[l],l};
 if(c.spell)return {x:clamp(x,46,W-46),y:clamp(y,80,H-95),l};
 const rx=from(s,x);
 if(rx>MID+2)return {err:'请在己方半场部署'};
 let pos={x:from(s,clamp(rx,84,MID-84)),y:clamp(y,104,H-112),l};
 for(const b of g.towers.concat(g.units)){
  if(!C[b.id].static||b.hp<=0||b.s!==s)continue;
  const d=dist(pos,b),gap=C[b.id].r+(c.static?c.r+16:24);
  if(d<gap){
   if(c.static)return {err:'建筑之间需留出空隙'};
   const a=d<1?(s?Math.PI:0):Math.atan2(pos.y-b.y,pos.x-b.x);
   pos.x=clamp(b.x+Math.cos(a)*gap,84,W-84);pos.y=clamp(b.y+Math.sin(a)*gap,104,H-105);
  }
 }
 pos.x=from(s,clamp(from(s,pos.x),84,MID-84));
 return pos;
}
function play(g,s,k,x,y,expected){
 if(!g||g.tick<0||g.result||!(s===0||s===1)||!Number.isInteger(k)||k<0||k>4)return '当前无法出牌';
 const p=g.p[s],id=k===4?GUST:p.hand[k],c=C[id];
 if(expected!=null&&expected!==id)return '手牌已更新';
 if(id===GUST){if(p.charge<CHARGE)return leader(p.cap).skill+'尚未充满'}
 else if(p.lock[k]>.001)return '正在抽牌';
 else if(p.energy+.00001<c.cost)return '还差 '+Math.ceil(c.cost-p.energy)+' 点能量';
 const at=place(g,s,id,x,y);
 if(at.err)return at.err;
 x=at.x;y=at.y;
 if(id===GUST){
  p.charge=0;p.wind++;
  if(!p.cap)p.gust[at.l]=6;
  else g.casts.push({uid:g.next++,s,id:GUST,cap:p.cap,l:at.l,x,y,wait:.23});
  emit(g,'gust',s,x,y,{l:at.l,cap:p.cap});return '';
 }
 p.energy=Math.max(0,p.energy-c.cost);p.used++;p.spent+=c.cost;
 const was=p.charge;p.charge=Math.min(CHARGE,p.charge+c.cost);
 if(was<CHARGE&&p.charge>=CHARGE)emit(g,'ready',s,x,y);
 p.hand[k]=p.queue.shift();p.queue.push(id);p.lock[k]=.58;
 if(c.spell){
  g.casts.push({id,uid:g.next++,s,x,y,wait:c.deploy});
 }else{
  const form=c.num===2?[[0,-24],[0,24]]:c.num===4?[[18,-17],[18,17],[-18,-21],[-18,21]]:[[0,0]];
  for(const [dx,dy] of form){
   const u=actor(g,s,id,x+dx*dir(s),y+dy,at.l);
   u.offset=clamp(dy+(y-LANES[at.l])*.13,-30,30);
   g.units.push(u);
  }
 }
 emit(g,'play',s,x,y,{id,k});return '';
}

// Collect damage and resolve it only after both armies have acted for this tick.
function impact(g,all,hits,u,v,id,dmg,x,y,stun=0){
 const c=C[id],s=u.s;
 if(c.aoe){
  for(const a of all)if(a.s!==s&&a.hp>0&&(!C[a.id].flight||c.sky)&&dist(a,{x,y})<=c.aoe+C[a.id].r*.46){
   hits.push({a,dmg,slow:c.slow||0,stun,s});
  }
 }else if(v&&v.hp>0){
  hits.push({a:v,dmg,s,stun});
  if(c.chain){
   let best,bd=123;
   for(const a of all)if(a!==v&&a.s!==s&&a.hp>0&&dist(v,a)<bd){bd=dist(v,a);best=a}
   if(best){
    hits.push({a:best,dmg:Math.round(dmg*.6),s});
    emit(g,'arc',s,v.x,v.y,{ex:best.x,ey:best.y});
   }
  }
 }
 emit(g,c.bolt||'smack',s,x,y,{id,big:stun>0||dmg>c.dmg});
}
function resolve(g,hits){
 for(const h of hits){
  const a=h.a;if(a.hp<=0)continue;
  let dmg=h.dmg;
  if(a.shield>0){let d=Math.min(a.shield,dmg);dmg-=d;a.shield-=d;if(!a.shield)emit(g,'shield',a.s,a.x,a.y)}
  if(C[a.id].main){
   const amount=Math.min(a.hp,dmg);
   g.p[h.s].damage+=amount;a.active=true;
   emit(g,'towerHit',h.s,a.x,a.y,{value:amount,id:a.id});
  }
  a.hp=Math.max(0,a.hp-dmg);
  a.hit=.14;
  if(h.slow&&!C[a.id].static)a.slow=Math.max(a.slow,h.slow);
  if(h.stun){a.stun=Math.max(a.stun,h.stun);a.run=0}
  if(a.hp<=0&&!C[a.id].main)g.p[h.s].kills++;
 }
}
function cast(g,all,hits,v){
 const id=v.id,s=v.s,c=C[id];
 if(id===GUST){
  for(const a of all){
   if(a.hp<=0||a.l!==v.l)continue;
   const st=C[a.id].static;
   if(v.cap===1&&a.s!==s&&!st){
    hits.push({a,s,dmg:100,stun:.7});
   }else if(v.cap===2&&a.s!==s){a.chill=6}
   else if(v.cap===3&&a.s===s&&!st){
    a.hp=Math.min(a.hmax,a.hp+Math.round(a.hmax*.24));
    a.shield+=Math.round(a.hmax*.16);
   }else continue;
   emit(g,'blessing',s,a.x,a.y,{cap:v.cap});
  }
  return;
 }
 if(id===15){
  g.fields.push({s,x:v.x,y:v.y,r:c.area,life:6,pulse:0,uid:g.next++});
 }else{
  for(const a of all)if(a.s!==s&&a.hp>0&&dist(a,v)<=c.area+C[a.id].r*.54){
   hits.push({s,a,dmg:C[a.id].main?Math.round(c.dmg*.3):c.dmg,stun:id===14?(C[a.id].static?1.5:3):0});
  }
 }
 emit(g,'cast',s,v.x,v.y,{id});
}
function allowed(u,a){
 const c=C[u.id],v=C[a.id];
 if(a.hp<=0||a.s===u.s||(!c.sky&&v.flight)||(c.siege&&!v.static))return false;
 // Ground troops cannot pursue a target onto the other bridge. Ranged shots are allowed from here.
 if(!c.static&&!c.flight&&(Math.abs(u.x-MID)<150||Math.abs(a.x-MID)<115)&&
   (a.l!==u.l||v.flight&&Math.abs(a.y-LANES[u.l])>74)&&dist(u,a)>c.range+v.r)return false;
 if(!c.static&&v.main&&a.id===BASE&&from(u.s,u.x)<W-585)return false;
 if(!c.static&&a.id===POST&&u.l!==a.l&&from(u.s,u.x)<W-320)return false;
 if(!c.flight&&c.range<96&&Math.abs(u.x-MID)>56&&Math.abs(a.x-MID)>55&&(u.x-MID)*(a.x-MID)<0&&Math.abs(u.y-LANES[u.l])>104)return false;
 return true;
}
function target(g,all,by,u){
 const c=C[u.id],old=by.get(u.aim);
 if(old&&allowed(u,old)&&dist(u,old)<=C[old.id].r+c.range+(c.static?0:28))return old;
 let best=null,bd=Infinity;
 for(const b of all){
  if(!allowed(u,b))continue;
  const r=C[b.id].r;
  let d=dist(u,b)-r;
  if(d>(c.static?c.range:c.detect))continue;
  if(b===old)d-=21;
  if(b.id===BASE)d+=10;
  if(d<bd-.001||(Math.abs(d-bd)<.001&&b.uid<(best?best.uid:Infinity))){best=b;bd=d}
 }
 u.aim=best?best.uid:-1;
 return best;
}
function attack(g,all,hits,u,v){
 const c=C[u.id];
 let dmg=c.dmg;
 if(c.dash&&u.run>=c.dash)dmg*=2;
 if(u.id===13&&!u.swings)dmg*=3;
 u.swings++;u.atk=.31;u.run=0;u.cd=c.gap;
 const stun=(u.id===8&&u.swings%3===0)?.46:0;
 if(c.bolt){
  const d=dist(u,v),speed=c.bolt==='bomb'?500:c.bolt==='spark'?1100:762;
  const t=Math.max(.12,d/speed);
  g.shots.push({s:u.s,id:u.id,uid:g.next++,x:u.x,y:u.y,tx:v.x,ty:v.y,target:v.uid,duration:t,wait:t,dmg});
 }else impact(g,all,hits,u,v,u.id,dmg,v.x,v.y,stun);
}
function advance(g,u,focus,scale){
 const c=C[u.id],s=u.s,rel=from(s,u.x),l=u.l;
 const gate=tower(g,1-s,l);
 let goal=focus||(gate.hp>0?gate:tower(g,1-s,-1)),tx=goal.x,ty=goal.y;
 const road=LANES[l]+u.offset;
 if(!c.flight){
  if(!focus&&rel<MID-84){tx=from(s,Math.min(MID-67,rel+246));ty=road}
  if(rel<MID+68&&from(s,goal.x)>=MID-55&&(!focus||from(s,goal.x)>MID+64&&rel<MID+64)){
   if(rel<MID-78){tx=from(s,MID-66);ty=road}
   else{tx=from(s,MID+86);ty=road}
  }
  if(!focus&&rel>MID+68&&rel<W-465&&goal.id===BASE){tx=from(s,W-435);ty=road}
 }
 let dx=tx-u.x,dy=ty-u.y;
 // Move around friendly structures, even when a troop starts directly behind one.
 if(!c.flight){
  const length=Math.hypot(dx,dy)||1,ux=dx/length,uy=dy/length;
  let nearest=Infinity,bypass;
  for(const b of g.towers.concat(g.units)){
   if(b.hp<=0||!C[b.id].static||b.uid===focus?.uid)continue;
   const bx=b.x-u.x,by=b.y-u.y,along=bx*ux+by*uy,across=by*ux-bx*uy;
   const margin=(c.r+C[b.id].r)*.97+6;
   if(along<=0||along>Math.min(length,margin+92)||Math.abs(across)>margin||along>=nearest)continue;
   nearest=along;
   const sign=Math.abs(across)<.05?(u.y<DIV?1:-1)*dir(s):(across>0?-1:1);
   bypass=[bx-uy*sign*margin+ux*margin*.54,by+ux*sign*margin+uy*margin*.54];
  }
  if(bypass){dx=bypass[0];dy=bypass[1]}
 }
 const d=Math.hypot(dx,dy);
 if(d<.3)return;
 const step=Math.min(d,c.speed*1.18*scale*DT*(c.dash&&u.run>c.dash?1.65:1));
 u.x+=dx/d*step;u.y+=dy/d*step;
 if(!u.passed&&from(s,u.x)>MID+64){
  u.passed=true;
  if(l===Math.floor(g.time/25)%2){
   u.shield+=Math.round(u.hmax*.2);
   emit(g,'cross',s,u.x,u.y,{l});
  }
 }
 u.walk+=step;u.run+=step;
 if(Math.abs(dx)>1)u.facing=dx>0?1:-1;
}
function separate(g,all){
 const dxs=new Float64Array(all.length),dys=new Float64Array(all.length);
 // Soft collisions prevent stacks of troops obscuring the bridge.
 for(let i=0;i<all.length;i++){
  const a=all[i],ac=C[a.id];if(a.hp<=0)continue;
  for(let j=i+1;j<all.length;j++){
   const b=all[j],bc=C[b.id];
   if(b.hp<=0||ac.static&&bc.static||ac.flight!==bc.flight||Math.abs(a.x-b.x)>101||Math.abs(a.y-b.y)>101)continue;
   // Two siege units have no legal attack against one another. Let them pass side by side.
   if(ac.siege&&bc.siege&&a.s!==b.s)continue;
   let dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy),lim=(ac.r+bc.r)*(ac.static||bc.static?.93:.94);
   if(d>=lim)continue;
   if(d<.01){dx=a.s===b.s?0:-dir(a.s);dy=a.s===b.s?1:0;d=1}
   const offset=(lim-d)/d*(ac.static||bc.static?.73:.36);
   if(!ac.static){dxs[i]+=dx*offset;dys[i]+=dy*offset}
   if(!bc.static){dxs[j]-=dx*offset;dys[j]-=dy*offset}
  }
 }
 for(let i=g.towers.length;i<all.length;i++){
  const u=all[i];if(C[u.id].static)continue;
  // Quantize in each player's own coordinate frame to preserve mirrored inputs.
  u.x=from(u.s,Math.round(from(u.s,clamp(u.x+dxs[i],61,W-61))*10000)/10000);
  u.y=Math.round(clamp(u.y+dys[i],94,H-92)*10000)/10000;
  if(!C[u.id].flight&&Math.abs(u.x-MID)<63)u.y=clamp(u.y,LANES[u.l]-36,LANES[u.l]+36);
 }
}
function done(g,winner,reason){
 g.result={winner,reason,at:g.time};emit(g,'finish',winner,MID,340);
}
function outcome(g){
 for(let s=0;s<2;s++){
  for(let l=-1;l<2;l++){
   const t=tower(g,s,l);
   if(!t.hp&&!t.fallen){
    t.fallen=true;tower(g,s,-1).active=true;
    emit(g,'ruin',1-s,t.x,t.y,{id:t.id,l});
   }
  }
  g.p[1-s].score=tower(g,s,-1).hp<=0?3:+(!tower(g,s,0).hp)+ +(!tower(g,s,1).hp);
 }
 const a=g.p[0],b=g.p[1];
 if(a.score===3||b.score===3)return done(g,a.score===b.score?-1:(a.score>b.score?0:1),a.score===b.score?'双方主堡同时失守':'攻破敌方主堡');
 if(g.time<TIME)return;
 if(a.score!==b.score)return done(g,a.score>b.score?0:1,g.ot?'加时攻破炮塔':'摧毁更多炮塔');
 if(!g.ot){g.ot=true;emit(g,'extra',-1,MID,DIV)}
 if(g.time>=TIME+EXTRA){
  const low=s=>Math.min(...g.towers.filter(t=>t.s===s&&t.hp>0).map(t=>t.hp));
  const diff=low(0)-low(1)||a.damage-b.damage;
  return done(g,diff===0?-1:diff>0?0:1,diff===0?'双方势均力敌':low(0)!==low(1)?'剩余最弱塔血量更高':'造成更多塔伤');
 }
}
function decay(x){return x>DT?x-DT:0}
function step(g){
 if(g.result)return;
 g.tick++;
 if(g.tick<0)return;
 g.time=g.tick/TICK;
 if(g.tick===0)emit(g,'start',-1,MID,DIV);
 if(g.tick===(TIME-DOUBLE)*TICK)emit(g,'double',-1,MID,DIV);
 if(g.tick%10===0)g.events=g.events.filter(x=>g.tick-x.t<=TICK*1.6);
 for(const p of g.p){
  p.energy=Math.min(10,p.energy+DT/2.22*rate(g));
  p.lock=p.lock.map(decay);p.gust=p.gust.map(decay);
 }
 let all=g.towers.concat(g.units),by=new Map(all.map(u=>[u.uid,u])),hits=[];
 for(const v of g.casts){v.wait-=DT;if(v.wait<=0)cast(g,all,hits,v)}
 g.casts=g.casts.filter(v=>v.wait>0);
 for(const p of g.shots){
  p.wait-=DT;
  const v=by.get(p.target);
  if(v&&v.hp>0){p.tx=v.x;p.ty=v.y}
  if(p.wait<=0)impact(g,all,hits,p,v,p.id,p.dmg,p.tx,p.ty);
 }
 g.shots=g.shots.filter(p=>p.wait>0);
 resolve(g,hits);hits=[];
 for(const u of all){
  u.hurry=0;u.moving=false;
  if(u.hp<=0)continue;
  const c=C[u.id];
  if(!c.static&&g.p[u.s].gust[u.l]>.001)u.hurry=.5;
  u.hit=decay(u.hit);u.atk=decay(u.atk);u.slow=decay(u.slow);u.chill=decay(u.chill);u.stun=decay(u.stun);u.wait=decay(u.wait);
  if(c.life){u.life-=DT;if(u.life<=0)u.hp=0}
 }
 for(const z of g.fields){
  z.pulse-=DT;z.life-=DT;
  for(const u of g.units)if(u.hp>0&&!C[u.id].static&&z.s===u.s&&dist(u,z)<z.r){
   u.hurry=Math.max(u.hurry,.25);
   if(z.pulse<=0)u.hp=Math.min(u.hmax,u.hp+45);
  }
  if(z.pulse<=0)z.pulse=1;
 }
 g.fields=g.fields.filter(z=>z.life>0);
 const moves=[];
 for(const u of all){
  if(!u.active||u.hp<=0||u.wait>0||u.stun>0)continue;
  const c=C[u.id],scale=(1+u.hurry)*(u.chill>0?.48:u.slow>0?.6:1);
  u.cd-=DT*scale;
  if(c.heal&&(u.aura-=DT)<=0){
   u.aura=2;let healed=false;
   for(const a of g.units)if(a.s===u.s&&a!==u&&a.hp>0&&!C[a.id].static&&a.hp<a.hmax&&dist(u,a)<195){
    a.hp=Math.min(a.hmax,a.hp+c.heal);healed=true;
   }
   if(healed)emit(g,'heal',u.s,u.x,u.y);
  }
  const v=target(g,all,by,u);
  if(v&&dist(u,v)<=c.range+C[v.id].r+.3){
   u.facing=v.x>u.x?1:-1;
   if(u.cd<=0)attack(g,all,hits,u,v);
  }else if(!c.static){
   moves.push([u,v&&{x:v.x,y:v.y,id:v.id,uid:v.uid},scale]);u.moving=true;
  }
 }
 for(const [u,goal,scale] of moves)advance(g,u,goal,scale);
 resolve(g,hits);
 separate(g,all);
 for(const a of g.units)if(a.hp<=0)emit(g,'poof',a.s,a.x,a.y,{id:a.id});
 g.units=g.units.filter(a=>a.hp>0);
 outcome(g);
}

// Opponent has the same cards, costs, placement rules and cooldowns as a player.
function think(g,s,level=1){
 if(g.tick<0||g.result||g.time<g.botAt[s])return;
 const p=g.p[s],r=()=>rand(g);
 g.botAt[s]=g.time+(level===0?.9:.47)+r()*.44;
 let foe=g.units.filter(u=>u.s!==s),us=g.units.filter(u=>u.s===s);
 const weight=a=>(a.hp+a.shield)*.001+C[a.id].dmg/C[a.id].gap*.007;
 const pressure=LANES.map((_,l)=>foe.filter(u=>u.l===l&&from(s,u.x)<1030).reduce((m,u)=>m+weight(u)*(1.4-from(s,u.x)/1020),0));
 const push=LANES.map((_,l)=>us.filter(u=>u.l===l&&!C[u.id].static).reduce((m,u)=>m+weight(u)*from(s,u.x)/1080,0));
 if(p.charge>=CHARGE){
  const opportunity=LANES.map((_,l)=>{
   const enemy=foe.filter(u=>u.l===l&&!C[u.id].static),ally=us.filter(u=>u.l===l&&!C[u.id].static);
   if(p.cap===1)return enemy.length*.76+pressure[l]*.4;
   if(p.cap===2)return push[l]*.7+pressure[l]*.65;
   if(p.cap===3)return ally.reduce((m,u)=>m+Math.min(1,(u.hmax-u.hp)/185)+.42,0);
   return push[l];
  });
  const l=opportunity[0]>opportunity[1]?0:1;
  if(opportunity[l]>(p.cap===1?1.46:1.08)){play(g,s,4,from(s,644),LANES[l]);return}
 }
 if(g.time<g.botPlan[s])return;
 const defend=Math.max(...pressure)>.52;
 if(!defend&&p.energy<5.3+r()*1.5&&remaining(g)>13)return;
 let l=g.botLane[s];
 if(defend)l=pressure[1]>pressure[0]?1:0;
 else if(r()<.22){
  const t0=tower(g,1-s,0),t1=tower(g,1-s,1);
  l=g.botLane[s]=r()<.48?1-l:t0.hp<t1.hp?0:1;
 }
 const threat=foe.filter(u=>u.l===l&&from(s,u.x)<1070).sort((a,b)=>from(s,a.x)-from(s,b.x));
 const own=us.filter(u=>u.l===l&&!C[u.id].static);
 const air=threat.some(u=>C[u.id].flight),swarm=threat.length>2;
 const opts=[];
 for(let k=0;k<4;k++){
  const id=p.hand[k],c=C[id];if(p.lock[k]>.001||p.energy<c.cost)continue;
  let x=from(s,clamp(735+r()*75-(c.range>=130?105:0),300,807)),y=LANES[l]+(r()-.5)*100;
  let score=1+r()*(level===0?4:1.6);
  if(c.spell){
   const vs=id===15?us:foe.concat(g.towers.filter(t=>t.s!==s&&t.hp>0));
   let best=-4;
   for(const target of vs){
    const friends=us.filter(a=>dist(a,target)<242).length;
    const group=vs.filter(a=>dist(a,target)<c.area-12);
    const gain=id===15?group.length*.76+group.filter(a=>a.hp<a.hmax).length*.6:
     group.reduce((m,a)=>m+(C[a.id].main?.58:(id===3?Math.min(1.25,a.hp/244+.28):.56)),0)+(id===14?friends*.8:0);
    const val=gain+(C[target.id].main&&target.hp<=Math.round(c.dmg*.3)?20:0);
    if(val>best){best=val;x=target.x;y=target.y}
   }
   score+=best*1.65-3.8;
   if(id===14&&best<1.3)score-=3;
   if(remaining(g)<9&&id===3&&best<2){
    const weak=g.towers.filter(t=>t.s!==s&&t.hp>0).sort((a,b)=>a.hp-b.hp)[0];
    if(weak){x=weak.x;y=weak.y;score+=4}
   }
  }else if(defend){
   if(c.sky&&air)score+=2;
   if(air&&!c.sky)score-=2;
   if(c.aoe&&swarm)score+=2;
   if(c.siege)score-=3;
   if(c.flight&&threat.length&&threat.every(a=>!C[a.id].sky))score+=1.55;
   if(id===4&&threat.some(u=>C[u.id].siege))score+=1.7;
   if(threat.length){
    let lead=from(s,threat[0].x);
    x=from(s,clamp(lead-(c.range>110?178:47),223,800));
    if(Math.abs(lead-375)<132&&c.range<120)y=threat[0].y;
   }
  }else{
   if(id===2)score+=own.length<2?1.38:0;
   if(!own.length&&(id===11||id===7))score-=2;
   if(own.some(u=>u.hp>=710)&&(c.range>=100||id===11))score+=.96;
   if(c.speed<76&&p.energy<9&&!own.length)x=from(s,500);
  }
  if(c.static){x=from(s,583);y=LANES[l]+(l?-56:56);score+=defend?1:-1}
  if(score>.14||p.energy>9.52)opts.push({k,x,y,score});
 }
 opts.sort((a,b)=>b.score-a.score);
 for(const o of opts)if(!play(g,s,o.k,o.x,o.y)){
  g.botPlan[s]=g.time+(level===0?1.8:level===1?.82:.35)+r()*(level===0?1.8:.63);return;
 }
}
const api={W,H,MID,LANES,DIV,TICK,DT,TIME,EXTRA,DOUBLE,CHARGE,GUST,BASE,POST,dir,from,lane,clamp,dist,C,PRESETS,LEADERS,leader,validDeck,
 fresh,play,place,step,think,tower,remaining,rate};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.Valley=api;
})(globalThis);

