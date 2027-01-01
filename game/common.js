
const V=window.Valley,{W,H,MID,LANES,DIV,TICK,TIME,EXTRA,CHARGE,GUST,BASE,POST,dir,from,lane,clamp,C,PRESETS}=V;
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const app=$('#app'),lobby=$('#lobby'),arena=$('#arena'),board=$('#board'),canvas=$('#world'),ctx=canvas.getContext('2d',{alpha:true}),
 terrain=$('#terrain'),docks=$('#docks'),hud=$('#hud'),curtain=$('#curtain'),dialog=$('#dialog'),storage='windvale-1-';
const url={},img={},reduced=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const BLUE='#309cff',RED='#ff524b',ACCENT=['#62daff','#ff9d7e'],TEAM=[BLUE,RED],TITLE=['蓝方','红方'],CAPTAINS=V.LEADERS;
const room=document.documentElement.dataset.room||'',LAN=!!room;
const prefs={silent:false,sound:true,music:true,frames:!reduced,layout:'auto',density:'auto',guide:true};
const read=(name,d)=>{try{const x=(window.N5Display?.store||localStorage).getItem(storage+name);return x==null?d:JSON.parse(x)}catch(e){return d}};
function save(name,val){try{(window.N5Display?.store||localStorage).setItem(storage+name,JSON.stringify(val))}catch(e){}}
Object.assign(prefs,read('prefs',{}));
if(window.N5Display.best){prefs.density='high';prefs.frames=true}
let decks=[0,1].map(s=>{let d=read('deck'+s,null);return V.validDeck(d)?d:PRESETS[0][1].slice()});
let caps=[0,1].map(s=>{const n=read('captain'+s,s);return Number.isInteger(n)&&CAPTAINS[n]?n:s});
function chief(s){return V.leader(game?.p[s]?.cap??caps[s])}
let mode=window.N5Display.embedded?'ai':'local',phase='menu',seat=-1,match=0,matchWins=[0,0],ready=[false,false],difficult=1,loaded=false;
let roomInfo={online:[false,false],ready:[false,false],visible:[true,true],resume:[false,false]},network='off',conn=null,reconnect=null,connectingSince=0;
let game=null,showGame=null,before=null,received=0,roomState='menu',pauseReason='',overlay='',overlaySide=0;
let vw=1,vh=1,viewW=1,viewH=1,x0=0,bw=1,bh=1,pw=1,px=1,py=1,unitScale=1,ratio=1,pixel=1,wide=false;
let time=0,lastTick=0,carry=0,lastEvent=0,fx=[],popup=[],decksOpen=[null,null],needsUI=true,streak=[0,0],toasts=[null,null];
let selected=[null,null],aim=[null,null],hands=new Map(),downId=[null,null],frameTime=0,gamepadFocus=[0,0],warnedFullscreen=false;
const mySides=()=>seat>=0?[seat]:[0,1],localSides=()=>seat>=0?[seat]:(mode==='ai'?[0]:[0,1]);
const paneX=s=>seat>=0?0:pw*s;
const shownSide=x=>seat>=0?seat:+(x>=pw);
const fieldX=x=>x*px-x0;
const isSpell=id=>id!=null&&id<GUST&&C[id].spell;
function cardAt(s,k){return k===4?GUST:game.p[s].hand[k]}
function show(n,on){n.hidden=!on;if(!on&&n===curtain&&n.firstChild)n.textContent=''}
function fmt(secs){secs=Math.max(0,Math.ceil(secs));return Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0')}
function setPref(k,x){prefs[k]=x;save('prefs',prefs)}
const sound={
 ctx:null,fx:null,bgm:null,buffers:{},loading:false,last:{},loop:null,src:null,
 async unlock(){
  if(!this.ctx){
   try{
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    this.ctx=new Audio();this.fx=this.ctx.createGain();this.bgm=this.ctx.createGain();
    this.fx.connect(this.ctx.destination);this.bgm.connect(this.ctx.destination);
   }catch(e){this.ctx=null;return}
  }
  if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
  if(!this.loading){
   this.loading=true;
   for(const k of Object.keys(BUNDLE)){
    if(!k.endsWith('.mp3'))continue;
    const name=k.slice(0,-4);
    try{
     this.ctx.decodeAudioData(binary(BUNDLE[k]).buffer,b=>{this.buffers[name]=b;this.update()},()=>{});
    }catch(e){}
   }
  }
  this.update();
 },
 update(){
  const ac=this.ctx;if(!ac)return;
  const silent=prefs.silent||document.hidden||phase==='pause'||phase==='connecting';
  this.fx.gain.setTargetAtTime(silent||!prefs.sound?0:.60,ac.currentTime,.055);
  const title=phase==='menu'||phase==='choose';
  const music=title?'lounge':'march',vol=title?.34:.26;
  this.bgm.gain.setTargetAtTime(silent||phase==='end'||!prefs.music||seat===1?0:vol,ac.currentTime,.15);
  if(music!==this.loop&&this.buffers[music]){
   if(this.src){try{this.src.stop()}catch(e){}}
   const source=ac.createBufferSource();source.buffer=this.buffers[music];source.loop=true;
   source.connect(this.bgm);source.start();this.src=source;this.loop=music;
  }
 },
 play(k,volume=1,wait=0){
  if(!this.ctx||prefs.silent||!prefs.sound||!this.buffers[k]||document.hidden)return;
  let now=performance.now();
  if(now-(this.last[k]||0)<wait)return;
  this.last[k]=now;
  const source=this.ctx.createBufferSource(),g=this.ctx.createGain();
  source.buffer=this.buffers[k];g.gain.value=volume;source.connect(g);g.connect(this.fx);source.start();
 }
};
function binary(uri){
 let s=atob(uri.slice(uri.indexOf(',')+1)),data=new Uint8Array(s.length);
 for(let j=0;j<s.length;j++)data[j]=s.charCodeAt(j);
 return data;
}
function loadArt(){
 const art=Object.keys(BUNDLE).filter(x=>x.endsWith('.webp'));
 let count=0;
 return Promise.all(art.map(k=>new Promise((ok,no)=>{
  let name=k.slice(0,-5);
  const image=new Image();img[name]=image;
  image.onload=()=>{$('#progress').style.width=(100*++count/art.length)+'%';ok()};
  image.onerror=()=>no(Error('素材读取失败 '+name));
  try{url[name]=URL.createObjectURL(new Blob([binary(BUNDLE[k])],{type:'image/webp'}))}catch(e){url[name]=BUNDLE[k]}
  app.style.setProperty('--'+name,'url("'+url[name]+'")');image.src=url[name];
 })));
}
const ICONS={
 sound:'<path d="M3 10h4l6-5v14l-6-5H3z" fill="currentColor"/><path d="M16 8q4 4 0 8M19 5q7 7 0 14" fill="none"/>',
 mute:'<path d="M3 10h4l6-5v14l-6-5H3z" fill="currentColor"/><path d="m17 10 5 5m0-5-5 5"/>',
 full:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
 exit:'<path d="M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5"/>',
 pause:'<path d="M6 4h4v16H6zm8 0h4v16h-4z" fill="currentColor" stroke-width=".7"/>',
 play:'<path d="M6 4v16l13-8z" fill="currentColor"/>',
 home:'<path d="M2 11 12 3l10 8m-17-1v11h5v-7h4v7h5V10"/>',
 back:'<path d="m13 5-8 7 8 7m-8-7h15"/>',
 book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M5 9l4 .3M5 13l4 .3m6-4 4-.3m-4 4.3 4-.3"/>',
 screens:'<rect x="1.5" y="5" width="9" height="12" rx="1.4"/><rect x="13.5" y="5" width="9" height="12" rx="1.4"/><path d="M5 20h14"/>',
 cross:'<path d="m6 6 12 12m0-12L6 18"/>',
 vs:'<path d="M3 3l4 1 12 12-3 3L4 7zM21 3l-4 1-4 4 3 3 4-4zM5 16l3-3 3 3-3 3z" stroke-width="1.3" fill="currentColor"/><path d="m14 20 6-6m-2 4 3 3m-11-1-6-6m2 4-3 3"/>',
 hammer:'<path d="M12 5l7 7M2 21l10-10M10 3l2-2 11 11-3 3-2-1-9-9z" fill="currentColor" stroke-width="1.65"/>',
 snow:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10M9 4l3 3 3-3M9 20l3-3 3 3M3 11l4-1-1-4m12 0-1 4 4 1M3 13l4 1-1 4m12 0-1-4 4-1"/>',
 leaf:'<path d="M5 18C1 8 12 7 20 3c1 10-1 19-13 16m-4 3L15 10m-5 5h6"/>',
 wind:'<path d="M3 8h10a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M5 16h9a3 3 0 1 1-3 3"/>',
 tower:'<path d="M4 3h3v3h3.5V3h3v3H17V3h3v7l-2 1.5L20 21h-6v-5a2 2 0 0 0-4 0v5H4l2-9.5L4 10z" fill="currentColor" stroke-width="1.1"/>',
 set:'<path d="M10 2h4l1 2.7 2 .9 2.6-.9 2 3.4-2 2.1v3.4l2 2.2-2 3.4-2.6-.9-2 1L14 22h-4l-1-2.7-2-1-2.6.9-2-3.4 2-2.2v-3.4l-2-2.1 2-3.4 2.6.9 2-.9z"/><circle cx="12" cy="12" r="3.3"/>',
 deck:'<rect x="9" y="3" width="12" height="17" rx="2" transform="rotate(10 15 12)"/><path d="m6 5-4 1 3 15h3m7-13-3 4 3 3 3-3z"/>',
 tick:'<path d="M3 12.5 9 18 21 5"/>',
 again:'<path d="M4 10a8.5 8.5 0 1 1 .7 6M4 4v6h6"/>',
 exchange:'<path d="M3 7h17l-4-4m5 14H4l4 4M20 7l-4 4M4 17l4-4"/>',
 undo:'<path d="M9 4 3 10l6 6M4 10h10a6 6 0 0 1 0 12h-3"/>',
 person:'<circle cx="12" cy="7" r="4"/><path d="M4 21a8 8 0 0 1 16 0z"/>',
 duo:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0zM15 5a3 3 0 0 1 0 6m2 3a6 6 0 0 1 5 6h-3"/>',
 bot:'<rect x="3" y="6" width="18" height="14" rx="4"/><path d="M12 3v3M8 12v2m8-2v2M1 12v3m22-3v3"/>',
 chevron:'<path d="m9 5 7 7-7 7"/>',
 diamond:'<path d="M12 1 21 12 12 23 3 12z" fill="currentColor" stroke-width=".8"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.2"/>',
 usb:'<path d="M5 6h14l3 10a2 2 0 0 1-3 2l-4-3H9l-4 3a2 2 0 0 1-3-2zM8 9v4m-2-2h4m5 0h.1m2-2h.1"/>'
};
function ic(id){return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linejoin="round" stroke-linecap="round">${ICONS[id]||''}</svg>`}
function btn(op,label,icon='',style='plate',attrs=''){
 return `<button class="${style}" data-do="${op}" ${attrs}>${icon?ic(icon):''}${label?' <span>'+label+'</span>':''}</button>`;
}
function tool(op,label,icon,extra=''){return btn(op,'',icon,'plate tool',`title="${label}" aria-label="${label}" ${extra}`)}
function artStyle(id){return `background-position:${id%4*100/3}% ${Math.floor(id/4)*100/3}%`}
const face=id=>`<i class="face" style="${artStyle(id)}"></i>`;
const gem=n=>`<b class="gem"><span>${n}</span></b>`;
function cardFace(id,clazz=''){
 let c=C[id];
 return `<div class="card ${clazz}" data-id="${id}">${face(id)}<div class="cardlabel">${c.name}</div>${gem(c.cost)}</div>`;
}
function toast(text,s=seat,duration=1820){
 const p=document.createElement('div'),id='note'+s;
 const old=$('#'+id);if(old)old.remove();
 p.id=id;p.className='note '+(s===0?'blue':s===1?'red':'');
 p.style.left=(s<0||seat>=0?50:s===0?25:75)+'%';p.textContent=text;
 $('#notices').append(p);setTimeout(()=>p.remove(),duration);
}
function persist(){save('prefs',prefs)}

