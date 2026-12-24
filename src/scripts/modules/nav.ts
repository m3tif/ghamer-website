/* القائمة: pill متحرك، قائمة الخدمات المنسدلة، قائمة الجوال، حالة السكرول */
import { $, $$, ScrollTrigger } from '../core';

export function initNav() {
  const wrap = $('#navWrap');
  if (!wrap) return { setActive: () => {} };
  const pill = $('.nav__pill');
  const links = $$<HTMLAnchorElement>('.nav__links > li > a');
  // لو الصفحة مش في القائمة (زي تواصل معنا) الـ pill يختفي لحد ما الماوس ييجي على لينك
  let active: HTMLAnchorElement | undefined = links.find((l) => l.classList.contains('is-active'));
  const move = (a?: HTMLElement) => {
    if (!pill) return;
    pill.style.opacity = a ? '' : '0';
    if (!a) return;
    // مكان اللينك بالنسبة للقائمة نفسها (offsetLeft بيغلط مع "خدماتنا" لأن الـ li بتاعها relative)
    const x = a.getBoundingClientRect().left - pill.parentElement!.getBoundingClientRect().left - pill.parentElement!.clientLeft;
    pill.style.width = a.offsetWidth + 'px';
    pill.style.transform = `translateX(${x}px)`;
  };
  /* dropdown: تحت "خدماتنا" — يفتح بالماوس أو بالضغط، ويقفل بالضغط برّه أو Esc */
  const li = $('.has-drop');
  const btn = li ? $<HTMLAnchorElement>('[data-drop]', li) : null;
  // مكان الـ pill وهو "مرتاح": على "خدماتنا" طول ما قايمتها مفتوحة، وإلا على الصفحة الحالية
  const rest = () => move(li?.classList.contains('is-open') ? btn! : active);

  // لو قايمة الخدمات مفتوحة والماوس عدّى على لينك تاني في طريقه للقايمة، ما نحركش الـ pill
  // إلا لو فضل عليه شوية (يعني فعلاً قاصده) — كده الـ pill ما "ينطّش" لوحده
  let hovered: HTMLElement | null = null, hoverT: number | undefined;
  links.forEach((a) => {
    a.addEventListener('mouseenter', () => {
      hovered = a; clearTimeout(hoverT);
      if (li?.classList.contains('is-open') && a !== btn) hoverT = window.setTimeout(() => hovered === a && move(a), 220);
      else move(a);
    });
    a.addEventListener('mouseleave', () => { hovered = null; clearTimeout(hoverT); rest(); });
  });
  const setActive = (a?: HTMLAnchorElement) => {
    if (!a) return;
    links.forEach((l) => l.classList.toggle('is-active', l === a));
    active = a; rest();
  };
  requestAnimationFrame(rest);
  addEventListener('resize', rest);

  if (li && btn) {
    let t: number | undefined;
    const set = (open: boolean) => {
      clearTimeout(t); li.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', String(open)); rest();
    };
    let byHover = false; // لو فتحت بالماوس، أول ضغطة ما تقفلها
    li.addEventListener('mouseenter', () => { if (!li.classList.contains('is-open')) byHover = true; set(true); });
    li.addEventListener('mouseleave', () => { byHover = false; t = window.setTimeout(() => set(false), 180); });
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (byHover) { byHover = false; set(true); return; }
      set(!li.classList.contains('is-open'));
    });
    li.addEventListener('focusout', (e) => { if (!li.contains(e.relatedTarget as Node)) set(false); });
    document.addEventListener('click', (e) => { if (!li.contains(e.target as Node)) set(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
  }

  /* mobile sheet */
  const burger = $('.nav__burger'), sheet = $('#mmenu');
  const setOpen = (open: boolean) => {
    document.body.classList.toggle('nav-open', open);
    burger?.setAttribute('aria-expanded', String(open));
    sheet?.setAttribute('aria-hidden', String(!open));
    document.documentElement.style.overflow = open ? 'hidden' : '';
  };
  if (sheet) document.documentElement.style.setProperty('--nav-h', $('.nav')!.getBoundingClientRect().bottom + 'px');
  burger?.addEventListener('click', () => setOpen(!document.body.classList.contains('nav-open')));
  sheet?.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) setOpen(false); });
  /* خدماتنا في الجوال: تفتح وتقفل */
  const acc = $('.mmenu__acc'), tog = acc ? $('.mmenu__toggle', acc) : null;
  tog?.addEventListener('click', () => {
    const open = !acc!.classList.contains('is-open');
    acc!.classList.toggle('is-open', open);
    tog.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('menu:close', () => setOpen(false));

  /* scroll state + active section on home */
  ScrollTrigger.create({ start: 60, end: 'max', onToggle: (s) => wrap.classList.toggle('is-scrolled', s.isActive) });
  links.filter((l) => l.dataset.sec).forEach((l) => {
    const sec = document.getElementById(l.dataset.sec!);
    if (sec) ScrollTrigger.create({ trigger: sec, start: 'top 45%', end: 'bottom 45%', onToggle: (s) => s.isActive && setActive(l) });
  });
  return { setActive, move: rest };
}
