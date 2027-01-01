(()=>{'use strict';
const extraMark="",dockStyle=":host{\n all:initial;position:fixed;inset:0;z-index:2147483600;display:block;pointer-events:none;\n color:#eaf8ff;font:500 16px/1.5 \"PingFang SC\",\"Microsoft YaHei\",system-ui,sans-serif;\n text-align:left;letter-spacing:normal;-webkit-text-size-adjust:100%;color-scheme:dark\n}\n*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}\n[hidden]{display:none!important}\nbutton,input{color:inherit;font:inherit;appearance:none;-webkit-appearance:none;margin:0;outline:none}\nbutton{background:none;border:none;padding:0;cursor:pointer;user-select:none;touch-action:manipulation}\nbutton svg,h2 svg{width:1.12em;height:1.12em;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}\nbutton:active:not(:disabled){transform:translateY(1px);filter:brightness(.87)}\nbutton:disabled{opacity:.45;cursor:default}\n.tabs button:disabled{opacity:1;cursor:default}\nbutton:focus-visible,.onpad,input:focus-visible{outline:3px solid #ffdc82;outline-offset:3px}\n.dock{\n position:absolute;display:flex;align-items:stretch;pointer-events:auto;\n left:var(--x,50%);top:var(--y,7%);transform:translate(-50%,-50%);white-space:nowrap;\n background:linear-gradient(140deg,#0f2739f5,#081826ef);color:white;border:1px solid #c4f6ff62;border-radius:99px;\n font-size:clamp(13px,min(1.44vw,1.97vh),23px);font-weight:700;line-height:1.25;\n box-shadow:0 2px 10px #03121d35,inset 0 1px #ffffff0c\n}\n.dock button{display:flex;align-items:center;justify-content:center;gap:.43em;padding:0 .94em;min-height:2.58em;border-radius:inherit}\n.dock svg{width:1.38em;height:1.38em}\n.dock button+button{background:linear-gradient(130deg,#15546c,#15658b);box-shadow:inset 0 0 0 1px #7deeff67}\n.dock .paired{background:#0c5547;color:#b1ffdf}\n.dock button:focus-visible{outline-offset:1px}\n.dock .led{flex:none;width:.52em;height:.52em;border-radius:100%;background:#68f2a0;box-shadow:0 0 .6em #1dff82}\n.dock.solo{font-size:clamp(12px,min(1.35vw,1.89vh),20px)}\n.dock.small{font-size:clamp(11px,1.64vh,17px)}\n.dock.small button{padding:0 .76em}\n.dock.small svg{width:1.28em;height:1.28em}\n@media(hover:hover){button:hover:not(:disabled){filter:brightness(1.23)}}\n.veil{position:absolute;inset:0;display:flex;align-items:safe center;justify-content:center;overflow:auto;\n pointer-events:auto;overscroll-behavior:contain;background:#000d10a8;backdrop-filter:blur(17px);-webkit-backdrop-filter:blur(17px);\n padding:max(12px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left))}\n.card{--line:#325262;--cool:#9cb9c5;--edge:#57cbe2;\n position:relative;background:linear-gradient(150deg,#111c25fb,#071821 60%,#071a23);color:#eaf8ff;\n border:1.5px solid var(--line);border-radius:1.86em;box-shadow:0 1.8em 5.4em #0006;\n font-size:clamp(14px,min(2.12vh,2.57vw),26px);width:min(31.45em,100%);padding:1.85em 1.93em;line-height:1.5;\n flex-shrink:0;margin:auto;font-variant-numeric:tabular-nums;\n}\n.top{display:flex;align-items:center;justify-content:space-between;gap:10px}\nh2{font-size:1.46em;letter-spacing:.015em;font-weight:750;display:flex;align-items:center;gap:.36em;margin:0;line-height:1.35}\nh2 svg{width:1.08em;height:1.08em;stroke-width:1.8}\n#dismiss{background:#1a2b36;border:1px solid #3c5561;height:2.76em;width:2.76em;display:grid;place-items:center;border-radius:50%;flex:none}\n#dismiss svg{width:1.04em;height:1.04em;stroke-width:2.85}\np{color:var(--cool);margin:.8em 0 1.45em;line-height:1.62;font-weight:500}\n.tabs,.bottom{display:flex;align-items:stretch;gap:.78em}\n.tabs button,.bottom button,.linebtn{font-size:1.11em;font-weight:700;border:1.4px solid var(--line);border-radius:1em;min-height:3.32em;padding:.37em .58em;background:#14252e;color:#c0d6df}\n.tabs button{flex:1}\n.tabs [aria-pressed=true]{background:#184e5f;border-color:var(--edge);box-shadow:0 0 1.32em #39b8d733;color:white}\nlabel{display:flex;align-items:center;justify-content:space-between;gap:.38em;color:#9dbcce;font-size:.97em;margin:1.16em 0 .47em}\n#roll{display:flex;align-items:center;gap:.3em;min-height:1.8em;color:#80d7eb;border-radius:.4em;font-size:.93em}\n#code{display:block;width:100%;border-radius:.54em;text-align:center;font-family:\"Arial Black\",\"Segoe UI\",Arial,sans-serif;font-size:2.18em;font-weight:900;letter-spacing:.31em;padding:0 0 0 .31em;background:#04121c;color:white;border:1.4px solid #345363;line-height:1.15;height:1.97em;pointer-events:auto;caret-color:#4ed7ef;user-select:text}\n#code::placeholder{color:#5a7889}\n#code:focus{border-color:#58d6f4}\n#code::selection{background:#23567d}\n#status,.notice{display:flex;align-items:center;justify-content:center;gap:.46em;text-align:center;color:#b0d6e7;background:#132b38;border:1px solid #315262;border-radius:1em;margin:1.27em 0;min-height:3.29em;padding:.58em .7em;line-height:1.42}\n#status[data-kind=good]{border-color:#298b76;color:#9cfbde;background:#0b3d3a}\n#status[data-kind=good]::after{content:'';display:block;width:.75em;height:.75em;border-radius:50%;background:linear-gradient(#5afa59,#13b745);box-shadow:0 0 .55em #52ed8d55;flex:none}\n#status[data-kind=bad]{color:#ffd2bd;border-color:#9e674e;background:#432a27}\n#status[data-kind=wait]::before{content:'';height:.88em;width:.88em;flex:none;border:.13em solid #66919a;border-top-color:#abf5ff;border-radius:50%;animation:spin .9s linear infinite}\n@keyframes spin{to{transform:rotate(360deg)}}\n.bottom button.main,.linebtn{color:white;flex:1;background:linear-gradient(125deg,#1da8bf,#3174e2);border-color:#72c9f2}\n.bottom button.exit{color:#ffdad9;background:#42262e;border-color:#a15356;min-width:4.6em;font-weight:550}\n#keys{margin-top:1em;display:grid;gap:.48em;grid-template-columns:repeat(4,1fr)}\n#keys button{border-radius:.68em;background:#1e3949;min-height:2.25em;font-size:1.22em;font-weight:700;border:1px solid #355468}\n#keys .ok{background:#136376}\n#keys .del{display:grid;place-items:center}\n.inline{display:flex;align-items:center;gap:.4em}\n#guide .tabs{margin:1em 0}\n#guide .tabs button{min-height:2.63em}\n#guide .notice{margin:1em 0;color:#9ff4e3;background:#0b3332;border-color:#266458;text-align:left;justify-content:flex-start}\n#guide .notice.off{color:#adccdb;background:#132b38;border-color:#315262}\n#guide h3{margin:1.12em 0 .47em;font-size:1.07em}\n#map{display:grid;gap:.24em}\n#map div{display:flex;align-items:center;justify-content:space-between;padding:.34em 0;gap:.52em;border-bottom:1px solid #a8d6dc18}\n#map div:last-child{border-bottom:none}\n#map span{color:#c2d8e1;text-align:right;font-size:.97em}\n#map b{display:block;font-weight:710;color:#fff;padding:.11em .55em;min-width:2.1em;text-align:center;white-space:nowrap;border-radius:.48em;background:#1f3947;box-shadow:inset 0 -2px #304c5d}\n#map .lit{color:#06161c;background:#75ffe3}\n#guide p{font-size:.91em;margin:1.06em 0 .38em}\n#guide .bottom{margin-top:1.12em}\n#toast{position:absolute;left:50%;bottom:max(5%,env(safe-area-inset-bottom));transform:translateX(-50%);padding:.74em 1.13em;font-size:clamp(14px,2.12vh,26px);color:white;background:#081a27f5;box-shadow:0 4px 20px #0003;border:1px solid #458391;border-radius:.88em;max-width:84%;text-align:center;pointer-events:none}\n.mark{position:absolute;left:3.25%;top:3%;width:min(34vh,26vw);height:auto;pointer-events:none;user-select:none}\n.mark svg{display:block;width:100%;height:auto}\n.aim{position:absolute;left:0;top:0;width:clamp(24px,4vh,46px);aspect-ratio:1;pointer-events:none;border-radius:50%;border:2.5px solid white;box-shadow:0 0 0 2px #0d3147,0 2px 12px #002b4873;background:#1598dc52;transform:translate(-50%,-50%)}\n.aim+ .aim{background:#f78c2550}\n.aim::after{content:'';position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:24%;height:24%;border-radius:50%;background:white;box-shadow:0 0 3px #092135}\n.aim.down{background:#16c783b8}\n@media(min-aspect-ratio:5/2){.veil{padding-right:51%}.veil.right{padding-right:1%;padding-left:51%}.card{font-size:clamp(14px,min(2.15vh,1.44vw),30px)}}\n@media(max-height:565px){.card{font-size:clamp(12px,2.63vh,15px);padding:1.15em 1.36em;border-radius:1.62em}.tabs button,.bottom button{min-height:2.98em}.card p{margin:.42em 0 .85em}label{margin-top:.58em}#status{margin:.82em 0}#keys{margin:.6em 0}#code{height:1.62em}.dock{font-size:clamp(11px,2.78vh,15px)}.dock button{padding:0 .74em}}\n@media(max-width:590px){.dock{font-size:12px}.dock button{padding:0 .6em;min-height:2.68em}.card{padding:1.48em 1.27em;border-radius:1.62em}.tabs button,.bottom button{min-height:3.15em}}\n@media(max-height:420px){.card{padding:.84em 1.08em;font-size:12px}.veil{padding-block:6px}.card p{line-height:1.42}.tabs button,.bottom button{min-height:2.8em}#status{min-height:2.7em}#dismiss{height:2.4em;width:2.4em}}\n@media(prefers-reduced-motion:reduce){*{animation:none!important}}\n";
// Convert common native HID layouts to the same physical positions as
// W3C Standard Gamepad. Native standard mappings always win over heuristics.
const PAD_NAMES={
 ps:['×','○','□','△','L1','R1','L2','R2','创建','选项','L3','R3','↑','↓','←','→','PS'],
 xb:['A','B','X','Y','LB','RB','LT','RT','视图','菜单','LS','RS','↑','↓','←','→','Xbox']
};
const padNumber=v=>Number.isFinite(v)?v:0;
const limit=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
function physical(p){
 const id=String(p.id||''),xbox=/xbox|xinput|microsoft|045e|vendor[:= ]+1118\b/i.test(id);
 const sony=!xbox&&/dual\s?sense|dualshock|playstation|sony|054c|vendor[:= ]+1356\b|ps[45]\b|wireless controller/i.test(id);
 const axes=Array.from(p.axes||[],n=>Number.isFinite(n)?n:0),b=p.buttons||[];
 const unbound=p.mapping!=='standard';
 const sonyHid=unbound&&sony&&axes.length>=6&&(axes.length>=10||b.length<17);
 const xboxHid=unbound&&xbox&&axes.length>=6&&b.length<=13;
 const map=sonyHid?[1,2,0,3,4,5,6,7,8,9,10,11,14,15,16,17,12]:
    xboxHid?[0,1,2,3,4,5,-1,-1,6,7,9,10,11,12,13,14,8]:null;
 const val=Array.from({length:17},(_,k)=>{
   const t=b[map?map[k]:k];
   return limit(typeof t==='number'?padNumber(t):padNumber(t?.value)||(t?.pressed?1:0),0,1)
 });
 const a=i=>limit(padNumber(axes[i]),-1,1);
 const stick=[a(0),a(1),a(xboxHid?3:2),a(sonyHid?5:xboxHid?4:3)];
 if(sonyHid||xboxHid){
   if(axes.length>=10){
     const h=Math.round((axes[9]+1)*3.5);
     for(let i=0;i<4;i++)val[[12,15,13,14][i]]=+(h>=0&&h<8&&[0,1,7].includes((8+h-i*2)%8))
   }else if(axes.length>=8){
     [val[12],val[13],val[14],val[15]]=[-a(7),a(7),-a(6),a(6)].map(v=>Math.max(0,v))
   }
   // A centred axis is also reported by some Android drivers at rest.
   for(const [j,v] of [[6,a(sonyHid?3:2)],[7,a(sonyHid?4:5)]]){
     val[j]=Math.max(val[j],v===0&&val[j]===0?0:(v+1)/2)
   }
 }
 const style=sony?'ps':'xb';
 return {id,index:p.index,style,label:sony?'PS5':xbox?'Xbox':'通用',names:PAD_NAMES[style],axes:stick,
  buttons:val.map(v=>({value:v,pressed:v>.52,touched:v>.08})),connected:true,mapping:'standard',timestamp:p.timestamp||0}
}
function scan(){
 try{
  const all=Array.from(navigator.getGamepads?.()||[]);
  return all.filter(p=>p&&p.connected!==false&&p.buttons?.length>=4).map(physical)
 }catch{return []}
}
function radial(x,y,threshold=.16){
 const d=Math.hypot(x,y);
 if(!Number.isFinite(d)||d<=threshold)return [0,0];
 const f=limit((d-threshold)/(1-threshold),0,1)/d;
 return [x*f,y*f]
}
const globalKeys=new Map();
function keySignal(code,on){
 if(!code)return;
 const k=code.replace(/^Key/,'').replace(/^Digit/,'');
 document.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,key:code==='Space'?' ':k.length===1?k.toLowerCase():k,bubbles:true,cancelable:true,composed:true}))
}
function holdKeys(slot,codes){
 const next=new Set(codes.filter(Boolean)),prev=slot.keys||new Set();
 for(const k of prev)if(!next.has(k)){
   const count=globalKeys.get(k)||1;
   if(count===1){globalKeys.delete(k);keySignal(k,false)}
   else globalKeys.set(k,count-1)
 }
 for(const k of next)if(!prev.has(k)){
   const count=globalKeys.get(k)||0;
   globalKeys.set(k,count+1);if(!count)keySignal(k,true)
 }
 slot.keys=next
}
function padButtons(slot,p,dt,now){
 const [x,y]=radial(p.axes[0],p.axes[1]),[rx,ry]=radial(p.axes[2],p.axes[3]);
 const old=slot.b||[],b=p.buttons.map((t,i)=>t.value>(old[i]?.34:.51));
 [-p.axes[1],p.axes[1],-p.axes[0],p.axes[0]].forEach((n,i)=>{if(n>(old[12+i]?.31:.51))b[12+i]=true});
 const hit=j=>b[j]&&!old[j],held=j=>!!b[j],up=j=>!b[j]&&old[j];
 const dir=[12,13,14,15].find(j=>hit(j))??[12,13,14,15].find(j=>held(j));
 let nav=-1;
 if(dir===undefined)slot.dir=null;
 else if(dir!==slot.dir||now>=slot.again){
   nav=dir-12;slot.again=now+(dir===slot.dir?135:405);slot.dir=dir
 }
 slot.b=b;slot.pad=p;
 const active=b.some((v,j)=>v&&!old[j])||Math.max(Math.abs(x),Math.abs(y),Math.abs(rx),Math.abs(ry))>.17;
 const key=(k)=>{keySignal(k,true);keySignal(k,false)};
 return {p,slot,dt,now,b,nav,hit,held,up,active,x,y,rx,ry,who:slot.side,
    key,hold:codes=>holdKeys(slot,codes),face:i=>p.names[i],value:i=>p.buttons[i]?.value||0}
}
function canFocus(b){
 if(!b||b.disabled||b.closest('[hidden],[inert],[aria-hidden=true]')||b.getAttribute('aria-disabled')==='true'||!b.getClientRects().length)return false;
 const cs=getComputedStyle(b),r=b.getBoundingClientRect();
 return r.width>1&&r.height>1&&cs.visibility!=='hidden'&&cs.display!=='none'&&cs.pointerEvents!=='none'&&+cs.opacity!==0
}
function nearest(items,from,direction,center=b=>{
 const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]
}){
 if(direction<0||!from)return from||items[0];
 const [x,y]=center(from),[dx,dy]=[[0,-1],[0,1],[-1,0],[1,0]][direction];
 let best=Infinity,target=null;
 for(const item of items){
   if(item===from)continue;
   const [u,v]=center(item),ahead=(u-x)*dx+(v-y)*dy,offset=Math.abs((u-x)*dy-(v-y)*dx);
   if(ahead<3)continue;
   const d=ahead+offset*(1.45+Math.min(offset/ahead,3)*.8);
   if(d<best){best=d;target=item}
 }
 return target||from
}
function unmark(slot){slot.focus?.classList.remove('car-pad-focus');slot.focus=null}
function navDOM(c,root=document,initial='',back=null,selector='button,a[href],input[type=range],[role=button]'){
 if(!root)return false;
 const {slot,nav,hit}=c;
 if(hit(1)&&back){unmark(slot);back();return true}
 if(nav<0&&!hit(0)&&!hit(4)&&!hit(5))return false;
 const buttons=Array.from(root.querySelectorAll(selector)).filter(canFocus);
 if(!buttons.length)return false;
 let current=buttons.includes(slot.focus)?slot.focus:initial&&buttons.find(b=>b.matches(initial))||buttons[0];
 if(current.type==='range'&&nav>=2&&current===slot.focus){
  if(nav===2)current.stepDown();else current.stepUp();
  current.dispatchEvent(new Event('input',{bubbles:true}));return true
 }
 if(nav>=0)current=nearest(buttons,current,nav);
 if(hit(4)||hit(5))current=buttons[(buttons.indexOf(current)+(hit(4)?-1:1)+buttons.length)%buttons.length];
 unmark(slot);slot.focus=current;current.classList.add('car-pad-focus');
 current.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
 if(hit(0)){unmark(slot);current.click()}
 return true
}
function pointer(target,kind,id,x,y){
 if(!target)return;
 target.dispatchEvent(new PointerEvent('pointer'+kind,{pointerId:id,pointerType:'touch',isPrimary:true,buttons:kind==='up'||kind==='cancel'?0:1,button:0,pressure:.5,clientX:x,clientY:y,bubbles:true,cancelable:true,composed:true}))
}

// One ordered data channel per match. No connection is attempted until the
// player explicitly starts pairing. The first byte separates app data from
// room events on the local WebSocket relay.
function joinScreens(game,code,seat,status,linked,failed){
 const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
 const id=token(),key=game+'/'+code;
 let closed=false,connected=false,peer=null,wire=null,bc=null,ws=null,pc=null,dc=null,using='',linkedId='',chosen='',last=performance.now(),ping=0,rtt=0;
 const cleanups=[],timers=[];
 const later=(fn,t)=>timers.push(setTimeout(()=>{if(!closed)fn()},t));
 const every=(fn,t)=>timers.push(setInterval(()=>{if(!closed)fn()},t));
 const waiting=()=>status('等待'+(seat?'左':'右')+'屏加入 · 投屏码 '+code);
 function close(notify=true){
   if(closed)return;
   if(notify&&wire)try{wire(['bye'])}catch{}
   closed=true;timers.forEach(t=>clearTimeout(t));
   cleanups.forEach(fn=>{try{fn()}catch{}});
   for(const c of [bc,ws,dc,pc])try{c?.close()}catch{}
 }
 function fail(msg){
   if(closed)return;
   close();failed(msg)
 }
 function send(m){
   if(!wire||closed)return false;
   try{wire(m);return true}catch{fail('连接中断，请重新配对。');return false}
 }
 const channel={seat,code,get path(){return using},get rtt(){return rtt},get active(){return connected&&!closed},
   close,send:m=>connected&&send(['game',m]),begin:()=>{if(connected&&send(['begin']))start()},
   onbegin:null,onmessage:null};
 let started=false;
 function start(){
   if(!started&&!closed&&connected){started=true;channel.onbegin?.()}
 }
 function receive(msg){
   if(closed||!Array.isArray(msg))return;
   last=performance.now();
   const [kind,data]=msg;
   if(kind==='bye')return fail('另一屏已断开，可重新配对。');
   if(kind==='hello'){
     if(data!==game||msg[2]!==1-seat||msg[3]!==1)return fail('两屏版本不一致，请刷新后再试。');
     if(!connected){
       connected=true;send(['hello',game,seat,1]);linked(channel);
       send(['ping',performance.now()]);
     }
   }
   if(!connected)return;
   if(kind==='ping'&&typeof data==='number')send(['pong',data]);
   if(kind==='pong'&&typeof data==='number'){
     const ms=Math.min(4000,Math.max(0,performance.now()-data));rtt=rtt?rtt*.74+ms*.26:ms;
   }
   if(kind==='begin')start();
   if(kind==='game'&&started){
     try{channel.onmessage?.(data)}catch(e){console.error(e);fail('同步失败，请重新配对。')}
   }
 }
 function attach(name,call){
   if(closed||wire)return false;
   using=name;wire=call;last=performance.now();
   send(['hello',game,seat,1]);
   every(()=>{
     if(performance.now()-last>8300)return fail('对方暂时离线，请两屏都回到前台再配对。');
     if(!connected)send(['hello',game,seat,1]);
     else if(++ping%2===0)send(['ping',performance.now()])
   },590);
   return true;
 }
 function interrupted(){fail('双屏连接已中断，请重新配对。')}
 function busy(){fail((seat?'右':'左')+'屏已有人，请换一侧或换一个投屏码。')}
 function localRelay(){
   try{ws=new WebSocket((location.protocol==='https:'?'wss:':'ws:')+'//'+location.host+'/__seats')}catch{return interrupted()}
   ws.onopen=()=>ws.send(JSON.stringify(['join',game,code,seat]));
   ws.onmessage=e=>{
     if(closed||typeof e.data!=='string')return;
     let a;
     try{a=JSON.parse(e.data[0]==='!'?e.data.slice(1):e.data)}catch{return}
     if(e.data[0]==='!'){receive(a);return}
     if(a[0]==='pair')attach('局域网',m=>{
       if(ws.readyState!==1||ws.bufferedAmount>1024*1024)throw Error('backpressure');
       ws.send('!'+JSON.stringify(m))
     });
     if(a[0]==='wait')waiting();
     if(a[0]==='busy')busy();
     if(a[0]==='slow')fail('网络延迟过高，本局已断开。');
     if(a[0]==='left')interrupted()
   };
   ws.onerror=ws.onclose=interrupted;
 }
 // Same-origin browsers, including two windows without an Internet connection.
 // The left window offers a seat to exactly one candidate. Both must confirm
 // the other's unique token before any game packets can be accepted.
 function sameBrowser(){
   if(!window.BroadcastChannel)return false;
   try{bc=new BroadcastChannel('car-arcade-1/'+key)}catch{return false}
   const emit=(type,to='',payload=null)=>{if(!closed)bc.postMessage({type,seat,from:id,to,payload})};
   let born=Date.now(),offered=0;
   function announce(){if(!wire)emit('find','',born)}
   function attachBC(other){
     if(wire)return;
     linkedId=other;
     if(attach('同机直连',m=>emit('data',linkedId,m))){
       try{dc?.close();pc?.close()}catch{}
     }
   }
   bc.onmessage=e=>{
     const m=e.data;
     if(closed||!m||m.from===id||m.to&&m.to!==id||wire&&using!=='同机直连')return;
     if(m.type==='data'){
       if(linkedId&&linkedId===m.from&&m.to===id)receive(m.payload);
       return
     }
     if(m.type==='busy'&&!wire)return busy();
     if(m.type==='find'){
       if(m.seat===seat){
         if(wire||m.payload>born||m.payload===born&&m.from>id)emit('busy',m.from);
         else if(!wire)busy()
       }else if(wire){if(m.from!==linkedId)emit('busy',m.from)}
       else if(seat===0&&(!chosen||chosen===m.from||performance.now()-offered>2500)){
         chosen=m.from;offered=performance.now();emit('offer',chosen);
       }else if(seat===1)emit('find','',born)
     }else if(m.type==='offer'&&seat===1&&m.seat===0&&!wire){
       if(!chosen||chosen===m.from||performance.now()-offered>2500){
         chosen=m.from;offered=performance.now();emit('accept',chosen)
       }
     }else if(m.type==='accept'&&seat===0&&m.from===chosen&&!wire){
       emit('accepted',chosen);attachBC(chosen)
     }else if(m.type==='accepted'&&seat===1&&m.from===chosen&&!wire)attachBC(chosen)
   };
   announce();every(announce,490);
   return true
 }
 // Public static releases use WebRTC. Only the short-lived SDP exchange
 // goes to our own pairing endpoint. Game state never goes into the store.
 async function direct(endpoint){
   let closing=false,registered=false;
   function leave(){
     if(closing||!registered)return;
     closing=true;
     fetch(endpoint,{method:'POST',credentials:'omit',cache:'no-store',keepalive:true,headers:{'Content-Type':'text/plain'},body:JSON.stringify({id,game,code,seat,leave:true})}).catch(()=>{})
   }
   cleanups.push(leave);
   if(!window.RTCPeerConnection){
     status('此浏览器仅支持同机双窗口。跨设备请用局域网版。');return
   }
   try{
     pc=new RTCPeerConnection({iceServers:[]});
     function bind(pipe){
       dc=pipe;
       pipe.onopen=()=>{
         if(closed||wire){pipe.close();return}
         attach('双屏直连',m=>{
           if(pipe.readyState!=='open'||pipe.bufferedAmount>1024*1024)throw Error('backpressure');
           const t=JSON.stringify(m);
           // Keep packets below the conservative SCTP application limit.
           if(t.length<12000)pipe.send('!'+t);
           else for(let i=0;i<t.length;i+=11000)pipe.send((i+11000>=t.length?'!':'+')+t.slice(i,i+11000))
         });
         later(leave,3500)
       };
       let chunks='';
       pipe.onmessage=e=>{
         if(using!=='双屏直连'||typeof e.data!=='string')return;
         const data=chunks+e.data.slice(1);
         if(data.length>320*1024)return interrupted();
         if(e.data[0]==='+'){chunks=data;return}
         chunks='';
         try{receive(JSON.parse(data))}catch{interrupted()}
       };
       pipe.onclose=pipe.onerror=()=>{if(using==='双屏直连')interrupted()}
     }
     async function gather(desc){
       await pc.setLocalDescription(desc);
       if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{
         const tm=setTimeout(resolve,2200);
         pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete'){clearTimeout(tm);resolve()}}
       });
       return pc.localDescription.sdp
     }
     let sdp='',target='',loops=0,received=false,claimed=false,missed=0;
     if(!seat){bind(pc.createDataChannel('dual',{ordered:true}));sdp=await gather(await pc.createOffer())}
     else pc.ondatachannel=e=>bind(e.channel);
     while(!closed&&!wire&&loops++<90){
       const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),6500);
       let r;
       try{
         registered=true;
         const result=await fetch(endpoint,{method:'POST',credentials:'omit',cache:'no-store',headers:{'Content-Type':'text/plain'},body:JSON.stringify({id,game,code,seat,sdp:claimed?'':sdp,target}),signal:ctl.signal});
         if(!result.ok)throw Error('pairing service '+result.status);
         r=await result.json();
         if(missed){missed=0;waiting()}
       }catch(e){
         if(wire||closed){leave();break}
         if(++missed>3)throw e;
         status('网络暂不稳定，正在重试配对…');
         await new Promise(resolve=>setTimeout(resolve,800*missed));
         continue
       }finally{clearTimeout(tm)}
       if(r.busy){if(!wire&&!closed)return busy();break}
       if(closed||wire){leave();break}
       if(r.retry){await new Promise(done=>setTimeout(done,230));continue}
       if(sdp)claimed=true;
       if(r.sdp&&!received){
         received=true;target=r.peer;
         await pc.setRemoteDescription({type:seat?'offer':'answer',sdp:r.sdp});
         if(seat){sdp=await gather(await pc.createAnswer());claimed=false;continue}
       }
       if(received&&claimed){
         status('已找到另一屏，正在建立直连…');
         later(()=>{if(!wire)fail('未能直连，请确认两屏在同一网络，或改用局域网版。')},13500);
         break
       }
       await new Promise(done=>setTimeout(done,loops<7?800:1550))
     }
   }catch(e){
     if(!wire&&!closed)status('配对服务暂不可用，可用同机双窗口或局域网版。');
   }
 }
 async function begin(){
   waiting();
   const host=location.hostname,local=/^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host);
   if(local||location.protocol==='http:'){
     try{
       const ctl=new AbortController();later(()=>ctl.abort(),1600);
       const response=await fetch('/__seats',{cache:'no-store',signal:ctl.signal});
       if(closed)return;
       if(response.ok&&(await response.text())==='car-arcade/1'){if(!closed)localRelay();return}
     }catch{}
   }
   const hasBC=sameBrowser();
   let endpoint='';
   if(location.protocol==='https:'&&host==='never5and.github.io')endpoint='https://never5and-games.netlify.app/.netlify/functions/pair';
   else if(location.protocol==='https:'&&host.endsWith('.netlify.app'))endpoint=location.origin+'/.netlify/functions/pair';
   if(endpoint)later(()=>{if(!wire)direct(endpoint)},hasBC?720:0);
   else if(!hasBC)fail('当前浏览器需要使用双屏启动器。');
   else status('等待'+(seat?'左':'右')+'屏 · 同机双窗口，跨设备请用局域网版')
 }
 later(()=>{if(!connected)fail('等待已超时，请核对游戏、左右屏和投屏码。')},120000);
 begin().catch(()=>fail('无法打开双屏通道，请使用局域网版。'));
 return channel
}

const icons={
 pad:'<path d="M7.2 6h9.6c2 0 3 1.4 3.6 3.4l1.6 7a2.5 2.5 0 0 1-4.3 2.2L15.2 16H8.8l-2.5 2.6A2.5 2.5 0 0 1 2 16.4l1.6-7C4.2 7.4 5.2 6 7.2 6Z"/><path d="M6 11h4M8 9v4M15.4 12.2h.2M18 9.8h.2"/>',
 link:'<path d="m10.6 13.4 2.8-2.8M8.8 8.6 6.6 10.8l-2.5 2.5a5 5 0 0 0 7 7l3.9-3.9a5 5 0 0 0 0-7M15.2 15.4l2.2-2.2 2.5-2.5a5 5 0 0 0-7-7L9 7.6a5 5 0 0 0 0 7"/>',
 close:'<path d="M6 6l12 12M18 6 6 18"/>',
 reroll:'<path d="M3 11A9 9 0 1 1 6 19M3 4v7h7"/>',
 del:'<path d="M8 5h13v14H8l-6-7zM12 9l6 6m0-6-6 6"/>',
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[k]+'</svg>';
const slots=new Map();
let app=null,host,root,mask,pairView,guideView,dock,toastTimer=0,modal='',socket=null,playing=false,seating=0,style='xb',primary=null;
let before=null,activePads=[],blocked=false,losingFocus=false,helpKey='',renderKey='',lastCode='',lastT=0,lastScan=-999,updating=false,deviceIssue=false;
const el=k=>root.getElementById(k);
const pressed=(b,on)=>b.setAttribute('aria-pressed',String(!!on));
const room=()=>typeof app?.room==='function'?app.room():app?.room;
const ready=()=>!!app&&(!app.ready||app.ready());
const side=()=>playing?socket.seat:-1;
const nameOf=p=>p.style==='ps'?'PS5 · DualSense':p.label==='Xbox'?'Xbox':'通用手柄';
const currentStyle=()=>primary?.style||'xb';
function toast(message,duration=2440){
 if(!root)return;
 el('toast').textContent=message;el('toast').hidden=false;
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>{if(root)el('toast').hidden=true},duration)
}
function attachUI(){
 if(root||!document.body||!app)return;
 host=document.createElement('car-arcade');
 root=host.attachShadow({mode:'open'});
 root.innerHTML='<style>'+dockStyle+'</style>'+
   '<div id="credit" hidden class="mark">'+extraMark+'</div>'+
   '<div class="dock" id="dock" hidden><button id="pad" aria-label="手柄操作">'+icon('pad')+'<span id="device">手柄</span></button><button id="dual" aria-label="双屏联机">'+icon('link')+'<span id="pairTitle">双屏联机</span></button></div>'+
   '<div class="veil" id="veil" hidden><div class="card" role="dialog" aria-modal="true" aria-labelledby="modalTitle">'+
   '<div class="top"><h2 id="modalTitle"></h2><button id="dismiss" aria-label="关闭">'+icon('close')+'</button></div>'+
   '<section id="pair" hidden><p id="copy">两块屏幕打开同一款游戏，分别选择左屏和右屏，输入相同的 4 位投屏码。请先安全驻车。</p>'+
   '<div class="tabs" role="group" aria-label="选择本屏"><button id="left">左屏（主屏）</button><button id="right">右屏（副屏）</button></div>'+
   '<label for="code">4 位投屏码<button type="button" id="roll">'+icon('reroll')+' 换一个</button></label>'+
   '<input id="code" type="text" inputmode="numeric" autocomplete="off" enterkeyhint="go" spellcheck="false" maxlength="4" placeholder="0000" aria-label="4 位投屏码" pattern="[0-9]{4}" />'+
   '<div id="keys" hidden>'+[1,2,3,4,5,6,7,8,9,0].map(k=>'<button data-num="'+k+'">'+k+'</button>').join('')+'<button class="del" aria-label="退格" id="erase">'+icon('del')+'</button><button class="ok" id="digitsOK">完成</button></div>'+
   '<div id="status" role="status" aria-live="polite"></div><div class="bottom"><button class="main" id="connect">开始配对联动</button><button class="exit" id="cut" disabled>断开</button></div></section>'+
   '<section id="guide" hidden><div class="notice" id="detected" aria-live="polite"></div>'+
   '<div class="tabs" role="group" aria-label="按键示意"><button id="ps">PS5</button><button id="xb">Xbox</button></div>'+
   '<h3 id="gameTitle"></h3><div id="map"></div><p id="instructions"></p><div class="bottom"><button class="main" id="done">返回游戏</button><button id="pairShortcut">双屏联机</button></div></section>'+
   '</div></div><div class="aim" id="aim0" hidden></div><div class="aim" id="aim1" hidden></div><div id="toast" role="status" hidden></div>';
 document.body.append(host);mask=el('veil');dock=el('dock');pairView=el('pair');guideView=el('guide');
 const focusCSS=document.createElement('style');
 focusCSS.textContent='.car-pad-focus{outline:3.5px solid #fff!important;outline-offset:3px!important;box-shadow:0 0 0 7px #0780cc,0 0 16px 7px #51dbff90!important;z-index:40!important}car-arcade{display:block!important;position:fixed!important;inset:0!important;z-index:2147483600!important;pointer-events:none!important}';
 document.head.append(focusCSS);
 for(const t of ['pointerdown','pointermove','pointerup','pointercancel','touchstart','touchmove','touchend','click','wheel','contextmenu']){
   root.addEventListener(t,e=>e.stopPropagation(),{passive:true})
 }
 el('pad').onclick=()=>open('help');
 el('dual').onclick=el('pairShortcut').onclick=()=>open('pair');
 el('dismiss').onclick=el('done').onclick=dismiss;
 mask.onclick=e=>{if(e.target===mask)dismiss()};
 el('left').onclick=()=>pick(0);
 el('right').onclick=()=>pick(1);
 el('ps').onclick=el('xb').onclick=e=>{style=e.currentTarget.id;guide()};
 el('roll').onclick=()=>{el('code').value=generate();hideKeys();status('把这个投屏码输入右屏')};
 el('connect').onclick=connect;
 el('cut').onclick=()=>terminate('已断开，可重新配对。',false);
 const code=el('code');
 code.oninput=()=>{
   code.value=code.value.replace(/[０-９]/g,m=>String.fromCharCode(m.charCodeAt(0)-65248)).replace(/[^0-9]/g,'').slice(0,4);
   if(code.value.length===4){hideKeys();focusButton(el('connect'))}
 };
 code.onclick=()=>{if(!socket){if(code.value.length===4)code.select();showKeys(false)}};
 el('keys').onclick=e=>{
   const b=e.target.closest('button');
   if(!b||socket)return;
   if(b.id==='digitsOK'){hideKeys();focusButton(el('connect'));return}
   if(b.id==='erase')code.value=code.value.slice(0,-1);
   else code.value=(code.value.length>=4?'':code.value)+b.dataset.num;
   code.oninput()
 };
 renderDock()
}
function generate(){
 const a=new Uint16Array(1);
 do{crypto.getRandomValues(a)}while(a[0]>=60000||String(a[0]%10000).padStart(4,'0')===lastCode);
 return lastCode=String(a[0]%10000).padStart(4,'0')
}
function showKeys(usePad){
 if(socket)return;
 el('keys').hidden=false;
 if(usePad)focusButton(el('keys').firstElementChild,true);
 el('keys').scrollIntoView({block:'nearest'})
}
function hideKeys(){el('keys').hidden=true}
function focusButton(btn,pad=false){
 root.querySelectorAll('.onpad').forEach(b=>b.classList.remove('onpad'));
 if(!btn||btn.disabled||btn.hidden)return;
 if(pad)btn.classList.add('onpad');
 try{btn.focus({preventScroll:true})}catch{btn.focus()}
 if(pad)btn.scrollIntoView({block:'nearest',inline:'nearest'})
}
function guide(){
 const a=app.guide?.()||{},keyboard=PAD_NAMES[style],name=activePads.map((p,i)=>(playing?(side()?'右屏':'左屏'):'P'+(i+1))+' · '+nameOf(p)).join('　');
 const detected=el('detected');
 detected.textContent=name||(deviceIssue?'当前浏览器未开放手柄输入，请用 HTTPS 或本机启动页。':'连接手柄后按任意键，游戏会自动切换按键提示。');
 detected.classList.toggle('off',!name);
 pressed(el('ps'),style==='ps');pressed(el('xb'),style==='xb');
 el('gameTitle').textContent=a.title||document.title.split('·')[0].trim();
 el('map').replaceChildren();
 for(const [buttons,tip] of a.rows||[]){
   const line=document.createElement('div'),b=document.createElement('b'),t=document.createElement('span');
   if(typeof buttons==='string')b.textContent=buttons;
   else{
     const nums=[].concat(buttons);
     b.textContent=nums.map(k=>keyboard[k]).join(' / ');b.dataset.nums=nums.join(',')
   }
   t.textContent=tip;line.append(b,t);el('map').append(line)
 }
 el('instructions').textContent=(a.note||'方向键选择，'+keyboard[0]+' 确认，'+keyboard[1]+' 返回。')+(room()?'　菜单按住 '+keyboard[8]+' 再按 '+keyboard[9]+' 打开双屏联机。':'');
 el('pairShortcut').hidden=!room()||(!playing&&!app.home());
 helpKey=name+style
}
function illuminate(){
 const p=primary;if(!p)return;
 for(const b of el('map').querySelectorAll('[data-nums]')){
   const on=b.dataset.nums.split(',').some(i=>p.buttons[i]?.pressed);
   if(b.classList.contains('lit')!==on)b.classList.toggle('lit',on)
 }
}
function status(msg,kind=''){
 if(!root)return;
 const v=el('status');v.dataset.kind=kind;v.textContent=msg
}
function pick(n){
 if(socket)return;
 seating=n;pressed(el('left'),!n);pressed(el('right'),n);
 const code=el('code');if(n===1&&code.value===lastCode)code.value='';
 if(!n&&!code.value)code.value=generate();
 el('roll').hidden=!!n||!!socket;hideKeys();
 status(n?'请输入左屏显示的投屏码':'把这个投屏码输入右屏');
 mask.classList.toggle('right',!!n)
}
function syncPair(){
 const joined=socket?.active;
 for(const id of ['left','right','roll'])el(id).disabled=!!socket;
 el('roll').hidden=!!seating||!!socket;
 el('code').readOnly=!!socket;el('cut').disabled=!socket;
 el('connect').textContent=playing?'返回游戏':joined?'进入双屏游戏':socket?'正在配对…':'开始配对联动';
 el('connect').disabled=!!socket&&!joined;
 if(joined){
   status('双屏已联动 · '+(seating?'右':'左')+'屏（'+socket.path+' · '+socket.code+'）','good')
 }
}
function connect(){
 if(playing)return dismiss();
 if(socket){if(socket.active)socket.begin();return}
 let code=el('code').value;
 if(!/^\d{4}$/.test(code)){
   status('请先输入完整的 4 位投屏码。','bad');showKeys(true);return
 }
 const game=room();
 if(!game||!app.home()){status('请先回到游戏主菜单。','bad');return}
 hideKeys();app.unlock?.();status('正在配对…','wait');
 socket=joinScreens(game,code,seating,s=>status(s,'wait'),ch=>{
    if(ch!==socket)return;
    syncPair();focusButton(el('connect'));
    ch.onbegin=()=>{
      if(playing||ch!==socket)return;
      playing=true;closeModal();
      try{
        const result=app.join(ch);
        if(result?.catch)result.catch(e=>{console.error(e);terminate('未能载入双屏游戏，请重新配对。',true)});
        toast((seating?'右屏 · P2':'左屏 · P1')+'　'+ch.path+'　'+ch.code,1900)
      }catch(e){console.error(e);terminate('双屏未能启动，请重新配对。',true)}
      renderDock()
    }
 },msg=>terminate(msg,true));
 syncPair();focusButton(el('cut'))
}
function terminate(msg='已断开',bad=false){
 const wasPlaying=playing,old=socket;
 socket=null;playing=false;old?.close();blocked=true;
 releaseAll();
 if(wasPlaying)app.leave?.();
 if(root){
   syncPair();status(msg,bad?'bad':'');
   if(!modal&&bad)open('pair',true);else if(!modal)toast(msg);
   renderDock()
 }
}
function open(kind,keep=false){
 if(kind==='pair'&&window.N5Display?.pair())return;
 if(kind==='pair'&&socket?.lobby){socket.menu();return}
 if(!root||!ready())return;
 if(kind==='pair'&&(!room()||!playing&&!app.home()))return;
 if(!modal){
   before=document.activeElement;
   releaseAll();blocked=true;
   app.onOpen?.();
 }
 modal=kind;mask.hidden=false;el('toast').hidden=true;
 dock.hidden=true;
 pairView.hidden=kind!=='pair';guideView.hidden=!pairView.hidden;
 mask.classList.toggle('right',playing&&seating===1);
 if(kind==='pair'){
   el('modalTitle').innerHTML=icon('link')+'双屏联动配对';
   if(!socket&&!keep){el('code').value='';pick(0)}
   hideKeys();syncPair();focusButton(el('connect').disabled?el('cut'):el('connect'));
 }else{
   el('modalTitle').innerHTML=icon('pad')+'手柄操作';
   style=currentStyle();guide();focusButton(el('done'))
 }
 mask.scrollTop=0
}
function closeModal(){
 if(!modal)return;
 modal='';mask.hidden=true;blocked=true;hideKeys();renderKey='';
 if(before?.isConnected&&before!==host)try{before.focus({preventScroll:true})}catch{}
 before=null;app.onClose?.();renderDock()
}
function dismiss(){
 if(!playing&&socket){socket.close();socket=null;syncPair()}
 closeModal()
}
function menuButtons(){return Array.from(mask.querySelectorAll('button,input')).filter(b=>canFocus(b)&&!b.readOnly)}
function modalPad(c){
 const {hit,nav}=c;
 const btn=root.activeElement;
 if(hit(1)||hit(9)){
   if(!el('keys').hidden){hideKeys();focusButton(el('code'),true)}
   else dismiss();return
 }
 if(modal==='pair'&&!socket&&(hit(4)||hit(5))){pick(+hit(5));focusButton(el(seating?'right':'left'),true);return}
 if(modal==='pair'&&hit(2)&&!socket){showKeys(true);return}
 if(modal==='pair'&&hit(3)&&!socket&&!seating){el('roll').click();return}
 if(nav>=0){
   const a=menuButtons();
   const go=nearest(a,a.includes(btn)?btn:a[0],nav);
   focusButton(go,true);return
 }
 if(hit(0)){
   if(btn===el('code'))showKeys(true);
   else if(btn?.click)btn.click();
   else el(modal==='pair'?'connect':'done').click()
 }
}
function onKey(e){
 if(!modal)return;
 e.stopImmediatePropagation();
 if(e.type==='keyup')return;
 if(e.key==='Escape'){e.preventDefault();dismiss()}
 else if(e.key==='Enter'&&root.activeElement===el('code')){e.preventDefault();connect()}
 else if(e.key==='Tab'){
   const items=menuButtons(),i=items.indexOf(root.activeElement);
   e.preventDefault();focusButton(items[(i+(e.shiftKey?-1:1)+items.length)%items.length])
 }
}
function renderDock(){
 if(!root)return;
 const atHome=ready()&&app.home(),visible=!!(atHome||ready()&&app.paused?.());
 const key=[visible,atHome,modal,playing,seating,primary?.label,activePads[0]?.label,activePads[1]?.label,innerWidth,innerHeight,room(),app.layoutKey?.()].join(':');
 if(key===renderKey)return;renderKey=key;
 el('credit').hidden=!extraMark||!atHome||!!modal;
 dock.hidden=!!modal||!visible||app.noDock;
 if(window.N5Display?.embedded){
   if(extraMark&&app.mark&&atHome)app.mark(el('credit'),innerWidth,innerHeight);
   window.N5Display.pad(!dock.hidden&&!!app.guide);
   dock.hidden=true;
   return;
 }
 if(dock.hidden)return;
 const pair=!!room()&&(atHome||playing);
 el('dual').hidden=!pair;dock.classList.toggle('solo',!pair);
 el('pairTitle').textContent=playing?(side()?'右屏':'左屏')+' · '+socket.code:'双屏联机';
 el('dual').classList.toggle('paired',playing);
 el('device').textContent=activePads.length>1&&!playing?
   (activePads[0].label===activePads[1].label?activePads[0].label+' ×2':activePads.map(p=>p.label).join(' + ')):
   primary?.label||'手柄';
 const w=innerWidth,h=innerHeight;
 const [x=50,y=7,small=false,roomWidth]=app.place?.(w/h,w,h,playing)||[];
 dock.classList.toggle('small',small);
 if(roomWidth!=null||el('device').hidden||el('pairTitle').hidden){
   const device=el('device'),title=el('pairTitle');
   device.hidden=title.hidden=false;
   if(dock.offsetWidth>roomWidth)device.hidden=true;
   if(dock.offsetWidth>roomWidth)title.hidden=true;
 }
 if(extraMark&&app.mark)app.mark(el('credit'),w,h);
 const padX=dock.offsetWidth*.5+6;
 let dockX=limit(w*x/100,padX,w-padX);
 if(w/h>=2.42&&w>=900&&Math.abs(dockX-w/2)<padX+12){
  dockX=w/2+(dockX<w/2?-1:1)*(padX+13);
 }
 dock.style.setProperty('--x',dockX+'px');
 dock.style.setProperty('--y',limit(h*y/100,dock.offsetHeight*.5+4,h-dock.offsetHeight*.5-4)+'px')
}

function aimCursor(slot,x,y,down=false){
 let node=el('aim'+slot.side);
 if(!node&&x!==null){
   node=el('aim0').cloneNode(false);node.id='aim'+slot.side;node.style.borderColor='#ffda74';root.append(node)
 }
 if(!node)return;
 if(x===null){node.hidden=true;return}
 node.hidden=false;node.style.left=x+'px';node.style.top=y+'px';node.classList.toggle('down',!!down)
}
function clearOne(slot){
 holdKeys(slot,[]);unmark(slot);
 if(root){aimCursor(slot,null);aimCursor({side:slot.side+2},null)}
 app?.release?.(slot);
 slot.b=[];slot.dir=null;slot.extra={}
}
function releaseAll(){for(const s of slots.values())clearOne(s)}
function resetNative(){
 activePads=[];primary=null;
 releaseAll();app?.unfocus?.()
}
function blur(){
 if(!app||losingFocus)return;
 losingFocus=true;blocked=true;resetNative()
}
function focus(){losingFocus=false;lastScan=-1000}
let openOnStart=new URLSearchParams(location.search).get('pair')==='1';
function nextFrame(now){
 requestAnimationFrame(nextFrame);
 if(!app||!root||updating)return;
 if(document.hidden)return;
 updating=true;
 try{
   const dt=limit((now-lastT)*.001,.001,.059);lastT=now;
   renderDock();
   if(openOnStart&&room()&&ready()&&app.home()){
     openOnStart=false;
     if(!socket&&!modal)open('pair')
   }
   if(losingFocus||(!slots.size&&now-lastScan<185))return;
   lastScan=now;
   const all=scan();
   // A shared pair of windows may see both devices. An independent car
   // browser usually exposes only its own pad, even on the right screen.
   const shared=playing&&socket.path==='同机直连'&&all.length>1;
   const active=shared?[all[side()]]:all.slice(0,playing||app.limit===1?1:2);
   for(const [i,slot] of slots){
     if(!active.some(p=>p.index===i&&p.id===slot.pad.id)){
       clearOne(slot);slots.delete(i);
       if(primary?.index===i)primary=null;
       const removed=!all.some(p=>p.index===i&&p.id===slot.pad.id);
       if(removed&&!modal&&ready()&&!app.home()&&slot.used)app.lost?.(slot);
       if(removed&&!modal&&slot.used)toast(nameOf(slot.pad)+' 已断开')
     }
   }
   activePads=active;
   const sampled=[];
   for(const p of active){
     let s=slots.get(p.index);
     if(!s){
       const side=[...slots.values()].some(o=>o.side===0)?1:0;
       s={side,extra:{},pad:p};slots.set(p.index,s);
       if(!primary)primary=p;
       if(!modal&&ready()&&!app.noDock)toast(nameOf(p)+' 已连接　'+p.names[0]+' 确认 · '+p.names[1]+' 返回')
     }
     const c=padButtons(s,p,dt,now);
     if(c.active||!primary||primary.index===p.index)primary=p;
     if(c.active){s.used=true;if(ready())app.unlock?.()}
     if(playing)c.who=side();
     sampled.push(c)
   }
   if(!ready())return;
   if(blocked){
     if(!sampled.some(c=>c.b.some(Boolean)))blocked=false;
     else return
   }
   for(const c of sampled){
     if(modal){
       if(modal==='help'&&c.active&&style!==c.p.style){style=c.p.style;guide()}
       modalPad(c);
       if(blocked)break;
       continue
     }
     if((c.hit(9)&&c.held(8)||c.hit(8)&&c.held(9))&&room()&&(playing||app.home())){
       open('pair');break
     }
     if(app.guide&&(c.hit(10)&&c.held(11)||c.hit(11)&&c.held(10))&&(app.home()||app.paused?.())){
       open('help');break
     }
     app.control?.(c);
     if(modal)break
   }
   if(modal==='help'){
     const available=active.length>0;
     if(available!==!!guideAvailable||available&&lastLabels!==active.map(p=>p.label).join(',')){
       guideAvailable=available;lastLabels=active.map(p=>p.label).join(',');style=currentStyle();guide()
     }
     illuminate()
   }
 }finally{updating=false}
}
let guideAvailable=false,lastLabels='';
const cab=window.CarArcade={
 use(opts){
   if(app)throw Error('Already bound');
   app=opts;deviceIssue=!navigator.getGamepads||window.isSecureContext===false;
   attachUI();
   if(!root)document.addEventListener('DOMContentLoaded',attachUI,{once:true});
   requestAnimationFrame(nextFrame)
 },
 get side(){return side()},
 get paired(){return playing},
 get blocked(){return !!modal||blocked||losingFocus},
 get ps(){return currentStyle()==='ps'},
 get names(){return PAD_NAMES[currentStyle()]},
 get label(){return primary?.label||''},
 get version(){return 1},
 get menuReady(){return ready()&&(!app.home||app.home())},
 unlock(){app?.unlock?.()},
 pads(){return modal||blocked||losingFocus||document.hidden?[]:activePads},
 openPair:()=>open('pair'),openHelp:()=>open('help'),disconnect:()=>terminate(),
 nav:navDOM,nearest,pointer,aim:aimCursor,hideAim:slot=>aimCursor(slot,null),toast,
 setMark:(node,props)=>Object.assign(node.style,props),
 key:keySignal,clear:releaseAll,invalidate:()=>{renderKey=''},
};
window.addEventListener('keydown',onKey,true);
window.addEventListener('keyup',onKey,true);
window.addEventListener('gamepadconnected',()=>{lastScan=-1000;deviceIssue=false});
window.addEventListener('gamepaddisconnected',()=>{lastScan=-1000});
window.addEventListener('blur',blur);
window.addEventListener('focus',focus);
window.addEventListener('pagehide',()=>{if(socket)terminate();blur()});
window.addEventListener('pageshow',focus);
window.addEventListener('pointerdown',e=>{
 if(!modal&&e.target!==host)for(const s of slots.values())unmark(s);
 if(losingFocus)focus()
},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)blur();else focus()});

})();
