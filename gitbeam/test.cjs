// Run with Playwright and Chrome, passing the scanner URL as the argument.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const gif=fs.readFileSync(path.join(__dirname,'../assets/snake.gif')).toString('base64');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try {
 const context=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true});
 const p=await context.newPage();
 p.on('pageerror',console.error);
 p.on('console',m=>console.log(m.text()));
 await p.goto(process.argv[2]);
 await p.waitForFunction(()=>document.querySelector('#offline').textContent.includes('Offline ready'),null,{timeout:15000});
 await context.setOffline(true);
 await p.reload();
 await p.waitForSelector('#start:enabled');
 await p.evaluate(async gif=>{
   const decoder=new ImageDecoder({type:'image/gif',data:Uint8Array.from(atob(gif),c=>c.charCodeAt(0))});
   await decoder.tracks.ready;
   const frames=[];
   for(let i=0;i<decoder.tracks.selectedTrack.frameCount;i++)
     frames.push((await decoder.decode({frameIndex:i})).image);
   const start=performance.now();
   const canvas=document.createElement('canvas');
   canvas.width=1280;canvas.height=720;
   const ctx=canvas.getContext('2d');
   setInterval(()=>{
     ctx.fillStyle='white';ctx.fillRect(0,0,1280,720);
     ctx.drawImage(frames[Math.floor((performance.now()-start)/200)%frames.length],330,50,620,620);
     // Drop an entire quadrant to force parity recovery.
     ctx.fillRect(330,50,310,310);
   },33);
   navigator.mediaDevices.getUserMedia=async()=>canvas.captureStream(30);
 },gif);
 await p.click('#start');
 for(let i=0;i<12;i++){
   await p.waitForTimeout(1000);
   console.log(await p.locator('#count').textContent());
   if(await p.isVisible('#save')) break;
 }
 assert.equal(await p.isVisible('#save'),true);
 const [download]=await Promise.all([p.waitForEvent('download'),p.click('#save')]);
 assert.equal(download.suggestedFilename(),'Snake.apk');
 const bytes=fs.readFileSync(await download.path());
 const hash=require('node:crypto').createHash('sha256').update(bytes).digest('hex');
 assert.equal(hash,require('../docs/manifest.json').sha256);
 console.log('Verified offline download',bytes.length,hash);
 } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
