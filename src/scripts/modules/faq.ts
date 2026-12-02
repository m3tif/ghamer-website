/* الأسئلة الشائعة: سؤال واحد مفتوح بالمرة */
import { ScrollTrigger, $, $$ } from '../core';

export function initFaq() {
  $$('.qa').forEach((qa) => {
    const btn = $('.qa__q', qa)!;
    btn.addEventListener('click', () => {
      const open = !qa.classList.contains('is-open');
      $$('.qa').forEach((o) => { o.classList.remove('is-open'); $('.qa__q', o)!.setAttribute('aria-expanded', 'false'); });
      if (open) { qa.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); }
      setTimeout(() => ScrollTrigger.refresh(), 650);
    });
  });
}
