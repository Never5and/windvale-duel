
const pressing=new Map();
function clearInput(){
 selected=[null,null];aim=[null,null];downId=[null,null];hands.clear();pressing.clear();
 needsUI=true;
}
function cancelSelection(s){
 selected[s]=null;aim[s]=null;needsUI=true;
}
function chooseCard(s,k,force=false){
 if(!game||phase!=='fight'||!localSides().includes(s)||game.result)return false;
 if(game.tick<0){toast('倒计时结束后出牌',s,820);return false}
 if(selected[s]&&selected[s].k===k&&!force){cancelSelection(s);return false}
 if(k<4&&game.p[s].lock[k]>.001){return false}
 if(k===4&&game.p[s].charge<CHARGE){
  toast('再消耗 '+(CHARGE-game.p[s].charge)+' 点能量可发动',s);return false;
 }
 const id=cardAt(s,k);
 selected[s]={k,id};aim[s]=null;needsUI=true;sound.play('tap',.65);
 return true;
}
function drop(s,v){
 const a=selected[s];if(!a||phase!=='fight'||!localSides().includes(s))return;
 if(!v||v.err){toast(v?.err||(isSpell(a.id)?'请点瞄准图内的目标':'请在本侧战场落点'),s,1250);aim[s]=null;return}
 const p=game.p[s];
 let err='';
 if(seat>=0){
  if(p.energy+.00001<C[a.id].cost)err='还差 '+Math.ceil(C[a.id].cost-p.energy)+' 点能量';
  else if(!send({op:'play',id:match,k:a.k,card:a.id,x:v.x,y:v.y}))err='连接中断，请稍后再试';
 }else err=V.play(game,s,a.k,v.x,v.y,a.id);
 if(err){toast(err,s,990);aim[s]=null;needsUI=true;return}
 cancelSelection(s);
}
function down(e){
 if(e.button!==undefined&&e.button!==0||!loaded)return;
 sound.unlock();
 const el=e.target.closest('button');
 if(el&&el.disabled)return;
 const id=e.pointerId;
 if(el&&el.hasAttribute('data-do')){
  const rect=el.getBoundingClientRect();
  pressing.set(id,{el,rect,phase,overlay,s:seat>=0?seat:+(e.clientX>=vw/2)});
  e.preventDefault();
  try{app.setPointerCapture(id)}catch(e){}
  el.classList.add('pressed');return;
 }
 if(phase!=='fight'||overlay||!game||game.result)return;
 const hand=el&&el.hasAttribute('data-k'),x=e.clientX,y=e.clientY;
 if(!hand&&(!e.target.closest('#board')||e.target.closest('#dialog,#curtain')))return;
 const s=hand?+el.dataset.s:shownSide(x);
 if(!localSides().includes(s)||downId[s]!==null)return;
 e.preventDefault();
 const k=hand?+el.dataset.k:-1,was=hand&&selected[s]?.k===k;
 if(hand&&!chooseCard(s,k,true))return;
 if(!selected[s])return;
 const record={id,s,k,x,y,was,moved:false,hand,card:selected[s].id};
 hands.set(id,record);downId[s]=id;
 if(!hand)aim[s]=aimAt(s,record.card,x,y);
 try{app.setPointerCapture(id)}catch(e){}
}
function move(e){
 const record=hands.get(e.pointerId);
 if(!record||phase!=='fight')return;
 const {s,x,y,card}=record;
 if(Math.hypot(e.clientX-x,e.clientY-y)>Math.max(8,vh*.014))record.moved=true;
 if(record.moved||!record.hand)aim[s]=aimAt(s,card,e.clientX,e.clientY);
 e.preventDefault();
}
function up(e,cancel=false){
 const id=e.pointerId,ui=pressing.get(id);
 if(ui){
  pressing.delete(id);ui.el.classList.remove('pressed');
  const {el,rect:r}=ui;
  if(!cancel&&phase===ui.phase&&ui.overlay===overlay&&e.clientX>=r.left-7&&e.clientX<=r.right+7&&e.clientY>=r.top-7&&e.clientY<=r.bottom+7){
   if(el.isConnected||el.dataset.do==='ready'||el.dataset.do==='rematch')action(el,ui.s);
  }
  return;
 }
 const rec=hands.get(id);if(!rec)return;
 const {s,hand,moved,was,card}=rec;
 hands.delete(id);downId[s]=null;
 e.preventDefault();
 if(cancel||phase!=='fight'||!selected[s]||card!==selected[s].id){cancelSelection(s);return}
 if(hand&&!moved){
  if(was)cancelSelection(s);
  return;
 }
 const v=aimAt(s,card,e.clientX,e.clientY);
 if(!v&&hand){
  if(e.clientY<bh&&isSpell(card)&&shownSide(e.clientX)===s){
   aim[s]=null;toast('点本侧瞄准图选择落点',s,1200);return;
  }
  cancelSelection(s);return;
 }
 drop(s,v);
}
function quick(s,l){
 if(!selected[s]||!game||!localSides().includes(s))return;
 const id=selected[s].id;let x=from(s,id===7?605:763),y=LANES[l];
 if(isSpell(id)){
  const side=id===15?s:1-s,targets=game.units.filter(a=>a.s===side&&a.l===l);
  targets.sort((a,b)=>{
   const score=v=>targets.reduce((t,z)=>t+(V.dist(v,z)<C[id].area?1:0),0);
   return score(b)-score(a)||from(s,a.x)-from(s,b.x);
  });
  const t=targets[0]||V.tower(game,side,l);
  if(t.hp>0){x=t.x;y=t.y}
  else{x=V.tower(game,side,-1).x;y=V.tower(game,side,-1).y}
 }
 drop(s,V.place(game,s,id,x,y));
}
function keydown(e){
 if(!loaded||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
 const code=e.code||e.key;
 if(code==='Escape'){
  if(overlay){closePanel();return}
  if(decksOpen.some(Boolean)){for(const s of [0,1])closeDeck(s,false);return}
  if(selected.some(Boolean)){clearInput();return}
  if(phase==='fight')pauseGame();
  else if(phase==='pause')resumeGame();
  return;
 }
 if(overlay||decksOpen.some(Boolean))return;
 sound.unlock();
 if(phase==='menu'&&code==='Enter'){
  e.preventDefault();
  if(seat>=0)toggleReady(seat);else if(wide&&mode==='local'){ready=[true,true];launch()}else launch();
  return;
 }
 if(code==='Space'){e.preventDefault();if(phase==='fight')pauseGame();else if(phase==='pause')resumeGame();return}
 if(phase!=='fight')return;
 const pair=[['Digit1','Digit2','Digit3','Digit4','KeyE'],['Digit7','Digit8','Digit9','Digit0','KeyO']];
 for(const s of localSides()){
  let k=pair[s].indexOf(code);
  if(k<0&&seat>=0)k=pair[1-s].indexOf(code);
  if(k>=0){e.preventDefault();if(downId[s]===null)chooseCard(s,k);return}
  let l=(s===0?['KeyW','KeyS']:['ArrowUp','ArrowDown']).indexOf(code);
  if(l<0&&seat>=0)l=(s===1?['KeyW','KeyS']:['ArrowUp','ArrowDown']).indexOf(code);
  if(l!==-1){e.preventDefault();if(downId[s]===null)quick(s,l);return}
 }
}
app.addEventListener('pointerdown',down,{passive:false});
window.addEventListener('pointermove',move,{passive:false});
window.addEventListener('pointerup',e=>up(e,false),{passive:false});
window.addEventListener('pointercancel',e=>up(e,true),{passive:false});
window.addEventListener('keydown',keydown);
app.addEventListener('click',e=>{
 const el=e.target.closest('button[data-do]');
 if(el&&!el.disabled&&e.detail===0){sound.unlock();action(el,layoutSide(el))}
});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('dragstart',e=>e.preventDefault());
window.addEventListener('blur',()=>{
 for(const ui of pressing.values())ui.el.classList.remove('pressed');
 pressing.clear();
 if(hands.size)clearInput();
});
document.addEventListener('visibilitychange',()=>{
 if(seat>=0)send({op:'visibility',visible:!document.hidden});
 if(document.hidden){
  if(phase==='fight'&&seat<0)pauseGame('切回游戏后，点继续即可');
  clearInput();
 }
 lastTick=performance.now();sound.update();
});
window.addEventListener('pagehide',()=>{
 if(conn){conn.onclose=null;conn.close()}
});
window.addEventListener('pageshow',e=>{
 if(e.persisted&&seat>=0)join(seat,true);
});

