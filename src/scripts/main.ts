/* =========================================================
   GHAMER — نقطة الدخول
   كل ميزة في ملف لوحده داخل modules/ وتشتغل بس لو عناصرها موجودة في الصفحة.
   لإضافة ميزة جديدة: اعمل ملف في modules/ وناديه هنا.
   ========================================================= */
import { gsap, ScrollTrigger, $$, reduce, splitWords } from './core';
import { initLinks } from './modules/links';
import { initNav } from './modules/nav';
import { setupMarquees } from './modules/marquee';
import { initIntro } from './modules/intro';
import { initReveals, showAll } from './modules/reveal';
import { initGrowth } from './modules/growth';
import { initServices } from './modules/services';
import { initCarousel } from './modules/carousel';
import { initRoad } from './modules/road';
import { initFaq } from './modules/faq';
import { initPointer } from './modules/pointer';
import { initTheme } from './modules/theme';
import { initRegions } from './modules/regions';
import { initContactForm } from './modules/contactForm';
import { initWorks } from './modules/works';
import { initHeroVideo } from './modules/heroVideo';
import { initDare } from './modules/dare';
import { initProtect } from './modules/protect';
import { initLoader } from './modules/loader';

const root = document.documentElement;
initLinks();
initTheme();
const nav = initNav();
initFaq();
initContactForm();
initServices();
initCarousel();
initWorks();
initHeroVideo();
initProtect();
initDare();

// ما ننتظر الخطوط أكثر من 500ms (هي preload أصلاً)
Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 500))]).then(start);

function start() {
  setupMarquees();
  $$('[data-split]').forEach((h) => splitWords(h));
  root.classList.add('is-ready');
  if (reduce) { root.classList.remove('show-loader'); showAll(); return; }

  initLoader(() => initIntro(initPointer));
  initReveals();
  initGrowth();
  initRoad();
  initRegions();
  gsap.from('.footer__big', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.footer__big', start: 'top 100%' } });

  ScrollTrigger.sort();
  addEventListener('load', () => ScrollTrigger.refresh());
  let rw = innerWidth;
  addEventListener('resize', () => {
    if (Math.abs(innerWidth - rw) < 40) return;
    rw = innerWidth;
    setupMarquees();
    nav.move?.();
  });
  ScrollTrigger.refresh();
}
