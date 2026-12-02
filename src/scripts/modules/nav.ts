/* القائمة: pill متحرك، قائمة الخدمات المنسدلة، قائمة الجوال، حالة السكرول */
import { $, $$, lenis, ScrollTrigger } from '../core';

export function initNav() {
  const wrap = $('#navWrap');
  if (!wrap) return { setActive: () => {} };
  const pill = $('.nav__pill');
  const links = $$<HTMLAnchorElement>('.nav__links a');
  let active = links.find((l) => l.classList.contains('is-active')) || links[0];
  const move = (a?: HTMLElement) => {
    if (!a || !pill) return;
    pill.style.width = a.offsetWidth + 'px';
    pill.style.transform = `translateX(${a.offsetLeft}px)`;
  };
  links.forEach((a) => {
    a.addEventListener('mouseenter', () => move(a));
    a.addEventListener('mouseleave', () => move(active));
  });
  const setActive = (a?: HTMLAnchorElement) => {
    if (!a) return;
    links.forEach((l) => l.classList.toggle('is-active', l === a));
    active = a; move(a);
  };
  requestAnimationFrame(() => move(active));
  addEventListener('resize', () => move(active));

  /* dropdown: يفتح تحت "خدماتنا" بالظبط */
  const btn = $('[data-drop]'), drop = $('#navDrop');
  if (btn && drop) {
    let t: number | undefined;
    const place = () => {
      const r = btn.getBoundingClientRect(), w = wrap.getBoundingClientRect();
      const half = drop.offsetWidth / 2, x = r.left + r.width / 2 - w.left;
      wrap.style.setProperty('--drop-x', Math.min(Math.max(x, half + 12), w.width - half - 12) + 'px');
      drop.style.setProperty('--caret', x + 'px');
    };
    const open = () => { clearTimeout(t); place(); wrap.classList.add('drop-open'); btn.setAttribute('aria-expanded', 'true'); };
    const close = () => { t = window.setTimeout(() => { wrap.classList.remove('drop-open'); btn.setAttribute('aria-expanded', 'false'); }, 160); };
    [btn, drop].forEach((el) => { el.addEventListener('mouseenter', open); el.addEventListener('mouseleave', close); });
    btn.addEventListener('focus', open);
    drop.addEventListener('focusout', (e) => { if (!drop.contains(e.relatedTarget as Node)) close(); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape') wrap.classList.remove('drop-open'); });
  }

  /* mobile sheet */
  const burger = $('.nav__burger'), sheet = $('#mmenu');
  const setOpen = (open: boolean) => {
    document.body.classList.toggle('nav-open', open);
    burger?.setAttribute('aria-expanded', String(open));
    sheet?.setAttribute('aria-hidden', String(!open));
    if (lenis) open ? lenis.stop() : lenis.start();
    document.documentElement.style.overflow = open ? 'hidden' : '';
  };
  if (sheet) document.documentElement.style.setProperty('--nav-h', $('.nav')!.getBoundingClientRect().bottom + 'px');
  burger?.addEventListener('click', () => setOpen(!document.body.classList.contains('nav-open')));
  sheet?.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) setOpen(false); });
  document.addEventListener('menu:close', () => setOpen(false));

  /* scroll state + active section on home */
  ScrollTrigger.create({ start: 60, end: 'max', onToggle: (s) => wrap.classList.toggle('is-scrolled', s.isActive) });
  links.filter((l) => l.dataset.sec).forEach((l) => {
    const sec = document.getElementById(l.dataset.sec!);
    if (sec) ScrollTrigger.create({ trigger: sec, start: 'top 45%', end: 'bottom 45%', onToggle: (s) => s.isActive && setActive(l) });
  });
  return { setActive, move: () => move(active) };
}
