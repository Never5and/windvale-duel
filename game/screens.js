
// Both sides run the same original 30 Hz simulation. P1 sequences card
// requests against the actual hand, energy and current match identifier.
let windRoom=null;
function send(obj){return windRoom?.send(obj)||false}
function openWind(ch){
 let configs=[null,null],lastAck=-90;
 const valid=d=>d&&V.validDeck(d.deck)&&Number.isInteger(d.cap)&&!!CAPTAINS[d.cap];
 const validPoint=v=>v&&Number.isInteger(v.card)&&Number.isInteger(v.k)&&v.k>=0&&v.k<=4&&Number.isFinite(v.x)&&Number.isFinite(v.y);
 function fresh(sets,seed){
   if(!Array.isArray(sets)||sets.length!==2||!sets.every(valid)||!Number.isInteger(seed))return;
   match++;game=V.fresh(sets[0].deck,sets[1].deck,{caps:sets.map(s=>s.cap),seed});
   ready=[false,false];roomInfo.resume=[false,false];lastAck=game.tick;
   roomState='fight';lastEvent=0;lastCD=4;before=null;syncScene();lastTick=performance.now();carry=0;
   updateHUD(lastTick);render(game,lastTick)
 }
 function apply(who,m){
   if(!m||typeof m.op!=='string')return;
   if(m.op==='visibility'){
     roomInfo.visible[who]=!!m.visible;
     if(!m.visible){
       ready[who]=false;
       if(phase==='fight'||phase==='pause')return apply(who,{op:'pause',id:match});
       if(phase==='menu')menu()
     }
     return
   }
   if(m.id!==match)return;
   if(m.op==='home'){roomState='menu';roomInfo.resume=[false,false];resetMenu(false);return}
   if(m.op==='pause'&&(phase==='fight'||phase==='pause')){
     phase=roomState='pause';pauseReason=who?'红方暂停了对局':'蓝方暂停了对局';
     roomInfo.resume=[false,false];clearInput();renderCurtain();sound.update();return
   }
   if(m.op==='resume'&&phase==='pause'){
     roomInfo.resume[who]=true;
     if(roomInfo.resume.every(Boolean)&&roomInfo.visible.every(Boolean)){
       roomInfo.resume=[false,false];phase=roomState='fight';lastTick=performance.now();carry=0;closePanel();sound.update()
     }
     renderCurtain();return
   }
   if(m.op==='ready'&&(phase==='menu'||phase==='end')&&valid(m)){
     configs[who]={deck:m.deck.slice(),cap:m.cap};
     ready[who]=!!m.ready;
     if(!seat&&ready.every(Boolean)&&roomInfo.visible.every(Boolean)){
       const seed=((window.N5Display?.roll?.()??Math.random())*4294967296)>>>0;
       ch.send(['new',match,configs,seed]);fresh(configs,seed)
     }else if(phase==='menu')menu();else renderCurtain();
     return
   }
   if(m.op==='play'&&phase==='fight'&&validPoint(m)){
     const err=V.play(game,who,m.k,m.x,m.y,m.card);
     if(err&&seat===who)toast(err,who);
     needsUI=true
   }
 }
 function request(who,m){
   if(!m||!['play','ready','pause','resume','home','visibility'].includes(m.op))return;
   if(seat===1)return ch.send(['request',m]);
   ch.send(['apply',who,m]);apply(who,m);
   return true
 }
 ch.onmessage=m=>{
   if(!Array.isArray(m))return;
   const [op,n,d,z]=m;
   if(!seat){
     if(op==='request'&&n&&typeof n==='object')request(1,n);
     if(op==='ack'&&n===match&&game&&Number.isInteger(d)&&d<=game.tick)lastAck=Math.max(lastAck,d);
     return
   }
   if(op==='apply'&&[0,1].includes(n))apply(n,d);
   if(n!==match)return;
   if(op==='new'&&(phase==='menu'||phase==='end'))fresh(d,z);
   if(op==='tick'&&phase==='fight'&&Number.isInteger(d)){
     if(d-game.tick>10||d<=game.tick){CarArcade.disconnect();return}
     while(game.tick<d&&!game.result)V.step(game);
     if(game.tick%5===0||game.result)ch.send(['ack',match,game.tick]);
     if(game.result)endGame()
   }
 };
 return {send:m=>request(seat,m),advance(){
   if(seat||phase!=='fight')return;
   ch.send(['tick',match,game.tick]);
   if(game.tick-lastAck>65&&!game.result){lastAck=game.tick;pauseGame()}
 }}
}
function leaveRoom(){if(windRoom)CarArcade.disconnect()}
function join(){CarArcade.openPair()}
CarArcade.use({
 room:'wind',ready:()=>loaded,
 home:()=>phase==='menu'&&!overlay&&!decksOpen.some(Boolean),
 paused:()=>!overlay&&(phase==='pause'||phase==='end'),
 place:(a,w,h)=>{
   const row=lobby.querySelector('.menubar');
   if(phase!=='menu'||!row||!row.querySelector('.creator-id'))return [a>2.5?34:52,7.3,w<1020];
   const start=row.querySelector('.creator-id').nextElementSibling.getBoundingClientRect().right;
   const end=row.lastElementChild.getBoundingClientRect().left;
   const box=row.getBoundingClientRect();
   if(end<=start)return [a>2.5?34:52,7.3,w<1020];
   return [(start+end)*50/w,(box.y+box.height*.5)*100/h,w<1020,end-start-14]
 },
 guide:()=>({title:'风谷对决',rows:[[[2,0,1,3],'从左到右选第 1 至 4 张牌'],[[12,13],'部署上路 / 下路'],[[4,5],'选上一张 / 下一张'],[7,'选择统领技'],[6,'取消选牌'],[9,'暂停 / 准备继续']],
   note:'选牌后按上或下直接部署，也可以用右摇杆细调落点、按右肩键出牌。'}),
 unlock:()=>sound.unlock(),
 onOpen(){if(phase==='fight')pauseGame()},
 join(ch){
   seat=ch.seat;mode='local';match=0;matchWins=[0,0];roomState='menu';network='connected';
   roomInfo={online:[true,true],ready:[false,false],visible:[true,true],resume:[false,false]};
   windRoom=openWind(ch);resetMenu(false)
 },
 leave(){
   windRoom=null;network='off';seat=-1;match=0;matchWins=[0,0];roomState='menu';resetMenu(false)
 },
 lost:()=>pauseGame(),
 control(c){
   const {hit,slot,who:s}=c;
   if(overlay){CarArcade.nav(c,dialog,'[data-do=close]',closePanel);return}
   if(decksOpen.some(Boolean)){
     const deck=decksOpen[s]?s:decksOpen.findIndex(Boolean);
     const target=document.querySelector('#editors [data-s="'+deck+'"]')||$('#editors');
     CarArcade.nav(c,target,'[data-do=inspectCard]',()=>closeDeck(deck,false));return
   }
   if(phase==='fight'){
     if(hit(9)){pauseGame();return}
     if(!localSides().includes(s))return;
     const k=[2,0,1,3].findIndex(j=>hit(j));
     if(k>=0)chooseCard(s,k);
     if(hit(6))cancelSelection(s);
     if(hit(7))chooseCard(s,4);
     if(hit(5)&&aim[s]&&selected[s])drop(s,aim[s]);
     else if(hit(4)||hit(5))chooseCard(s,((selected[s]?.k??(hit(4)?0:3))+(hit(4)?3:1))%4,true);
     if(hit(12)||hit(13))quick(s,+hit(13));
     if(selected[s]&&(c.rx||c.ry)){
       const id=selected[s].id,old=aim[s]||{x:from(s,620),y:335};
       const x=clamp(old.x+c.rx*c.dt*685,60,1740),y=clamp(old.y+c.ry*c.dt*520,96,592);
       const v=V.place(game,s,id,x,y);
       if(!v.err)aim[s]=v;needsUI=true
     }
     return
   }
   if(phase==='pause'&&hit(9)){resumeGame();return}
   if(phase==='end'||phase==='pause'){
     const current=curtain.querySelector('[data-s="'+s+'"]')||curtain;
     CarArcade.nav(c,current,phase==='pause'?'[data-do=resume]':'[data-do=rematch]',()=>phase==='pause'?resumeGame():resetMenu(true));return
   }
   if(phase==='menu'){
     const current=lobby.querySelector('.station[data-s="'+s+'"]')||lobby;
     if(hit(2))openDeck(s);
     else if(hit(3)&&seat<0){mode=mode==='ai'?'local':'ai';ready=[false,false];menu()}
     else CarArcade.nav(c,current,'[data-do=start],[data-do=ready]',()=>{if(ready[s])toggleReady(s)})
   }
 }
});

