/* فيديو الهيرو في الرئيسية: يشتغل لوحده ويتعاد، نسخة أصغر للموبايل، ويقف لما يبعد عن الشاشة.
   لو "تقليل الحركة" مفعّل عند الزائر، تفضل الصورة الثابتة (poster). */
import { $, reduce } from '../core';

export function initHeroVideo() {
  const v = $<HTMLVideoElement>('.hero__video');
  if (!v || reduce) return;
  const small = matchMedia('(max-width: 800px)').matches || (navigator as any).connection?.saveData;
  v.src = (small ? v.dataset.srcSm : v.dataset.srcLg)!;
  v.preload = 'auto';
  const play = () => v.play().catch(() => {});
  new IntersectionObserver(([e]) => (e.isIntersecting ? play() : v.pause()), { threshold: 0.05 }).observe(v);
  document.addEventListener('visibilitychange', () => (document.hidden ? v.pause() : play()));
}
