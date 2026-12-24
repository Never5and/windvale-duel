'use strict';
const {start,shot,logs,url}=require('./tools.cjs'),assert=require('node:assert/strict');
(async()=>{
 let b=await start(),errors=[];const timers={};
 try{
 let p=await b.newPage({hasTouch:true,viewport:{width:1280,height:720}});logs(p,errors);
 await p.goto(url);p.setDefaultTimeout(5900);
 const hit=async s=>p.locator(s).first().click();
 const inspect=async (w,h,name,groups)=>{
  const info=await p.evaluate(({groups,w,h})=>{
   const cuts=[],over=[],overlap=[],tooSmall=[];
   const shown=e=>e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).opacity!=='0';
   const name=e=>(e.dataset?.do||e.className||e.tagName).toString().slice(0,30);
   for(let g of groups){
    const list=[...document.querySelectorAll(g)].filter(shown);
    for(let i=0;i<list.length;i++){
     const e=list[i],a=e.getBoundingClientRect();
     if(a.x<-1||a.y<-1||a.right>w+1||a.bottom>h+1)cuts.push(name(e));
     if(e.scrollHeight>e.clientHeight+5&&getComputedStyle(e).overflow==='hidden')over.push([name(e),e.scrollHeight-e.clientHeight]);
     if(e.tagName==='BUTTON'&&Math.min(a.width,a.height)<22)tooSmall.push(name(e));
     for(const f of list.slice(i+1)){
      if(f.contains(e)||e.contains(f))continue;
      const b=f.getBoundingClientRect();
      if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>4&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>4)overlap.push([name(e),name(f)]);
     }
    }
   }
   return {cuts,over,overlap,small:tooSmall.length};
  },{groups,w,h});
  if(info.cuts.length||info.over.length||info.overlap.length||info.small)console.log(w,h,name,JSON.stringify(info).slice(0,370));
 };
 const sizes=[[1280,720],[1600,720],[844,390],[1366,768],[2048,560],[2560,720],[2880,1620],[5760,1620],[1920,1080],[1024,768],[1280,480],[960,480],[3200,1024]];
 for(let [w,h] of sizes){
  await p.setViewportSize({width:w,height:h});await p.waitForTimeout(120);
  await p.locator('.deckbutton.blue').waitFor({state:'visible'});
  await p.waitForTimeout(420);
  await inspect(w,h,'home',['#lobby button,#lobby .logo,#lobby .park']);
  if([844,2560,1024,1280].includes(w))await shot(p,'view'+w+'h'+h);
  await hit('.deckbutton.blue');
  await p.waitForTimeout(240);
  await inspect(w,h,'deck',['.deckWindow','.deckWindow button,.sample,.deckHint,.detailText']);
  await hit('[data-do=leaderTab]');
  await p.waitForTimeout(220);
  await inspect(w,h,'pilot',['.deckWindow','.pilot,.deckTop button,.commanderIntro']);
  if([1280,844,2560].includes(w))await shot(p,'pilot'+w+'h'+h);
  await hit('[data-do=pickLeader][data-i="2"]');await hit('[data-do=deckSave]');
  await hit('[data-do=help]');await p.waitForTimeout(230);
  await inspect(w,h,'help',['#dialog .panel','#dialog button,.helpRow']);
  await hit('[data-do=close]');
  await p.keyboard.press('Enter');await p.locator('.hand').first().waitFor({state:'visible'});
  await p.waitForTimeout(150);
  await inspect(w,h,'game',['.hand,.next,.power,.miniwrap,.battleName,.clockFace,.topHud button']);
  const leader=await p.locator('.dock.blue .power b').innerText();assert.equal(leader,'极寒潮');
  if([1280,844,2560,5760].includes(w))await shot(p,'play'+w+'h'+h);
  await p.keyboard.press('Space');await p.waitForTimeout(230);
  await inspect(w,h,'pause',['.panel','.panel button']);
  await hit('[data-do=leaveMatch]');await hit('#dialog [data-do=home]');
 }
 console.log("layout test complete",sizes.length,errors);
 assert.ok(!errors.length);
 }finally{await b.close()}
})().catch(e=>{console.log(e.stack?.slice(0,750));process.exitCode=1})
