/* خريطة المناطق 3D:
   - مع السكرول: الخريطة تقوم من مسطحة لمايلة والدول تتجسّم والدبابيس تطلع (--t من 0 لـ 1)
   - مع الماوس: ميلان خفيف (--px/--py)
   - دولة "تنوّر" بالدور كل 1.6 ثانية */
import { gsap, $, $$, finePointer } from '../core';

export function initRegions() {
  const scene = $<HTMLElement>('.rg-scene');
  if (!scene) return;
  const codes = [...new Set($$<HTMLElement>('.rg-pin', scene).map((p) => p.dataset.c!))];
  const byCode = (c: string) => $$(`[data-c="${c}"]`, scene);

  // التجسيم مربوط بالسكرول
  const st = { t: 0 };
  const apply = () => scene.style.setProperty('--t', st.t.toFixed(3));
  apply();
  gsap.to(st, {
    t: 1, ease: 'power2.out', onUpdate: apply,
    scrollTrigger: { trigger: scene, start: 'top 90%', end: 'top 25%', scrub: 0.6 },
  });

  // ميلان مع الماوس
  if (finePointer) {
    const tilt = { px: 0, py: 0 };
    const set = () => { scene.style.setProperty('--px', tilt.px.toFixed(2)); scene.style.setProperty('--py', tilt.py.toFixed(2)); };
    const qx = gsap.quickTo(tilt, 'px', { duration: 1.2, ease: 'power3', onUpdate: set });
    const qy = gsap.quickTo(tilt, 'py', { duration: 1.2, ease: 'power3', onUpdate: set });
    scene.addEventListener('pointermove', (e) => {
      const r = scene.getBoundingClientRect();
      qx(((e.clientX - r.left) / r.width - 0.5) * 10);
      qy(((e.clientY - r.top) / r.height - 0.5) * -8);
    }, { passive: true });
    scene.addEventListener('pointerleave', () => { qx(0); qy(0); });
  }

  // دولة تنوّر بالدور (بس والسكشن ظاهر)
  let timer = 0, i = 0;
  const clear = () => $$('.is-hot', scene).forEach((el) => el.classList.remove('is-hot'));
  const cycle = () => { clear(); byCode(codes[i++ % codes.length]).forEach((el) => el.classList.add('is-hot')); };
  gsap.timeline({
    scrollTrigger: {
      trigger: scene, start: 'top 80%', end: 'bottom top',
      onToggle: (s) => { clearInterval(timer); if (s.isActive) { cycle(); timer = window.setInterval(cycle, 1600); } else clear(); },
    },
  });
}
