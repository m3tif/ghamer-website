/* رحلتنا معك: رأس الخط يمشي مع منتصف الشاشة، وكل خطوة تنوّر أول ما الخط يوصلها */
import { gsap, ScrollTrigger, $, $$ } from '../core';

const LINE = 0.62; // مكان رأس الخط على الشاشة (62% من فوق)

export function initRoad() {
  const path = document.querySelector<SVGPathElement>('#roadPath');
  const stage = $('#roadStage');
  if (path && stage && stage.offsetParent !== null) {
    const svg = path.ownerSVGElement!;
    const L = path.getTotalLength();
    path.style.strokeDasharray = String(L);
    path.style.strokeDashoffset = String(L);
    // عيّنات على المسار: [الطول, y]
    const N = 500;
    const samples: [number, number][] = [];
    for (let i = 0; i <= N; i++) { const l = (L * i) / N; samples.push([l, path.getPointAtLength(l).y]); }
    // أبعد طول وصل له المسار قبل ما ينزل تحت y معيّن (المسار فيه لفّة فنمشي بالترتيب)
    const lengthAtY = (y: number) => {
      let best = 0;
      for (const [l, py] of samples) { if (py <= y) best = l; else if (py > y + 60) break; }
      return best;
    };
    const steps = $$('.step', stage).map((el) => ({ el, dot: $('.step__dot', el)! }));
    const state = { len: 0 };
    const draw = () => { path.style.strokeDashoffset = String(L - state.len); };
    const update = () => {
      const r = svg.getBoundingClientRect();
      const scale = r.width / 876;
      const yInPath = (innerHeight * LINE - r.top) / scale;
      const target = yInPath <= 0 ? 0 : lengthAtY(yInPath);
      gsap.to(state, { len: target, duration: 0.35, ease: 'power2.out', overwrite: true, onUpdate: draw });
      steps.forEach(({ el, dot }) => {
        const d = dot.getBoundingClientRect();
        el.classList.toggle('is-on', d.top + d.height / 2 <= innerHeight * LINE + 10);
      });
    };
    ScrollTrigger.create({ trigger: stage, start: 'top bottom', end: 'bottom top', onUpdate: update, onRefresh: update });
    update();
  }

  // نسخة الجوال: خط عمودي
  const m = $('#roadMobile');
  if (!m || m.offsetParent === null) return;
  const fill = $('.road-m__fill', m)!, ms = $$('.mstep', m);
  const upd = () => {
    const r = m.getBoundingClientRect();
    const h = Math.max(0, Math.min(m.clientHeight, innerHeight * LINE - r.top));
    fill.style.height = h + 'px';
    ms.forEach((el) => el.classList.toggle('is-on', h >= el.offsetTop + 10));
  };
  ScrollTrigger.create({ trigger: m, start: 'top bottom', end: 'bottom top', onUpdate: upd, onRefresh: upd });
  upd();
}
