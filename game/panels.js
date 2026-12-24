
function panelShell(title,icon,inside){
 return `<section class="panel"><div class="panelHead"><h2>${ic(icon)}${title}</h2>${tool('close','关闭','cross')}</div>${inside}</section>`;
}
function switchRow(k,title){
 return `<div class="row">${title}<button role="switch" aria-label="${title}" aria-checked="${prefs[k]}" class="switch ${prefs[k]?'on':''}" data-do="pref" data-key="${k}"><i></i></button></div>`;
}
function setRow(k,title,list){
 return `<div class="row">${title}<div class="toggle">${list.map(([val,name])=>btn('pref',name,'',prefs[k]===val?'on':'',`data-key="${k}" data-val="${val}"`)).join('')}</div></div>`;
}
function openPanel(kind,s=seat>=0?seat:0){
 overlay=kind;overlaySide=s;
 let html='';
 if(kind==='settings'){
  html=panelShell('设置','set',switchRow('silent','全部静音')+switchRow('sound','对战音效')+(seat===1?'<div class="row"><span>背景音乐</span><small>由左屏播放</small></div>':switchRow('music','背景音乐'))+switchRow('frames','环境动效')+
   setRow('density','画质',[['low','流畅'],['auto','自动'],['high','高清']])+
   (seat<0&&phase==='menu'?setRow('layout','界面布局',[['auto','自动'],['normal','单屏'],['split','连屏']]):'')+
   `<p class="hintText">${seat>=0?'已连接局域网房间。画质和声音仅对当前屏幕生效。':'连屏布局把计时和操作控件分放在两侧，适合有中央接缝的超宽窗口。'} 设置自动保存在本机。</p>
    <div class="barbtn">${btn('full','切换全屏','full')}${btn('close','完成','tick','gold')}</div>`);
 }else if(kind==='link'){
  html=panelShell('双屏对战','screens',
    `<p class="panelText"><b>单个横屏窗口</b><br>直接点「开始对战」。超宽窗口会自动分成蓝红两侧，各点一次准备即可。也可在设置中选择连屏布局。</p>
    <p class="panelText"><b>两块独立屏幕</b><br>在电脑上运行双屏包里的启动程序，让电脑和两块屏幕连到同一个可信局域网。在两侧浏览器打开电脑显示的同一地址，分别选择蓝方左屏和红方右屏。</p>
    <p class="hintText">仅在驻车时游玩。两屏都需允许打开局域网页面并保持前台运行。若车机不支持，请使用同屏模式。</p>
    <div class="barbtn">${LAN?btn('choose','选择左右屏','screens','gold'):btn('settings','布局设置','set')}${btn('close','知道了','tick','gold')}</div>`);
 }else if(kind==='leaveMatch'){
  html=panelShell('结束本局','home',`<p class="panelText">双方都会回到大厅，本局不计入胜场。</p><div class="barbtn">${btn('close','继续暂停','back')}${btn('home','结束对战','home','plate danger')}</div>`);
 }else{
  const line=(icon,body)=>`<div class="helpRow"><div class="helpIcon">${icon}</div><div class="panelText">${body}</div></div>`;
  if(kind==='help2'){
   html=panelShell('战术与操作','book',
    line(ic('wind'),'<b>风桥护盾</b>　金色风桥每 25 秒上下切换。首次越过发光的桥，可获得相当于生命上限 20% 的护盾。')+
    line(ic('clock'),'<b>胜负规则</b>　2 分 30 秒内攻破主堡立即获胜，否则比摧毁的塔数。最后 45 秒双倍回能。平分加时 45 秒，先领先者胜。仍持平则比较存活塔的最低血量，再比塔伤。')+
    line(ic('usb'),'<b>键盘快捷出牌</b>　先选手牌，再按一路的按键。部队自动放到前线，法术瞄准该路敌群。')+
    `<p class="helpKeys">左侧　1 2 3 4 选牌　W / S 上下路　E 统领技<br>右侧　7 8 9 0 选牌　↑ / ↓ 上下路　O 统领技<br>空格暂停或继续　Esc 取消选牌或返回</p>
    <div class="barbtn">${btn('help','上一页','back')}${btn('close','知道了','tick','gold')}</div>`);
  }else{
   html=panelShell('怎么玩','book',
    line(ic('tower'),'<b>左蓝右红</b>　从上下两路进攻。击毁敌方炮塔后沿该路直取主堡。谁先摧毁主堡谁获胜。')+
    line(cardFace(1),'<b>召唤部队</b>　把手牌拖到己方场地，松手部署。也可点一下牌，再点本侧的落点。每张牌消耗对应的紫色能量，使用后抽入下一张。')+
    line(cardFace(3),'<b>法术瞄准</b>　选中法术后，本侧会展开完整战场。点图上的目标即可施法，无需伸手到另一侧。再点原牌取消。')+
    line(ic('wind'),'<b>统领技</b>　消耗 18 点能量后，点下方统领头像再选一路。可在卡组中选择加速、震击、减速或治疗。')+
    `<div class="barbtn">${btn('help2','战术与按键','book')}${btn('close','知道了','tick','gold')}</div>`);
  }
 }
 dialog.className=wide&&seat<0?(s===0?'anchorLeft':'anchorRight'):'';
 dialog.innerHTML=html;show(dialog,true);
}
function closePanel(){
 overlay='';dialog.innerHTML='';show(dialog,false);
}
function pauseGame(reason='对战已暂停'){
 if(phase!=='fight')return;
 if(seat>=0){send({op:'pause',id:match});return}
 phase='pause';pauseReason=reason;clearInput();renderCurtain();sound.update();
}
function resumeGame(){
 if(phase!=='pause')return;
 if(seat>=0){send({op:'resume',id:match});return}
 if(vw/vh<1.1)return;
 phase='fight';show(curtain,false);lastTick=performance.now();carry=0;sound.update();
}
function renderCurtain(){
 if(phase!=='pause'&&phase!=='end'){show(curtain,false);return}
 if(!game&&phase==='end')return;
 const paused=phase==='pause',single=seat>=0,ds=wide&&!single?[0,1]:[single?seat:0];
 curtain.innerHTML=ds.map(s=>{
  let content='';
  if(paused){
   const left=single&&!roomInfo.online[1-s],confirmed=single&&roomInfo.resume[s];
   const msg=network==='retry'&&single?'连接中断，正在重连':left?'等待对方重连':confirmed?'等对方确认后继续':pauseReason;
   content=`<div class="bigTitle">${ic('pause')}暂停</div>
     <p class="panelText">${msg||'对战已暂停'}</p>
     <div class="barbtn">${btn('help','玩法','book')}${btn('settings','设置','set')}</div>
     ${btn('resume',confirmed?'等待对方':'继续对战','play','major',confirmed||left?'disabled':'')}
     ${btn('leaveMatch','返回大厅','home','flat')}`;
  }else{
   const result=game.result;if(!result)return '';
   const winner=result.winner;
   let title=winner===-1?'平局':TITLE[winner]+'获胜';
   const a=game.p[0],b=game.p[1];
   const line=(name,x,y)=>`<div class="results"><b>${x}</b><span>${name}</span><b>${y}</b></div>`;
   const won=winner!==-1?winner:s;
   content=`<div class="winner ${won?'red':'blue'}"><div class="champ">${face(chief(won).id)}</div><h2>${title}</h2></div>
     <p class="reason">${result.reason}　·　${fmt(result.at)}</p>
     <div class="scoreline"><span>${a.score} ${ic('tower')}</span><em>对战结果</em><span>${ic('tower')} ${b.score}</span></div>
     <div class="resultBox">${line('对塔伤害',a.damage,b.damage)}${line('出牌次数',a.used,b.used)}${line('消灭单位',a.kills,b.kills)}${line('本次胜场',matchWins[0],matchWins[1])}</div>
     <div class="barbtn">${btn('home','大厅','home')}${btn('rematch',ready[s]?'取消准备':'再来一局','again','gold')}</div>
     ${single||wide?`<p class="hintText">${ready[1-s]?'对方已准备':ready[s]?'等待对方准备':'双方都准备后开局'}</p>`:''}`;
  }
  return `<div class="panel resultpanel ${ds.length>1?'halfPanel':''}" data-s="${s}">${content}</div>`;
 }).join('');
 show(curtain,true);
}

