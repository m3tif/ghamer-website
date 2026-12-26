/* فيديو الدخول: السكرول بيحرّك الفيديو (لقدام ولورا). آخر جزء: الفيديو يصغر ويتدوّر ويطلع لفوق
   والموقع يفتح (القائمة + الهيرو). onOpen بتتنادى مرة واحدة لما الموقع يفتح. */
import { gsap, ScrollTrigger, $, $$, scrollToTarget } from '../core';

const VIDEO_END = 0.9; // نسبة السكرول اللي الفيديو بيخلص عندها، والباقي للخروج

export function initVideoIntro(onOpen: () => void): boolean {
  const sec = $<HTMLElement>('#intro');
  if (!sec) return false;
  const root = document.documentElement;
  const video = $<HTMLVideoElement>('.vintro__video', sec)!;
  const frame = $<HTMLElement>('.vintro__frame', sec)!;
  const bar = $<HTMLElement>('.vintro__bar i', sec)!;
  const hint = $<HTMLElement>('.vintro__hint', sec)!;
  const caps = $$<HTMLElement>('.vintro__cap', sec).map((el) => ({ el, a: +el.dataset.from!, b: +el.dataset.to! }));

  // نختار النسخة على حسب الشاشة
  const small = matchMedia('(max-width: 800px)').matches || (navigator as any).connection?.saveData;
  video.src = (small ? video.dataset.srcSm : video.dataset.srcLg)!;
  video.load();
  // iOS: لازم play مرة عشان يسمح بالتقديم
  const unlock = () => video.play().then(() => video.pause()).catch(() => {});
  video.addEventListener('loadeddata', unlock, { once: true });
  addEventListener('touchstart', unlock, { once: true, passive: true });

  let opened = false, fired = false;
  const open = () => {
    if (opened) return; opened = true; root.classList.remove('in-intro');
    if (!fired) { fired = true; onOpen(); } // دخول الهيرو مرة واحدة بس
  };

  let target = 0, cur = 0, p = 0;
  const st = ScrollTrigger.create({
    trigger: sec, start: 'top top', end: 'bottom bottom',
    onUpdate: (s) => { p = s.progress; },
  });
  root.classList.toggle('in-intro', st.progress < 0.97);
  if (st.progress >= 0.97 || scrollY > sec.offsetTop + sec.offsetHeight - innerHeight) open();

  const tick = () => {
    const dur = video.duration || 23;
    const vp = Math.min(1, p / VIDEO_END);
    target = vp * (dur - 0.05);
    cur += (target - cur) * 0.18;
    if (Math.abs(target - cur) < 0.004) cur = target;
    if (video.readyState >= 2 && !video.seeking && Math.abs(video.currentTime - cur) > 0.03) video.currentTime = cur;

    // الكلام: يظهر ويختفي على حسب الوقت
    for (const c of caps) {
      const t = (cur - c.a) / (c.b - c.a);
      const vis = t <= 0 || t >= 1 ? 0 : Math.min(1, t / 0.18, (1 - t) / 0.18);
      c.el.style.opacity = vis.toFixed(3);
      c.el.style.transform = `translateY(${((1 - vis) * (t < 0.5 ? 40 : -30)).toFixed(1)}px) scale(${(0.94 + vis * 0.06).toFixed(3)})`;
      c.el.style.filter = vis < 1 ? `blur(${((1 - vis) * 8).toFixed(1)}px)` : '';
    }
    bar.style.transform = `scaleX(${vp.toFixed(4)})`;
    hint.style.opacity = String(Math.max(0, 1 - p * 25));

    // الخروج: الفيديو يصغر ويتدوّر كأنه كارت بيطلع
    const e = Math.max(0, (p - VIDEO_END) / (1 - VIDEO_END));
    const ee = e * e * (3 - 2 * e);
    frame.style.transform = ee ? `scale(${(1 - ee * 0.12).toFixed(4)}) translateY(${(-ee * 4).toFixed(2)}%)` : '';
    frame.style.borderRadius = ee ? `${(ee * 48).toFixed(1)}px` : '';
    frame.style.opacity = ee ? (1 - ee * 0.35).toFixed(3) : '';

    root.classList.toggle('in-intro', p < 0.97 && !opened);
    if (p >= 0.95) open();
    else if (opened && p < 0.6) { opened = false; root.classList.add('in-intro'); } // لو رجع لفوق جوه الفيديو، القائمة تستخبى تاني
  };

  let on = false;
  const loop = () => { tick(); if (on) requestAnimationFrame(loop); };
  new IntersectionObserver(([en]) => { const was = on; on = en.isIntersecting; if (on && !was) loop(); }).observe(sec);
  tick();

  $<HTMLButtonElement>('.vintro__skip', sec)!.addEventListener('click', () => scrollToTarget($('#hero')));
  return true;
}
