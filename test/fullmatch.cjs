'use strict';
const {start,shot,logs,url}=require('./tools.cjs');
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const b=await start(),errors=[],req=[];
 try{
  const page=await b.newPage({viewport:{width:1920,height:720},hasTouch:true});
  logs(page,errors);page.setDefaultTimeout(5500);
  page.on("request",r=>{if(!/^(file|blob|data):/.test(r.url()))req.push(r.url().slice(0,45))});
  await page.goto(process.argv[2]?pathToFileURL(process.argv[2]).href:url);
  const hit=async s=>page.locator(s).first().tap(),wait=t=>page.waitForTimeout(t);
  await page.locator('.deckbutton.blue').waitFor({state:'visible'});
  await hit('.deckbutton.red');await hit('#deck1 [data-do=leaderTab]');await hit('#deck1 [data-do=pickLeader][data-i="0"]');await hit('#deck1 [data-do=deckSave]');
  const cd=await page.context().newCDPSession(page);
  const finger=async (type,pts)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([id,x,y])=>({id,x:Math.round(x),y:Math.round(y),radiusX:6,radiusY:6,force:.64}))});
  const pair=async(selector)=>{
   const centers=await page.locator(selector).evaluateAll(els=>els.map((el,i)=>{let r=el.getBoundingClientRect();return[i+1,r.x+r.width/2,r.y+r.height/2]}));
   assert.equal(centers.length,2);
   await finger('touchStart',[centers[0]]);await finger('touchStart',centers);await finger('touchEnd',[]);
  };
  await pair('[data-do=ready]');await page.waitForSelector('.hand');
  await page.evaluate(()=>{
   let af=[],last=0;
   function frame(n){if(last)af.push(n-last);last=n;requestAnimationFrame(frame)}
   requestAnimationFrame(frame);
   window.report=()=>({frames:af.length,avg:af.reduce((a,b)=>a+b,0)/af.length,p90:af.slice().sort((a,b)=>a-b)[Math.floor(.9*af.length)]});
  });
  await wait(3120);let round=0,skills=0,stamp=Date.now(),lastTime='',shot2x=false,shotOT=false;
  while(await page.locator('.resultpanel').count()===0&&Date.now()-stamp<246000){
   const info=await page.evaluate(()=>({
    t:document.querySelector('.clock').innerText,m:document.querySelector('.mult').innerText,
    en:[...document.querySelectorAll('.energy b')].map(el=>+el.textContent),
    hand:[...document.querySelectorAll('.dock.blue .hand')].map(el=>[el.querySelector('.cardlabel').innerText,+el.querySelector('.gem').innerText]),
    power:document.querySelectorAll('.power.charged').length,
    score:[...document.querySelectorAll('.points0,.points1')].map(el=>+el.innerText)
   }));
   if(info.m.includes('双倍')&&!shot2x){await shot(page,'fullDouble');shot2x=true;console.log('double',info.t,info.score,round)}
   if(info.m.includes('加时')&&!shotOT){await shot(page,'fullOvertime');shotOT=true;console.log('extra',info.t,info.score,round)}
   if(info.t!==lastTime&&['2:15','1:40','1:00','0:25'].includes(info.t))console.log(info.t,info.score,round,await page.evaluate(()=>window.report()));
   lastTime=info.t;
   let k=-1;
   if(info.power===2)k=4;
   else for(let card of ['铁角犀','银牙','风弓兔','霜铃猫','轰鸣鸮','陨火','飞鼠队','旋弩台']){
    let index=info.hand.findIndex(a=>a[0]===card);
    if(index>=0&&info.hand[index][1]<=Math.min(...info.en)){k=index;break}
   }
   if(k>=0){
    const points=await page.locator('[data-k="'+k+'"]').evaluateAll(els=>els.map((el,i)=>{let r=el.getBoundingClientRect();return [i+1,r.x+r.width/2,r.y+r.height/2]}));
    if(points.length!==2)break;
    const y=round%3?156:352;
    const spell=k<4&&info.hand[k][0]==='陨火';
    let x=k<4&&info.hand[k][0]==='旋弩台'?603:748,rx=1920-x,sy=spell?(y===156?207:335):y;
    await finger('touchStart',[points[0]]);await finger('touchStart',points);await finger('touchMove',[[1,x,sy],[2,rx,sy]]);
    await finger('touchEnd',[]);
    if(k===4)skills++;
    round++;
   }
   await wait(620);
  }
  await page.waitForSelector('[data-do=rematch]');await shot(page,'fullEnd');
  const titles=await page.locator('.winner h2').allTextContents();
  console.log('result',titles,'skills',skills,'rounds',round,'external',req,'errors',errors,await page.evaluate(()=>window.report()));
  assert.equal(errors.length,0);assert.equal(req.length,0);assert.ok(skills>=1);
  await pair('[data-do=rematch]');await page.waitForSelector('.countdown');await wait(500);
  assert.equal(await page.locator('.resultpanel').count(),0);
  console.log('local game completed / rematch passed');
 }finally{await b.close()}
})().catch(e=>{console.log(e.stack?.slice(0,1000));process.exitCode=1})
