/* الوضع الفاتح/الغامق: يتحفظ في المتصفح */
import { $$ } from '../core';

export function initTheme() {
  const root = document.documentElement;
  const meta = document.querySelector<HTMLMetaElement>('meta[name=theme-color]');
  const apply = (light: boolean) => {
    root.classList.add('theme-anim');
    if (light) root.dataset.theme = 'light';
    else delete root.dataset.theme;
    if (meta) meta.content = light ? '#f9f1ea' : '#000000';
    try { localStorage.setItem('ghamer-theme', light ? 'light' : 'dark'); } catch {}
    setTimeout(() => root.classList.remove('theme-anim'), 500);
  };
  $$('[data-theme-toggle]').forEach((b) => {
    const sync = () => b.setAttribute('aria-pressed', String(root.dataset.theme === 'light'));
    sync();
    b.addEventListener('click', () => { apply(root.dataset.theme !== 'light'); $$('[data-theme-toggle]').forEach((x) => x.setAttribute('aria-pressed', String(root.dataset.theme === 'light'))); });
  });
}
