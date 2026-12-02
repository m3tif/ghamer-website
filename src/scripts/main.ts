/* =========================================================
   GHAMER — interactions & motion (GSAP + ScrollTrigger + Lenis)
   نفس حركة التصميم المبرمج، وتشتغل على كل الصفحات.
   المحتوى نفسه مكتوب في الـ HTML (أسرع وأفضل للسيو) — هنا الحركة بس.
   ========================================================= */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

const $ = <T extends HTMLElement = HTMLElement>(s: string, c: ParentNode = document) => c.querySelector<T>(s);
const $$ = <T extends HTMLElement = HTMLElement>(s: string, c: ParentNode = document) => Array.from(c.querySelectorAll<T>(s));
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(pointer: fine)').matches;
gsap.registerPlugin(ScrollTrigger);

/* ---------------- smooth scroll ---------------- */
let lenis: Lenis | null = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const scrollToTarget = (target: HTMLElement | number | null) => {
  if (target === null) return;
  if (lenis) lenis.scrollTo(target, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
  else if (typeof target === 'number') scrollTo({ top: target, behavior: 'smooth' });
  else target.scrollIntoView({ behavior: 'smooth' });
};
// أي رابط لقسم في نفس الصفحة يمشي بنعومة
document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest?.('a');
  if (!a || !a.hash) return;
  const url = new URL(a.href, location.href);
  const samePage = url.pathname.replace(/index\.html$/, '') === location.pathname.replace(/index\.html$/, '');
  if (!samePage) return;
  const t = url.hash === '#top' ? 0 : document.querySelector<HTMLElement>(url.hash);
  if (t === null) return;
  e.preventDefault();
  document.body.classList.remove('nav-open');
  scrollToTarget(t);
});

/* ---------------- word split (keeps Arabic shaping intact) ---------------- */
function splitWords(el: HTMLElement) {
  if (el.dataset.splitDone) return $$('.w', el);
  el.dataset.splitDone = '1';
  const walk = (node: Node) => {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === 3) {
        const parts = (child.textContent || '').split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) frag.appendChild(document.createTextNode(p));
          else {
            const s = document.createElement('span');
            s.className = 'w';
            s.textContent = p;
            frag.appendChild(s);
          }
        });
        node.replaceChild(frag, child);
      } else if (child.nodeType === 1 && (child as Element).tagName !== 'BR') walk(child);
    });
  };
  walk(el);
  return $$('.w', el);
}

/* ---------------- marquees: clone groups for a seamless loop ---------------- */
const ks = document.createElement('style');
ks.textContent = '@keyframes marqueeShift{from{transform:translate3d(0,0,0)}to{transform:translate3d(calc(-1*var(--shift)),0,0)}}';
document.head.appendChild(ks);
function setupMarquees() {
  $$('.marquee').forEach((m) => {
    const track = $('.marquee__track', m)!;
    const groups = $$('.marquee__group', track);
    groups.slice(1).forEach((g) => g.remove());
    const g = groups[0];
    const gw = g.getBoundingClientRect().width;
    if (!gw) return;
    const copies = Math.max(1, Math.ceil(innerWidth / gw)) + 1;
    for (let i = 0; i < copies; i++) {
      const c = g.cloneNode(true) as HTMLElement;
      c.setAttribute('aria-hidden', 'true');
      c.querySelectorAll('img').forEach((im) => (im.loading = 'eager'));
      track.appendChild(c);
    }
    track.style.setProperty('--shift', gw + 'px');
    const speed = parseFloat(m.dataset.speed || (m.closest('.reviews') ? '55' : '70'));
    track.style.animation = reduce ? 'none' : `marqueeShift ${gw / speed}s linear infinite`;
    if (m.classList.contains('marquee--rev')) track.style.animationDirection = 'reverse';
  });
}

/* ---------------- NAV ---------------- */
const navWrap = $('#navWrap');
const pill = $('.nav__pill');
const links = $$<HTMLAnchorElement>('.nav__links a');
let activeLink = links.find((l) => l.classList.contains('is-active')) || links[0];
const movePill = (a?: HTMLElement) => {
  if (!a || !pill) return;
  pill.style.width = a.offsetWidth + 'px';
  pill.style.transform = `translateX(${a.offsetLeft}px)`;
};
links.forEach((a) => {
  a.addEventListener('mouseenter', () => movePill(a));
  a.addEventListener('mouseleave', () => movePill(activeLink));
});
const setActive = (a?: HTMLAnchorElement) => {
  if (!a) return;
  links.forEach((l) => l.classList.toggle('is-active', l === a));
  activeLink = a;
  movePill(a);
};
$('.nav__burger')?.addEventListener('click', () => {
  const open = document.body.classList.toggle('nav-open');
  $('.nav__burger')!.setAttribute('aria-expanded', String(open));
  lenis && (open ? lenis.stop() : lenis.start());
});
// قائمة الخدمات المنسدلة
const dropBtn = $('[data-drop]');
if (dropBtn && navWrap) {
  let t: number | undefined;
  const open = () => { clearTimeout(t); navWrap.classList.add('drop-open'); };
  const close = () => { t = window.setTimeout(() => navWrap.classList.remove('drop-open'), 180); };
  [dropBtn, $('.nav__drop')].forEach((el) => {
    el?.addEventListener('mouseenter', open);
    el?.addEventListener('mouseleave', close);
  });
  dropBtn.addEventListener('focus', open);
  $('.nav__drop')?.addEventListener('focusout', close);
}

/* ---------------- cursor light ---------------- */
if (finePointer && !reduce) {
  const cl = $('.cursor-light');
  if (cl) {
    const xTo = gsap.quickTo(cl, 'x', { duration: 0.8, ease: 'power3' });
    const yTo = gsap.quickTo(cl, 'y', { duration: 0.8, ease: 'power3' });
    addEventListener('pointermove', (e) => { xTo(e.clientX); yTo(e.clientY); cl.style.opacity = '1'; }, { passive: true });
  }
}

/* =========================================================
   INIT (after fonts so measurements are right)
   ========================================================= */
const ready = document.fonts?.ready ?? Promise.resolve();
ready.then(init);

function init() {
  setupMarquees();
  movePill(activeLink);
  root.classList.add('is-ready');

  $$('[data-split]').forEach((h) => splitWords(h));
  if (reduce) { finishStatic(); return; }

  /* ---------- page intro ---------- */
  const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
  intro
    .from('.nav', { y: -150, opacity: 0, duration: 1.5 })
    .from('.nav__logo, .nav__links li a, .nav__cta, .nav__burger', { y: -24, opacity: 0, stagger: 0.07, duration: 1 }, '-=1.05');

  const heroTitle = $('.hero__title');
  if (heroTitle) {
    gsap.set('.hero__sweep', { xPercent: -120 });
    intro
      .from($$('.w', heroTitle), { yPercent: 85, opacity: 0, filter: 'blur(14px)', stagger: 0.09, duration: 1.3 }, '-=0.9')
      .from('.hero__cubes', { x: -280, y: 80, rotation: -40, scale: 0.6, opacity: 0, duration: 1.8 }, '<0.05')
      .from('.hero__mark', { opacity: 0, x: -60, duration: 1.6 }, '<')
      .fromTo('.hero__card', { clipPath: 'inset(46% 44% 46% 44% round 80px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.7, ease: 'expo.inOut' }, '-=1.2')
      .from('.hero__img', { scale: 1.4, duration: 2.4, ease: 'expo.out' }, '<0.2')
      .from('.hero__logo-wrap', { opacity: 0, scale: 0.82, filter: 'blur(18px)', duration: 1.4 }, '-=1.5')
      .from('.hero__text', { y: 26, opacity: 0, filter: 'blur(8px)', duration: 1.1 }, '-=1.1')
      .to('.hero__sweep', { xPercent: 120, duration: 1.6, ease: 'power2.inOut' }, '-=1.1')
      .from('.platforms .marquee', { opacity: 0, y: 40, duration: 1.2 }, '-=1.2')
      .add(() => { gsap.set('.hero__card', { clearProps: 'clipPath' }); startCubes(); magnetic(); });
    gsap.to('.hero__img', { yPercent: 7, ease: 'none', scrollTrigger: { trigger: '.hero__card', start: 'top 20%', end: 'bottom top', scrub: true } });
  }

  const pTitle = $('.phero__title');
  if (pTitle) {
    intro
      .from($$('.w', pTitle), { yPercent: 85, opacity: 0, filter: 'blur(14px)', stagger: 0.07, duration: 1.3 }, '-=0.9')
      .from('.phero__text', { y: 26, opacity: 0, filter: 'blur(8px)', duration: 1.1 }, '-=1')
      .fromTo('.phero__card', { clipPath: 'inset(46% 44% 46% 44% round 80px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.7, ease: 'expo.inOut' }, '-=1.1')
      .from('.phero__card img', { scale: 1.35, duration: 2.4, ease: 'expo.out' }, '<0.2')
      .add(() => { gsap.set('.phero__card', { clearProps: 'clipPath' }); magnetic(); });
    gsap.to('.phero__card img', { yPercent: 7, ease: 'none', scrollTrigger: { trigger: '.phero__card', start: 'top 20%', end: 'bottom top', scrub: true } });
  }
  if (!heroTitle && !pTitle) intro.add(magnetic);

  function startCubes() {
    gsap.to('.hero__cubes img', { y: -24, rotation: 7, duration: 3.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    gsap.to('.hero__cubes img', { scale: 1.04, duration: 5.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    if (finePointer) {
      const cx = gsap.quickTo('.hero__cubes', 'x', { duration: 1.2, ease: 'power3' });
      const cy = gsap.quickTo('.hero__cubes', 'y', { duration: 1.2, ease: 'power3' });
      const lx = gsap.quickTo('.hero__logo-wrap', 'x', { duration: 1.4, ease: 'power3' });
      const ly = gsap.quickTo('.hero__logo-wrap', 'y', { duration: 1.4, ease: 'power3' });
      addEventListener('pointermove', (e) => {
        const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
        cx(nx * 40); cy(ny * 30); lx(nx * -14); ly(ny * -10);
      }, { passive: true });
    }
  }

  /* ---------- nav state ---------- */
  ScrollTrigger.create({ start: 60, end: 'max', onToggle: (s) => navWrap?.classList.toggle('is-scrolled', s.isActive) });
  // الرئيسية: الرابط النشط يتبع القسم
  links.filter((l) => l.dataset.sec).forEach((l) => {
    const sec = document.getElementById(l.dataset.sec!);
    if (sec) ScrollTrigger.create({ trigger: sec, start: 'top 45%', end: 'bottom 45%', onToggle: (s) => s.isActive && setActive(l) });
  });

  /* ---------- generic heading split reveals ---------- */
  $$('[data-split]').forEach((h) => {
    if (h.classList.contains('hero__title') || h.classList.contains('phero__title')) return;
    if (h.closest('.growth__pin')) return;
    gsap.from($$('.w', h), {
      yPercent: 80, opacity: 0, filter: 'blur(12px)', stagger: 0.08, duration: 1.2, ease: 'expo.out',
      scrollTrigger: { trigger: h, start: 'top 86%' },
    });
  });

  /* ---------- generic reveals ---------- */
  $$('[data-reveal]').forEach((el) => {
    const p = el.parentElement;
    gsap.fromTo(el, { y: 50, opacity: 0, filter: 'blur(10px)' }, {
      y: 0, opacity: 1, filter: 'blur(0px)', duration: 1.2, ease: 'expo.out',
      delay: p && p.classList.contains('numbers__list') ? Array.from(p.children).indexOf(el) * 0.15 : 0,
      scrollTrigger: { trigger: el, start: 'top 90%' },
      onComplete: () => { gsap.set(el, { clearProps: 'filter' }); },
    });
  });

  /* ---------- numbers ---------- */
  $$('[data-count]').forEach((el, i) => {
    const end = +el.dataset.count!;
    const o = { v: 0 };
    el.textContent = '0';
    ScrollTrigger.create({
      trigger: el, start: 'top 88%', once: true,
      onEnter: () => { gsap.to(o, { v: end, duration: 2.4, delay: i * 0.15, ease: 'power3.out', onUpdate: () => { el.textContent = String(Math.round(o.v)); } }); },
    });
  });

  initGrowth();
  initServices();

  /* ---------- cards ---------- */
  $$('.why__cards, .icards').forEach((wrap) => {
    gsap.from($$('.wcard', wrap), { y: 50, opacity: 0, stagger: 0.14, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: wrap, start: 'top 80%' } });
  });
  $$('.split__media').forEach((m) => {
    gsap.from(m, { clipPath: 'inset(0 0 100% 0 round 28px)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: { trigger: m, start: 'top 80%' } });
    const im = $('img', m);
    if (im) gsap.from(im, { scale: 1.3, duration: 2, ease: 'expo.out', scrollTrigger: { trigger: m, start: 'top 80%' } });
  });

  initCarousel();
  initRoad();

  /* ---------- CTA ribbons ---------- */
  $$('.cta__card').forEach((c) => {
    gsap.from(c, { y: 60, opacity: 0, scale: 0.96, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 88%' } });
  });

  initFaq();

  /* ---------- footer ---------- */
  const fb = $('#footerBox');
  if (fb) {
    fb.addEventListener('pointermove', (e) => {
      const r = fb.getBoundingClientRect();
      fb.style.setProperty('--mx', e.clientX - r.left + 'px');
      fb.style.setProperty('--my', e.clientY - r.top + 'px');
    });
    gsap.from('.footer__box', { y: 80, opacity: 0, scale: 0.97, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.footer', start: 'top 90%' } });
    gsap.from('.footer__big', { yPercent: 70, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.footer__big', start: 'top 100%' } });
  }

  ScrollTrigger.sort();
  addEventListener('load', () => { ScrollTrigger.sort(); ScrollTrigger.refresh(); });
  let rw = innerWidth;
  addEventListener('resize', () => {
    if (Math.abs(innerWidth - rw) < 40) return;
    rw = innerWidth;
    setupMarquees();
    movePill(activeLink);
  });
  ScrollTrigger.refresh();
}

/* reduced motion: show everything, keep functionality */
function finishStatic() {
  $$('[data-reveal]').forEach((el) => (el.style.opacity = '1'));
  $$<HTMLElement>('.step').forEach((s) => s.classList.add('is-on'));
  $$<HTMLElement>('.mstep').forEach((s) => s.classList.add('is-on'));
  const fill = $('.road-m__fill'); if (fill) fill.style.height = '100%';
  const path = $<HTMLElement>('#roadPath'); if (path) path.style.strokeDashoffset = '0';
  initServices(); initCarousel(); initFaq();
}

/* ---------- magnetic buttons (started after intro) ---------- */
let magDone = false;
function magnetic() {
  if (magDone || !finePointer || reduce) return;
  magDone = true;
  $$('.btn, .arrow').forEach((b) => {
    const mx = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3' });
    const my = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      mx((e.clientX - r.left - r.width / 2) * 0.25); my((e.clientY - r.top - r.height / 2) * 0.35);
    });
    b.addEventListener('pointerleave', () => { mx(0); my(0); });
  });
}

/* =========================================================
   GROWTH: centred text, the icon grows until it covers the screen
   ========================================================= */
function initGrowth() {
  const gPin = $('.growth__pin'), zoom = $('.growth__zoom');
  if (!gPin || !zoom) return;
  const gin = gsap.timeline({ scrollTrigger: { trigger: '.growth', start: 'top 65%' } });
  gin.from($$('.growth__title .w'), { yPercent: 80, opacity: 0, filter: 'blur(12px)', stagger: 0.08, duration: 1.2, ease: 'expo.out' })
    .from('.growth__icon-wrap', { scale: 0, rotation: -90, opacity: 0, duration: 1, ease: 'back.out(1.7)' }, '-=0.7')
    .from('.growth__text-in', { y: 30, opacity: 0, filter: 'blur(8px)', duration: 1.1, ease: 'expo.out' }, '-=0.7');
  let S = 8, dx = 0, dy = 0, drop = 800;
  const measure = () => {
    const wrap = zoom.parentElement!;
    const prev = zoom.style.transform, prevW = wrap.style.transform;
    zoom.style.transform = 'none'; wrap.style.transform = 'none';
    const r = zoom.getBoundingClientRect(), p = gPin.getBoundingClientRect();
    zoom.style.transform = prev; wrap.style.transform = prevW;
    if (!r.width) return;
    const vw = gPin.clientWidth, vh = gPin.clientHeight;
    dx = vw / 2 - (r.left - p.left + r.width / 2);
    dy = vh / 2 - (r.top - p.top + r.height / 2);
    S = (Math.min(vw, vh) * 0.46) / r.width;
    drop = vh / 2 + (r.height * S) / 2 + 80;
  };
  const g = { p: 0 }, d = { p: 0 }, rr = { p: 0 };
  const paint = () => {
    zoom.style.transform = `translate(${dx * g.p}px, ${dy * g.p + drop * d.p}px) scale(${1 + (S - 1) * g.p}) rotate(${135 * rr.p}deg)`;
  };
  measure();
  ScrollTrigger.addEventListener('refreshInit', () => { zoom.style.transform = 'none'; });
  ScrollTrigger.addEventListener('refresh', () => { measure(); paint(); });
  const gtl = gsap.timeline({
    scrollTrigger: {
      trigger: '.growth', start: 'top top', end: () => '+=' + innerHeight * 2, pin: gPin, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
      snap: lenis ? false : { snapTo: [0, 0.5, 1], duration: { min: 0.35, max: 0.9 }, delay: 0.08, ease: 'power2.inOut' },
    },
  });
  gtl
    .to('.growth__title', { y: -60, opacity: 0, filter: 'blur(8px)', ease: 'power1.in', duration: 0.25 }, 0)
    .to('.growth__text', { y: 60, opacity: 0, filter: 'blur(8px)', ease: 'power1.in', duration: 0.25 }, 0)
    .to('.growth__bg', { scale: 1.1, ease: 'none', duration: 1 }, 0)
    .to(g, { p: 1, ease: 'power2.inOut', duration: 0.45, onUpdate: paint }, 0.05)
    .to(rr, { p: 1, ease: 'power2.inOut', duration: 0.2, onUpdate: paint }, 0.54)
    .to(d, { p: 1, ease: 'power2.in', duration: 0.28, onUpdate: paint }, 0.7)
    .to(zoom, { opacity: 0, ease: 'power1.in', duration: 0.14 }, 0.84)
    .to('.growth__bg', { opacity: 0, ease: 'power1.in', duration: 0.3 }, 0.66)
    .to({}, { duration: 0.02 }, 0.98);
  // سكرول واحد = خطوة واحدة داخل القسم المثبّت
  if (lenis) {
    const L = lenis;
    let lastTarget = 0, lastChange = 0, busyUntil = 0, dir = 1;
    const svc = $('#services');
    const stopsY = () => {
      const st = gtl.scrollTrigger!;
      const svcTop = svc ? svc.getBoundingClientRect().top + scrollY : st.end;
      return [st.start, st.start + (st.end - st.start) * 0.5, svcTop];
    };
    L.on('scroll', (l: Lenis) => {
      if (l.direction) dir = l.direction;
      if (l.targetScroll !== lastTarget) { lastTarget = l.targetScroll; lastChange = performance.now(); }
    });
    setInterval(() => {
      const now = performance.now();
      const left = Math.abs(L.targetScroll - L.animatedScroll);
      if (!gtl.scrollTrigger || now < busyUntil || now - lastChange < 140 || left > 4) return;
      const y = scrollY, stops = stopsY();
      if (y <= stops[0] + 2 || y >= stops[2] - 2) return;
      if (stops.some((s) => Math.abs(y - s) < 6)) return;
      const target = dir > 0 ? stops.find((s) => s > y) : [...stops].reverse().find((s) => s < y);
      if (target === undefined) return;
      const far = Math.abs(target - y) > innerHeight * 0.9;
      busyUntil = now + (far ? 1900 : 1300);
      L.scrollTo(target, { duration: far ? 1.7 : 1.1, easing: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2) });
    }, 90);
  }
}

/* =========================================================
   Services slider — arrows, drag with the mouse, swipe on touch
   ========================================================= */
let svcDone = false;
function initServices() {
  const t = $('#svcTrack');
  if (!t || svcDone) return;
  svcDone = true;
  const cards = $$('.svc-card', t);
  const step = () => cards[0].getBoundingClientRect().width + 18;
  $$('.svc-arrow').forEach((b) => b.addEventListener('click', () => t.scrollBy({ left: b.dataset.dir === 'next' ? -step() : step(), behavior: 'smooth' })));
  let down = false, sx = 0, sl = 0, moved = 0;
  t.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    down = true; moved = 0; sx = e.clientX; sl = t.scrollLeft;
  });
  addEventListener('pointermove', (e) => {
    if (!down) return;
    const dxm = e.clientX - sx;
    if (Math.abs(dxm) > 4 && !t.classList.contains('is-dragging')) t.classList.add('is-dragging');
    moved = Math.abs(dxm);
    t.scrollLeft = sl - dxm;
  });
  addEventListener('pointerup', () => { if (!down) return; down = false; t.classList.remove('is-dragging'); });
  t.addEventListener('click', (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);
  if (reduce) return;
  gsap.set(cards, { opacity: 0, y: 24 });
  const io = new IntersectionObserver((ents) => {
    if (!ents.some((e) => e.isIntersecting)) return;
    io.disconnect();
    gsap.to(cards, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.06, clearProps: 'transform' });
  }, { threshold: 0.15 });
  io.observe(t);
}

/* =========================================================
   Works carousel (3D coverflow)
   ========================================================= */
let carDone = false;
function initCarousel() {
  const rootEl = $('#carousel');
  if (!rootEl || carDone) return;
  carDone = true;
  const slides = $$('.slide', rootEl);
  const dots = $$('.dots button');
  const n = slides.length;
  let idx = 0, timer: number | undefined, hovering = false;
  gsap.set(slides, { xPercent: -50, yPercent: -50, transformPerspective: 1600 });
  function layout(instant?: boolean) {
    const w = rootEl!.clientWidth;
    const off = Math.min(w * 0.3, 470);
    slides.forEach((s, k) => {
      let rel = (k - idx + n) % n;
      if (rel > n / 2) rel -= n;
      gsap.to(s, {
        x: -rel * off, rotationY: rel * 32, scale: rel ? 0.7 : 1, opacity: rel ? 0.5 : 1,
        filter: rel ? 'brightness(.55) blur(1.5px)' : 'brightness(1) blur(0px)', zIndex: rel ? 1 : 3,
        duration: instant ? 0 : 1.15, ease: 'expo.out',
      });
    });
    dots.forEach((d, k) => d.classList.toggle('is-active', k === idx));
  }
  const restart = () => { clearInterval(timer); if (reduce) return; timer = window.setInterval(() => { if (!hovering) { idx = (idx + 1) % n; layout(); } }, 4800); };
  const go = (d: number) => { idx = (idx + d + n) % n; layout(); restart(); };
  $$('.carousel__ui .arrow').forEach((a) => a.addEventListener('click', () => go(a.dataset.dir === 'next' ? 1 : -1)));
  dots.forEach((d, k) => d.addEventListener('click', () => { idx = k; layout(); restart(); }));
  slides.forEach((s, k) => s.addEventListener('click', () => { if (k !== idx) { idx = k; layout(); restart(); } }));
  rootEl.addEventListener('pointerenter', () => (hovering = true));
  rootEl.addEventListener('pointerleave', () => (hovering = false));
  let sx: number | null = null;
  rootEl.addEventListener('pointerdown', (e) => (sx = e.clientX));
  addEventListener('pointerup', (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  });
  layout(true);
  if (reduce) return;
  gsap.from(slides, { y: 120, opacity: 0, duration: 1.4, stagger: 0.12, ease: 'expo.out', scrollTrigger: { trigger: rootEl, start: 'top 80%', onEnter: restart } });
  addEventListener('resize', () => layout(true));
}

/* =========================================================
   Roadmap — line draws in burgundy with the scroll
   ========================================================= */
function initRoad() {
  const path = document.querySelector<SVGPathElement>('#roadPath');
  const stage = $('#roadStage');
  if (!path || !stage) return;
  const L = path.getTotalLength();
  path.style.strokeDasharray = String(L);
  path.style.strokeDashoffset = String(L);
  const samples: [number, number, number][] = [];
  for (let i = 0; i <= 700; i++) { const l = (L * i) / 700; const p = path.getPointAtLength(l); samples.push([l, p.x, p.y]); }
  const stepEls = $$('.step', stage);
  const stepLen = stepEls.map((el) => {
    const x = +el.dataset.cx! + 33.5 - 311, y = +el.dataset.cy! + 33.5 - 33;
    let best = 0, bd = Infinity;
    samples.forEach(([l, px, py]) => { const d = (px - x) ** 2 + (py - y) ** 2; if (d < bd) { bd = d; best = l; } });
    return best;
  });
  ScrollTrigger.create({
    trigger: stage, start: 'top 62%', end: 'bottom 78%', scrub: 0.7,
    onUpdate: (st) => {
      const len = L * st.progress;
      path.style.strokeDashoffset = String(L - len);
      stepEls.forEach((el, i) => el.classList.toggle('is-on', len >= stepLen[i] - 30));
    },
  });
  const m = $('#roadMobile');
  if (!m) return;
  const fill = $('.road-m__fill', m)!, ms = $$('.mstep', m);
  ScrollTrigger.create({
    trigger: m, start: 'top 70%', end: 'bottom 60%', scrub: 0.6,
    onUpdate: (st) => {
      const h = m.clientHeight * st.progress;
      fill.style.height = h + 'px';
      ms.forEach((el) => el.classList.toggle('is-on', h >= el.offsetTop + 10));
    },
  });
}

/* ---------- FAQ ---------- */
let faqDone = false;
function initFaq() {
  if (faqDone) return;
  faqDone = true;
  $$('.qa').forEach((qa) => {
    const btn = $('.qa__q', qa)!;
    btn.addEventListener('click', () => {
      const open = !qa.classList.contains('is-open');
      $$('.qa').forEach((o) => { o.classList.remove('is-open'); $('.qa__q', o)!.setAttribute('aria-expanded', 'false'); });
      if (open) { qa.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); }
      setTimeout(() => ScrollTrigger.refresh(), 650);
    });
  });
}
