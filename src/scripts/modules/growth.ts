/* "شريك نمو": النص في النص، والسهم يكبر لين يغطي الشاشة (بدون إجبار السكرول على خطوات) */
import { gsap, ScrollTrigger, $, $$ } from '../core';

export function initGrowth() {
  const pin = $('.growth__pin'), zoom = $('.growth__zoom');
  if (!pin || !zoom) return;
  gsap.timeline({ scrollTrigger: { trigger: '.growth', start: 'top 70%' } })
    .from($$('.growth__title .w'), { yPercent: 70, opacity: 0, stagger: 0.06, duration: 0.9, ease: 'expo.out' })
    .from('.growth__icon-wrap', { scale: 0, rotation: -90, opacity: 0, duration: 0.8, ease: 'back.out(1.7)' }, '-=0.5')
    .from('.growth__text-in', { y: 24, opacity: 0, duration: 0.8, ease: 'expo.out' }, '-=0.5');

  // الجوال: قسم عادي بدون تثبيت/زووم (أوضح وأخف)
  if (!matchMedia('(min-width: 901px)').matches) return;
  let S = 8, dx = 0, dy = 0, drop = 800;
  const measure = () => {
    const wrap = zoom.parentElement!;
    const prev = zoom.style.transform, prevW = wrap.style.transform;
    zoom.style.transform = 'none'; wrap.style.transform = 'none';
    const r = zoom.getBoundingClientRect(), p = pin.getBoundingClientRect();
    zoom.style.transform = prev; wrap.style.transform = prevW;
    if (!r.width) return;
    const vw = pin.clientWidth, vh = pin.clientHeight;
    dx = vw / 2 - (r.left - p.left + r.width / 2);
    dy = vh / 2 - (r.top - p.top + r.height / 2);
    S = (Math.min(vw, vh) * 0.46) / r.width;
    drop = vh / 2 + (r.height * S) / 2 + 80;
  };
  const g = { p: 0 }, d = { p: 0 }, rr = { p: 0 };
  const paint = () => {
    zoom.style.transform = `translate3d(${dx * g.p}px, ${dy * g.p + drop * d.p}px, 0) scale(${1 + (S - 1) * g.p}) rotate(${135 * rr.p}deg)`;
  };
  measure();
  ScrollTrigger.addEventListener('refreshInit', () => { zoom.style.transform = 'none'; });
  ScrollTrigger.addEventListener('refresh', () => { measure(); paint(); });
  gsap.timeline({ scrollTrigger: { trigger: '.growth', start: 'top top', end: () => '+=' + innerHeight * 1.4, pin, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 } })
    .to('.growth__title', { y: -60, opacity: 0, ease: 'power1.in', duration: 0.25 }, 0)
    .to('.growth__text', { y: 60, opacity: 0, ease: 'power1.in', duration: 0.25 }, 0)
    .to('.growth__bg', { scale: 1.1, ease: 'none', duration: 1 }, 0)
    .to(g, { p: 1, ease: 'power2.inOut', duration: 0.45, onUpdate: paint }, 0.05)
    .to(rr, { p: 1, ease: 'power2.inOut', duration: 0.2, onUpdate: paint }, 0.54)
    .to(d, { p: 1, ease: 'power2.in', duration: 0.28, onUpdate: paint }, 0.7)
    .to(zoom, { opacity: 0, ease: 'power1.in', duration: 0.14 }, 0.84)
    .to('.growth__bg', { opacity: 0, ease: 'power1.in', duration: 0.3 }, 0.66)
    .to({}, { duration: 0.02 }, 0.98);
}
