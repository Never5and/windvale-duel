'use strict';
const {start,shot,logs}=require('./tools.cjs'),assert=require('node:assert/strict'),cp=require('node:child_process'),path=require('node:path');
const server=path.resolve(process.env.SERVER_PATH||path.resolve(__dirname,'../release/server.cjs'));
const host=cp.spawn(process.env.NODE_BIN||process.execPath,[server,'--local'],{cwd:path.dirname(server),env:{...process.env,WINDVALE_PORT:process.env.TEST_PORT||'21879'},windowsHide:true});
let hostError='';host.stderr.on('data',d=>{hostError+=d;console.log(d.toString().slice(0,300))});
const online=new Promise((resolve,reject)=>{
 let out='';const timer=setTimeout(()=>reject(Error('room start timeout')),6000);
 host.stdout.on('data',d=>{out+=d;const url=out.match(/http:\/\/127\.0\.0\.1:\d+\/\d{6}/);if(url){clearTimeout(timer);resolve(url[0])}});
 host.on('error',reject);host.on('exit',code=>{if(code)reject(Error('server stopped '+code))})
});
const wait=t=>new Promise(r=>setTimeout(r,t));
const click=async(p,s)=>p.locator(s).first().click();
const has=(p,s)=>p.waitForSelector(s,{timeout:8000});
(async()=>{
 const base=await online,b=await start(),errors=[];
 try{
  const pages=[],rooms=[],sync=[],tracks=[[],[]],frameCounts=[0,0],totalBytes=[0,0],reasons=[];
  const both=async fn=>Promise.all(pages.map(fn));
  for(let s of [0,1]){
   const p=await b.newPage({hasTouch:true,viewport:{width:1280,height:720}});p.setDefaultTimeout(5400);logs(p,errors);pages.push(p);
   p.on('websocket',w=>{
    w.on('framereceived',({payload})=>{
     const v=JSON.parse(payload);
     if(v.type==='room'){rooms[s]=v;reasons.push(v.why);console.log(s,v.state,v.online.map(Number).join(''),v.ready.map(Number).join(''),v.why)}
     if(v.type==='sync'){sync[s]=v;totalBytes[s]+=payload.length;frameCounts[s]++;if(tracks[s].length<80)tracks[s].push([v.seq,v.game.tick,JSON.stringify(v.game.p)])}
     if(v.type==='oops')console.log('oops',s,v.msg);
    });
   });
  }
  const [left,right]=pages;
  await both(p=>p.goto(base));await both(p=>has(p,'[data-do=seat]'));await shot(left,'choose');
  await both((p,s)=>click(p,'[data-do=seat][data-s="'+s+'"]'));
  await both(p=>has(p,'.station [data-do=ready]'));
  await shot(left,'leftMenu');await shot(right,'rightMenu');
  assert.deepEqual(rooms[0].online,[true,true]);
  await both(async(p,s)=>{
   const pane='#deck'+s+' ',slot=i=>pane+'.slot[data-i="'+i+'"]';
   const op=name=>click(p,pane+'[data-do="'+name+'"]');
   await click(p,'.deckbutton');
   await click(p,slot(0));await click(p,slot(8));
   assert.equal(await p.locator(slot(0)).getAttribute('aria-label'),'银牙');
   await op('replaceStart');await click(p,slot(0));await op('replaceConfirm');
   assert.equal(await p.locator(slot(0)).getAttribute('aria-label'),'赤锤');
   await op('deckUndo');await op('deckSave');
  });
  await both(p=>click(p,'[data-do=ready]'));
  await both(p=>has(p,'.hand'));
  await wait(3500);
  await both(async(p,s)=>{
   const o=await p.locator('.hand[data-k="0"]').boundingBox();
   await p.mouse.move(o.x+o.width/2,o.y+o.height/2);await p.mouse.down();
   await p.mouse.move(s?182:1100,159,{steps:7});await p.mouse.up();
  });
  await wait(380);console.log('both cast',sync[0].game.p.map(p=>p.used));
  assert.deepEqual(sync[0].game.p.map(p=>p.used),[1,1]);
  await both((p,s)=>shot(p,s?'rightFight':'leftFight'));
  await click(right,'[data-do=pause]');await both(p=>has(p,'[data-do=resume]'));
  const hold=sync[0].game.tick;await wait(400);assert.equal(hold,sync[1].game.tick);
  await both(p=>click(p,'[data-do=resume]'));
  await wait(500);assert.equal(rooms[0].state,'fight');assert.ok(sync[0].game.tick>hold);
  await right.reload();await has(left,'[data-do=resume]');await has(right,'[data-do=resume]');
  await wait(340);assert.deepEqual(rooms[0].online,[true,true]);
  assert.equal(sync[1].game.tick,sync[0].game.tick);
  assert.ok(reasons.some(x=>x.includes("断开")||x.includes("离开")));
  await both(p=>click(p,'[data-do=resume]'));await wait(500);
  assert.equal(rooms[0].state,'fight');
  await right.keyboard.press("Digit0");await wait(300);await shot(right,'rightSpell');
  await right.touchscreen.tap(285,193);await wait(1150);
  assert.equal(sync[0].game.p[1].used,2);assert.ok(sync[0].game.p[1].damage>=132);
  const compare=new Map(tracks[0].map(v=>[v[0],v[2]]));let checks=0;
  for(const [id,tick,state] of tracks[1])if(compare.has(id)){assert.equal(state,compare.get(id));checks++}
  assert.ok(checks>=30);console.log('matching states samples',checks);
  if(!process.argv.includes('--quick')){
   const V=require('../game/engine.js');
   let until=Date.now()+211000,used=0;
   while(Date.now()<until&&rooms[0].state==='fight'){
    let g=sync[0].game,p=g.p[0];let l=0,key=-1;
    if(p.charge>=V.CHARGE)key=4;
    else{
     for(let id of [2,0,1,5,6,4,3,7]){
      const k=p.hand.indexOf(id);
      if(k>=0&&V.C[id].cost<=p.energy&&!p.lock[k]){key=k;break}
     }
    }
    if(key>=0){
     const k=['Digit1','Digit2','Digit3','Digit4','KeyE'][key];
     await left.keyboard.press(k);await left.keyboard.press('KeyW');
     used++;
    }
    if(used&&used%5===0){console.log('progress',Math.floor(g.time),p.score,p.damage);used++}
    await wait(550);
   }
   assert.equal(rooms[0].state,'end');await both(p=>has(p,'[data-do=rematch]'));await shot(left,'lanResult');
   assert.equal(sync[0].game.result.winner,0);
   assert.equal(sync[1].game.result.winner,0);
   console.log('result',sync[1].game.result,sync[0].game.p.map(p=>p.used));
   await both(p=>click(p,'[data-do=rematch]'));await wait(300);
   assert.equal(rooms[0].id,2);assert.equal(rooms[1].state,'fight');assert.equal(sync[0].game.p[0].used,0);assert.equal(rooms[1].wins[0],1);
  }
  await click(left,'[data-do=pause]');await has(left,'[data-do=leaveMatch]');await click(left,'[data-do=leaveMatch]');await click(left,'#dialog [data-do=home]');
  await both(p=>has(p,'[data-do=ready]'));await both(p=>click(p,'[data-do=leave]'));await both(p=>has(p,'[data-do=seat]'));
  assert.equal(errors.length,0);assert.equal(hostError,'');console.log('passed',frameCounts,totalBytes);
 }finally{await b.close();host.kill()}
})().catch(e=>{console.log(e.stack?.slice(0,960));host.kill();process.exitCode=1})
