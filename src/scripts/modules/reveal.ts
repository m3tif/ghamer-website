/* ظهور العناوين والعناصر مع السكرول — transform + opacity فقط (بدون blur = أخف) */
import { gsap, ScrollTrigger, $$ } from '../core';

export function initReveals() {
  $$('[data-split]').forEach((h) => {
    if (h.matches('.hero__title, .phero__title') || h.closest('.growth__pin')) return;
    gsap.from($$('.w', h), { yPercent: 70, opacity: 0, stagger: 0.06, duration: 0.9, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: h, start: 'top 88%' } });
  });
  $$('[data-reveal]').forEach((el) => {
    const p = el.parentElement;
    const delay = p?.classList.contains('numbers__list') ? Array.from(p.children).indexOf(el) * 0.12 : 0;
    gsap.fromTo(el, { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, delay, ease: 'expo.out', clearProps: 'transform', scrollTrigger: { trigger: el, start: 'top 92%' } });
  });
  $$('.why__cards, .icards').forEach((wrap) => {
    gsap.from($$('.wcard', wrap), { y: 40, opacity: 0, stagger: 0.1, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: wrap, start: 'top 82%' } });
  });
  $$('.split__media').forEach((m) => {
    gsap.from(m, { clipPath: 'inset(0 0 100% 0 round 28px)', duration: 1.1, ease: 'expo.inOut', scrollTrigger: { trigger: m, start: 'top 82%' } });
  });
  $$('.cta__card').forEach((c) => {
    gsap.from(c, { y: 40, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 90%' } });
  });
  /* الأرقام تعد */
  $$('[data-count]').forEach((el, i) => {
    const end = +el.dataset.count!, o = { v: 0 };
    el.textContent = '0';
    ScrollTrigger.create({
      trigger: el, start: 'top 90%', once: true,
      onEnter: () => { gsap.to(o, { v: end, duration: 1.8, delay: i * 0.12, ease: 'power3.out', onUpdate: () => { el.textContent = String(Math.round(o.v)); } }); },
    });
  });
}

/* بدون حركة: كل شي ظاهر */
export function showAll() {
  $$('[data-reveal]').forEach((el) => (el.style.opacity = '1'));
  $$('.step, .mstep').forEach((s) => s.classList.add('is-on'));
}
