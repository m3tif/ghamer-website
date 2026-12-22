/* خريطة المناطق: تظهر الدول ثم النقاط والخطوط والأسماء، وبعدها دولة "تنوّر" بالدور */
import { gsap, $, $$ } from '../core';

export function initRegions() {
  const wrap = $('.rg-wrap');
  if (!wrap) return;
  const hl = $$<SVGPathElement>('.rg-hl', wrap);
  const lines = $$<SVGLineElement>('.rg-line', wrap);
  const dots = $$('.rg-dot', wrap);
  const labels = $$('.rg-label', wrap);

  // الخطوط تبدأ من النقطة وتتمد لحد الاسم
  lines.forEach((l) => l.setAttribute('x2', l.getAttribute('x1')!) || l.setAttribute('y2', l.getAttribute('y1')!));

  const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
  tl.from($$('.rg-land:not(.rg-hl)', wrap), { opacity: 0, duration: 1 })
    .from(hl, { opacity: 0, scale: 0.92, transformOrigin: '50% 50%', stagger: 0.08, duration: 0.9 }, '-=0.6')
    .from(dots, { scale: 0, transformOrigin: '50% 50%', stagger: 0.08, duration: 0.6, ease: 'back.out(3)' }, '-=0.5')
    .to(lines, {
      attr: { x2: (_: number, el: SVGLineElement) => el.dataset.lx!, y2: (_: number, el: SVGLineElement) => el.dataset.ly! },
      stagger: 0.08, duration: 0.7, ease: 'power3.out',
    }, '-=0.4')
    .from(labels, { opacity: 0, y: 12, stagger: 0.08, duration: 0.7, clearProps: 'opacity,transform' }, '-=0.6');

  let timer = 0, i = 0;
  const cycle = () => {
    hl.forEach((p) => p.classList.remove('is-hot'));
    hl[i++ % hl.length]?.classList.add('is-hot');
  };

  gsap.timeline({
    scrollTrigger: {
      trigger: wrap, start: 'top 80%', end: 'bottom top',
      onEnter: () => tl.play(),
      onToggle: (st) => {
        clearInterval(timer);
        if (st.isActive) timer = window.setInterval(cycle, 1600);
        else hl.forEach((p) => p.classList.remove('is-hot'));
      },
    },
  });
}
