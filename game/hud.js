
const refs=[];
function toggledClass(e,k,val){if(e&&e.classList.contains(k)!==val)e.classList.toggle(k,val)}
function writeText(e,text){text=String(text);if(e&&e.textContent!==text)e.textContent=text}
function makeClock(){
 return `<div class="clockFace"><b class="blue">${ic('tower')}<i class="points0">0</i></b>
 <div><span class="clock">2:30</span><small class="mult"></small></div>
 <b class="red"><i class="points1">0</i>${ic('tower')}</b></div>`;
}
function makeHUD(){
 const sides=mySides();
 hud.innerHTML=sides.map(s=>`<div class="topHud ${s?'red':'blue'}" style="left:${paneX(s)}px" data-s="${s}">
  <div class="battleName"><div class="badge">${face(chief(s).id)}</div><span>${s&&mode==='ai'?'陪练':TITLE[s]}<em> · </em>${chief(s).name}</span></div>
  ${wide?makeClock():''}${wide||s===1?tool('pause','暂停','pause'):tool('sound',prefs.silent?'取消静音':'全部静音',prefs.silent?'mute':'sound')}
 </div>`).join('')+(wide?'':makeClock());
 docks.innerHTML=sides.map(s=>{
  const ai=mode==='ai'&&s===1;
  return `<section class="dock ${s?'red':'blue'} ${ai?'auto':''}" data-s="${s}">
   <div class="deckStrip">
   <button class="power" data-s="${s}" data-k="4" aria-label="${TITLE[s]}${chief(s).skill}">
    <span class="dial">${face(chief(s).id)}<i class="windMark">${ic(chief(s).symbol)}</i></span>
    <b>${chief(s).skill}</b><small>0/18</small></button>
   <div class="handBlock"><div class="handRow">
   ${[0,1,2,3].map(k=>`<button class="hand" data-k="${k}" data-s="${s}" aria-label="${TITLE[s]}手牌 ${k+1}"></button>`).join('')}
   </div><div class="energy"><b>0</b><div class="meter"><i></i></div><span>10</span></div></div>
   <div class="next"><span>下一张</span><div></div></div>
   </div>
   <div class="miniwrap"><span>全场战况</span><canvas class="minimap" aria-label="全场缩略图" width="584" height="218"></canvas></div>
  </section>`;
 }).join('');
 $('#callouts').innerHTML=sides.map(s=>`<div class="announcements ${s?'red':'blue'}" style="left:${paneX(s)}px" data-s="${s}">
  <div class="guideline" hidden></div><div class="ribbon" hidden></div></div>`).join('')+
  (wide?sides:[-1]).map(s=>`<div class="countdown" style="left:${s===-1?vw/2:paneX(s)+pw/2}px" hidden></div>`).join('');
 for(const s of sides){
  const d=docks.querySelector('[data-s="'+s+'"]'),w=$('.announcements[data-s="'+s+'"]');
  const mini=d.querySelector('.minimap');
  refs[s]={
   el:d,buttons:Array.from(d.querySelectorAll('.hand')),power:d.querySelector('.power'),powerText:d.querySelector('.power small'),powerLabel:d.querySelector('.power b'),
   en:d.querySelector('.energy b'),bar:d.querySelector('.meter i'),next:d.querySelector('.next>div'),mini,mc:mini.getContext('2d'),
   guideline:w.querySelector('.guideline'),ribbon:w.querySelector('.ribbon'),until:0,oldNext:-1,lastHand:[-1,-1,-1,-1]
  };
 }
 needsUI=true;
}
function updateSoundTools(){
 for(const e of $$('button[data-do="sound"]')){
  const name=prefs.silent?'取消静音':'全部静音';
  e.innerHTML=ic(prefs.silent?'mute':'sound');e.title=name;e.setAttribute('aria-label',name);
 }
}
function ribbon(msg,s=-1,ms=1750){
 const sides=s===-1?mySides():[s];
 for(const a of sides){
  if(seat>=0&&a!==seat)continue;
  const r=refs[a];if(!r)continue;
  r.until=performance.now()+ms;writeText(r.ribbon,msg);show(r.ribbon,true);
 }
}
function updateHUD(now){
 const g=game;if(!g)return;
 const t=V.remaining(g),cd=g.tick<0?Math.ceil(-g.tick/TICK):(g.time<.65?'出发':'');
 for(const cl of $$('.clock'))writeText(cl,fmt(t));
 for(const el of $$('.clockFace'))toggledClass(el,'overtime',g.ot||t<11);
 for(const el of $$('.mult'))writeText(el,g.ot?'加时 · ×2':V.rate(g)>1?'双倍能量':'');
 for(let i=0;i<2;i++)for(const el of $$('.points'+i))writeText(el,g.p[i].score);
 for(const el of $$('.countdown')){
  if(cd&&el.textContent!==String(cd)){el.innerHTML='<b>'+cd+'</b>'}
  show(el,!!cd);
 }
 for(const s of mySides()){
  const r=refs[s],p=g.p[s];if(!r)continue;
  for(let k=0;k<4;k++){
   const id=p.hand[k],c=C[id],el=r.buttons[k];
   if(id!==r.lastHand[k]){
    el.innerHTML=cardFace(id);el.setAttribute('aria-label',TITLE[s]+' '+c.name+' '+c.cost+'点');
    el.title=c.name+' · '+c.info;r.lastHand[k]=id;
   }
   toggledClass(el,'costly',p.energy+1e-5<c.cost);
   toggledClass(el,'drawing',p.lock[k]>.1);
   toggledClass(el,'chosen',!!selected[s]&&selected[s].k===k);
  }
  const en=Math.floor(p.energy+1e-5);writeText(r.en,en);
  r.bar.style.transform='scaleX('+Math.min(p.energy/10,1).toFixed(4)+')';
  toggledClass(r.bar,'full',en===10);
  if(p.queue[0]!==r.oldNext){
   r.next.innerHTML=cardFace(p.queue[0]);r.oldNext=p.queue[0];
  }
  show(r.ribbon,!!(r.until>now&&!selected[s]));
  r.power.style.setProperty('--charge',p.charge/CHARGE*360+'deg');
  writeText(r.powerText,p.charge===CHARGE?'已就绪':p.charge+'/'+CHARGE);
  toggledClass(r.power,'charged',p.charge===CHARGE);
  toggledClass(r.power,'chosen',!!selected[s]&&selected[s].k===4);
  const sel=selected[s];
  let msg='';
  if(sel){
   const c=C[sel.id];
   msg=sel.id===GUST?chief(s).skill+'　·　点本侧上路或下路':isSpell(sel.id)?c.name+'　·　点全图施法':c.name+'　·　'+c.role+(c.num>1?' × '+c.num:'')+'　点本侧部署';
  }else if(g.time>1&&g.time<9&&p.used===0&&mode!=='ai'&&prefs.guide)msg='把手牌拖到己方场地';
  else if(g.time>1&&g.time<11&&s===0&&mode==='ai'&&p.used===0&&prefs.guide)msg='把手牌拖到左侧场地';
  writeText(r.guideline,msg);
  show(r.guideline,!!msg&&(!aim[s]||isSpell(sel?.id)));
 }
 needsUI=false;
}
function miniDraw(g,s){
 const r=refs[s];if(!r)return;
 const c=r.mc,w=r.mini.width,h=r.mini.height;
 c.clearRect(0,0,w,h);
 c.drawImage(img.field,0,0,w,h);
 c.fillStyle='#06152458';c.fillRect(0,0,w,h);
 const kx=w/W,ky=h/H;
 for(const b of g.towers){
  const x=b.x*kx,y=b.y*ky,r=b.id===BASE?26:19;
  if(b.hp>0){
   c.fillStyle=TEAM[b.s];c.strokeStyle='#faf4c7';c.lineWidth=3;
   c.fillRect(x-r*.6,y-r*.52,r*1.2,r*1.04);c.strokeRect(x-r*.6,y-r*.52,r*1.2,r*1.04);
   c.fillStyle='#101c28';c.fillRect(x-r,y-r*.6-12,r*2,8);c.fillStyle=ACCENT[b.s];c.fillRect(x-r+1,y-r*.6-11,(r*2-2)*b.hp/b.hmax,6);
  }else{c.strokeStyle='#141d25';c.lineWidth=5;c.beginPath();c.moveTo(x-7,y-7);c.lineTo(x+7,y+7);c.moveTo(x+7,y-7);c.lineTo(x-7,y+7);c.stroke()}
 }
 for(const u of g.units){
  const x=u.x*kx,y=u.y*ky;
  c.fillStyle=TEAM[u.s];c.strokeStyle='#fff';c.lineWidth=2;
  c.beginPath();c.arc(x,y,C[u.id].r*.34+2,0,Math.PI*2);c.fill();c.stroke();
 }
 for(const v of g.casts){c.beginPath();c.ellipse(v.x*kx,v.y*ky,C[v.id].area*kx,C[v.id].area*ky,0,0,Math.PI*2);c.strokeStyle='#ffda62';c.lineWidth=4;c.stroke()}
 c.strokeStyle=ACCENT[s];c.lineWidth=5;c.strokeRect(s*w/2+3,3,w/2-6,h-6);
}

