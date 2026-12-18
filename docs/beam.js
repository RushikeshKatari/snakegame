// Systematic Cauchy erasure code. Reduce each incoming row against earlier pivots.
const exp = [1], log = [];
for (let i=1; i<255; i++) {
  const x = exp[i-1] << 1;
  exp.push(x>255 ? x^285 : x);
}
exp.forEach((x,i) => log[x]=i);
const mul = (x,y) => x && y ? exp[(log[x]+log[y])%255] : 0;
const inv = x => exp[(255-log[x])%255];
export const hex = bytes => Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');

function crc32(bytes) {
  let c = -1;
  for (const byte of bytes) {
    c ^= byte;
    for (let i=0;i<8;i++) c = (c>>>1) ^ ((c&1) ? 0xedb88320 : 0);
  }
  return (~c)>>>0;
}

function eliminate(row,pivot,i) {
  const factor = row[i];
  if (factor) for (let j=i;j<row.length;j++) row[j] ^= mul(factor,pivot[j]);
}

export class Receiver {
  constructor(meta) {
    this.meta=meta;
    this.rows=[];
    this.ids=new Set();
  }
  add(bytes) {
    const {size,k,n,sha256}=this.meta;
    const p=Uint8Array.from(bytes);
    const id=p[11];
    if (p.length!==size+16 || id>=n || this.ids.has(id) || this.ids.size>=k ||
        hex(p.subarray(0,11))!=='474231'+sha256.slice(0,16) ||
        crc32(p.subarray(0,-4))!==new DataView(p.buffer).getUint32(p.length-4)) return false;
    const row=new Uint8Array(k+size);
    if (id<k) row[id]=1;
    else for(let i=0;i<k;i++) row[i]=inv(id^i);
    row.set(p.subarray(12,-4),k);
    this.rows.forEach((pivot,i)=>eliminate(row,pivot,i));
    const i=row.findIndex(x=>x!==0);
    if (i<0 || i>=k) return false;
    const scale=inv(row[i]);
    for(let j=i;j<row.length;j++) row[j]=mul(row[j],scale);
    this.rows.forEach(other=>eliminate(other,row,i));
    this.rows[i]=row;
    this.ids.add(id);
    return true;
  }
  async finish() {
    const {size,k,bytes,sha256}=this.meta;
    if(this.ids.size!==k) throw Error('More codes needed');
    const all=new Uint8Array(k*size);
    this.rows.forEach((row,i)=>all.set(row.subarray(k),i*size));
    const file=all.slice(0,bytes);
    const hash=await crypto.subtle.digest('SHA-256',file);
    if(hex(new Uint8Array(hash))!==sha256) throw Error('Verification failed. Scan again.');
    return file;
  }
}

export function scan(ctx, video, receiver) {
  const w=video.videoWidth || video.width, h=video.videoHeight || video.height;
  const side=Math.min(w,h), half=side/2, dim=ctx.canvas.width;
  let hits=0;
  for(let i=0;i<4;i++) {
    const x=(w-side)/2+(i%2)*half, y=(h-side)/2+(i>>1)*half;
    ctx.drawImage(video,x,y,half,half,0,0,dim,dim);
    const result=jsQR(ctx.getImageData(0,0,dim,dim).data,dim,dim,{inversionAttempts:'dontInvert'});
    if(result && receiver.add(result.binaryData)) hits++;
  }
  return hits;
}
