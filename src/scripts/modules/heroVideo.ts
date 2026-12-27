/* فيديو الهيرو في الرئيسية: يشتغل لوحده ويتعاد، نسخة أصغر للموبايل، ويقف لما يبعد عن الشاشة.
   1) حركة فتح الإطار تتم على صورة ثابتة (أول لقطة في الفيديو)، وبعدها الفيديو يكمّل منها.
   2) الآيفون في وضع توفير البطارية بيمنع أي فيديو يشتغل لوحده، فنشغّل مكانه نسخة WebP متحركة من نفس الفيديو (الصور المتحركة مش ممنوعة).
   3) لو "تقليل الحركة" مفعّل تفضل الصورة الثابتة، ويشتغل لو الزائر ضغط على الفيديو. */
import { $, reduce } from '../core';

export function initHeroVideo() {
  const v = $<HTMLVideoElement>('.hero__video');
  const still = $<HTMLImageElement>('.hero__still');
  if (!v || !still) return;
  const small = matchMedia('(max-width: 800px)').matches || (navigator as any).connection?.saveData;
  let visible = false;
  let allowed = !reduce;
  let ready = reduce; // الفيديو يستنى حركة فتح الإطار تخلص
  let motion = false; // شغالين بالنسخة المتحركة بدل الفيديو

  const load = () => {
    if (v.src) return;
    v.muted = true;
    v.defaultMuted = true;
    v.preload = 'auto';
    v.src = (small ? v.dataset.srcSm : v.dataset.srcLg)!;
  };
  const useMotion = () => {
    if (motion) return;
    motion = true;
    const src = still.dataset.motion!;
    const im = new Image();
    im.onload = () => {
      if (!v.paused) return; // الفيديو اشتغل في الوقت ده
      still.src = src;
      v.removeAttribute('src');
      v.load();
    };
    im.onerror = () => { motion = false; };
    im.src = src;
  };
  const play = () => {
    if (!ready || !allowed || !visible || document.hidden || !v.paused) return;
    if (motion && still.src.endsWith(still.dataset.motion!)) return;
    load();
    v.play().catch((e) => { if (e?.name === 'NotAllowedError') useMotion(); });
  };

  v.addEventListener('playing', () => still.classList.add('is-off'));
  const go = () => { ready = true; play(); };
  addEventListener('ghamer:hero', go, { once: true });
  setTimeout(go, 8000); // احتياطي
  if (!reduce) load();

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? play() : v.pause(); }, { threshold: 0.05 }).observe(v);
  document.addEventListener('visibilitychange', () => (document.hidden ? v.pause() : play()));
  addEventListener('pageshow', play);
  ['touchend', 'click', 'keydown'].forEach((t) => addEventListener(t, play, { passive: true }));
  if (reduce) v.parentElement!.addEventListener('click', () => { allowed = true; play(); });
}
