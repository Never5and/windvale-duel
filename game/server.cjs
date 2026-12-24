/* Windvale local room. Only the game page and this room's WebSocket are exposed.
   No filesystem browser, no remote services, no shell commands. Node.js 18+. */
'use strict';
const http=require('node:http'),os=require('node:os'),fs=require('node:fs'),zlib=require('node:zlib'),path=require('node:path');
const {randomInt}=require('node:crypto');
const {WebSocketServer,WebSocket}=require('ws'),V=require('./engine.js');
const onlyHere=process.argv.includes('--local');
const port=Number(process.env.WINDVALE_PORT)||8787;
const room='/'+String(randomInt(100000,1000000));
const html=fs.readFileSync(path.join(__dirname,'game.html'),'utf8')
 .replace('<html lang="zh-CN">','<html lang="zh-CN" data-room="'+room+'">');
const page=Buffer.from(html),zip=zlib.gzipSync(page,{level:3});
function privateIP(ip){
 if(!ip)return false;
 ip=ip.replace(/^::ffff:/,'');
 if(ip==='127.0.0.1')return true;
 return !onlyHere&&/^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(ip);
}
const hosts=new Set(['127.0.0.1','localhost']);
for(const list of Object.values(os.networkInterfaces()))for(const i of list)if(!i.internal&&(i.family==='IPv4'||i.family===4)&&privateIP(i.address))hosts.add(i.address);
function valid(req){
 return privateIP(req.socket.remoteAddress)&&hosts.has((req.headers.host||'').split(':')[0])&&
   (!req.headers.origin||req.headers.origin==='http://'+req.headers.host);
}
const server=http.createServer((req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('X-Frame-Options','DENY');
 res.setHeader('Referrer-Policy','no-referrer');
 res.setHeader('Cache-Control','no-store');
 if(!valid(req)||!['GET','HEAD'].includes(req.method)){
  res.writeHead(403);res.end();return;
 }
 if(req.url==='/favicon.ico'){res.writeHead(204);res.end();return}
 if(req.url===room||req.url===room+'/'){
  const gzip=/\bgzip\b/.test(req.headers['accept-encoding']||'');
  const body=gzip?zip:page;
  if(gzip)res.setHeader('Content-Encoding','gzip');
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':body.length});
  res.end(req.method==='GET'?body:undefined);return;
 }
 res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'});
 res.end('<!DOCTYPE html><meta name="viewport" content="width=device-width"><title>风谷对决</title><style>body{margin:12vh 8vw;background:#102442;color:white;font:20px/1.8 sans-serif}strong{color:#ffd270}</style><h1>风谷对决</h1><p>请打开电脑上显示的完整房间地址，包含最后的六位数字。</p><form onsubmit="location.assign(\'/\'+this.num.value);return false"><input style="font-size:24px;width:10em" name="num" type="tel" inputmode="numeric" placeholder="六位房间号" required pattern="[0-9]{6}" maxlength="6"> <button style="font-size:24px">进入</button></form>');
});
server.maxConnections=24;
server.headersTimeout=12000;
server.requestTimeout=18000;
server.keepAliveTimeout=3000;
const wss=new WebSocketServer({noServer:true,maxPayload:1024,perMessageDeflate:false});
server.on('upgrade',(req,socket,head)=>{
 if(!valid(req)||req.url!==room+'/sync'||req.headers.origin!=='http://'+req.headers.host||wss.clients.size>=8){socket.destroy();return}
 wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws,req));
});
function slot(){return {ws:null,token:null,ready:false,visible:true,deck:null,left:0}}
const seats=[slot(),slot()],wins=[0,0];
let state='menu',game=null,id=0,why='',resume=[false,false],seq=0;
const online=()=>seats.map(s=>!!s.ws&&s.ws.readyState===WebSocket.OPEN);
function send(ws,payload){
 if(ws&&ws.readyState===WebSocket.OPEN)ws.send(typeof payload==='string'?payload:JSON.stringify(payload));
}
function both(payload){
 let m=JSON.stringify(payload);
 for(const seat of seats)send(seat.ws,m);
}
function meta(){
 both({type:'room',state,id,why,resume,wins,online:online(),ready:seats.map(s=>s.ready),visible:seats.map(s=>s.visible)});
}
function snap(force=false){
 if(!game)return;
 const data=JSON.stringify({type:'sync',id,seq:++seq,game},(k,v)=>typeof v==='number'&&!Number.isInteger(v)?Math.round(v*1000)/1000:v);
 for(const seat of seats)if(seat.ws&&(force||seat.ws.bufferedAmount<50000))send(seat.ws,data);
}
function cancelReady(){seats.forEach(e=>e.ready=false);resume=[false,false]}
function reset(){
 game=null;state='menu';why='';cancelReady();meta();
}
function pause(note){
 if(state==='fight'||state==='pause'){
  state='pause';why=note;resume=[false,false];meta();snap(true)
 }
}
function begin(){
 game=V.fresh(seats[0].deck,seats[1].deck,{caps:seats.map((x,i)=>x.cap??i)});
 state='fight';id++;why='';cancelReady();meta();snap(true);
}
function leave(ws){
 if(ws.side==null)return;
 const e=seats[ws.side];
 if(e.ws!==ws)return;
 e.ws=null;e.left=Date.now();e.visible=false;e.ready=false;
 if(!online().some(Boolean)){seats[0].left=seats[1].left=Date.now()}
 pause('有一侧断开了连接');meta();
}
function reject(ws,msg){send(ws,{type:'reject',msg});ws.close(1008)}
function handle(ws,m){
 if(!m||typeof m!=='object')return;
 const op=m.op;
 if(ws.side==null){
  if(op!=='hello'||(m.s!==0&&m.s!==1)||typeof m.token!=='string'||!/^[a-f0-9]{16,64}$/.test(m.token))return reject(ws,'连接信息无效');
  const e=seats[m.s];
  if(e.ws||e.token&&e.token!==m.token&&state!=='menu'&&Date.now()-e.left<15000)
     return reject(ws,'这个位置已有人，断线后原玩家保留座位 15 秒');
  ws.side=m.s;e.ws=ws;e.token=m.token;e.left=0;e.visible=true;e.ready=false;
  send(ws,{type:'welcome',side:m.s});meta();snap(true);return;
 }
 const s=ws.side,e=seats[s];
 if(e.ws!==ws)return;
 const fail=msg=>send(ws,{type:'oops',msg});
 if(op==='visibility'){
  e.visible=!!m.visible;
  if(!e.visible){e.ready=false;pause('有一侧离开了游戏')}
  meta();return;
 }
 if(op==='release'&&state==='menu'){e.token=null;leave(ws);ws.close();return}
 if(op==='home'&&m.id===id){reset();return}
 if(op==='pause'&&state==='fight'&&m.id===id){pause(s?'红方暂停了对局':'蓝方暂停了对局');return}
 if(op==='resume'&&m.id===id&&state==='pause'){
  if(!online().every(Boolean)||!seats.every(x=>x.visible))return fail('等待两侧回到游戏');
  resume[s]=true;
  if(resume.every(Boolean)){state='fight';why='';resume=[false,false]}
  meta();snap(true);return;
 }
 if(op==='ready'&&(state==='menu'||state==='end')&&V.validDeck(m.deck)&&e.visible&&m.id===id){
  e.deck=m.deck.slice();e.cap=Number.isInteger(m.cap)&&V.LEADERS[m.cap]?m.cap:s;e.ready=!!m.ready;
  if(seats.every(x=>x.ready&&x.visible)&&online().every(Boolean))begin();else meta();
  return;
 }
 if(op==='play'&&m.id===id&&state==='fight'&&Number.isInteger(m.card)){
  const err=V.play(game,s,m.k,m.x,m.y,m.card);
  if(err)return fail(err);
  snap();return;
 }
}

wss.on('connection',ws=>{
 ws.side=null;ws.last=Date.now();ws.count=0;ws.start=Date.now();
 ws.on('error',()=>{leave(ws);ws.terminate()});
 ws.on('pong',()=>{ws.last=Date.now()});
 ws.on('close',()=>leave(ws));
 ws.on('message',(raw,isBinary)=>{
  const now=Date.now();
  if(now-ws.start>1000){ws.count=0;ws.start=now}
  if(isBinary||++ws.count>32){ws.close(1008);return}
  let packet;try{packet=JSON.parse(raw.toString())}catch{ws.close(1003);return}
  handle(ws,packet);
 });
});
setInterval(()=>{
 for(const ws of wss.clients){
  if(Date.now()-ws.last>6500||ws.side==null&&Date.now()-ws.start>6000){leave(ws);ws.terminate()}
  else if(ws.readyState===WebSocket.OPEN)ws.ping();
 }
 if(game&&!online().some(Boolean)&&seats.every(x=>Date.now()-x.left>120000))reset();
},2100).unref();
let last=performance.now(),carry=0;
setInterval(()=>{
 const now=performance.now(),dt=now-last;last=now;
 if(state!=='fight'){carry=0;return}
 if(dt>1600){pause('主机已恢复，请双方确认继续');return}
 carry+=Math.min(200,dt);
 let changed=false;
 while(carry>=1000/V.TICK&&state==='fight'){
  carry-=1000/V.TICK;V.step(game);
  if(game.tick%2===0)changed=true;
  if(game.result){
   state='end';
   if(game.result.winner!==-1)wins[game.result.winner]++;
   cancelReady();snap(true);meta();return;
  }
 }
 if(changed)snap();
},10).unref();
server.on('error',e=>{
 if(e.code==='EADDRINUSE')console.error('端口 '+port+' 已在使用中。请先关闭另一个游戏房间，再打开一次。');
 else console.error('无法开启局域网房间。',e.code);
 process.exitCode=1;
});
server.listen(port,onlyHere?'127.0.0.1':'0.0.0.0',()=>{
 console.log('\n    风 谷 对 决      |      局域网双屏房间\n');
 console.log('    仅限驻车娱乐。电脑和两块屏幕应连入同一个可信的局域网。');
 console.log('    两块屏打开同一个完整地址，然后分别选择蓝方左屏和红方右屏。\n');
 const ips=[...hosts].filter(x=>x!=='localhost'&&x!=='127.0.0.1');
 if(!ips.length&&!onlyHere)console.log('    未检测到局域网 IPv4 地址。请连接 Wi-Fi 后重新启动。');
 ips.forEach(x=>console.log('    双屏地址    http://'+x+':'+port+room));
 console.log('\n    本机测试    http://127.0.0.1:'+port+room);
 console.log('\n    对战时请保持本窗口开启。关闭窗口或按 Ctrl+C 可停止。\n');
});

