/**
 * Ghamer motion system
 * Lenis (smooth scroll) + GSAP ScrollTrigger.
 * كل الحركات تتعطل تلقائياً مع prefers-reduced-motion.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];

document.documentElement.classList.add('js');

/* ---------- Split headings by word (حروف عربية ما تنقسم عشان ما ينكسر الاتصال) ---------- */
function splitWords(el: HTMLElement) {
  if (el.dataset.splitDone) return;
  el.dataset.splitDone = '1';
  const walk = (node: Node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const parts = (n.textContent || '').split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) return frag.append(document.createTextNode(p));
          const w = document.createElement('span');
          w.className = 'w';
          const i = document.createElement('span');
          i.className = 'wi';
          i.textContent = p;
          w.append(i);
          frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && (n as Element).tagName !== 'BR') walk(n);
    });
  };
  walk(el);
}

if (reduce) {
  document.documentElement.classList.add('reduced');
} else {
  init();
}

function init() {
  /* ---------- Smooth scroll ---------- */
  const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  // روابط # داخل الصفحة تمشي بنعومة
  $$<HTMLAnchorElement>('a[href*="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const url = new URL(a.href, location.href);
      if (url.pathname !== location.pathname || !url.hash) return;
      const t = document.querySelector(url.hash);
      if (!t) return;
      e.preventDefault();
      lenis.scrollTo(t as HTMLElement, { offset: -20 });
    });
  });

  /* ---------- Nav: يختفي مع النزول ويرجع مع الطلوع + pill ينزلق ---------- */
  const header = $('.header');
  if (header) {
    let last = 0;
    lenis.on('scroll', ({ scroll }: { scroll: number }) => {
      header.classList.toggle('is-hidden', scroll > last && scroll > 300);
      header.classList.toggle('is-scrolled', scroll > 40);
      last = scroll;
    });
    const links = $('.header .links');
    const pill = $('.header .nav-pill');
    if (links && pill) {
      const items = $$<HTMLElement>('.link', links);
      const active = items.find((i) => i.classList.contains('active'));
      const moveTo = (el?: HTMLElement) => {
        if (!el) return gsap.to(pill, { opacity: 0, duration: .25 });
        const r = el.getBoundingClientRect(), p = links.getBoundingClientRect();
        gsap.to(pill, { x: r.left - p.left, width: r.width, opacity: 1, duration: .45, ease: 'power3.out' });
      };
      items.forEach((i) => i.addEventListener('mouseenter', () => moveTo(i)));
      links.addEventListener('mouseleave', () => moveTo(active));
      requestAnimationFrame(() => { if (active) { const r = active.getBoundingClientRect(), p = links.getBoundingClientRect(); gsap.set(pill, { x: r.left - p.left, width: r.width, opacity: 1 }); } });
    }
    gsap.from('.nav', { y: -40, opacity: 0, duration: 1, ease: 'power3.out', delay: .1 });
  }

  /* ---------- Headings ---------- */
  $$<HTMLElement>('main h1.display, main h2.display').forEach((h) => {
    splitWords(h);
    const words = $$('.wi', h);
    const isHero = !!h.closest('.hero');
    gsap.from(words, {
      yPercent: 110, rotate: 4, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .07,
      delay: isHero ? .35 : 0,
      scrollTrigger: isHero ? undefined : { trigger: h, start: 'top 85%' },
    });
  });

  /* ---------- Generic reveals ---------- */
  const revealSel = [
    'main .lead', '.section-head p', '.head p', '.intro .lead', '.works-head .btn',
    '.faq .item', '.footer .grid > *', '.journey .intro',
  ].join(',');
  $$(revealSel).forEach((el) => {
    gsap.from(el, { y: 40, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });

  // مجموعات بتتابع
  const groups: [string, string, gsap.TweenVars][] = [
    ['.cards', ':scope > .card', { y: 70, opacity: 0, rotateX: -25, transformOrigin: '50% 100%' }],
    ['.stats ul', ':scope > li', { y: 60, opacity: 0 }],
  ];
  groups.forEach(([wrap, item, vars]) => {
    $$(wrap).forEach((w) => {
      gsap.from($$(item, w), { ...vars, duration: 1, ease: 'power3.out', stagger: .12, scrollTrigger: { trigger: w, start: 'top 82%' } });
    });
  });

  /* ---------- Hero ---------- */
  const heroCard = $('.hero-card');
  if (heroCard) {
    const tl = gsap.timeline({ delay: .2 });
    tl.from(heroCard, { clipPath: 'inset(18% 12% 18% 12% round 121px)', duration: 1.6, ease: 'expo.inOut' }, .2)
      .from('.hero-img', { scale: 1.25, duration: 2, ease: 'expo.out' }, .4)
      .from('.hero-logo', { opacity: 0, scale: .85, filter: 'blur(12px)', duration: 1.2, ease: 'power3.out' }, 1.1)
      .from('.hero-card p', { opacity: 0, y: 20, duration: .9, ease: 'power3.out' }, 1.4)
      .from('.hero .cubes', { opacity: 0, scale: .4, rotate: -40, duration: 1.4, ease: 'back.out(1.6)' }, .9);
    gsap.to('.hero-img', { yPercent: 12, scale: 1.08, ease: 'none', scrollTrigger: { trigger: heroCard, start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero .cubes', { y: -120, rotate: 25, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-mark', { y: -200, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* ---------- Counters ---------- */
  $$('.stats strong').forEach((el) => {
    const m = (el.textContent || '').match(/(\D*)(\d+)(\D*)/);
    if (!m) return;
    const [, pre, num, post] = m;
    const o = { v: 0 };
    el.textContent = `${pre}0${post}`;
    gsap.to(o, {
      v: +num, duration: 2.2, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%' },
      onUpdate: () => (el.textContent = `${pre}${Math.round(o.v)}${post}`),
    });
  });

  /* ---------- شريك نمو: pinned zoom ---------- */
  const partner = $('.partner');
  if (partner) {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', () => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: partner, start: 'top top', end: '+=120%', scrub: 1, pin: true } });
      tl.fromTo('.partner .wall', { scale: 1.35 }, { scale: 1, ease: 'none' }, 0)
        .from('.partner .arrow', { scale: 0, rotate: -180, ease: 'back.out(2)' }, .1)
        .from('.partner .lead', { opacity: 0, y: 60, filter: 'blur(8px)' }, .3)
        .to('.partner .arrow', { scale: 14, opacity: 0, ease: 'power2.in' }, .75)
        .to('.partner-inner h2, .partner .lead', { opacity: 0, y: -40 }, .8);
    });
    mm.add('(max-width: 899px)', () => {
      gsap.from('.partner .arrow', { scale: 0, rotate: -180, duration: 1, ease: 'back.out(2)', scrollTrigger: { trigger: partner, start: 'top 70%' } });
    });
  }

  /* ---------- Services carousel ---------- */
  const vp = $('[data-carousel]');
  if (vp) {
    gsap.from($$('.card', vp), { x: -160, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: vp, start: 'top 80%' } });
    $$<HTMLButtonElement>('[data-carousel-btn]').forEach((b) => {
      b.addEventListener('click', () => {
        const card = $('.card', vp);
        const step = (card?.getBoundingClientRect().width || 400) + 18;
        // RTL: التالي = يسار
        vp.scrollBy({ left: b.dataset.carouselBtn === 'next' ? -step : step, behavior: 'smooth' });
      });
    });
    // نقطة التقدم
    const dot = $('.dots i');
    if (dot) vp.addEventListener('scroll', () => {
      const max = vp.scrollWidth - vp.clientWidth;
      const p = max ? Math.abs(vp.scrollLeft) / max : 0;
      gsap.to(dot, { x: -p * 40 + 20, duration: .3 });
    }, { passive: true });
  }

  /* ---------- Works ---------- */
  const works = $('.works-img');
  if (works) {
    gsap.fromTo(works, { clipPath: 'inset(30% 25% 30% 25% round 40px)', scale: .9 }, {
      clipPath: 'inset(0% 0% 0% 0% round 0px)', scale: 1, ease: 'none',
      scrollTrigger: { trigger: works, start: 'top 95%', end: 'center 55%', scrub: 1 },
    });
  }

  /* ---------- Journey: المسار ينرسم مع السكرول ---------- */
  const map = $('.journey .map');
  const prog = $<SVGPathElement>('.journey .progress');
  if (map && prog && getComputedStyle(prog).display !== 'none') {
    const len = prog.getTotalLength();
    gsap.set(prog, { strokeDasharray: len, strokeDashoffset: len });
    gsap.to(prog, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: map, start: 'top 65%', end: 'bottom 70%', scrub: 1 } });
  }
  $$('.journey .step').forEach((s) => {
    gsap.from(s, { opacity: 0, y: 40, scale: .9, duration: .9, ease: 'back.out(1.6)', scrollTrigger: { trigger: s, start: 'top 72%' } });
    const n = $('.n', s);
    if (n) ScrollTrigger.create({ trigger: s, start: 'top 60%', onEnter: () => n.classList.add('on'), onLeaveBack: () => n.classList.remove('on') });
  });

  /* ---------- Clients ---------- */
  gsap.from('.logos li', { y: 50, opacity: 0, duration: 1, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: '.logos', start: 'top 85%' } });

  /* ---------- CTA ---------- */
  $$('.cta').forEach((c) => {
    gsap.from(c, { scale: .88, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 85%' } });
    gsap.from($$('.btn', c), { y: 20, opacity: 0, stagger: .1, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 70%' } });
  });

  /* ---------- Page hero (عن غامر / الخدمات) ---------- */
  $$('.media-wrap .media').forEach((m) => {
    gsap.from(m, { clipPath: 'inset(20% 15% 20% 15% round 121px)', duration: 1.6, ease: 'expo.inOut', delay: .3 });
    gsap.to(m, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: m, start: 'top top', end: 'bottom top', scrub: true } });
  });
  $$('.intro .media').forEach((m) => {
    gsap.from(m, { clipPath: 'inset(0 0 100% 0)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: m, start: 'top 80%' } });
  });

  /* ---------- Footer: GHAMER يطلع ---------- */
  const giant = $('.footer .giant');
  if (giant) gsap.from(giant, { yPercent: 60, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.footer', start: 'top 75%' } });

  /* ---------- FAQ: فتح وقفل ناعم ---------- */
  $$<HTMLDetailsElement>('.faq details, #faq details').forEach((d) => {
    const s = $('summary', d)!, body = $('p', d)!;
    s.addEventListener('click', (e) => {
      e.preventDefault();
      if (d.open) {
        gsap.to(body, { height: 0, opacity: 0, duration: .45, ease: 'power3.inOut', onComplete: () => { d.open = false; gsap.set(body, { clearProps: 'all' }); ScrollTrigger.refresh(); } });
      } else {
        d.open = true;
        gsap.from(body, { height: 0, opacity: 0, duration: .55, ease: 'power3.out', onComplete: () => { ScrollTrigger.refresh(); } });
      }
    });
  });

  /* ---------- Pointer effects (ماوس فقط) ---------- */
  if (finePointer) {
    // ضوء يتبع الماوس
    const light = $('.cursor-light');
    if (light) {
      const xTo = gsap.quickTo(light, 'x', { duration: .6, ease: 'power3' });
      const yTo = gsap.quickTo(light, 'y', { duration: .6, ease: 'power3' });
      window.addEventListener('pointermove', (e) => { xTo(e.clientX); yTo(e.clientY); light.classList.add('on'); }, { passive: true });
    }
    // أزرار مغناطيسية
    $$('.btn').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .35, duration: .4, ease: 'power3.out' });
      });
      b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: .7, ease: 'elastic.out(1,.4)' }));
    });
    // كروت تميل 3D
    $$('.cards .card, .testimonials .card').forEach((c) => {
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        gsap.to(c, { rotateY: px * 12, rotateX: -py * 12, transformPerspective: 800, duration: .5, ease: 'power3.out' });
        c.style.setProperty('--mx', `${(px + .5) * 100}%`);
        c.style.setProperty('--my', `${(py + .5) * 100}%`);
      });
      c.addEventListener('pointerleave', () => gsap.to(c, { rotateY: 0, rotateX: 0, duration: .8, ease: 'power3.out' }));
    });
  }

  // بعد تحميل الخطوط والصور
  window.addEventListener('load', () => ScrollTrigger.refresh());
}
