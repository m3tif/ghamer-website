/* أي رابط لقسم في نفس الصفحة يمشي بنعومة */
import { scrollToTarget } from '../core';
export function initLinks() {
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest?.('a');
    if (e.defaultPrevented || !a || !a.hash || a.target === '_blank') return;
    const url = new URL(a.href, location.href);
    const norm = (p: string) => p.replace(/index\.html$/, '');
    if (norm(url.pathname) !== norm(location.pathname)) return;
    const t = url.hash === '#top' ? 0 : document.querySelector<HTMLElement>(url.hash);
    if (t === null) return;
    e.preventDefault();
    document.dispatchEvent(new CustomEvent('menu:close'));
    scrollToTarget(t);
  });
}
