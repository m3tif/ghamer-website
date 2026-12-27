/* فيديو الهيرو في الرئيسية: يشتغل لوحده ويتعاد، نسخة أصغر للموبايل، ويقف لما يبعد عن الشاشة.
   1) حركة فتح الإطار تتم على صورة ثابتة (أول لقطة في الفيديو)، وبعدها الفيديو يكمّل منها.
   2) الآيفون في وضع توفير البطارية بيمنع أي فيديو يشتغل لوحده، فنشغّل مكانه نسخة WebP متحركة من نفس الفيديو (الصور المتحركة مش ممنوعة).
      (ده للأجهزة القديمة بس — الموبايلات الحديثة بتشتغل بـ framePlayer.worker.ts: أخف وأنعم ومش محتاج إذن تشغيل)
   3) لو "تقليل الحركة" مفعّل تفضل الصورة الثابتة، ويشتغل لو الزائر ضغط على الفيديو. */
import { $, reduce } from '../core';

const canPlayFrames = () => 'VideoDecoder' in window && 'OffscreenCanvas' in window && 'transferControlToOffscreen' in HTMLCanvasElement.prototype;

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
  let visible = true;
  let sync = () => {};
  onHero(() => sync());
  const worker = new Worker(new URL('./framePlayer.worker.ts', import.meta.url), { type: 'module' });
  sync = () => worker.postMessage({ play: heroOpen && visible && !document.hidden });
  try {
    await new Promise<void>((ok, no) => {
      worker.onmessage = (e) => (e.data === 'first' ? ok() : no(new Error(e.data)));
      worker.onerror = no;
      setTimeout(() => no(new Error('timeout')), 12000);
      const off = canvas.transferControlToOffscreen();
      worker.postMessage({ canvas: off, url: new URL(canvas.dataset.src!, location.href).href }, [off]);
      sync();
    });
  } catch (e) { worker.terminate(); sync = () => {}; throw e; }
  canvas.classList.add('is-on');
  $('.hero__still')?.classList.add('is-cut');
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(canvas.parentElement!);
  document.addEventListener('visibilitychange', () => sync());
  sync();
}

function initNative() {
  const v = $<HTMLVideoElement>('.hero__video');
  const still = $<HTMLImageElement>('.hero__still');
  const loop = $<HTMLImageElement>('.hero__loop');
  if (!v || !still || !loop) return;
  const small = matchMedia('(max-width: 800px)').matches || (navigator as any).connection?.saveData;
  let visible = false;
  let allowed = !reduce;
  let ready = reduce; // الفيديو يستنى حركة فتح الإطار تخلص
  let started = false; // الفيديو بدأ فعلاً (مش مجرد تجهيز)
  let motion = false; // شغالين بالنسخة المتحركة بدل الفيديو

  const load = () => {
    if (v.src) return;
    v.muted = true;
    v.defaultMuted = true;
    v.preload = 'auto';
    v.src = (small ? v.dataset.srcSm : v.dataset.srcLg)!;
  };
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
  const show = () => { if (started && !motion) still.classList.add('is-off'); };

  const play = () => {
    if (!ready || !allowed || !visible || document.hidden || motion) return;
    started = true;
    if (!v.paused) { show(); return; }
    load();
    v.play().then(show).catch(denied);
  };

  v.addEventListener('playing', show);
  onHero(() => { ready = true; play(); });

  // تجهيز من أول ما الصفحة تفتح: نشغّل ونوقف عند أول لقطة، فيبقى جاهز أول ما الإطار يفتح.
  // ولو التشغيل ممنوع نعرف من بدري ونحمّل النسخة المتحركة أثناء حركة الفتح.
  if (!reduce) {
    load();
    v.play().then(() => { if (started) { show(); return; } v.pause(); if (v.currentTime > 0.2) v.currentTime = 0; }).catch(denied);
  }

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) play(); else if (started) v.pause(); }, { threshold: 0.05 }).observe(v);
  document.addEventListener('visibilitychange', () => (document.hidden ? v.pause() : play()));
  addEventListener('pageshow', play);
  ['touchend', 'click', 'keydown'].forEach((t) => addEventListener(t, play, { passive: true }));
  if (reduce) v.parentElement!.addEventListener('click', () => { allowed = true; play(); });
}
