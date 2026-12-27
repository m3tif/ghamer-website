/* فيديو الهيرو في الرئيسية: يشتغل لوحده ويتعاد، ويقف لما يبعد عن الشاشة.
   - الكمبيوتر: <video> عادي بيشتغل من أول ما الصفحة تفتح.
   - الموبايل: framePlayer.worker.ts على canvas (الآيفون في توفير البطارية بيمنع <video> يشتغل لوحده).
   - لو التشغيل ممنوع ومفيش WebCodecs (أجهزة قديمة): نسخة WebP متحركة.
   - لو "تقليل الحركة" مفعّل: صورة ثابتة، ويشتغل لو الزائر ضغط على الفيديو. */
import { $, reduce } from '../core';

const canPlayFrames = () => 'VideoDecoder' in window && 'OffscreenCanvas' in window && 'transferControlToOffscreen' in HTMLCanvasElement.prototype;

// سرعة الشاشة الفعلية: توفير البطارية في الآيفون بينزّلها لـ 30، فنشغّل نسخة 30 فريم بدل 60
const isSlowScreen = () => new Promise<boolean>((ok) => {
  const t: number[] = [];
  const tick = (n: number) => {
    t.push(n);
    if (t.length < 12) { requestAnimationFrame(tick); return; }
    const d = t.slice(1).map((x, i) => x - t[i]).sort((a, b) => a - b);
    ok(d[5] > 25);
  };
  requestAnimationFrame(tick);
  setTimeout(() => ok(true), 1000);
});

// حركة فتح الإطار بدأت (intro.ts)
let heroOpen = false;
function onHero(fn: () => void) {
  if (heroOpen) { fn(); return; }
  const go = () => { heroOpen = true; fn(); };
  addEventListener('ghamer:hero', go, { once: true });
  setTimeout(go, 6000); // احتياطي
}

export function initHeroVideo() {
  const canvas = $<HTMLCanvasElement>('.hero__canvas');
  if (canvas && !reduce && matchMedia('(max-width: 800px)').matches && canPlayFrames()) initCanvas(canvas).catch(initNative);
  else initNative();
}

async function initCanvas(canvas: HTMLCanvasElement) {
  const card = canvas.parentElement!;
  card.classList.add('use-canvas');
  let visible = true;
  let sync = () => {};
  onHero(() => sync());
  const src = ((await isSlowScreen()) ? canvas.dataset.srcLow : canvas.dataset.src)!;
  const worker = new Worker(new URL('./framePlayer.worker.ts', import.meta.url), { type: 'module' });
  sync = () => worker.postMessage({ play: heroOpen && visible && !document.hidden });
  try {
    await new Promise<void>((ok, no) => {
      worker.onmessage = (e) => (e.data === 'first' ? ok() : no(new Error(e.data)));
      worker.onerror = no;
      setTimeout(() => no(new Error('timeout')), 12000);
      const off = canvas.transferControlToOffscreen();
      worker.postMessage({ canvas: off, url: new URL(src, location.href).href }, [off]);
      sync();
    });
  } catch (e) { worker.terminate(); card.classList.remove('use-canvas'); sync = () => {}; throw e; }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(card);
  document.addEventListener('visibilitychange', () => sync());
  sync();
}

function initNative() {
  const v = $<HTMLVideoElement>('.hero__video');
  const still = $<HTMLImageElement>('.hero__still');
  const loop = $<HTMLImageElement>('.hero__loop');
  if (!v || !still || !loop) return;
  const small = matchMedia('(max-width: 800px)').matches || (navigator as any).connection?.saveData;
  // شاشات اللابتوب العادية تاخد نسخة 1440 (أخف في الفك)، والشاشات الكبيرة/Retina تاخد 1080p
  const wide = innerWidth * devicePixelRatio > 1700;
  const source = (small ? v.dataset.srcSm : wide ? v.dataset.srcLg : v.dataset.srcMd)!;
  let visible = false;
  let allowed = !reduce;
  let motion = false; // شغالين بالنسخة المتحركة بدل الفيديو

  v.muted = true;
  if (reduce) still.src = still.dataset.poster!;
  else { v.src = source; v.preload = 'auto'; }

  // المتصفح رفض الفيديو: نبدّل للنسخة المتحركة على جزئين عشان تبدأ فوراً:
  // motion-a (أول 5 ثواني، خفيف) يشتغل مرة، وتحته motion-b (من الثانية 5 ويلف على طول) يكمّل بعده.
  const useMotion = () => {
    if (motion) return;
    motion = true;
    v.pause();
    v.removeAttribute('src');
    v.load();
    const get = (src: string) => new Promise<void>((ok, no) => {
      const im = new Image();
      im.onload = () => ok();
      im.onerror = no;
      im.src = src;
    });
    const a = still.dataset.motion!, b = loop.dataset.motion!;
    get(a).then(() => {
      still.src = a;
      const end = new Promise((r) => setTimeout(r, 5000));
      return Promise.all([get(b), end]);
    }).then(() => {
      loop.onload = () => requestAnimationFrame(() => requestAnimationFrame(() => still.classList.add('is-cut')));
      loop.src = b;
    }).catch(() => {});
  };
  const denied = (e: any) => { if (e?.name === 'NotAllowedError') useMotion(); };
  const play = () => {
    if (!allowed || !visible || document.hidden || motion || !v.paused) return;
    if (!v.src) v.src = source;
    v.play().then(() => { if (reduce) still.classList.add('is-cut'); }).catch(denied);
  };

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? play() : v.pause(); }, { threshold: 0.05 }).observe(v);
  document.addEventListener('visibilitychange', () => (document.hidden ? v.pause() : play()));
  addEventListener('pageshow', play);
  if (reduce) v.parentElement!.addEventListener('click', () => { allowed = true; play(); });
}
