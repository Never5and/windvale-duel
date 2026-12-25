'use strict';
const {start,logs,url}=require('./tools.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await start();
 try{
  const p=await browser.newPage({viewport:{width:1920,height:720},hasTouch:true});
  p.setDefaultTimeout(6500);
  const errors=logs(p);
  await p.goto(process.argv[2]||url,{timeout:60000});
  const op=(s,key)=>p.locator('#deck'+s+' [data-do="'+key+'"]').tap();
  const slot=(s,i)=>p.locator('#deck'+s+' .slot[data-i="'+i+'"]');
  const state=s=>p.locator('#deck'+s+' .slot').evaluateAll(slots=>slots.map(el=>+el.dataset.card));
  const center=async locator=>{
   const r=await locator.boundingBox();
   return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)};
  };
  const cd=await p.context().newCDPSession(p);
  const touch=(type,pts)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map((v,i)=>({...v,id:i+1,radiusX:5,radiusY:5,force:.7}))});
  const drag=async(a,b,cancel=false)=>{
   await p.mouse.move(a.x,a.y);await p.mouse.down();await p.mouse.move(b.x,b.y,{steps:5});
   if(cancel)await p.keyboard.press('Escape');
   await p.mouse.up();
   assert.equal(await p.locator('.deckGhost,.dropHere,.lifted,.dragging').count(),0);
  };
  await p.locator('.deckbutton.blue').tap();await p.locator('.deckbutton.red').tap();
  await p.evaluate(()=>Promise.all([...document.querySelectorAll('.deckWindow')].flatMap(w=>w.getAnimations().map(a=>a.finished))));
  const a=await center(slot(0,11)),b=await center(slot(0,2)),c=await center(slot(1,13)),d=await center(slot(1,4));
  const original=await state(0);assert.deepEqual(await state(1),original);
  await drag(a,{x:a.x+4,y:a.y-3});
  assert.equal(await slot(0,11).getAttribute('aria-pressed'),'true');
  await drag(a,await center(slot(0,9))); // Two reserve cards
  await drag(a,await center(p.locator('#deck0 .cardDetail')));
  await drag(a,d); // Other player's half
  await drag(a,b,true);
  await touch('touchStart',[a]);await touch('touchMove',[b]);await touch('touchCancel',[]);
  assert.equal(await p.locator('.deckGhost').count(),0);
  assert.deepEqual(await state(0),original);assert.deepEqual(await state(1),original);
  await drag(b,a);assert.equal((await state(0))[2],11);
  await op(0,'deckUndo');assert.deepEqual(await state(0),original);
  await drag(b,await center(slot(0,5)));assert.equal((await state(0))[2],5);
  await op(0,'deckUndo');assert.deepEqual(await state(0),original);
  await touch('touchStart',[a]);await touch('touchStart',[a,c]);
  await touch('touchMove',[b,d]);await p.locator('#deck1 .dropHere').waitFor();
  assert.equal(await p.locator('.deckGhost').count(),2);
  assert.deepEqual(await state(0),original);assert.deepEqual(await state(1),original);
  await touch('touchEnd',[]);await p.locator('.deckGhost').first().waitFor({state:'detached'});
  assert.equal((await state(0))[2],11);assert.equal((await state(1))[4],13);
  for(const s of [0,1])assert.deepEqual((await state(s)).sort((a,b)=>a-b),original);
  await op(0,'deckSave');await op(1,'deckCancel');
  await p.reload({timeout:60000});
  await p.locator('.deckbutton.blue').tap();await p.locator('.deckbutton.red').tap();
  assert.equal((await state(0))[2],11);assert.deepEqual(await state(1),original);
  assert.deepEqual(errors,[]);
  console.log('Deck gestures passed: tap tolerance, invalid drops, cancellation, reorder, undo, two-player drag, saved and discarded edits.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack?.slice(0,900));process.exitCode=1});
