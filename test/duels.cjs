'use strict';
const V=require('../game/engine.js'),{fresh,C,PRESETS,LANES,TICK,CHARGE,play,step,think}=V;
function run(caps,preset,i,level=1){
 const g=fresh(PRESETS[preset][1],PRESETS[preset][1],{seed:100029+11033*i+97*preset,instant:true,caps});
 let stuck=0;let old=new Map();
 while(!g.result){
   think(g,0,level);think(g,1,level);step(g);
   if(!(g.tick%30))for(const u of g.units){
    let a=old.get(u.uid);
    let count=a&&u.moving&&V.dist(a,u)<6&&u.stun<=0?a.count+1:0;
    if(count===3&&stuck++===0&&i<2)console.log('stall',caps,preset,i,g.time,C[u.id].name,u.l,Math.round(u.x),Math.round(u.y),u.aim);
    old.set(u.uid,{x:u.x,y:u.y,count});
   }
 }
 return {win:g.result.winner,damage:g.p.map(p=>p.damage),score:g.p.map(p=>p.score),times:g.p.map(p=>p.wind),stuck};
}
let summary=V.LEADERS.map((a,i)=>({name:a.name,wins:0,loss:0,damage:0,score:0,uses:0})), left=0,tie=0,n=0,stalls=0,zero=0;
for(let k=0;k<+(process.argv[2]||3);k++){
 for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(let p=0;p<4;p++){
  const out=run([a,b],p,k);n++;if(out.win===0)left++;if(out.win<0)tie++;if(out.stuck)stalls++;if(!out.score[0]&&!out.score[1])zero++;
  for(let s of [0,1]){
   const t=summary[s?b:a];
   if(out.win===s)t.wins++;else if(out.win!==-1)t.loss++;
   t.damage+=out.damage[s];t.uses+=out.times[s];t.score+=out.score[s];
  }
 }
}
console.table(summary.map(d=>({...d,percent:(100*d.wins/(d.wins+d.loss)).toFixed(2)})));
console.log({n,left,tie,stalls,zero});

