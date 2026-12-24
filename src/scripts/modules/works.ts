/* صفحة أعمالنا:
   - تبويبات بتبدّل بين التصاميم والمواقع بحركة (والرابط بيتغير #ui / #designs)
   - التصاميم: كل عمود بيتحرك بسرعة مختلفة مع السكرول + العناصر بتطلع وإنت نازل
   - المواقع: الصفحة جوه إطار المتصفح بتتصفح لوحدها لما الماوس ييجي عليها (أو لما تظهر على الموبايل)
   - العارض الكبير (lightbox): أسهم + كيبورد + سحب بالصباع */
import { gsap, ScrollTrigger, $, $$, reduce, lenis } from '../core';
import { bindTabs } from './workTabs';

export function initWorks() {
  const tabsEl = $<HTMLElement>('.wtabs[data-tabs="works"]');
  if (!tabsEl) return;
  const panels = $$<HTMLElement>('.wpanel');
  const panel = (id: string) => panels.find((p) => p.dataset.panel === id)!;
  const wide = matchMedia('(min-width: 701px)');

  /* ---------- حركة الظهور + البارالاكس ---------- */
  let triggers: ScrollTrigger[] = [];
  const animatePanel = (p: HTMLElement, first = false) => {
    triggers.forEach((t) => t.kill()); triggers = [];
    if (reduce) return;
    const items = $$<HTMLElement>('.wpost, .wsite', p);
    gsap.set(items, { clearProps: 'all' });
    if (!first) gsap.from(items.slice(0, 9), { y: 70, opacity: 0, scale: 0.94, duration: 0.9, stagger: 0.06, ease: 'expo.out', clearProps: 'all' });
    triggers.push(...ScrollTrigger.batch(first ? items : items.slice(9), {
      start: 'top 92%', once: true,
      onEnter: (els) => gsap.from(els, { y: 80, opacity: 0, clipPath: 'inset(18% 0 0 0 round 18px)', duration: 1, stagger: 0.08, ease: 'expo.out', clearProps: 'all' }),
    }));
    if (wide.matches) {
      $$<HTMLElement>('.wgrid__col', p).forEach((col, c) => {
        const amt = [-60, 50, -90][c] ?? 0;
        const tw = gsap.fromTo(col, { y: -amt / 2 }, { y: amt / 2, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
        triggers.push(tw.scrollTrigger!);
      });
    }
    ScrollTrigger.refresh();
  };

  /* ---------- التبديل ---------- */
  let current = location.hash === '#ui' ? 'ui' : 'designs';
  const show = (id: string, first = false) => {
    const from = panel(current), to = panel(id);
    const swap = () => {
      from.hidden = true; to.hidden = false; current = id;
      history.replaceState(null, '', id === 'ui' ? '#ui' : location.pathname);
      animatePanel(to, first);
    };
    if (first || reduce || from === to) { panels.forEach((p) => (p.hidden = p !== to)); current = id; animatePanel(to, true); return; }
    gsap.to($$('.wpost, .wsite', from), { y: 30, opacity: 0, duration: 0.3, stagger: 0.015, ease: 'power2.in', onComplete: swap });
  };
  const tabs = bindTabs(tabsEl, (id) => show(id));
  tabs.select(current, true);
  show(current, true);

  /* ---------- المواقع: تتصفح لوحدها ---------- */
  const sites = $$<HTMLElement>('.wsite');
  const measure = (s: HTMLElement) => {
    const view = s.querySelector<HTMLElement>('.wsite__view')!, shot = s.querySelector<HTMLImageElement>('.wsite__shot')!;
    const shift = Math.max(0, shot.offsetHeight - view.offsetHeight);
    s.style.setProperty('--shift', shift + 'px');
    s.style.setProperty('--dur', Math.max(2.5, shift / 260).toFixed(2) + 's'); // سرعة ثابتة تقريباً مهما كان طول الصفحة
  };
  sites.forEach((s) => {
    const shot = s.querySelector<HTMLImageElement>('.wsite__shot')!;
    if (shot.complete) measure(s); else shot.addEventListener('load', () => measure(s), { once: true });
    s.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { measure(s); s.classList.add('is-scrolling'); } });
    s.addEventListener('pointerleave', () => s.classList.remove('is-scrolling'));
  });
  addEventListener('resize', () => sites.forEach(measure));
  // على الموبايل (مفيش ماوس): الصفحة تتصفح لوحدها وهي ظاهرة
  if (!matchMedia('(hover: hover)').matches && !reduce) {
    const io = new IntersectionObserver((es) => es.forEach((en) => {
      const s = en.target as HTMLElement; measure(s); s.classList.toggle('is-scrolling', en.isIntersecting);
    }), { threshold: 0.6 });
    sites.forEach((s) => io.observe(s));
  }

  /* ---------- العارض الكبير ---------- */
  const lb = $<HTMLDialogElement>('#lb');
  if (!lb) return;
  const img = lb.querySelector<HTMLImageElement>('.lb__img')!, stage = lb.querySelector<HTMLElement>('.lb__stage')!;
  const cap = lb.querySelector<HTMLElement>('.lb__cap')!, count = lb.querySelector<HTMLElement>('.lb__count')!;
  let list: HTMLElement[] = [], idx = 0, kind = 'designs';
  const render = (dir = 0) => {
    const el = list[idx];
    img.src = el.dataset.full!; img.alt = el.getAttribute('aria-label')!.replace('عرض: ', '');
    cap.textContent = img.alt; count.textContent = `${idx + 1} / ${list.length}`;
    stage.scrollTop = 0;
    if (!reduce) gsap.fromTo(img, { opacity: 0, x: dir * -40, scale: dir ? 1 : 0.96 }, { opacity: 1, x: 0, scale: 1, duration: 0.5, ease: 'expo.out' });
  };
  const open = (el: HTMLElement) => {
    kind = el.dataset.lb!;
    list = $$<HTMLElement>(`[data-lb="${kind}"]`).sort((a, b) => +a.dataset.i! - +b.dataset.i!);
    idx = list.indexOf(el);
    lb.classList.toggle('is-site', kind === 'ui'); lb.classList.toggle('is-post', kind !== 'ui');
    lb.showModal(); lenis?.stop(); render();
  };
  const go = (d: number) => { idx = (idx + d + list.length) % list.length; render(d); };
  $$<HTMLElement>('[data-lb]').forEach((el) => el.addEventListener('click', () => open(el)));
  lb.querySelector('.lb__close')!.addEventListener('click', () => lb.close());
  lb.querySelector('.lb__nav--next')!.addEventListener('click', () => go(1));
  lb.querySelector('.lb__nav--prev')!.addEventListener('click', () => go(-1));
  lb.addEventListener('close', () => lenis?.start());
  lb.addEventListener('click', (e) => { if (e.target === lb || e.target === stage) lb.close(); });
  lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') go(1); if (e.key === 'ArrowRight') go(-1); });
  let sx: number | null = null;
  stage.addEventListener('pointerdown', (e) => (sx = e.clientX));
  stage.addEventListener('pointerup', (e) => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1); });
}
