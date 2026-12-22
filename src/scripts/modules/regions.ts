/* خريطة المناطق:
   - الخريطة تطلع مرة واحدة لما توصلها، والدبابيس تقوم
   - الماوس على دولة (أو على اسمها) = تنوّر هي واسمها
   - لو مفيش ماوس عليها، دولة بتنوّر بالدور كل 1.6 ثانية (بس والسكشن ظاهر)
   كل الحركة opacity/transform = خفيفة */
import { gsap, $, $$, finePointer } from '../core';
import { hitGrid } from '../../data/regionsHit';

// فك ضغط شبكة الدول (RLE) مرة واحدة
function decodeGrid() {
  const cells = new Uint8Array(hitGrid.w * hitGrid.h);
  let i = 0;
  for (const run of hitGrid.rle.split(',')) {
    const code = +run[0], n = +run.slice(1);
    cells.fill(code, i, i + n); i += n;
  }
  return cells;
}

export function initRegions() {
  const wrap = $<HTMLElement>('.rg-wrap');
  if (!wrap) return;
  const pins = $$<HTMLElement>('.rg-pin', wrap);
  const codes = pins.map((p) => p.dataset.c!);
  const parts = new Map(codes.map((c) => [c, $$(`[data-c="${c}"]`, wrap)]));
  let active = '';
  const light = (c: string) => {
    if (c === active) return;
    if (active) parts.get(active)?.forEach((el) => el.classList.remove('is-hot'));
    active = c;
    if (c) parts.get(c)?.forEach((el) => el.classList.add('is-hot'));
  };

  gsap.timeline({ scrollTrigger: { trigger: wrap, start: 'top 75%', once: true }, defaults: { ease: 'expo.out' } })
    .from($$('.rg-img', wrap), { y: 60, opacity: 0, duration: 1.2 })
    .from($$('.rg-pin__stick', wrap), { scaleY: 0, stagger: 0.07, duration: 0.7, ease: 'power3.out' }, '-=0.6')
    .from($$('.rg-label', wrap), { y: 10, opacity: 0, stagger: 0.07, duration: 0.6, clearProps: 'opacity,transform' }, '<0.25');

  // الحركة: طفو هادي دايماً + ميلان مع الماوس — كله transform واحد على عنصر واحد (طبقة GPU) = خفيف
  const tilt = $<HTMLElement>('.rg-tilt', wrap)!;
  const m = { ix: 3, iy: -5, y: 0, mx: 0, my: 0 };
  const float = gsap.timeline({ repeat: -1, yoyo: true, paused: true, defaults: { ease: 'sine.inOut', duration: 4 } })
    .to(m, { ix: -2, iy: 5, y: -14 });
  const tx = gsap.quickTo(m, 'my', { duration: 0.9, ease: 'power3' });
  const ty = gsap.quickTo(m, 'mx', { duration: 0.9, ease: 'power3' });
  const render = () => {
    tilt.style.transform = `translate3d(0,${m.y.toFixed(2)}px,0) rotateX(${(m.ix + m.mx).toFixed(2)}deg) rotateY(${(m.iy + m.my).toFixed(2)}deg)`;
  };
  if (finePointer) {
    wrap.addEventListener('pointermove', (e) => {
      const r = wrap.getBoundingClientRect();
      tx(((e.clientX - r.left) / r.width - 0.5) * 12);
      ty(((e.clientY - r.top) / r.height - 0.5) * -10);
    }, { passive: true });
  }

  // الدور التلقائي
  let timer = 0, i = 0, visible = false, pointing = false;
  const cycle = () => light(codes[i++ % codes.length]);
  const run = () => { clearInterval(timer); if (visible && !pointing) timer = window.setInterval(cycle, 1600); };
  gsap.timeline({ scrollTrigger: { trigger: wrap, start: 'top bottom', end: 'bottom top', onToggle: (s) => { visible = s.isActive; run(); if (visible) { float.play(); gsap.ticker.add(render); } else { float.pause(); gsap.ticker.remove(render); } } } });

  // الماوس / اللمس
  const cells = decodeGrid();
  const codeAt = (e: PointerEvent) => {
    const pin = (e.target as HTMLElement).closest<HTMLElement>('.rg-pin');
    if (pin) return pin.dataset.c!;
    const r = wrap.getBoundingClientRect();
    const gx = Math.floor((e.clientX - r.left) / r.width * hitGrid.w);
    const gy = Math.floor((e.clientY - r.top) / r.height * hitGrid.h);
    if (gx < 0 || gy < 0 || gx >= hitGrid.w || gy >= hitGrid.h) return '';
    const k = cells[gy * hitGrid.w + gx];
    return k ? hitGrid.codes[k - 1] : '';
  };
  const onMove = (e: PointerEvent) => {
    const c = codeAt(e);
    wrap.classList.toggle('is-pointing', !!c);
    if (c) { pointing = true; clearInterval(timer); light(c); }
    else if (pointing) { pointing = false; light(''); run(); }
  };
  wrap.addEventListener('pointermove', onMove, { passive: true });
  wrap.addEventListener('pointerdown', onMove, { passive: true });
  wrap.addEventListener('pointerleave', () => { tx(0); ty(0); pointing = false; wrap.classList.remove('is-pointing'); light(''); run(); });
}
