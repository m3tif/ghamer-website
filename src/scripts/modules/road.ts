/* رحلتنا معك: الخط ينرسم مع السكرول والخطوات تنوّر */
import { ScrollTrigger, $, $$ } from '../core';

export function initRoad() {
  const path = document.querySelector<SVGPathElement>('#roadPath');
  const stage = $('#roadStage');
  if (path && stage && stage.offsetParent !== null) {
    const L = path.getTotalLength();
    path.style.strokeDasharray = String(L);
    path.style.strokeDashoffset = String(L);
    const samples: [number, number, number][] = [];
    for (let i = 0; i <= 400; i++) { const l = (L * i) / 400; const p = path.getPointAtLength(l); samples.push([l, p.x, p.y]); }
    const steps = $$('.step', stage);
    const at = steps.map((el) => {
      const x = +el.dataset.cx! + 33.5 - 311, y = +el.dataset.cy! + 33.5 - 33;
      let best = 0, bd = Infinity;
      samples.forEach(([l, px, py]) => { const d = (px - x) ** 2 + (py - y) ** 2; if (d < bd) { bd = d; best = l; } });
      return best;
    });
    ScrollTrigger.create({
      trigger: stage, start: 'top 62%', end: 'bottom 78%', scrub: 0.5,
      onUpdate: (st) => {
        const len = L * st.progress;
        path.style.strokeDashoffset = String(L - len);
        steps.forEach((el, i) => el.classList.toggle('is-on', len >= at[i] - 30));
      },
    });
  }
  const m = $('#roadMobile');
  if (!m || m.offsetParent === null) return;
  const fill = $('.road-m__fill', m)!, ms = $$('.mstep', m);
  ScrollTrigger.create({
    trigger: m, start: 'top 70%', end: 'bottom 60%', scrub: 0.5,
    onUpdate: (st) => {
      const h = m.clientHeight * st.progress;
      fill.style.height = h + 'px';
      ms.forEach((el) => el.classList.toggle('is-on', h >= el.offsetTop + 10));
    },
  });
}
