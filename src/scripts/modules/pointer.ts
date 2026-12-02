/* تأثيرات الماوس (ديسكتوب فقط): ضوء يتبع الماوس، أزرار مغناطيسية، إضاءة الفوتر */
import { gsap, $, $$, finePointer, reduce } from '../core';

export function initPointer() {
  if (!finePointer || reduce) return;
  const cl = $('.cursor-light');
  if (cl) {
    const xTo = gsap.quickTo(cl, 'x', { duration: 0.8, ease: 'power3' });
    const yTo = gsap.quickTo(cl, 'y', { duration: 0.8, ease: 'power3' });
    addEventListener('pointermove', (e) => { xTo(e.clientX); yTo(e.clientY); cl.style.opacity = '1'; }, { passive: true });
  }
  $$('.btn, .arrow').forEach((b) => {
    if (b.closest('.nav__drop, .mmenu')) return;
    const mx = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3' });
    const my = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      mx((e.clientX - r.left - r.width / 2) * 0.25); my((e.clientY - r.top - r.height / 2) * 0.35);
    });
    b.addEventListener('pointerleave', () => { mx(0); my(0); });
  });
  const fb = $('#footerBox');
  fb?.addEventListener('pointermove', (e) => {
    const r = fb.getBoundingClientRect();
    fb.style.setProperty('--mx', e.clientX - r.left + 'px');
    fb.style.setProperty('--my', e.clientY - r.top + 'px');
  });
}
