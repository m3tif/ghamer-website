/* تبويبات الأعمال: المؤشر المتحرك + تبليغ اللي بيستخدمها بالتغيير */
import { $$ } from '../core';

export function bindTabs(root: HTMLElement, onChange: (id: string) => void) {
  const ind = root.querySelector<HTMLElement>('.wtabs__ind');
  const btns = $$<HTMLButtonElement>('.wtabs__btn', root);
  const place = (b: HTMLElement) => {
    if (!ind) return;
    const x = b.getBoundingClientRect().left - root.getBoundingClientRect().left - root.clientLeft;
    ind.style.width = b.offsetWidth + 'px';
    ind.style.transform = `translateX(${x}px)`;
  };
  const select = (id: string, silent = false) => {
    const b = btns.find((x) => x.dataset.tab === id);
    if (!b) return;
    btns.forEach((x) => { const on = x === b; x.classList.toggle('is-active', on); x.setAttribute('aria-selected', String(on)); });
    place(b);
    if (!silent) onChange(id);
  };
  btns.forEach((b) => b.addEventListener('click', () => { if (!b.classList.contains('is-active')) select(b.dataset.tab!); }));
  const cur = () => btns.find((x) => x.classList.contains('is-active'));
  requestAnimationFrame(() => cur() && place(cur()!));
  addEventListener('resize', () => cur() && place(cur()!));
  document.fonts?.ready.then(() => cur() && place(cur()!));
  return { select };
}
