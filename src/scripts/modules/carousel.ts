/* أعمالنا: كاروسيل 3D */
import { gsap, $, $$, reduce } from '../core';

export function initCarousel() {
  const root = $('#carousel');
  if (!root) return;
  const slides = $$('.slide', root);
  const dots = $$('.dots button');
  const n = slides.length;
  let idx = 0, timer: number | undefined, hovering = false, visible = false;
  gsap.set(slides, { xPercent: -50, yPercent: -50, transformPerspective: 1600 });
  const layout = (instant?: boolean) => {
    const off = Math.min(root.clientWidth * 0.3, 470);
    slides.forEach((s, k) => {
      let rel = (k - idx + n) % n;
      if (rel > n / 2) rel -= n;
      gsap.to(s, { x: -rel * off, rotationY: rel * 32, scale: rel ? 0.7 : 1, opacity: rel ? 0.5 : 1, filter: rel ? 'brightness(.55)' : 'brightness(1)', zIndex: rel ? 1 : 3, duration: instant ? 0 : 0.9, ease: 'expo.out' });
    });
    dots.forEach((d, k) => d.classList.toggle('is-active', k === idx));
  };
  const restart = () => { clearInterval(timer); if (reduce) return; timer = window.setInterval(() => { if (!hovering && visible) { idx = (idx + 1) % n; layout(); } }, 4800); };
  const go = (d: number) => { idx = (idx + d + n) % n; layout(); restart(); };
  $$('.carousel__ui .arrow').forEach((a) => a.addEventListener('click', () => go(a.dataset.dir === 'next' ? 1 : -1)));
  dots.forEach((d, k) => d.addEventListener('click', () => { idx = k; layout(); restart(); }));
  slides.forEach((s, k) => s.addEventListener('click', () => { if (k !== idx) { idx = k; layout(); restart(); } }));
  root.addEventListener('pointerenter', () => (hovering = true));
  root.addEventListener('pointerleave', () => (hovering = false));
  let sx: number | null = null;
  root.addEventListener('pointerdown', (e) => (sx = e.clientX));
  addEventListener('pointerup', (e) => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); });
  // يتحرك تلقائياً بس لما يكون ظاهر على الشاشة
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(root);
  layout(true);
  restart();
  if (!reduce) gsap.from(slides, { y: 90, opacity: 0, duration: 1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: root, start: 'top 82%' } });
  addEventListener('resize', () => layout(true));
}
