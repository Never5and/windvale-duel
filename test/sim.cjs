'use strict';
const V=require('../game/engine.js'), {fresh,play,step,think,PRESETS,from,LANES,C}=V;
function duel(i=0,j=0,seed=99,details=false){
 const g=fresh(PRESETS[i][1],PRESETS[j][1],{seed,instant:true});let max=0,stuck=0,landed=[0,0];
 const last=new Map();
 while(!g.result&&g.time<210){
  think(g,0);think(g,1);step(g);
  max=Math.max(max,g.units.length);
  if(g.tick%30===0){
   for(const u of g.units){
    if(!Number.isFinite(u.x)||!Number.isFinite(u.y))throw Error('bad');
    const old=last.get(u.uid);
    let count=old&&u.moving&&Math.hypot(u.x-old.x,u.y-old.y)<8&&u.stun<=0?old.count+1:0;
    if(count===3){stuck++;if(details)console.log('stuck',g.time,C[u.id].name,u.s,u.x|0,u.y|0,u.aim)}
    if(!old?.hit&&from(u.s,u.x)>1180)landed[u.s]++;
    last.set(u.uid,{x:u.x,y:u.y,count,hit:old?.hit||from(u.s,u.x)>1180});
   }
   if(details&&g.tick%300===0)console.log(g.time,g.p.map(p=>p.damage),g.units.map(u=>[u.s,C[u.id].name,u.x|0,u.y|0,u.hp].join('/')).join(' '));
  }
 }
 return [i,j,seed,g.result.winner,Math.ceil(g.time),...g.p.map(p=>p.score),...g.p.map(p=>p.damage),g.ot?1:0,max,stuck,...landed]
}
const runs=+process.argv[2]||4;
if(process.argv[3]){
 console.log(duel(0,0,12539,true));
 for (let i=0;i<16;i++)if(!C[i].static&&!C[i].spell){
  const g=fresh(null,null,{instant:true});g.p[0].hand[0]=i;play(g,0,0,758,220);
  while(!g.result&&g.units.length&&g.time<45)step(g);
  console.log(C[i].name,g.time.toFixed(1),g.p[0].damage,g.p[0].score,g.units.map(u=>[u.x|0,u.y|0]));
 }
}
let all=[];for(let run=0;run<runs;run++)for(let i=0;i<4;i++)for(let j=0;j<4;j++)all.push(duel(i,j,run*618031+i*74+j+1));
if(runs===1)console.table(all);
function summary(arr){
 const avg=f=>+(arr.reduce((n,g)=>n+f(g),0)/arr.length).toFixed(2);
 return {n:arr.length,win:avg(g=>+(g[3]===0)),duration:avg(g=>g[4]),crowns:avg(g=>g[5]+g[6]),damage:avg(g=>g[7]+g[8]),overtime:avg(g=>g[9]),stalemate:avg(g=>+(g[5]+g[6]===0)),stuck:avg(g=>g[11]),breach:avg(g=>g[12]+g[13]),main:avg(g=>+(g[5]===3||g[6]===3))};
}
console.table({...Object.fromEntries(PRESETS.map(([name],i)=>[name,summary(all.filter(g=>g[0]===i))])),total:summary(all)});

