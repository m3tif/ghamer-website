/* شرائط متحركة لا نهائية (نسخ المجموعة حسب عرض الشاشة) */
import { $, $$, reduce } from '../core';
const ks = document.createElement('style');
ks.textContent = '@keyframes marqueeShift{from{transform:translate3d(0,0,0)}to{transform:translate3d(calc(-1*var(--shift)),0,0)}}';
document.head.appendChild(ks);

export function setupMarquees() {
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
      track.appendChild(c);
    }
    track.style.setProperty('--shift', gw + 'px');
    const speed = parseFloat(m.dataset.speed || (m.closest('.reviews') ? '55' : '70'));
    track.style.animation = reduce ? 'none' : `marqueeShift ${gw / speed}s linear infinite`;
    if (m.classList.contains('marquee--rev')) track.style.animationDirection = 'reverse';
  });
}
