/* شاشة التحميل: اللوجو يظهر وبعدين الشرائط تطلع لفوق — أول زيارة في الجلسة بس */
import { gsap, $, $$ } from '../core';

export function initLoader(onDone: () => void) {
  const root = document.documentElement;
  const el = $('#loader');
  if (!el || !root.classList.contains('show-loader')) { onDone(); return; }
  try { sessionStorage.setItem('ghamer-loaded', '1'); } catch {}
  const done = () => { root.classList.remove('show-loader'); gsap.set(el, { clearProps: 'all' }); };
  gsap.timeline({ onComplete: done })
    .from('.loader__logo', { opacity: 0, scale: 0.85, duration: 0.5, ease: 'expo.out' })
    .to('.loader__logo', { opacity: 0, y: -24, duration: 0.35, ease: 'power2.in' }, '+=0.2')
    .add(onDone, '-=0.1')
    .to($$('.loader__strips span'), { yPercent: -100, stagger: 0.06, duration: 0.65, ease: 'expo.inOut' }, '<');
}
