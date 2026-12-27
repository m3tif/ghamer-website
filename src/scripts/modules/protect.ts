/* حماية المحتوى: يمنع "حفظ باسم" والسحب والنسخ للصور والفيديو والنصوص.
   الروابط وخانات الفورم مستثناة عشان الزائر يقدر ينسخ الرقم والإيميل ويكتب عادي. */
const field = (t: EventTarget | null) => (t as Element | null)?.closest?.('input, textarea, select');
const contact = (t: EventTarget | null) => (t as Element | null)?.closest?.('a[href^="tel:"], a[href^="mailto:"]');

export function initProtect() {
  document.addEventListener('contextmenu', (e) => {
    const el = e.target as Element;
    if (field(el) || contact(el)) return;
    if (el.closest?.('a') && !el.closest('img, video, picture') && !el.querySelector?.('img, video')) return;
    e.preventDefault();
  });
  document.addEventListener('dragstart', (e) => { if (!field(e.target)) e.preventDefault(); });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.code === 'KeyS') e.preventDefault();
  });
}
