const path=require('path'),fs=require('fs'),{pathToFileURL}=require('url');
const {chromium}=require(process.env.PW_PATH||'playwright-core');
const file=path.resolve(__dirname,'../release/game.html');
const url=pathToFileURL(file).href;
const dir=path.resolve(__dirname,'shots');fs.mkdirSync(dir,{recursive:true});
const shot=(page,name,opts={})=>page.screenshot({path:path.join(dir,name+'.png'),animations:'disabled',...opts});
async function start(){return await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',
 args:['--disable-background-networking','--disable-component-update','--no-first-run','--disable-extensions','--disable-sync','--disable-default-apps','--disable-search-engine-choice-screen','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--mute-audio']})}
function logs(page,logs=[]){page.on('pageerror',e=>{logs.push(e.message);console.log('Page Error',e.stack?.slice(0,360))});page.on('console',m=>{if(m.type()==='error'){logs.push(m.text().slice(0,220));console.log(m.type(),m.text().slice(0,220))}});return logs}
function patched(source,script){
 let html=source||fs.readFileSync(file,'utf8');
 const at=html.lastIndexOf('})();');
 return html.slice(0,at)+'\n'+script+'\n'+html.slice(at);
}
module.exports={file,url,dir,shot,start,logs,patched};

