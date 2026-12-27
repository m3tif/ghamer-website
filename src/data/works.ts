/* أعمالنا — الصور بتتقرا أوتوماتيك من الفولدرات:
   src/assets/works/designs/  ← تصاميم السوشيال (أي مقاس، الأفضل 4:5)
   src/assets/works/ui/       ← لقطات المواقع والمتاجر (صورة طويلة للصفحة كاملة)
   الترتيب بالاسم (01.jpg, 02.jpg …). عشان تضيف عمل: حط الصورة في الفولدر وخلاص.
   اسم العميل (اختياري): ضيفه في labels تحت بنفس اسم الملف.
   ملاحظة: الصور الحالية مؤقتة (مقصوصة من سكرين الفيجما) لحد ما توصل الصور الأصلية. */
import type { ImageMetadata } from 'astro';

const designFiles = import.meta.glob<{ default: ImageMetadata }>('../assets/works/designs/*.{jpg,jpeg,png,webp}', { eager: true });
// الرئيسية (تبويب التصاميم): مجموعات كروت مروّحة جاهزة — src/assets/works/home/ (PNG شفاف)
const homeFiles = import.meta.glob<{ default: ImageMetadata }>('../assets/works/home/*.{png,webp}', { eager: true });
const uiFiles = import.meta.glob<{ default: ImageMetadata }>('../assets/works/ui/*.{jpg,jpeg,png,webp}', { eager: true });

const designLabels: Record<string, string> = {
  '01': 'BearbrickAE', '02': 'طيف للعبايات', '03': 'Lilies & Co', '04': 'Healthy Day', '05': 'طيف للعبايات',
  '06': 'Print Tech', '07': 'Healthy Day', '08': 'طيف للعبايات', '09': 'سدف عبايات', '10': 'طيف للعبايات',
  '11': 'طيف للعبايات', '12': 'Print Tech', '13': 'BearbrickAE', '14': 'Healthy Day', '15': 'طيف للعبايات',
};
const uiLabels: Record<string, string> = {
  '01': 'متجر ROVA', '02': 'متجر عود', '03': 'متجر A29', '04': 'متجر سدف', '05': 'متجر طلة', '06': 'متجر BearbrickAE',
};

export interface Work { key: string; src: ImageMetadata; label: string }
const build = (files: Record<string, { default: ImageMetadata }>, labels: Record<string, string>, kind: string): Work[] =>
  Object.keys(files)
    .sort()
    .map((path) => {
      const key = path.split('/').pop()!.replace(/\.[^.]+$/, '');
      return { key, src: files[path].default, label: labels[key] ?? kind };
    });

export const designWorks = build(designFiles, designLabels, 'تصميم سوشيال ميديا');
export const homeDesignGroups = build(homeFiles, {}, 'نماذج من تصاميمنا');
export const uiWorks = build(uiFiles, uiLabels, 'موقع / متجر إلكتروني');

// التبويبات (نفس الترتيب في الرئيسية وصفحة الأعمال)
export const workTabs = [
  { id: 'designs', label: 'التصاميم' },
  { id: 'ui', label: 'المواقع والمتاجر UI' },
] as const;
