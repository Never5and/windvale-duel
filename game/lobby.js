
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
 // Use the first visible station on a shared display or this window's own team on LAN.
 lobby.querySelector('.menubar').insertAdjacentHTML('afterbegin','<div class="creator-id" role="img" aria-label="抖音、小红书、视频号、理想社区同名账号，拉少年下水"><svg viewBox="0 0 384 384" aria-hidden="true" focusable="false"><title>抖音</title><rect width="384" height="384" rx="92.16" fill="#111217"/><g transform="translate(64 47)"><path fill="#FF004F" d="M189.720224,104.421475 C208.398189,117.766281 231.279538,125.618095 255.992548,125.618095 L255.992548,78.0872726 C251.315611,78.0882654 246.650588,77.6008156 242.074913,76.6318726 L242.074913,114.045382 C217.363889,114.045382 194.485518,106.193568 175.80259,92.8497541 L175.80259,189.846306 C175.80259,238.368905 136.447224,277.701437 87.902784,277.701437 C69.7897057,277.701437 52.9543216,272.228299 38.9691786,262.841664 C54.9309256,279.153859 77.1908018,289.273158 101.81744,289.273158 C150.364858,289.273158 189.72221,249.940626 189.72221,201.416041 L189.72221,104.421475 L189.720224,104.421475 Z M206.889179,56.4687254 C197.343701,46.0456391 191.076347,32.5757434 189.720224,17.6842019 L189.720224,11.5707278 L176.531282,11.5707278 C179.851103,30.497877 191.174632,46.6681056 206.889179,56.4687254 L206.889179,56.4687254 Z M69.6735517,225.606854 C64.3403943,218.617757 61.4583846,210.068027 61.4712906,201.277053 C61.4712906,179.084685 79.472186,161.090739 101.680438,161.090739 C105.819294,161.089747 109.933331,161.723134 113.877603,162.974023 L113.877603,114.380938 C109.268175,113.749536 104.616057,113.481488 99.9659254,113.579773 L99.9659254,151.402303 C96.0186741,150.151413 91.9026521,149.516041 87.7628035,149.520012 C65.5545513,149.520012 47.5546487,167.511972 47.5546487,189.707318 C47.5546487,205.401018 56.552118,218.98806 69.6735517,225.606854 Z"/><path fill="#fff" d="M175.80259,92.8487613 C194.485518,106.192575 217.363889,114.044389 242.074913,114.044389 L242.074913,76.6308799 C228.281375,73.6942679 216.070311,66.4897401 206.889179,56.4687254 C191.173639,46.6671128 179.851103,30.4968842 176.531282,11.5707278 L141.8876,11.5707278 L141.8876,201.414056 C141.809172,223.545865 123.839052,241.466346 101.678453,241.466346 C88.6195635,241.466346 77.0180599,235.24466 69.6705734,225.606854 C56.5501325,218.98806 47.5526631,205.400025 47.5526631,189.708311 C47.5526631,167.51495 65.5525657,149.521004 87.760818,149.521004 C92.0158278,149.521004 96.1169583,150.183182 99.9639399,151.403295 L99.9639399,113.580765 C52.272289,114.565593 13.9166419,153.513923 13.9166419,201.415048 C13.9166419,225.326893 23.4680767,247.004014 38.9701714,262.842657 C52.9553144,272.228299 69.7906985,277.70243 87.9037768,277.70243 C136.449209,277.70243 175.803582,238.367912 175.803582,189.846306 L175.803582,92.8487613 L175.80259,92.8487613 Z"/><path fill="#00F2EA" d="M242.074913,76.6308799 L242.074913,66.5145593 C229.636505,66.5334219 217.442318,63.0517795 206.889179,56.4677326 C216.231139,66.6902795 228.532545,73.7389425 242.074913,76.6308799 Z M176.531282,11.5707278 C176.214589,9.76190185 175.971361,7.9411627 175.80259,6.11347418 L175.80259,0 L127.968973,0 L127.968973,189.845313 C127.89253,211.974144 109.923403,229.894625 87.760818,229.894625 C81.2542071,229.894625 75.1109499,228.350869 69.6705734,225.607847 C77.0180599,235.24466 88.6195635,241.465353 101.678453,241.465353 C123.837066,241.465353 141.810164,223.546857 141.8876,201.415048 L141.8876,11.5707278 L176.531282,11.5707278 Z M99.9659254,113.580765 L99.9659254,102.811203 C95.9690357,102.265179 91.9393845,101.991175 87.9047695,101.99315 C39.3553659,101.99315 0,141.326686 0,189.845313 C0,220.263769 15.4673478,247.071522 38.9711641,262.840672 C23.4690694,247.003021 13.9176347,225.324907 13.9176347,201.414056 C13.9176347,153.513923 52.272289,114.565593 99.9659254,113.580765 Z"/></g></svg><svg viewBox="0 0 28 28" aria-hidden="true" focusable="false"><title>小红书</title><rect width="28" height="28" rx="6.72" fill="#ff2442"/><g transform="translate(2 2)"><path fill="#fff" d="M22.405 9.879c.002.016.01.02.07.019h.725a.797.797 0 0 0 .78-.972.794.794 0 0 0-.884-.618.795.795 0 0 0-.692.794c0 .101-.002.666.001.777zm-11.509 4.808c-.203.001-1.353.004-1.685.003a2.528 2.528 0 0 1-.766-.126.025.025 0 0 0-.03.014L7.7 16.127a.025.025 0 0 0 .01.032c.111.06.336.124.495.124.66.01 1.32.002 1.981 0 .01 0 .02-.006.023-.015l.712-1.545a.025.025 0 0 0-.024-.036zM.477 9.91c-.071 0-.076.002-.076.01a.834.834 0 0 0-.01.08c-.027.397-.038.495-.234 3.06-.012.24-.034.389-.135.607-.026.057-.033.042.003.112.046.092.681 1.523.787 1.74.008.015.011.02.017.02.008 0 .033-.026.047-.044.147-.187.268-.391.371-.606.306-.635.44-1.325.486-1.706.014-.11.021-.22.03-.33l.204-2.616.022-.293c.003-.029 0-.033-.03-.034zm7.203 3.757a1.427 1.427 0 0 1-.135-.607c-.004-.084-.031-.39-.235-3.06a.443.443 0 0 0-.01-.082c-.004-.011-.052-.008-.076-.008h-1.48c-.03.001-.034.005-.03.034l.021.293c.076.982.153 1.964.233 2.946.05.4.186 1.085.487 1.706.103.215.223.419.37.606.015.018.037.051.048.049.02-.003.742-1.642.804-1.765.036-.07.03-.055.003-.112zm3.861-.913h-.872a.126.126 0 0 1-.116-.178l1.178-2.625a.025.025 0 0 0-.023-.035l-1.318-.003a.148.148 0 0 1-.135-.21l.876-1.954a.025.025 0 0 0-.023-.035h-1.56c-.01 0-.02.006-.024.015l-.926 2.068c-.085.169-.314.634-.399.938a.534.534 0 0 0-.02.191.46.46 0 0 0 .23.378.981.981 0 0 0 .46.119h.59c.041 0-.688 1.482-.834 1.972a.53.53 0 0 0-.023.172.465.465 0 0 0 .23.398c.15.092.342.12.475.12l1.66-.001c.01 0 .02-.006.023-.015l.575-1.28a.025.025 0 0 0-.024-.035zm-6.93-4.937H3.1a.032.032 0 0 0-.034.033c0 1.048-.01 2.795-.01 6.829 0 .288-.269.262-.28.262h-.74c-.04.001-.044.004-.04.047.001.037.465 1.064.555 1.263.01.02.03.033.051.033.157.003.767.009.938-.014.153-.02.3-.06.438-.132.3-.156.49-.419.595-.765.052-.172.075-.353.075-.533.002-2.33 0-4.66-.007-6.991a.032.032 0 0 0-.032-.032zm11.784 6.896c0-.014-.01-.021-.024-.022h-1.465c-.048-.001-.049-.002-.05-.049v-4.66c0-.072-.005-.07.07-.07h.863c.08 0 .075.004.075-.074V8.393c0-.082.006-.076-.08-.076h-3.5c-.064 0-.075-.006-.075.073v1.445c0 .083-.006.077.08.077h.854c.075 0 .07-.004.07.07v4.624c0 .095.008.084-.085.084-.37 0-1.11-.002-1.304 0-.048.001-.06.03-.06.03l-.697 1.519s-.014.025-.008.036c.006.01.013.008.058.008 1.748.003 3.495.002 5.243.002.03-.001.034-.006.035-.033v-1.539zm4.177-3.43c0 .013-.007.023-.02.024-.346.006-.692.004-1.037.004-.014-.002-.022-.01-.022-.024-.005-.434-.007-.869-.01-1.303 0-.072-.006-.071.07-.07l.733-.003c.041 0 .081.002.12.015.093.025.16.107.165.204.006.431.002 1.153.001 1.153zm2.67.244a1.953 1.953 0 0 0-.883-.222h-.18c-.04-.001-.04-.003-.042-.04V10.21c0-.132-.007-.263-.025-.394a1.823 1.823 0 0 0-.153-.53 1.533 1.533 0 0 0-.677-.71 2.167 2.167 0 0 0-1-.258c-.153-.003-.567 0-.72 0-.07 0-.068.004-.068-.065V7.76c0-.031-.01-.041-.046-.039H17.93s-.016 0-.023.007c-.006.006-.008.012-.008.023v.546c-.008.036-.057.015-.082.022h-.95c-.022.002-.028.008-.03.032v1.481c0 .09-.004.082.082.082h.913c.082 0 .072.128.072.128V11.19s.003.117-.06.117h-1.482c-.068 0-.06.082-.06.082v1.445s-.01.068.064.068h1.457c.082 0 .076-.006.076.079v3.225c0 .088-.007.081.082.081h1.43c.09 0 .082.007.082-.08v-3.27c0-.029.006-.035.033-.035l2.323-.003c.098 0 .191.02.28.061a.46.46 0 0 1 .274.407c.008.395.003.79.003 1.185 0 .259-.107.367-.33.367h-1.218c-.023.002-.029.008-.028.033.184.437.374.871.57 1.303a.045.045 0 0 0 .04.026c.17.005.34.002.51.003.15-.002.517.004.666-.01a2.03 2.03 0 0 0 .408-.075c.59-.18.975-.698.976-1.313v-1.981c0-.128-.01-.254-.034-.38 0 .078-.029-.641-.724-.998z"/></g></svg><svg viewBox="0 0 28 28" aria-hidden="true" focusable="false"><title>视频号</title><rect width="28" height="28" rx="6.72" fill="#fff"/><g transform="translate(2 2)" stroke="#fa8612" stroke-width=".75" stroke-linejoin="round"><path fill="#fa8612" d="M19.1937 3.18117C20.3555 2.71123 21.3487 3.16205 21.8663 4.45774C23.2592 7.94366 19.9988 21.1333 17.4407 21.1333C16.6131 21.1333 15.7836 20.4447 14.8173 19.2068C14.3818 18.6489 13.9272 17.9838 13.4597 17.2333C13.0858 16.6328 12.7182 16.0015 12.3651 15.3626L12.0001 14.6901L11.9825 14.722C11.5257 15.5772 11.0385 16.4327 10.5399 17.2333C10.0725 17.9838 9.61783 18.6489 9.18231 19.2068C8.21598 20.4447 7.38653 21.1333 6.55888 21.1333C4.00086 21.1333 0.740407 7.94366 2.13327 4.45778C2.6509 3.16204 3.64414 2.71123 4.80589 3.18117C5.6482 3.5219 6.57782 4.3366 7.61665 5.55703C8.23486 6.28331 8.88155 7.14336 9.54718 8.11022C10.2842 9.18072 11.0062 10.3255 11.6841 11.4699L12.0002 12.0085L12.3156 11.4699C12.8578 10.5544 13.4284 9.63861 14.0123 8.76083L14.4524 8.11022C15.1181 7.14336 15.7648 6.28331 16.383 5.55703C17.4218 4.3366 18.3514 3.5219 19.1937 3.18117ZM4.32415 4.35258C3.83357 4.15413 3.58079 4.26886 3.31915 4.92382C2.86195 6.06804 3.05394 8.9514 3.73172 12.1871L3.89027 12.9114L4.06441 13.6438C4.91993 17.1047 6.15077 19.8682 6.55888 19.8682C6.83822 19.8682 7.44795 19.362 8.17369 18.4323C8.57863 17.9136 9.00904 17.284 9.45462 16.5685C9.8163 15.9877 10.1733 15.3745 10.5167 14.7531L10.9319 13.9859L11.2802 13.315L10.916 12.6774L10.5842 12.1107C9.91996 10.9892 9.21275 9.86797 8.49374 8.82358C7.85084 7.88975 7.22921 7.06302 6.64196 6.37311C5.72617 5.29724 4.92611 4.59608 4.32415 4.35258ZM20.6804 4.92377C20.4188 4.26886 20.1661 4.15413 19.6755 4.35258C19.0735 4.59608 18.2735 5.29724 17.3577 6.37311C16.7704 7.06302 16.1488 7.88975 15.5059 8.82358C14.9307 9.6591 14.363 10.5438 13.8189 11.4384L13.2452 12.3998L12.7184 13.315L12.8991 13.6647L13.1443 14.1298C13.5889 14.9621 14.0628 15.7941 14.545 16.5685C14.9906 17.284 15.421 17.9136 15.8259 18.4323C16.5517 19.362 17.1614 19.8682 17.4407 19.8682C17.8488 19.8682 19.0797 17.1047 19.9352 13.6438L20.1094 12.9114C20.9137 9.3881 21.1715 6.1528 20.6804 4.92377Z"/></g></svg><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" aria-hidden="true" focusable="false" style="overflow:hidden;border-radius:24%"><title>理想社区</title><image width="128" height="128" style="clip-path:inset(0 round 24%)" href="data:image/png;base64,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"/></svg><span class="creator-name">拉少年下水</span></div>');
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

