'use strict';
const {start,logs,url}=require('./tools.cjs');
const assert=require('node:assert/strict');

async function check(browser,width,height){
 const p=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:'no-preference'});
 const errors=logs(p);
 const tap=selector=>p.locator(selector).tap();
 try{
  await p.goto(process.argv[2]||url,{timeout:60000});
  await tap('.deckbutton.blue');await tap('.deckbutton.red');
  await p.evaluate(async()=>{
   const windows=[...document.querySelectorAll('.deckWindow')];
   await Promise.all(windows.flatMap(win=>win.getAnimations().map(a=>a.finished)));
   const rect=el=>{const {x,y,width,height}=el.getBoundingClientRect();return [x,y,width,height].join(',')};
   const anchors=windows.map(win=>[win,rect(win)]);
   const sizes=new Map(),issues=new Set();let frames=0;
   function sample(){
    for(const [win,initial] of anchors){
     if(!win.isConnected||rect(win)!==initial||getComputedStyle(win).opacity!=='1')issues.add('moving window');
     for(const el of win.querySelectorAll('.slot,.sample .card')){
      const key=win.parentNode?.id+':'+(el.dataset.i??'sample'),pos=rect(el);
      if(sizes.has(key)&&sizes.get(key)!==pos)issues.add(key);
      sizes.set(key,pos);
     }
    }
    frames++;window.rafID=requestAnimationFrame(sample);
   }
   document.addEventListener('animationstart',e=>{if(e.target.matches('.deckWindow'))issues.add(e.animationName)});
   sample();
   window.finishTracking=()=>{cancelAnimationFrame(window.rafID);return {frames,issues:[...issues]}};
  });
  for(const s of [0,1]){
   const pane='#deck'+s+' ',slot=i=>pane+'.slot[data-i="'+i+'"]';
   const cards=()=>p.locator(pane+'.slot .cardlabel').allTextContents(),original=await cards();
   const control=op=>pane+'[data-do="'+op+'"]',hit=op=>tap(control(op));
   for(const i of [0,8,1,9,2,10,3,11,4,12,5,13,6,14,7,15,15,0,1,2,3]){
    await tap(slot(i));
    const label=await p.locator(slot(i)).getAttribute('aria-label');
    assert.equal(await p.locator(pane+'.cardDetail .cardlabel').textContent(),label);
    assert.equal(await p.locator(slot(i)).getAttribute('aria-pressed'),'true');
    assert.equal(await p.locator(pane+'.chosen').count(),1);
    assert.deepEqual(await cards(),original,'Inspection must never edit the deck');
   }
   await tap(slot(8));await hit('replaceStart');
   assert.equal(await p.locator(control('replaceConfirm')).isDisabled(),true);
   assert.equal(await p.locator(control('deckSave')).isDisabled(),true);
   await tap(slot(9));assert.equal(await p.locator(control('replaceConfirm')).isDisabled(),true);
   await tap(slot(0));await tap(slot(1));assert.deepEqual(await cards(),original);
   await hit('replaceCancel');assert.deepEqual(await cards(),original);
   await tap(slot(8));await hit('replaceStart');await tap(slot(0));
   assert.deepEqual(await cards(),original);
   await hit('replaceConfirm');assert.equal((await cards())[0],'赤锤');
   assert.equal((await cards())[8],'银牙');
   await hit('deckUndo');assert.deepEqual(await cards(),original);
   await tap(slot(0));await hit('replaceStart');await tap(slot(2));
   assert.equal((await p.locator(control('replaceConfirm')).innerText()).trim(),'确认换位');
   await hit('replaceConfirm');assert.equal((await cards())[0],'铁角犀');
   await hit('deckUndo');assert.deepEqual(await cards(),original);
   await tap(slot(0));await hit('replaceStart');await tap(slot(11));
   await p.keyboard.press('Escape');assert.deepEqual(await cards(),original);
   assert.equal(await p.locator(control('replaceStart')).isVisible(),true);
   assert.equal(await p.evaluate(i=>localStorage.getItem('windvale-1-deck'+i),s),null);
   await tap(pane+'.chip[data-i="1"]');await tap(pane+'[data-do=leaderTab]');
   await tap(pane+'.pilot[data-i="2"]');await tap(pane+'[data-do=leaderTab]');
   assert.equal(await p.locator(pane+'.chip.on').getAttribute('data-i'),'1');
  }
  await p.waitForTimeout(240);
  const result=await p.evaluate(()=>window.finishTracking());
  console.log(width,height,result);assert.deepEqual(result.issues,[]);assert.deepEqual(errors,[]);
 }finally{await p.close()}
}
(async()=>{
 const b=await start();
 try{await check(b,1440,810);await check(b,2304,648)}finally{await b.close()}
})().catch(e=>{console.error(e.stack?.slice(0,800));process.exitCode=1});
