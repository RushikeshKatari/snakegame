import {Receiver,scan} from './beam.js';
const $=id=>document.getElementById(id);
const video=document.querySelector('video'), bar=document.querySelector('progress');
const start=$('start'), save=$('save');
const canvas=document.createElement('canvas');
canvas.width=canvas.height=384;
const ctx=canvas.getContext('2d',{willReadFrequently:true});
let receiver,stream,job,lastHit,meta;

async function prepare() {
  try {
    await navigator.serviceWorker.register('./sw.js');
    await navigator.serviceWorker.ready;
    $('offline').textContent='● Offline ready';
  } catch {
    $('offline').textContent='Offline cache unavailable';
  }
}
prepare();

function stop(message) {
  clearTimeout(job);
  stream?.getTracks().forEach(t=>t.stop());
  stream=null;
  video.srcObject=null;
  $('placeholder').hidden=false;
  $('status').textContent=message;
  start.textContent='Resume scan';
  start.disabled=false;
}
function progress() {
  const got=receiver.ids.size;
  bar.value=got;
  $('count').textContent=got+' / '+meta.k+' codes';
  $('percent').textContent=Math.floor(100*got/meta.k)+'%';
}
async function read() {
  if(!stream) return;
  try {
    if(video.readyState>=2 && scan(ctx,video,receiver)) {
      progress();
      lastHit=Date.now();
      $('hint').textContent='Keep the grid centered. Repeated codes are skipped automatically.';
    }
    if(receiver.ids.size===meta.k) {
      stop('Checking file…');
      start.disabled=true;
      const bytes=await receiver.finish();
      save.href=URL.createObjectURL(new Blob([bytes],{type:'application/vnd.android.package-archive'}));
      save.download=meta.name;
      save.hidden=false;
      start.hidden=true;
      $('status').textContent='SHA-256 verified';
      $('hint').textContent='Snake is ready. Save the APK on your Android device.';
      return;
    }
    if(Date.now()-lastHit>4000) $('hint').textContent='Enlarge the GIF and center its cross in the preview. Keep all four codes visible.';
    job=setTimeout(read,30);
  } catch(error) {
    stop('Scan stopped');
    $('hint').textContent=error.message;
    receiver=new Receiver(meta);
    progress();
  }
}
start.onclick=async()=>{
  if(stream) {stop('Paused');return;}
  start.disabled=true;
  try {
    stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{
      facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}
    }});
    video.srcObject=stream;
    await video.play();
    if(!stream) return;
    $('placeholder').hidden=true;
    start.disabled=false;
    start.textContent='Pause scan';
    lastHit=Date.now();
    read();
  } catch {
    stop('Camera unavailable');
    $('hint').textContent='Allow camera access in your browser settings, then try again in Chrome on Android.';
  }
};
document.addEventListener('visibilitychange',()=>{if(document.hidden && stream) stop('Paused');});
try {
  meta=await (await fetch('./manifest.json')).json();
  receiver=new Receiver(meta);
  bar.max=meta.k;
  $('size').textContent=(meta.bytes/1024).toFixed(1)+' KiB';
  progress();
  start.disabled=false;
} catch {
  $('hint').textContent='Reconnect and reload to prepare the scanner.';
}
