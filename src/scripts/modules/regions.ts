/* خريطة المناطق: الخريطة تطلع مرة واحدة لما توصلها، وبعدين الدبابيس تقوم،
   واسم دولة ينوّر بالدور (بس والسكشن ظاهر). كل الحركة transform/opacity = خفيفة. */
import { gsap, $, $$ } from '../core';

export function initRegions() {
  const wrap = $('.rg-wrap');
  if (!wrap) return;
  const pins = $$<HTMLElement>('.rg-pin', wrap);

  gsap.timeline({ scrollTrigger: { trigger: wrap, start: 'top 75%', once: true }, defaults: { ease: 'expo.out' } })
    .from($$('.rg-img', wrap), { y: 60, opacity: 0, duration: 1.2 })
    .from($$('.rg-pin__stick', wrap), { scaleY: 0, stagger: 0.07, duration: 0.7, ease: 'power3.out' }, '-=0.6')
    .from($$('.rg-label', wrap), { y: 10, opacity: 0, stagger: 0.07, duration: 0.6, clearProps: 'opacity,transform' }, '<0.25');

  let timer = 0, i = 0;
  const cycle = () => { pins.forEach((p) => p.classList.remove('is-hot')); pins[i++ % pins.length].classList.add('is-hot'); };
  gsap.timeline({
    scrollTrigger: {
      trigger: wrap, start: 'top bottom', end: 'bottom top',
      onToggle: (s) => { clearInterval(timer); if (s.isActive) timer = window.setInterval(cycle, 1600); },
    },
  });
}
