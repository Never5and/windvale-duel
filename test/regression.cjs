'use strict';
const V=require('../game/engine.js'),{fresh,C,PRESETS,LANES,TICK,CHARGE,play,step,think,from,tower}=V,assert=require("node:assert/strict");
function now(caps=[0,0]){return fresh(null,null,{instant:true,caps})}
function advance(g,t){for(let i=0;i<Math.round(t*TICK)&&!g.result;i++)step(g)}
function submit(g,s,id,x,y){
 g.p[s].hand[0]=id;g.p[s].lock[0]=0;g.p[s].energy=10;
 let err=play(g,s,0,x,y,id);assert.equal(err,'');
}
function invariants(g){
 assert.ok(g.p.every(p=>p.energy>=0&&p.energy<=10&&p.charge<=V.CHARGE&&p.charge>=0));
 assert.ok(g.units.every(u=>u.hp>0&&u.hp<=u.hmax&&Number.isFinite(u.x)&&Number.isFinite(u.y)));
}
let total=0,blocked=0,spawns=0;
for(const c of C.slice(0,16)){
 if(c.spell||c.static)continue;
 let errors=0;
 for(const s of [0,1])for(let x=90;x<=813;x+=91)for(let y of [110,170,206,248,293,332,345,398,455,472,500,545,587]){
  let g=now();submit(g,s,c.id,from(s,x),y);spawns++;
  const limit=24;let pass=false;
  for(let i=0;i<limit*TICK;i++){
   if(g.units.some(u=>from(s,u.x)>=V.MID+60)){pass=true;break}
   step(g);
  }
  if(!pass){blocked++;if(errors++<2)console.log('BLOCKED',s,c.id,x,y,g.units.map(u=>[u.x|0,u.y|0,u.l]))}
  invariants(g);
 }
}
console.log({spawns,blocked});
for(let i=0;i<100;i++){
 let g=now();
 for(let frame=0;frame<2700&&!g.result;frame++){
  if(frame%50===0){
   let k=(i*11+frame/50)%4;
   let id=g.p[0].hand[k],x=from(0,135+((i+17)*frame*137%661)),y=LANES[(i+Math.floor(frame/170))%2];
   if(C[id].spell&&id!==15)x=1440;
   play(g,0,k,x,y);play(g,1,k,V.W-x,y);
  }
  step(g);
 }
 const mismatch=g.p[0].damage!==g.p[1].damage||g.p[0].score!==g.p[1].score;
 if(mismatch&&total++<5)console.log('asym',i,g.p.map(t=>t.damage));
}
console.log('mirror mismatches',total);assert.equal(total,0);assert.equal(blocked,0);
for(let s of [0,1]){
 let g=now();assert.ok(play(g,s,0,from(s,1250),300));assert.ok(play(g,s,0,NaN,200));assert.ok(play(g,s,1,-500,500));
 assert.equal(g.p[s].energy,7);
 assert.ok(play(g,s,0,from(s,550),255,7));assert.equal(g.p[s].energy,7);
 assert.equal(play(g,s,0,from(s,502),206),'');assert.equal(g.p[s].energy,3);
 assert.ok(play(g,s,0,from(s,520),305));assert.ok(play(g,s,2,from(s,520),305));
 assert.deepEqual(g.p[s].hand,[4,1,2,3]);assert.deepEqual(g.p[s].queue,[5,6,7,0]);
 assert.ok(play(g,s,4,from(s,800),204));assert.equal(g.p[s].charge,4);
 advance(g,2.6);invariants(g);assert.ok(g.p[s].energy>4&&g.p[s].energy<5);
}
for(let cap=0;cap<4;cap++){
 const g=now([cap,0]);submit(g,0,2,440,180);submit(g,1,8,1320,175);advance(g,.92);
 let a=g.units[0],b=g.units[1];a.hp=780;
 g.p[0].charge=18;assert.equal(play(g,0,4,250,236),'');advance(g,.34);assert.equal(g.p[0].charge,0);
 if(cap===0)assert.equal(a.hurry,.5);
 if(cap===1){assert.equal(b.hp,b.hmax-100);assert.ok(b.stun>0)}
 if(cap===2){assert.ok(b.chill>4);assert.ok(tower(g,1,0).chill>4);assert.equal(tower(g,1,1).chill,0)}
 if(cap===3){assert.ok(a.shield>0);assert.ok(a.hp>780)}
}
{
 let g=now();submit(g,0,3,1424,206);advance(g,1);assert.equal(g.p[0].damage,132);
 submit(g,0,14,1424,472);advance(g,.5);assert.equal(g.p[0].damage,158);assert.ok(tower(g,1,1).stun>1);
 g=now();submit(g,0,0,800,204);advance(g,2.45);assert.ok(g.units[0].shield>0);
 g=now();submit(g,0,0,800,469);advance(g,2.45);assert.equal(g.units[0].shield,0);
 g=now();submit(g,0,7,611,190);advance(g,27);assert.equal(g.units.length,0);
 g=now();advance(g,106);assert.equal(V.rate(g),2);advance(g,45);assert.equal(g.ot,true);
 advance(g,45);assert.equal(g.result.winner,-1);
 g=now();tower(g,1,1).hp=0;advance(g,.1);assert.equal(g.p[0].score,1);assert.equal(tower(g,1,-1).active,true);
 advance(g,150);assert.equal(g.result.winner,0);
 g=now();advance(g,151);tower(g,0,0).hp=0;step(g);assert.equal(g.result.winner,1);
 g=now();tower(g,0,-1).hp=0;tower(g,1,-1).hp=0;step(g);assert.equal(g.result.winner,-1);
}
for (const y of LANES){
 const g=now();submit(g,0,2,765,y);submit(g,1,2,1035,y);advance(g,6);
 for(const u of g.units)assert.ok(from(u.s,u.x)>1040);
 assert.ok(g.p[0].damage===g.p[1].damage);
}
console.log('Rule checks passed');

