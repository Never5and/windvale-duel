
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
 decksOpen[s]={cap:caps[s],tab:false,list:[...d,...spare],focus:0,source:-1,undo:null,note:''};
 drawDeck(s);lobby.classList.add('editing');
}
function closeDeck(s,commit){
 const item=decksOpen[s];
 if(!item||(commit&&item.source>=0))return;
 if(commit){decks[s]=item.list.slice(0,8);save('deck'+s,decks[s]);caps[s]=item.cap;save('captain'+s,item.cap)}
 decksOpen[s]=null;const pane=$('#deck'+s);if(pane)pane.remove();
 menu();
}
function drawDeck(s){
 const edit=decksOpen[s];if(!edit)return;
 let pane=$('#deck'+s);
 if(!pane){
  pane=document.createElement('div');pane.id='deck'+s;pane.dataset.s=s;
  pane.className='deckEditor '+(s?'red':'blue');
  // Mount the animated window once. Updating cards must not replay its entrance.
  pane.innerHTML='<div class="deckWindow"></div>';
  $('#editors').append(pane);
 }
 const win=pane.firstElementChild;
 if(!edit.tab&&win.querySelector('.pool')){updateCards(win,edit);return}
 if(edit.tab&&win.querySelector('.commanders')){updateLeader(win,edit.cap);return}
 const commander=V.leader(edit.cap);
 const head=`<div class="deckTop">${tool('deckCancel','取消修改','cross')}<h3>${mode==='ai'&&s?'陪练':TITLE[s]}${edit.tab?'统领':'卡组'}</h3>
  <button class="pilotPick" data-do="leaderTab">${edit.tab?ic('deck'):'<div class="badge">'+face(commander.id)+'</div>'}<span>${edit.tab?'返回卡组':'选统领'}</span>${ic('chevron')}</button>${btn('deckSave','保存','tick','gold')}</div>`;
 if(edit.tab){
  win.innerHTML=`${head}
   <div class="commanderIntro">统领技不占用手牌。消耗 18 点能量后，点统领头像，再选一路发动。</div>
   <div class="commanders">${CAPTAINS.map((h,i)=>`<button class="pilot" data-do="pickLeader" data-i="${i}" aria-label="${h.name}"><i class="pilotArt">${face(h.id)}</i><span><strong>${h.name}<em style="color:${h.tone}">${ic(h.symbol)}${h.skill}</em></strong><small>${h.info}</small></span>${ic('tick')}</button>`).join('')}</div>`;
  updateLeader(win,edit.cap);return;
 }
 const group=start=>edit.list.slice(start,start+8).map((_,j)=>
  `<button data-do="inspectCard" data-i="${start+j}" class="slot"></button>`
 ).join('');
 win.innerHTML=`${head}
  <div class="preset">${PRESETS.map(([n],i)=>btn('preset',n,'','chip',`data-i="${i}"`)).join('')}</div>
  <div class="deckBody">
   <div class="pool"><div class="lineLabel"></div>
    <div class="slots">${group(0)}</div>
    <div class="lineLabel">备选卡牌</div>
    <div class="slots">${group(8)}</div>
   </div>
   <div class="cardDetail"></div>
  </div>
  <div class="deckActions">
   <div class="deckHint" role="status" aria-live="polite"></div>
   ${btn('deckUndo','撤销','undo')}
   ${btn('replaceCancel','取消','cross')}
   ${btn('replaceStart','替换','exchange','plate exchangeBtn')}
   ${btn('replaceConfirm','确认替换','tick','gold exchangeBtn')}
  </div>`;
 updateCards(win,edit);
}
function updateLeader(win,cap){
 win.querySelectorAll('.pilot').forEach((el,i)=>{
  el.classList.toggle('active',i===cap);
  el.setAttribute('aria-pressed',i===cap);
 });
}
function canExchange(a,b){
 return a>=0&&a<16&&b>=0&&b<16&&a!==b&&(a<8||b<8);
}
function exchangeLabel(list,a,b){
 const name=i=>C[list[i]].name;
 if(a<8&&b<8)return name(a)+' ↔ '+name(b);
 return name(a>=8?a:b)+' 替换 '+name(a<8?a:b);
}
function updateCards(win,edit){
 const {list,focus,source,undo,note}=edit;
 const armed=source>=0,valid=canExchange(source,focus),reorder=valid&&focus<8&&source<8;
 const deck=list.slice(0,8);
 const avg=(deck.reduce((n,k)=>n+C[k].cost,0)/8).toFixed(1);
 win.querySelector('.lineLabel').textContent='首行起手　·　平均消耗 '+avg;
 win.querySelectorAll('.chip').forEach((el,i)=>el.classList.toggle('on',PRESETS[i][1].every((k,j)=>deck[j]===k)));
 win.querySelectorAll('.slot').forEach((el,i)=>{
  const cid=list[i];
  if(el.dataset.card!==String(cid)){
   el.dataset.card=cid;
   el.setAttribute('aria-label',C[cid].name);
   el.innerHTML=cardFace(cid)+(i<4?'<small>'+(i+1)+'</small>':'');
  }
  el.classList.toggle('chosen',i===focus);
  el.classList.toggle('origin',i===source);
  el.classList.toggle('swappable',armed&&canExchange(source,i));
  el.setAttribute('aria-pressed',i===focus);
 });
 const button=op=>win.querySelector('[data-do="'+op+'"]');
 win.classList.toggle('replacing',armed);
 button('deckSave').disabled=armed;
 button('deckUndo').hidden=armed||!undo;
 button('replaceStart').hidden=armed;
 button('replaceCancel').hidden=!armed;
 const confirm=button('replaceConfirm');
 confirm.hidden=!armed;confirm.disabled=!valid;
 confirm.querySelector('span').textContent=reorder?'确认换位':'确认替换';
 win.querySelector('.deckHint').textContent=!armed?(note||'点牌查看详情，拖到另一张牌上交换'):
  valid?exchangeLabel(list,source,focus):source>=8?'请选择要换下的出战牌':'选备选牌替换，选出战牌换位';
 updateCardDetail(win,list[focus]);
}
function updateCardDetail(win,id){
 const detail=win.querySelector('.cardDetail'),c=C[id];
 if(detail.dataset.card===String(id))return;
 detail.dataset.card=id;
 const stats=c.spell?`<div><b>范围</b> ${c.area}</div><div><b>落地</b> ${c.deploy} 秒</div>`:
 `<div><b>生命</b> ${c.hp}${c.num>1?' × '+c.num:''}</div><div><b>攻击</b> ${c.dmg} / ${c.gap}秒</div><div><b>目标</b> ${c.siege?'建筑':c.sky?'空中、地面':'地面'}</div>`;
 detail.innerHTML=`<div class="sample">${cardFace(id)}</div>
  <div class="detailText"><strong>${c.role}</strong><div class="stats">${stats}</div><p>${c.info}</p></div>`;
}
function pickSlot(s,i){
 const ed=decksOpen[s];if(!ed)return;
 // Viewing cards never changes the deck, even when previewing a replacement.
 ed.focus=i;ed.note='';
 if(ed.source>=8&&i>=8)ed.source=i;
 drawDeck(s);
}
function stageExchange(s,on){
 const ed=decksOpen[s];if(!ed||ed.tab)return;
 if(!on&&ed.source>=0)ed.focus=ed.source;
 ed.source=on?ed.focus:-1;ed.note='';drawDeck(s);
}
function exchangeCards(s,a,b){
 const ed=decksOpen[s];if(!ed||ed.tab||!canExchange(a,b))return;
 ed.undo={a,b,focus:ed.focus};
 ed.note=a<8&&b<8?'已换位 · '+exchangeLabel(ed.list,a,b):'已用'+exchangeLabel(ed.list,a,b);
 [ed.list[a],ed.list[b]]=[ed.list[b],ed.list[a]];
 ed.source=-1;ed.focus=b<8?b:a;
 sound.play('play',.76);drawDeck(s);
}
function undoExchange(s){
 const ed=decksOpen[s];if(!ed?.undo||ed.source>=0)return;
 const {a,b,focus}=ed.undo;
 [ed.list[a],ed.list[b]]=[ed.list[b],ed.list[a]];
 ed.focus=focus;ed.undo=null;ed.note='已撤销上一次换牌';drawDeck(s);
}
function preset(s,i){
 const ed=decksOpen[s];if(!ed)return;
 const deck=PRESETS[i][1];ed.list=deck.concat(ed.list.filter(id=>!deck.includes(id)));
 ed.source=-1;ed.focus=0;ed.undo=null;ed.note='';drawDeck(s);
}

