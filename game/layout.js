
function resize(){
 const wasWide=wide,oldW=vw;
 vw=window.innerWidth;vh=window.innerHeight;
 ratio=vw/vh;
 wide=seat>=0||prefs.layout==='split'||(prefs.layout==='auto'&&ratio>2.52);
 pw=seat>=0?vw:vw/2;
 viewW=pw*2;x0=seat===1?pw:0;
 const ui=Math.min(vh/720,vw/1152);
 const ultra=viewW/vh>2.6;
 const foot=Math.round(Math.min(vh*.26,Math.max(vh*.203,pw*.275)));
 viewH=bh=vh-foot;
 bw=vw;px=viewW/W;py=bh/H;
 unitScale=Math.min(px*1.09,py*1.16,Math.sqrt(px*py));
 const root=app.style;
 const u=Math.min(pw/648,vh/720);
 let deckScale=Math.min(foot/181,pw/(ultra?1015:640));
 Object.entries({'--ui':ui,'--w':vw/100,'--h':vh/100,'--board':bh,'--desk':foot,'--half':pw,'--unit':u,'--ds':deckScale}).forEach(([key,v])=>root.setProperty(key,v+'px'));
 app.classList.toggle('wide',wide);
 app.classList.toggle('one',seat>=0);
 app.classList.toggle('ultra',ultra);
 app.classList.toggle('motionOff',!prefs.frames);
 const panorama=$('.landscape');
 panorama.style.width=viewW+'px';panorama.style.height=bh+'px';panorama.style.left=-x0+'px';
 terrain.style.width=viewW+'px';terrain.style.height=bh+'px';terrain.style.left=-x0+'px';
 const maxpx=window.N5Display.low?1120000:prefs.density==='low'?1750000:prefs.density==='high'?8300000:4300000;
 pixel=window.N5Display.best&&prefs.density==='high'?window.N5Display.density():Math.max(.35,Math.min(window.N5Display.density(undefined,true)||1,2.5,Math.sqrt(maxpx/(bw*bh))));
 canvas.width=Math.round(bw*pixel);canvas.height=Math.round(bh*pixel);
 ctx.setTransform(canvas.width/bw,0,0,canvas.height/bh,0,0);
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality=window.N5Display.best?'high':'medium';
 if(loaded){
  if((wasWide!==wide||oldW!==vw)&&phase==='menu')menu();
  if(game&&(wasWide!==wide||oldW!==vw)){makeHUD();if(phase==='pause'||phase==='end')renderCurtain()}
  if(phase==='fight'&&ratio<1.1)pauseGame('屏幕方向发生变化');
 }
 needsUI=true;
}
function layoutSide(e){
 const node=e.closest('[data-s]');
 return node?Number(node.dataset.s):Math.max(0,seat);
}
function full(){
 const el=document.documentElement;
 try{
  const p=document.fullscreenElement||document.webkitFullscreenElement?
   (document.exitFullscreen||document.webkitExitFullscreen).call(document):
   (el.requestFullscreen||el.webkitRequestFullscreen).call(el);
  if(p&&p.catch)p.catch(()=>toast('浏览器未允许全屏，请使用浏览器的全屏按钮'));
 }catch(e){toast('此浏览器不支持网页全屏')}
}
window.addEventListener('resize',resize,{passive:true});
document.addEventListener('fullscreenchange',()=>{resize();if(phase==='menu')menu()});

