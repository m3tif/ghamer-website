/* "شريك نمو": النص في النص، والسهم يكبر لين يغطي الشاشة (بدون إجبار السكرول على خطوات) */
import { gsap, ScrollTrigger, $, $$ } from '../core';

export function initGrowth() {
  const pin = $('.growth__pin'), zoom = $('.growth__zoom');
  if (!pin || !zoom) return;
  gsap.timeline({ scrollTrigger: { trigger: '.growth', start: 'top 70%' } })
    .from($$('.growth__title .w'), { yPercent: 70, opacity: 0, stagger: 0.06, duration: 0.9, ease: 'expo.out', clearProps: 'transform,opacity' })
    .from('.growth__icon-wrap', { scale: 0, rotation: -90, opacity: 0, duration: 0.8, ease: 'back.out(1.7)' }, '-=0.5')
    .from('.growth__text-in', { y: 24, opacity: 0, duration: 0.8, ease: 'expo.out' }, '-=0.5');

  const wrap = zoom.parentElement!;
  // الحجم النهائي = 46% من أصغر بُعد للشاشة. بنغيّر العرض نفسه (مش scale) عشان الـ SVG يترسم حاد
  let big = 400, small = 44, dx = 0, dy = 0, drop = 800;
  const measure = () => {
    const prevW = wrap.style.transform;
    wrap.style.transform = 'none';
    const r = wrap.getBoundingClientRect(), p = pin.getBoundingClientRect();
    wrap.style.transform = prevW;
    if (!r.width) return;
    const vw = pin.clientWidth, vh = pin.clientHeight;
    big = Math.round(Math.min(vw, vh) * 0.46);
    small = r.width;
    dx = vw / 2 - (r.left - p.left + r.width / 2);
    dy = vh / 2 - (r.top - p.top + r.height / 2);
    drop = vh / 2 + (big * 99 / 106) / 2 + 80;
  };
  const g = { p: 0 }, d = { p: 0 }, rr = { p: 0 };
  const paint = () => {
    zoom.style.setProperty('--w', (small + (big - small) * g.p).toFixed(1) + 'px');
    zoom.style.transform = `translate3d(${dx * g.p}px, ${dy * g.p + drop * d.p}px, 0) rotate(${135 * rr.p}deg)`;
  };
  measure();
  paint();
  ScrollTrigger.addEventListener('refresh', () => { measure(); paint(); });
  gsap.timeline({ scrollTrigger: { trigger: '.growth', start: 'top top', end: () => '+=' + innerHeight * (innerWidth < 901 ? 1.1 : 1.4), pin, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 } })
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
