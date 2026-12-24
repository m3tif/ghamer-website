/* أعمالنا في الرئيسية: كاروسيل 3D فيه مجموعتين (التصاميم / المواقع) بتتبدل من التبويبات.
   في المواقع: الشريحة اللي في النص صفحتها بتتصفح لوحدها. */
import { gsap, $, $$, reduce } from '../core';
import { bindTabs } from './workTabs';

export function initCarousel() {
  const root = $('#carousel');
  if (!root) return;
  const stages = $$<HTMLElement>('.carousel__stage', root);
  const dotsWrap = $('.carousel__ui .dots');
  const link = $<HTMLAnchorElement>('[data-works-link]');
  let slides: HTMLElement[] = [], dots: HTMLButtonElement[] = [], n = 0;
  let idx = 0, timer: number | undefined, hovering = false, visible = false;

  const scrollSite = (s: HTMLElement, on: boolean) => {
    const shot = s.querySelector<HTMLElement>('.slide__shot'), view = s.querySelector<HTMLElement>('.slide__view');
    if (!shot || !view) return;
    gsap.killTweensOf(shot);
    const shift = Math.max(0, shot.offsetHeight - view.offsetHeight);
    if (on && shift && !reduce) gsap.to(shot, { y: -shift, duration: shift / 120, delay: 0.8, ease: 'sine.inOut', repeat: -1, yoyo: true, repeatDelay: 1 });
    else gsap.to(shot, { y: 0, duration: 0.6, ease: 'expo.out' });
  };

  const layout = (instant?: boolean) => {
    const off = Math.min(root.clientWidth * 0.3, 470);
    slides.forEach((s, k) => {
      let rel = (k - idx + n) % n;
      if (rel > n / 2) rel -= n;
      const far = Math.abs(rel) > 1; // اللي ورا خالص يختفي (6 شرايح)
      gsap.to(s, { x: -rel * off, rotationY: rel * 32, scale: rel ? 0.7 : 1, opacity: rel ? (far ? 0 : 0.5) : 1, filter: rel ? 'brightness(.55)' : 'brightness(1)', zIndex: rel ? (far ? 0 : 1) : 3, duration: instant ? 0 : 0.9, ease: 'expo.out' });
      const was = s.classList.contains('is-current');
      s.classList.toggle('is-current', !rel);
      if (s.classList.contains('slide--site') && was !== !rel) scrollSite(s, !rel);
    });
    dots.forEach((d, k) => d.classList.toggle('is-active', k === idx));
  };
  const restart = () => { clearInterval(timer); if (reduce) return; timer = window.setInterval(() => { if (!hovering && visible) { idx = (idx + 1) % n; layout(); } }, 5200); };
  const go = (d: number) => { idx = (idx + d + n) % n; layout(); restart(); };

  const useSet = (id: string, animate: boolean) => {
    const stage = stages.find((s) => s.dataset.set === id) ?? stages[0];
    stages.forEach((s) => (s.hidden = s !== stage));
    slides.forEach((s) => s.classList.contains('slide--site') && scrollSite(s, false));
    slides = $$('.slide', stage); n = slides.length; idx = 0;
    slides.forEach((s) => s.classList.remove('is-current'));
    if (dotsWrap) {
      dotsWrap.innerHTML = slides.map((_, i) => `<button aria-label="العمل ${i + 1}"></button>`).join('');
      dots = $$<HTMLButtonElement>('button', dotsWrap);
      dots.forEach((d, k) => d.addEventListener('click', () => { idx = k; layout(); restart(); }));
    }
    gsap.set(slides, { xPercent: -50, yPercent: -50, transformPerspective: 1600 });
    layout(true);
    if (animate && !reduce) gsap.from(slides, { y: 80, opacity: 0, duration: 0.9, stagger: 0.07, ease: 'expo.out' });
    if (link) link.href = link.pathname.replace(/#.*$/, '') + (id === 'ui' ? '#ui' : '');
    restart();
  };

  const switchTo = (id: string) => {
    if (reduce) return useSet(id, false);
    gsap.to(slides, { y: 40, opacity: 0, duration: 0.3, stagger: 0.03, ease: 'power2.in', onComplete: () => useSet(id, true) });
  };
  const tabsEl = $<HTMLElement>('.wtabs[data-tabs="home"]');
  if (tabsEl) bindTabs(tabsEl, switchTo);

  $$('.carousel__ui .arrow').forEach((a) => a.addEventListener('click', () => go(a.dataset.dir === 'next' ? 1 : -1)));
  root.addEventListener('click', (e) => {
    const s = (e.target as HTMLElement).closest<HTMLElement>('.slide'); if (!s) return;
    const k = slides.indexOf(s); if (k >= 0 && k !== idx) { idx = k; layout(); restart(); }
  });
  root.addEventListener('pointerenter', () => (hovering = true));
  root.addEventListener('pointerleave', () => (hovering = false));
  let sx: number | null = null;
  root.addEventListener('pointerdown', (e) => (sx = e.clientX));
  addEventListener('pointerup', (e) => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); });
  // يتحرك تلقائياً بس لما يكون ظاهر على الشاشة
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(root);

  useSet('designs', false);
  if (!reduce) gsap.from(slides, { y: 90, opacity: 0, duration: 1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: root, start: 'top 82%' } });
  addEventListener('resize', () => layout(true));
}
