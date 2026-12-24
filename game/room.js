
let retryCount=0,roomToken='',retryTimer=0;
function tokenFor(s){
 const key=storage+room+s;
 try{const stored=sessionStorage.getItem(key);if(stored&&/^[a-f0-9]{32}$/.test(stored))return stored}catch(e){}
 let token=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
 try{sessionStorage.setItem(key,token)}catch(e){}
 return token;
}
function send(obj){
 if(conn&&conn.readyState===WebSocket.OPEN){conn.send(JSON.stringify(obj));return true}
 return false;
}
function setHash(hash=''){
 try{history.replaceState(null,'',location.pathname+location.search+hash)}catch(e){}
}
function leaveRoom(pick=true){
 clearTimeout(retryTimer);retryCount=0;
 if(conn){
  conn.onclose=null;conn.onmessage=null;send({op:'release'});conn.close();conn=null;
 }
 if(LAN)setHash(pick?'':'#same');
 network='off';seat=-1;mode='local';matchWins=[0,0];ready=[false,false];roomState='menu';match=0;game=null;before=null;
 phase=pick?'choose':'menu';resize();clearInput();closePanel();show(curtain,false);show(arena,false);menu();
}
function join(s,retry=false){
 if(!LAN)return;
 clearTimeout(retryTimer);
 if(!retry){
  game=null;before=null;phase='connecting';network='joining';ready=[false,false];mode='local';retryCount=0;menu();
 }
 if(conn){conn.onclose=null;conn.close();conn=null}
 seat=s;resize();roomToken=tokenFor(s);
 const protocol=location.protocol==='https:'?'wss:':'ws:';
 let ws;try{ws=new WebSocket(protocol+'//'+location.host+room+'/sync')}catch(e){leaveRoom();toast('当前浏览器不支持双屏连接');return}
 conn=ws;let accepted=false;
 const timeout=setTimeout(()=>{if(conn===ws&&!accepted)ws.close()},6700);
 ws.onopen=()=>{if(conn===ws)send({op:'hello',s,token:roomToken})};
 ws.onmessage=e=>{
  if(conn!==ws)return;
  let packet;try{packet=JSON.parse(e.data)}catch(e){return}
  switch(packet.type){
   case 'welcome':
    clearTimeout(timeout);accepted=true;retryCount=0;network='connected';
    setHash(s?'#r':'#l');if(document.hidden)send({op:'visibility',visible:false});
    break;
   case 'reject':
    clearTimeout(timeout);leaveRoom(true);toast(packet.msg,-1,3200);break;
   case 'oops':
    toast(packet.msg,s);break;
   case 'room':
    roomInfo=packet;roomState=packet.state;matchWins=packet.wins;ready=packet.ready.slice();pauseReason=packet.why;mode='local';
    if(packet.id!==match){game=null;before=null;match=packet.id;lastEvent=0;lastCD=4}
    if(roomState==='menu'){
     if(phase!=='menu')resetMenu(false);
     ready=packet.ready.slice();menu();
    }else if(game)syncScene();
    break;
   case 'sync':
    if(packet.id!==match)return;
    before=game;game=packet.game;received=performance.now();
    if(!before||phase!==roomState)syncScene();
    needsUI=true;
    break;
  }
 };
 ws.onerror=()=>{};
 ws.onclose=()=>{
  clearTimeout(timeout);
  if(conn!==ws||seat<0)return;
  conn=null;network='retry';
  if(phase==='fight'||phase==='pause'){
   phase='pause';clearInput();pauseReason='正在恢复连接';renderCurtain();sound.update();
  }else{
   phase='connecting';menu();
  }
  retryCount++;
  if(retryCount>18){leaveRoom(true);toast('未能恢复连接，请确认电脑房间仍在运行',-1,5000);return}
  retryTimer=setTimeout(()=>{if(seat===s&&network==='retry')join(s,true)},Math.min(4300,retryCount*620));
 };
}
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

