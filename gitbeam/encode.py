"""Generate a four-lane GitBeam stream and a trusted receiver manifest."""
import hashlib, json, math, sys, zlib
from pathlib import Path
from PIL import Image
import zxingcpp as zx

root = Path(__file__).resolve().parents[1]
data = Path(sys.argv[1]).read_bytes()
size = 384
k = math.ceil(len(data)/size)
n = 4 * math.ceil(1.6*k/4)
if not 1 <= k <= n <= 256:
    raise ValueError("Expected a nonempty file up to 60 KiB")
digest = hashlib.sha256(data).digest()
chunks = [data[i:i+size].ljust(size,b'\0') for i in range(0,len(data),size)]

# Cauchy parity rows over GF(256), primitive polynomial 0x11d.
exp = [1]
for _ in range(254):
    x = exp[-1] << 1
    exp.append(x ^ 285 if x > 255 else x)
log = {x:i for i,x in enumerate(exp)}
def parity(i):
    result = 0
    for j,chunk in enumerate(chunks):
        table = bytes([0]+[exp[(log[x]-log[i^j])%255] for x in range(1,256)])
        result ^= int.from_bytes(chunk.translate(table),'big')
    return result.to_bytes(size,'big')

tiles = []
for i in range(n):
    packet = b'GB1' + digest[:8] + bytes([i]) + (chunks[i] if i < k else parity(i))
    packet += zlib.crc32(packet).to_bytes(4,'big')
    qr = zx.write_barcode(zx.BarcodeFormat.QRCode, packet, quiet_zone=5, ec_level=2)
    tile = Image.frombytes('L',qr.shape,bytes(qr)).convert('1')
    tiles.append(tile.resize((tile.width*4,tile.height*4),Image.Resampling.NEAREST))
w = tiles[0].width
frames = []
for i in range(0,n,4):
    frame = Image.new('1',(2*w,2*w),1)
    for j in range(4):
        frame.paste(tiles[i+j],(j%2*w,j//2*w))
    frames.append(frame)
frames[0].save(root/'assets/snake.gif',save_all=True,append_images=frames[1:],
               duration=200,loop=0,optimize=False)
meta = dict(name='Snake.apk',bytes=len(data),sha256=digest.hex(),size=size,k=k,n=n)
(root/'docs/manifest.json').write_text(json.dumps(meta,indent=2)+'\n')
print(meta,frames[0].size)
