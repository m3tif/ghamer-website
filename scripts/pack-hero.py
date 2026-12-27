"""يحوّل mp4 (H.264 من غير B-frames) لملف hero.bin اللي بيقراه src/scripts/modules/framePlayer.worker.ts
   python3 scripts/pack-hero.py in.mp4 public/intro/hero-m.bin
   in.mp4: ffmpeg -i src.mp4 -an -vf scale=1120:-2 -c:v libx264 -profile:v main -bf 0 -g 60 -crf 23 in.mp4"""
import sys, json, base64, struct, subprocess
src, out = sys.argv[1:3]
data = open(src, 'rb').read()
p = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_packets', '-show_streams', '-of', 'json', src]))
st = p['streams'][0]
i = data.index(b'avcC')
desc = data[i + 4:i - 4 + struct.unpack('>I', data[i - 4:i])[0]]
n, d = map(int, st['r_frame_rate'].split('/'))
pk = p['packets']
head = json.dumps({'w': st['width'], 'h': st['height'], 'fps': n / d, 'codec': 'avc1.' + desc[1:4].hex(), 'desc': base64.b64encode(desc).decode(),
                   'sizes': [int(x['size']) for x in pk], 'keys': [k for k, x in enumerate(pk) if 'K' in x['flags']]}, separators=(',', ':')).encode()
with open(out, 'wb') as f:
    f.write(struct.pack('>I', len(head)) + head)
    for x in pk:
        o = int(x['pos']); f.write(data[o:o + int(x['size'])])
print(out, len(pk), 'frames', st['width'], st['height'])
