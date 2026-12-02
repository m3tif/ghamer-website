/* سلايدر الخدمات: أسهم + سحب بالماوس + سحب باللمس */
import { gsap, $, $$, reduce } from '../core';

export function initServices() {
  const t = $('#svcTrack');
  if (!t) return;
  const cards = $$('.svc-card', t);
  const step = () => cards[0].getBoundingClientRect().width + 18;
  $$('.svc-arrow').forEach((b) => b.addEventListener('click', () => t.scrollBy({ left: b.dataset.dir === 'next' ? -step() : step(), behavior: 'smooth' })));
  let down = false, sx = 0, sl = 0, moved = 0;
  t.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = t.scrollLeft; });
  addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - sx;
    if (Math.abs(dx) > 4) t.classList.add('is-dragging');
    moved = Math.abs(dx);
    t.scrollLeft = sl - dx;
  });
  addEventListener('pointerup', () => { if (!down) return; down = false; t.classList.remove('is-dragging'); });
  t.addEventListener('click', (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);
  if (reduce) return;
  gsap.set(cards, { opacity: 0, y: 24 });
  const io = new IntersectionObserver((ents) => {
    if (!ents.some((e) => e.isIntersecting)) return;
    io.disconnect();
    gsap.to(cards, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.05, clearProps: 'transform' });
  }, { threshold: 0.15 });
  io.observe(t);
}
