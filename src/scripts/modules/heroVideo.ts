/* فيديو الهيرو في الرئيسية: يشتغل لوحده ويتعاد، نسخة أصغر للموبايل، ويقف لما يبعد عن الشاشة.
   لو المتصفح منع التشغيل التلقائي (توفير البطارية في الآيفون مثلاً) تظهر صورة ثابتة من الفيديو، ويشتغل مع أول لمسة.
   لو "تقليل الحركة" مفعّل، تفضل الصورة الثابتة ويشتغل بس لو الزائر ضغط على الفيديو نفسه. */
import { $, reduce } from '../core';

const START = 1; // نفس لقطة poster.jpg عشان ما تحصلش نقلة

export function initHeroVideo() {
  const v = $<HTMLVideoElement>('.hero__video');
  if (!v) return;
  const small = matchMedia('(max-width: 800px)').matches || (navigator as any).connection?.saveData;
  let visible = false;
  let allowed = !reduce;
  let ready = reduce; // الفيديو يستنى حركة فتح الإطار تخلص
  const load = () => {
    if (v.src) return;
    v.muted = true;
    v.defaultMuted = true;
    v.preload = 'auto';
    v.addEventListener('loadedmetadata', () => { v.currentTime = START; }, { once: true });
    v.src = (small ? v.dataset.srcSm : v.dataset.srcLg)!;
  };
  const play = () => { if (ready && allowed && visible && !document.hidden && v.paused) { load(); v.play().catch(() => {}); } };

  v.addEventListener('playing', () => v.classList.add('is-on'));
  const go = () => { ready = true; play(); };
  addEventListener('ghamer:hero', go, { once: true });
  setTimeout(go, 8000); // احتياطي
  if (!reduce) load();

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? play() : v.pause(); }, { threshold: 0.05 }).observe(v);
  document.addEventListener('visibilitychange', () => (document.hidden ? v.pause() : play()));
  addEventListener('pageshow', play);
  // لمسة من الزائر بتسمح بالتشغيل حتى في وضع توفير البطارية
  ['touchend', 'click', 'keydown'].forEach((t) => addEventListener(t, play, { passive: true }));
  if (reduce) v.parentElement!.addEventListener('click', () => { allowed = true; play(); });
}
