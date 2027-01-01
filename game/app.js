
function resetMenu(notify=false){
 if(notify&&seat>=0){
  if(send({op:'home',id:match}))return;
  leaveRoom();return;
 }
 game=before=null;ready=[false,false];clearInput();closePanel();
 decksOpen=[null,null];$('#editors').innerHTML='';
 show(curtain,false);show(arena,false);
 phase='menu';pauseReason='';resize();menu();
}
function launch(){
 if(seat>=0||decksOpen.some(Boolean)||overlay)return;
 clearInput();show(lobby,false);show(arena,true);show(curtain,false);
 phase='fight';ready=[false,false];match++;
 game=V.fresh(decks[0],decks[1],{caps,seed:((window.N5Display?.roll?.()??Math.random())*0xffffffff)>>>0});
 before=null;lastTick=performance.now();carry=0;lastEvent=0;lastCD=4;
 resize();makeHUD();updateHUD(lastTick);render(game,lastTick);sound.update();
}
function endGame(){
 if(phase==='end')return;
 phase='end';clearInput();ready=[false,false];
 if(game.result.winner>=0)matchWins[game.result.winner]++;
 updateHUD(performance.now());render(game,performance.now());renderCurtain();
 sound.update();sound.play('win',.64);
}
function toggleReady(s){
 if(decksOpen[s])return;
 if(seat>=0){
  if(!send({op:'ready',ready:!ready[seat],deck:decks[seat],cap:caps[seat],id:match}))toast('正在连接，请稍候');
  return;
 }
 if(mode==='ai'||!wide){launch();return}
 ready[s]=!ready[s];
 if(ready.every(Boolean))launch();
 else if(phase==='menu')menu();else renderCurtain();
}
function action(el,hitSide){
 if(!el||el.disabled)return;
 let op=el.dataset.do;
 const s=seat>=0?seat:el.closest('[data-s]')?layoutSide(el):hitSide;
 const i=Number(el.dataset.i||0);
 sound.play('tap',.72);
 switch(op){
  case 'start':launch();return;
  case 'ready':case 'rematch':toggleReady(s);return;
  case 'deck':openDeck(s);return;
  case 'deckCancel':closeDeck(s,false);return;
  case 'deckSave':closeDeck(s,true);return;
  case 'inspectCard':pickSlot(s,i);return;
  case 'replaceStart':stageExchange(s,true);return;
  case 'replaceCancel':stageExchange(s,false);return;
  case 'replaceConfirm':{
   const ed=decksOpen[s];if(ed)exchangeCards(s,ed.source,ed.focus);
   return;
  }
  case 'deckUndo':undoExchange(s);return;
  case 'preset':preset(s,i);return;
  case 'leaderTab':if(decksOpen[s]){decksOpen[s].source=-1;decksOpen[s].tab=!decksOpen[s].tab;drawDeck(s)}return;
  case 'pickLeader':if(decksOpen[s]){decksOpen[s].cap=i;drawDeck(s);sound.play('wind',.48)}return;
  case 'sound':setPref('silent',!prefs.silent);
   if(!prefs.silent&&!prefs.sound&&!prefs.music){prefs.sound=true;persist()}
   sound.update();updateSoundTools();return;
  case 'ai':case 'local':
   if(decksOpen.some(Boolean))return;
   if(mode!==op)matchWins=[0,0];
   mode=op;ready=[false,false];menu();return;
  case 'difficulty':difficult=(difficult+1)%3;menu();return;
  case 'full':full();return;
  case 'link':if(!LAN&&window.CarArcade){CarArcade.openPair();return} // fall through for legacy LAN
  case 'help':case 'help2':case 'settings':case 'leaveMatch':
   openPanel(op,overlay?overlaySide:s);return;
  case 'close':closePanel();return;
  case 'home':resetMenu(true);return;
  case 'pause':pauseGame();return;
  case 'resume':resumeGame();return;
  case 'choose':case 'leave':leaveRoom(true);return;
  case 'seat':join(+el.dataset.s);return;
  case 'offline':leaveRoom(false);return;
  case 'pref':{
   const k=el.dataset.key;
   if(!Object.hasOwnProperty.call(prefs,k))return;
   setPref(k,el.dataset.val===undefined?!prefs[k]:el.dataset.val);
   if((k==='sound'||k==='music')&&prefs[k])setPref('silent',false);
   if(k==='layout')ready=[false,false];
   if(k==='layout'||k==='density'||k==='frames'){
    resize();if(phase==='menu')menu();if(game){render(game,performance.now());updateHUD(performance.now())}
   }
   sound.update();updateSoundTools();openPanel('settings',overlaySide);return;
  }
 }
}
let uiAt=0;
function frame(now){
 if(!loaded)return;
 const elapsed=Math.max(0,now-lastTick);
 lastTick=now;
 if(phase==='fight'&&game){
  if(seat<0||!LAN&&seat===0){
   if(elapsed>1600){pauseGame('游戏已暂停，确认后继续');requestAnimationFrame(frame);return}
   carry+=Math.min(elapsed,240);
   while(carry>=1000/TICK&&!game.result){
    if(mode==='ai')V.think(game,1,difficult);
    V.step(game);carry-=1000/TICK;if(!LAN&&window.CarArcade)windRoom?.advance();if(phase!=='fight')break;
   }
  }
  cues(game);
  if((seat<0||!LAN&&seat===0)&&game.result){endGame();requestAnimationFrame(frame);return}
  if(now-uiAt>55||needsUI){updateHUD(now);uiAt=now}
  if(prefs.density!=='low'||now-frameTime>29){
   render(seat>=0?interpolate(game,before,now):game,now);frameTime=now;
  }
 }else if(game&&needsUI&&(phase==='pause'||phase==='end')){
  updateHUD(now);render(game,now);
 }
 requestAnimationFrame(frame);
}
async function boot(){
 resize();
 try{
  await loadArt();terrain.src=url.field;
  loaded=true;show($('#load'),false);resize();
  if(LAN){
   const h=location.hash;
   if(h==='#l'||h==='#r')join(+(h==='#r'));
   else{phase=h==='#same'?'menu':'choose';menu()}
  }else menu();
  lastTick=performance.now();requestAnimationFrame(frame);
 }catch(e){
  console.error(e);show($('#load'),true);
  $('#loadtext').textContent='载入失败，请用新版浏览器重新打开完整的游戏文件';
 }
}
boot();

