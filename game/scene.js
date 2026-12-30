function syncScene(){
 if(!game)return;
 const scene=roomState,switching=phase!==scene,enter=arena.hidden||!before;
 if(enter){
  closePanel();closeDeck(0,false);closeDeck(1,false);show(arena,true);show(lobby,false);resize();makeHUD();clearInput();
  if(game.tick>2){lastEvent=game.serial;lastCD=0}
 }
 if(switching){
  clearInput();closePanel();phase=scene;sound.update();
  if(phase==='end')sound.play('win',.66);
 }
 if(scene==='pause'||scene==='end'){renderCurtain();render(game,performance.now())}
 else show(curtain,false);
 needsUI=true;
}

