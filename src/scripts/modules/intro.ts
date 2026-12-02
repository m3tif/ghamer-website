/* دخول الصفحة: القائمة + الهيرو (أقصر وأسرع من قبل) */
import { gsap, $, $$, finePointer } from '../core';

export function initIntro(onDone: () => void) {
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: onDone });
  tl.from('.nav', { y: -90, opacity: 0, duration: 0.9 })
    .from('.nav__logo, .nav__links li a, .nav__cta, .nav__burger', { y: -16, opacity: 0, stagger: 0.04, duration: 0.6 }, '-=0.6');

  const heroTitle = $('.hero__title');
  if (heroTitle) {
    gsap.set('.hero__sweep', { xPercent: -120 });
    tl.from($$('.w', heroTitle), { yPercent: 70, opacity: 0, stagger: 0.06, duration: 0.9, clearProps: 'transform,opacity' }, '-=0.6')
      .from('.hero__cubes', { x: -160, y: 50, rotation: -30, scale: 0.7, opacity: 0, duration: 1.2 }, '<')
      .fromTo('.hero__card', { clipPath: 'inset(40% 38% 40% 38% round 80px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.1, ease: 'expo.inOut' }, '-=1')
      .from('.hero__img', { scale: 1.25, duration: 1.6 }, '<0.15')
      .from('.hero__logo-wrap', { opacity: 0, scale: 0.88, duration: 0.9 }, '-=1.1')
      .from('.hero__text', { y: 18, opacity: 0, duration: 0.8 }, '-=0.8')
      .to('.hero__sweep', { xPercent: 120, duration: 1.2, ease: 'power2.inOut' }, '-=0.8')
      .add(() => { gsap.set('.hero__card', { clearProps: 'clipPath' }); floatCubes(); });
    gsap.to('.hero__img', { yPercent: 7, ease: 'none', scrollTrigger: { trigger: '.hero__card', start: 'top 20%', end: 'bottom top', scrub: true } });
  }

  const pTitle = $('.phero__title');
  if (pTitle) {
    tl.from($$('.w', pTitle), { yPercent: 70, opacity: 0, stagger: 0.05, duration: 0.9, clearProps: 'transform,opacity' }, '-=0.6')
      .from('.phero__text', { y: 18, opacity: 0, duration: 0.8 }, '-=0.7')
      .fromTo('.phero__card', { clipPath: 'inset(40% 38% 40% 38% round 80px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.1, ease: 'expo.inOut' }, '-=0.8')
      .from('.phero__card img', { scale: 1.25, duration: 1.6 }, '<0.15')
      .add(() => { gsap.set('.phero__card', { clearProps: 'clipPath' }); });
    gsap.to('.phero__card img', { yPercent: 7, ease: 'none', scrollTrigger: { trigger: '.phero__card', start: 'top 20%', end: 'bottom top', scrub: true } });
  }
}

function floatCubes() {
  gsap.to('.hero__cubes img', { y: -20, rotation: 6, duration: 3.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  if (!finePointer) return;
  const cx = gsap.quickTo('.hero__cubes', 'x', { duration: 1.2, ease: 'power3' });
  const cy = gsap.quickTo('.hero__cubes', 'y', { duration: 1.2, ease: 'power3' });
  const lx = gsap.quickTo('.hero__logo-wrap', 'x', { duration: 1.4, ease: 'power3' });
  const ly = gsap.quickTo('.hero__logo-wrap', 'y', { duration: 1.4, ease: 'power3' });
  addEventListener('pointermove', (e) => {
    const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
    cx(nx * 40); cy(ny * 30); lx(nx * -14); ly(ny * -10);
  }, { passive: true });
}
