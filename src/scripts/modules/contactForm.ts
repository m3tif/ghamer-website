/* فورم التواصل: يتأكد من البيانات ويفتح واتساب برسالة مرتبة */
import { $ } from '../core';

export function initContactForm() {
  const form = $<HTMLFormElement>('#contactForm');
  if (!form) return;
  const err = $<HTMLElement>('.cform__error', form)!;
  const done = $<HTMLElement>('.cform__done', form)!;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = new FormData(form);
    const name = String(d.get('name') || '').trim();
    const phone = String(d.get('phone') || '').trim();
    const email = String(d.get('email') || '').trim();
    const msg = String(d.get('message') || '').trim();
    const svc = d.getAll('service').map(String);

    const checks: [string, boolean, string][] = [
      ['name', name.length >= 2, 'اكتب اسمك'],
      ['phone', phone.replace(/\D/g, '').length >= 8, 'اكتب رقم جوال صحيح'],
      ['email', !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), 'الإيميل مو صحيح'],
    ];
    const problems: string[] = [];
    for (const [field, ok, label] of checks) {
      const el = form.querySelector(`[name="${field}"]`);
      if (ok) el?.removeAttribute('aria-invalid');
      else { el?.setAttribute('aria-invalid', 'true'); problems.push(label); }
    }
    if (problems.length) {
      err.textContent = problems.join(' — ');
      err.hidden = false; done.hidden = true;
      return;
    }
    err.hidden = true;

    const text = [
      'السلام عليكم، حاب أتواصل مع غامر 👋',
      `الاسم: ${name}`,
      `الجوال: ${phone}`,
      email && `الإيميل: ${email}`,
      svc.length ? `الخدمات: ${svc.join('، ')}` : '',
      msg && `عن المشروع: ${msg}`,
    ].filter(Boolean).join('\n');
    window.open(`${form.dataset.wa}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    done.hidden = false;
  });
}
