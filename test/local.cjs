const {start,shot,logs,url}=require('./tools.cjs');
const assert=require('node:assert/strict');
(async()=>{
 let b=await start(),errors=[];
 try{
 const page=await b.newPage({viewport:{width:1440,height:810},hasTouch:true});logs(page,errors);
 page.setDefaultTimeout(5500);
 const tick=ms=>page.waitForTimeout(ms),click=async s=>page.locator(s).first().click(),tap=async s=>page.locator(s).first().tap();
 await page.goto(url);await page.waitForSelector('.launch');
 await click('[data-do=help]');await shot(page,'help');
 await click('[data-do=help2]');await shot(page,'help2');
 await click('[data-do=close]');await tap('[data-do=settings]');await shot(page,'settings');
 await tap('[data-do=close]');await click('.deckbutton.blue');await click('.deckbutton.red');
 await shot(page,'bothDecks');
 await click('#deck0 [data-i="0"].slot');await click('#deck0 [data-i="8"].slot');
 assert.equal(await page.locator('#deck0 .slot[data-i="0"] .cardlabel').textContent(),'银牙');
 await click('#deck0 [data-do=replaceStart]');await click('#deck0 [data-i="0"].slot');
 await click('#deck0 [data-do=replaceConfirm]');
 await click('#deck1 [data-i="1"].chip');await click('#deck0 [data-do=deckSave]');await click('#deck1 [data-do=deckSave]');
 assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('windvale-1-deck0'))),[8,1,2,3,4,5,6,7]);
 console.log('Decks',await page.evaluate(()=>[JSON.parse(localStorage.getItem("windvale-1-deck0")),JSON.parse(localStorage.getItem("windvale-1-deck1"))]));
 await page.evaluate(()=>localStorage.clear());await page.reload();await page.waitForSelector('.launch');await tick(400);
 await tap('.launch');await page.waitForSelector('.hand');await shot(page,'realCount');
 await tick(3200);
 const cd=await page.context().newCDPSession(page);
 const finger=async (type,pts)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([id,x,y])=>({id,x:Math.round(x),y:Math.round(y),radiusX:6,radiusY:6,force:.64}))});
 async function spot(selector,id){
  let r=await page.locator(selector).first().boundingBox();return [id,r.x+r.width/2,r.y+r.height/2]
 }
 const hand=(s,k)=>'.hand[data-s="'+s+'"][data-k="'+k+'"]';
 const getHand=()=>page.locator('.hand .cardlabel').allTextContents();
 console.log('hand',await getHand());
 let a=await spot(hand(0,0),1),z=await spot(hand(1,1),2);
 await finger('touchStart',[a]);await finger('touchStart',[a,z]);await finger('touchMove',[[1,525,255],[2,1010,424]]);
 await tick(240);await shot(page,'twoFingers');
 await finger('touchEnd',[]);await tick(380);
 let cards=await getHand();
 console.log('after',cards);
 assert.equal(cards[0],'飞鼠队');assert.equal(cards[5],'飞鼠队');
 await page.locator(hand(0,1)).tap();await page.touchscreen.tap(394,208);
 await page.locator(hand(1,0)).click();await page.mouse.click(997,238);
 await tick(500);await shot(page,'realFight');console.log('post',await getHand());
 await click('[data-do=pause]');await shot(page,'pause');
 let t=await page.locator('.clock').first().innerText();await tick(1300);assert.equal(t,await page.locator('.clock').first().innerText());
 await click('[data-do=resume]');await tick(1200);
 await page.keyboard.press("Space");await click('[data-do=leaveMatch]');await click('[data-do=home]');await tick(350);
 await click('[data-do=ai]');await shot(page,'ai');await click('.launch');await tick(4600);
 console.log('bot',await getHand());await shot(page,'aiFight');
 await page.keyboard.press('Digit3');await page.keyboard.press('KeyS');await tick(230);console.log('keys',await getHand());
 assert.equal((await getHand())[2],'飞鼠队');
 await page.keyboard.press('Escape');await click('[data-do=leaveMatch]');await click('[data-do=home]');await click('[data-do=local]');
 await page.setViewportSize({width:2160,height:608});await tick(370);await shot(page,'wideMenu');
 await click('[data-do=ready][data-s="1"]');await click('[data-do=ready][data-s="0"]');await tick(3520);
 await page.keyboard.press('Digit4');await page.keyboard.press('Digit0');await tick(150);await shot(page,'dualSpell');await page.keyboard.press('KeyW');await page.keyboard.press('ArrowUp');await tick(780);await shot(page,'dualCast');
 assert.equal((await getHand())[3],'飞鼠队');assert.equal((await getHand())[7],'飞鼠队');
 console.log('done',errors);assert.equal(errors.length,0);
 }finally{await b.close()}
})().catch(e=>{console.log(e.stack?.slice(0,900));process.exit(1)})
