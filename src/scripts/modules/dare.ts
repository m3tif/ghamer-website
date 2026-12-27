/* سكشن "كم تقدر تغامر؟": سحب السهم (0 ← 1) يحرّك تايملاين GSAP واحد:
   48 لقطة حقيقية للحذاء على canvas + لون الاستوديو + سطر الإعلان.
   اللقطات بتتحمّل بس لما الزائر يقرّب من السكشن. */
import { gsap, ScrollTrigger, $, $$, finePointer, reduce } from '../core';

const N = 48;
const NAMES = ['عادي', 'جريء', 'مبدع', 'غامر'];

export function initDare() {
  const card = $('[data-dare]');
  if (!card) return;
  const track = $('.dare__track', card)!, knob = $('.dare__knob', card)!, shoe = $('.dare__shoe', card)!;
  const canvas = $<HTMLCanvasElement>('canvas', shoe)!, ctx = canvas.getContext('2d')!;
  const ads = $$('.dare__ad', card), lvs = $$('.dare__lv', card);
  const small = innerWidth <= 900;
  if (small) { canvas.width = 720; canvas.height = 540; }

  /* ---------- اللقطات ---------- */
  const frames: (ImageBitmap | HTMLImageElement | undefined)[] = [];
  let shown = -1;
  const paint = (p: number) => {
    const want = Math.round(p * (N - 1));
    let best = -1;
    for (let d = 0; d < N && best < 0; d++) best = frames[want - d] ? want - d : frames[want + d] ? want + d : -1;
    if (best < 0 || best === shown) return;
    shown = best;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(frames[best]!, 0, 0, canvas.width, canvas.height);
    shoe.classList.add('is-live');
  };
  const load = async () => {
    // كل 8، بعدها كل 4، وبعدين الباقي: يبقى فيه حركة من بدري
    const order = [...new Set([8, 4, 2, 1].flatMap((s) => Array.from({ length: N }, (_, i) => i).filter((i) => i % s === 0 || i === N - 1)))];
    const next = async (): Promise<void> => {
      const i = order.shift();
      if (i === undefined) return;
      try {
        const r = await fetch(`${canvas.dataset.base ?? '/dare/'}${small ? 'm' : 'd'}/${String(i).padStart(2, '0')}.webp`);
        if (r.ok) { frames[i] = await createImageBitmap(await r.blob()); shown = -1; paint(st.p); }
      } catch { /* اللقطة الناقصة بتتعوّض بأقرب واحدة */ }
      return next();
    };
    await Promise.all([next(), next(), next(), next()]);
  };

  /* ---------- التايملاين ---------- */
  const st = { p: 0 };
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
  tl.fromTo(card, { '--c1': '#e9e7e4', '--c2': '#c4c0bb' }, { '--c1': '#a32242', '--c2': '#5e1024', duration: 1 }, 0)
    .to(card, { '--c1': '#d5304f', '--c2': '#8d1935', duration: 1 }, 1)
    .to(card, { '--c1': '#f0486a', '--c2': '#a81d3e', duration: 1 }, 2)
    .fromTo(card, { '--ink': '#33191f' }, { '--ink': '#ffffff', duration: 0.35 }, 0.4)
    .fromTo(shoe, { scale: 1, yPercent: 0 }, { scale: 1.06, yPercent: small ? 0 : 8, duration: 2 }, 0)
    .to(shoe, { scale: small ? 1.2 : 1.32, yPercent: small ? 2 : 1, duration: 1, ease: 'power2.in' }, 2);
  ads.forEach((ad, i) => {
    const words = $$('span', ad);
    if (i) {
      tl.fromTo(ad, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12 }, i - 0.45)
        .fromTo(words, { yPercent: 60, scale: 0.86 }, { yPercent: 0, scale: 1, duration: 0.42, stagger: 0.05, ease: 'power3.out' }, i - 0.45);
    } else gsap.set(ad, { autoAlpha: 1 });
    if (i < 3) tl.to(words, { yPercent: -50, duration: 0.3, stagger: 0.03, ease: 'power2.in' }, i + 0.2).to(ad, { autoAlpha: 0, duration: 0.14 }, i + 0.38);
  });

  let level = -1;
  const setX = gsap.quickSetter(knob, 'x', 'px');
  const PAD = 30;
  const render = () => {
    const p = gsap.utils.clamp(0, 1, st.p);
    tl.progress(p);
    paint(p);
    card.style.setProperty('--p', p.toFixed(4));
    setX(track.clientWidth - PAD - p * (track.clientWidth - PAD * 2));
    gsap.set(knob, { rotation: (1 - p) * -26, scale: 1 + p * 0.22 });
    const n = Math.round(p * 3);
    if (n !== level) {
      level = n;
      lvs.forEach((b, i) => b.classList.toggle('is-on', i === n));
      card.classList.toggle('is-hot', n > 1);
      knob.setAttribute('aria-valuetext', NAMES[n]);
    }
    knob.setAttribute('aria-valuenow', String(Math.round(p * 100)));
  };

  /* ---------- التحكم ---------- */
  let target = 0, used = false, hit = false;
  const go = (v: number, duration = 0.55, ease = 'power3.out') => {
    target = gsap.utils.clamp(0, 1, v);
    if (reduce) { st.p = target; render(); return; }
    gsap.to(st, { p: target, duration, ease, overwrite: true, onUpdate: () => {
      render();
      if (st.p > 0.985 && !hit) { hit = true; gsap.fromTo('.dare__clip', { x: -7 }, { x: 0, duration: 0.6, ease: 'elastic.out(1.4,.22)', clearProps: 'transform' }); }
      if (st.p < 0.8) hit = false;
    } });
  };
  const use = () => { used = true; track.classList.add('is-used'); };
  const at = (e: PointerEvent) => { const b = track.getBoundingClientRect(); return (b.right - PAD - e.clientX) / (b.width - PAD * 2); };
  let drag = false;
  track.addEventListener('pointerdown', (e) => {
    const lv = (e.target as Element).closest<HTMLElement>('.dare__lv');
    use();
    if (lv) { go(+lv.dataset.lv! / 3, 1.1, 'power2.inOut'); return; }
    drag = true; track.setPointerCapture(e.pointerId); track.classList.add('is-drag'); go(at(e));
  });
  track.addEventListener('pointermove', (e) => { if (drag) go(at(e), 0.35); });
  const up = () => {
    if (!drag) return;
    drag = false; track.classList.remove('is-drag');
    const near = Math.round(target * 3) / 3;
    if (Math.abs(near - target) < 0.08) go(near, 0.6);
  };
  track.addEventListener('pointerup', up);
  track.addEventListener('pointercancel', up);
  knob.addEventListener('keydown', (e) => {
    const step = ({ ArrowLeft: 0.06, ArrowUp: 0.06, ArrowRight: -0.06, ArrowDown: -0.06, PageUp: 1 / 3, PageDown: -1 / 3, Home: -1, End: 1 } as Record<string, number>)[e.key];
    if (step === undefined) return;
    e.preventDefault(); use(); go(target + step);
  });

  /* ---------- حركة خفيفة مع الماوس ---------- */
  if (finePointer && !reduce) {
    const inner = $$('img, canvas', shoe);
    const qx = gsap.quickTo(inner, 'x', { duration: 0.9, ease: 'power3' }), qy = gsap.quickTo(inner, 'y', { duration: 0.9, ease: 'power3' });
    card.addEventListener('pointermove', (e) => {
      const b = card.getBoundingClientRect();
      qx(((e.clientX - b.left) / b.width - 0.5) * 34 * (0.3 + st.p)); qy(((e.clientY - b.top) / b.height - 0.5) * 20 * (0.3 + st.p));
    });
    card.addEventListener('pointerleave', () => { qx(0); qy(0); });
  }

  render();
  addEventListener('resize', render);
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); load(); } }, { rootMargin: '900px 0px' }).observe(card);
  // تلميح: السهم يتحرك لوحده مرة أول ما السكشن يبان
  if (!reduce) ScrollTrigger.create({ trigger: card, start: 'top 45%', once: true, onEnter: () => {
    if (used) return;
    go(0.34, 1.1, 'power2.inOut');
    gsap.delayedCall(1.7, () => { if (!used) go(0, 1, 'power2.inOut'); });
  } });
}
