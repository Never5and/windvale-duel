
function controls(opts=''){
 const isFull=!!(document.fullscreenElement||document.webkitFullscreenElement);
 return `<div class="controls ${opts}">${tool('sound',prefs.silent?'取消静音':'全部静音',prefs.silent?'mute':'sound')}${tool('settings','设置','set')}${tool('full','全屏',isFull?'exit':'full')}</div>`;
}
function deckButton(s,small=false){
 const name=mode==='ai'&&s===1?'陪练卡组':TITLE[s]+'卡组';
 return `<button class="deckbutton ${s?'red':'blue'} ${small?'small':''}" data-do="deck" data-s="${s}" aria-label="${name}"><div class="fan">${[2,1,0].map((j,i)=>`<div style="--n:${i-1}">${face(decks[s][j])}</div>`).join('')}</div><span>${name}</span>${ic('chevron')}</button>`;
}
function teamFlag(s,meta=''){
 return `<div class="flag ${s?'red':'blue'}"><div class="badge">${face(chief(s).id)}</div><div><b>${TITLE[s]} <em>·</em> ${s?'右屏':'左屏'}</b>${meta?' <small>'+meta+'</small>':''}</div></div>`;
}
function logo(){return '<img src="'+url.logo+'" class="logo" alt="风谷对决" draggable="false">'}
const parking=()=>'<p class="park">仅限驻车娱乐</p>';
function motes(){
 if(!prefs.frames)return '';
 return '<div class="motes">'+Array.from({length:24},(_,i)=>`<i style="left:${(i*67)%103}%;--delay:-${(i*61)%157/10}s;--dur:${5+i%8}s;--sp:${(i%7-3)*4}vw"></i>`).join('')+'</div>';
}
function menuMode(){
 return `<div class="toggle mode"><button class="${mode==='local'?'on':''}" data-do="local">${ic('duo')}本地双人</button><button class="${mode==='ai'?'on':''}" data-do="ai">${ic('bot')}人机练习</button></div>`;
}
function station(s){
 let wait=ready[s],opponent=seat>=0&&!roomInfo.online[1-s];
 let status=opponent?'等待另一屏加入':ready[1-s]?'对方已准备':'等待对方准备';
 let label=wait?'取消准备':TITLE[s]+'准备';
 const tools=`<div class="menubar">${teamFlag(s)}<div class="controls">${tool('help','玩法','book')}${tool('settings','设置','set')}${tool('full','全屏','full')}</div></div>`;
 return `<section class="station ${s?'red':'blue'}" data-s="${s}">
   <div class="sky"></div>${tools}
   <div class="staContent">${logo()}<div class="status"><i class="lamp ${opponent?'off':ready[1-s]?'ok':''}"></i>${wait?'我方已准备　·　':''}${status}</div>${btn('ready',label,wait?'tick':'vs','major '+(wait?'waiting':''),'data-s="'+s+'"')}</div>
   <div class="staFoot">${deckButton(s,true)}${seat>=0?btn('leave','换位置','screens'):s===0?btn('ai','人机练习','bot'):btn('link','双屏指南','screens')}</div>${parking()}
  </section>`;
}
function menu(){
 if(!loaded||phase!=='menu'&&phase!=='choose'&&phase!=='connecting')return;
 show(lobby,true);show(arena,false);show(curtain,false);
 const pairMode=mode==='local'&&(wide||seat>=0);
 let html='';
 if(phase==='choose'||phase==='connecting'){
  html=`<div class="sky single"></div>${motes()}<div class="menubar">${btn('help','玩法','book')}${controls()}</div>
   <div class="choice">${logo()}<h2>${phase==='connecting'?'正在连接房间':'选择这块屏幕的位置'}</h2>
    ${phase==='connecting'?btn('leave','返回选位','back'):`<div>${btn('seat','蓝方左屏','screens','major cold','data-s="0"')}${btn('seat','红方右屏','screens','major hot','data-s="1"')}</div>
    ${btn('offline','在此屏幕上同屏玩','duo','plate inline')}`}
   </div>${parking()}`;
 }else if(pairMode){
  html=mySides().map(station).join('')+motes();
 }else{
  html=`<div class="sky single"></div>${motes()}
   <div class="menubar"><div class="controls">${btn('help','玩法','book')}${btn('link',LAN?'双屏选位':'双屏','screens')}</div>${controls()}</div>
   <section class="titleArea">${logo()}</section>
   <div class="lobbyCenter">${menuMode()}
    ${btn('start',mode==='ai'?'开始练习':'开始对战','vs','major launch')}
    ${mode==='ai'?btn('difficulty','难度 · '+['轻松','标准','挑战'][difficult],'','difficulty'):''}
   </div>
   <div class="decksRow">${deckButton(0)}${deckButton(1)}</div>${parking()}`;
 }
 lobby.className=(pairMode?'pairmode ':'')+(decksOpen.some(Boolean)?'editing ':'')+(mode==='ai'?'ai ':'')+(phase==='choose'?'choosing':'');
 lobby.innerHTML=html;
 for(const s of mySides())if(ready[s]){
  const d=lobby.querySelector('.deckbutton[data-s="'+s+'"]');if(d)d.disabled=true;
 }
 sound.update();
}
function openDeck(s){
 if(phase!=='menu'||ready[s])return;
 if(seat>=0&&seat!==s)return;
 const d=decks[s].slice(),spare=C.slice(0,16).map(c=>c.id).filter(id=>!d.includes(id));
 decksOpen[s]={cap:caps[s],tab:false,list:[...d,...spare],selected:-1,focus:0};
 drawDeck(s);lobby.classList.add('editing');
}
function closeDeck(s,commit){
 const item=decksOpen[s];
 if(!item)return;
 if(commit){decks[s]=item.list.slice(0,8);save('deck'+s,decks[s]);caps[s]=item.cap;save('captain'+s,item.cap)}
 decksOpen[s]=null;const pane=$('#deck'+s);if(pane)pane.remove();
 menu();
}
function drawDeck(s){
 const edit=decksOpen[s];if(!edit)return;
 const {list,focus,selected:sel}=edit,id=list[focus],c=C[id],color=s?'red':'blue';
 let pane=$('#deck'+s);
 if(!pane){pane=document.createElement('div');pane.id='deck'+s;pane.dataset.s=s;$('#editors').append(pane)}
 pane.className='deckEditor '+color;
 const avg=(list.slice(0,8).reduce((n,id)=>n+C[id].cost,0)/8).toFixed(1);
 const commander=V.leader(edit.cap);
 const head=`<div class="deckTop">${tool('deckCancel','取消修改','cross')}<h3>${mode==='ai'&&s?'陪练':TITLE[s]}${edit.tab?'统领':'卡组'}</h3>
  <button class="pilotPick" data-do="leaderTab">${edit.tab?ic('deck'):'<div class="badge">'+face(commander.id)+'</div>'}<span>${edit.tab?'返回卡组':'选统领'}</span>${ic('chevron')}</button>${btn('deckSave','保存','tick','gold')}</div>`;
 if(edit.tab){
  pane.innerHTML=`<div class="deckWindow">${head}
   <div class="commanderIntro">统领技不占用手牌。消耗 18 点能量后，点统领头像，再选一路发动。</div>
   <div class="commanders">${CAPTAINS.map((h,i)=>`<button class="pilot ${edit.cap===i?'active':''}" data-do="pickLeader" data-i="${i}" aria-label="${h.name}"><i class="pilotArt">${face(h.id)}</i><span><strong>${h.name}<em style="color:${h.tone}">${ic(h.symbol)}${h.skill}</em></strong><small>${h.info}</small></span>${edit.cap===i?ic('tick'):''}</button>`).join('')}</div>
  </div>`;return;
 }
 const group=(start,num)=>list.slice(start,start+num).map((cid,j)=>{
  const i=start+j,action=(sel>=0&&sel!==i&&!(sel>=8&&i>=8));
  return `<button data-do="swap" data-i="${i}" aria-label="${C[cid].name}" class="slot ${sel===i?'chosen':(action?'swappable':'')}">${cardFace(cid)}${i<4?'<small>'+ (i+1)+'</small>':''}</button>`;
 }).join('');
 const stats=c.spell?`<div><b>范围</b> ${c.area}</div><div><b>落地</b> ${c.deploy} 秒</div>`:
 `<div><b>生命</b> ${c.hp}${c.num>1?' × '+c.num:''}</div><div><b>攻击</b> ${c.dmg} / ${c.gap}秒</div><div><b>目标</b> ${c.siege?'建筑':c.sky?'空中、地面':'地面'}</div>`;
 pane.innerHTML=`<div class="deckWindow">
  ${head}
  <div class="preset">${PRESETS.map(([n,d],i)=>btn('preset',n,'','chip '+(d.join()===list.slice(0,8).join()?'on':''),`data-i="${i}"`)).join('')}</div>
  <div class="deckBody">
   <div class="pool"><div class="lineLabel">首行起手　·　平均消耗 ${avg}</div>
    <div class="slots">${group(0,8)}</div>
    <div class="lineLabel">备选卡牌</div>
    <div class="slots">${group(8,8)}</div>
   </div>
   <div class="cardDetail">
    <div class="sample">${cardFace(id)}</div>
    <div class="detailText"><strong>${c.role}</strong><div class="stats">${stats}</div><p>${c.info}</p></div>
   </div>
  </div>
  <div class="deckHint">${sel<0?'点两张牌互换位置，可调整起手顺序':'已选「'+C[list[sel]].name+'」· '+(sel>=8?'点上方出战牌替换':'再点一张牌交换')+'　再点原牌取消'}</div>
 </div>`;
}
function pickSlot(s,i){
 const ed=decksOpen[s];if(!ed)return;
 const old=ed.selected;
 ed.focus=i;
 if(old===i)ed.selected=-1;
 else if(old===-1||(old>=8&&i>=8))ed.selected=i;
 else{
  const tmp=ed.list[i];ed.list[i]=ed.list[old];ed.list[old]=tmp;ed.selected=-1;ed.focus=old;
  sound.play('play',.76);
 }
 drawDeck(s);
}
function preset(s,i){
 const ed=decksOpen[s];if(!ed)return;
 const deck=PRESETS[i][1];ed.list=deck.concat(ed.list.filter(id=>!deck.includes(id)));
 ed.selected=-1;ed.focus=0;drawDeck(s);
}

