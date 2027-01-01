'use strict';
const fs=require("fs"),path=require("path");
const base=path.resolve(__dirname,'..'),src=path.join(base,'game'),out=path.join(base,'release'),assets=path.join(__dirname,'assets');
const read=f=>fs.readFileSync(path.join(src,f),'utf8').trim();
fs.mkdirSync(out,{recursive:true});
const bundle={};
for(const k of fs.readdirSync(assets).filter(k=>/\.(webp|mp3)$/.test(k)).sort()){
 let mime=k.endsWith('.mp3')?'audio/mpeg':'image/webp';
 bundle[k]='data:'+mime+';base64,'+fs.readFileSync(path.join(assets,k)).toString("base64");
}
function render(legacy=false){
const pieces=['common.js','layout.js','lobby.js','panels.js','hud.js','visual.js','controls.js',legacy?'room.js':'screens.js','scene.js','app.js'];
const js=pieces.map(read).join('\n\n');
new Function(js);
const html=read('template.html')
 .replace('/*STYLE*/',()=>read('style.css'))
 .replace('/*RULES*/',()=>read('engine.js'))
 .replace('/*GAME*/',()=>js)
 .replace('/*ASSETS*/{}',()=>JSON.stringify(bundle));
return legacy?html:html.replace('</head>',()=>'<script>\n'+read('controller.js')+'\n</script>\n</head>');
}

function withSelector(html,selector){
 if(!fs.existsSync(selector))return html;
 const shell=fs.readFileSync(selector,'utf8');
 if(!shell.includes('data-entry="'))return html;
 const encoded=JSON.stringify(html).replace(/</g,'\\u003c');
 const payload='<script type="application/json" id="n5-payload">'+encoded+'</script>';
 return shell.replace('data-entry=','data-packed data-entry=').replace('</body>',()=>payload+'\n</body>');
}
const html=render();
fs.writeFileSync(path.join(out,'game.html'),render(true));
fs.writeFileSync(path.join(out,'index.html'),withSelector(html,path.join(base,'docs/index.html')));
for(const f of ['server.cjs','engine.js'])fs.copyFileSync(path.join(src,f),path.join(out,f));
fs.cpSync(path.join(base,'vendor/ws'),path.join(out,'node_modules/ws'),{recursive:true});
if(process.argv.includes('--pages')){
 fs.mkdirSync(path.join(base,'docs'),{recursive:true});
 fs.writeFileSync(path.join(base,'docs/run.html'),html);
}
console.log("Game file",Math.round(Buffer.byteLength(html)/1024),'KiB');

