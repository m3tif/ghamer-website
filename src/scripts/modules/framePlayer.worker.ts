/* مشغّل فيديو خفيف للموبايل — بيشتغل في Worker (مسار لوحده) عشان ما ياخدش من سلاسة حركة الصفحة.
   بيفك H.264 بكارت الشاشة (WebCodecs) ويرسم على canvas. بيتنادى من heroVideo.ts
   ليه مش <video>؟ الآيفون في توفير البطارية بيمنعه يشتغل لوحده.
   الملف بيتعمل بـ scripts/pack-hero.py */
interface Head { w: number; h: number; fps: number; codec: string; desc: string; sizes: number[]; keys: number[] }
const AHEAD = 5; // فريمات مجهزة مقدماً

const raf_ = (f: (t: number) => void) => ('requestAnimationFrame' in self ? requestAnimationFrame(f) : (setTimeout(() => f(performance.now()), 16) as unknown as number));
const caf_ = (id: number) => ('cancelAnimationFrame' in self ? cancelAnimationFrame(id) : clearTimeout(id));

async function createFramePlayer(canvas: OffscreenCanvas, url: string) {
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error('hero fetch');
  const reader = res.body.getReader();
  let buf = new Uint8Array(0);
  let eof = false;
  const pull = async () => {
    const { done, value } = await reader.read();
    if (done) { eof = true; return; }
    const n = new Uint8Array(buf.length + value.length);
    n.set(buf); n.set(value, buf.length); buf = n;
  };
  while (!eof && buf.length < 4) await pull();
  const hl = new DataView(buf.buffer, buf.byteOffset).getUint32(0);
  while (!eof && buf.length < 4 + hl) await pull();
  const head: Head = JSON.parse(new TextDecoder().decode(buf.subarray(4, 4 + hl)));
  buf = buf.slice(4 + hl);

  const config: VideoDecoderConfig = {
    codec: head.codec, codedWidth: head.w, codedHeight: head.h, optimizeForLatency: true,
    description: Uint8Array.from(atob(head.desc), (c) => c.charCodeAt(0)),
  };
  if (!(await VideoDecoder.isConfigSupported(config)).supported) { reader.cancel(); throw new Error('codec'); }

  const total = head.sizes.length;
  const keys = new Set(head.keys);
  const chunks: Uint8Array[] = [];
  const frames: VideoFrame[] = [];
  const step = 1e6 / head.fps;
  const ctx = canvas.getContext('2d', { alpha: false }) as OffscreenCanvasRenderingContext2D;
  canvas.width = head.w; canvas.height = head.h;

  let decoder: VideoDecoder;
  let next = 0; // رقم الفريم الجاي للفك (بيزيد على طول مع التكرار)
  let running = false, raf = 0, last = 0, pos = 0, drawn = -1, errors = 0;
  let onFirst!: () => void, onFail!: (e: unknown) => void;
  const first = new Promise<void>((ok, no) => { onFirst = ok; onFail = no; });

  const index = (f: VideoFrame) => Math.round(f.timestamp / step);
  const draw = (f: VideoFrame) => { ctx.drawImage(f, 0, 0, head.w, head.h); drawn = index(f); f.close(); };
  const open = () => {
    decoder = new VideoDecoder({
      output: (f) => {
        if (drawn < 0) { pos = index(f); draw(f); onFirst(); } else frames.push(f);
        feed();
      },
      // المتصفح ممكن يقفل المشغّل لما الصفحة تروح للخلفية: نفتحه من جديد من أقرب نقطة
      error: (e) => { if (++errors > 5) { running = false; onFail(e); return; } frames.splice(0).forEach((f) => f.close()); if (running) reopen(); },
    });
    decoder.configure(config);
  };
  const reopen = () => {
    next = drawn + 1;
    while (!keys.has(next % total)) next++;
    pos = next;
    open(); feed();
  };
  function feed() {
    while (decoder.state === 'configured' && decoder.decodeQueueSize + frames.length < AHEAD) {
      const k = next % total;
      const data = chunks[k];
      if (!data) return;
      decoder.decode(new EncodedVideoChunk({ type: keys.has(k) ? 'key' : 'delta', timestamp: Math.round(next * step), data }));
      next++;
    }
  }
  const tick = (now: number) => {
    if (!running) return;
    raf = raf_(tick);
    const dt = Math.min(now - last, 100); last = now;
    pos += (dt / 1000) * head.fps;
    const want = Math.floor(pos + 0.25); // هامش عشان ما يحصلش تكرار/نط فريم مع شاشات 30 و60
    let f: VideoFrame | undefined;
    while (frames.length && index(frames[0]) <= want) { f?.close(); f = frames.shift(); }
    if (f) draw(f);
    // التحميل أو الفك متأخر: نستنى بدل ما ننط
    if (!frames.length && want > drawn + 1) pos = drawn + 1;
    feed();
  };

  open();
  (async () => {
    let k = 0, off = 0;
    while (k < total) {
      while (k < total && buf.length - off >= head.sizes[k]) { chunks[k] = buf.slice(off, off + head.sizes[k]); off += head.sizes[k]; k++; }
      buf = buf.slice(off); off = 0;
      feed();
      if (eof) break;
      await pull();
    }
  })().catch(onFail);

  return {
    first,
    play() {
      if (running) return;
      running = true; last = performance.now();
      if (decoder.state === 'closed') reopen();
      raf = raf_(tick);
    },
    pause() { running = false; caf_(raf); },
    destroy() { running = false; caf_(raf); reader.cancel().catch(() => {}); frames.splice(0).forEach((f) => f.close()); if (decoder.state !== 'closed') decoder.close(); },
  };
}

let player: Awaited<ReturnType<typeof createFramePlayer>> | undefined;
let want = false;
self.onmessage = async ({ data }: MessageEvent) => {
  if (data.canvas) {
    try {
      player = await createFramePlayer(data.canvas, data.url);
      if (want) player.play();
      await player.first;
      self.postMessage('first');
    } catch { self.postMessage('fail'); }
    return;
  }
  want = data.play;
  want ? player?.play() : player?.pause();
};
