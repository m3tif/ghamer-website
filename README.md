# موقع غامر — Ghamer Website

موقع ثابت (Static) مبني بـ **Astro**: المحتوى كله HTML جاهز، الحركة بـ GSAP + ScrollTrigger + Lenis في ملف واحد، صور WebP متجاوبة تلقائياً، وخطوط مستضافة محلياً (Palestine + Cairo).

## التشغيل
```bash
npm install
npm run dev        # تطوير على http://localhost:4321
npm run build      # بناء للإنتاج في dist/
npm run build:portable  # نفس البناء بروابط نسبية (يشتغل من أي مجلد)
```
**النشر تلقائي:** أي push على `main` ينشر الموقع على GitHub Pages عبر `.github/workflows/deploy.yml`.
وتقدر ترفع `dist/` على أي استضافة ثانية: Vercel / Netlify / Cloudflare Pages / Hostinger.

## وين أعدّل؟
| أبي أعدّل | الملف |
|---|---|
| صور أعمالنا (تصاميم / مواقع) | حط الصور في `src/assets/works/designs` أو `src/assets/works/ui` (بالترتيب 01, 02…)، واسم العميل في `src/data/works.ts` |
| رقم الجوال، الإيميل، روابط السوشيال، القائمة | `src/data/site.ts` |
| الخدمات (إضافة/تعديل/حذف) + صفحاتها | `src/data/services.ts` |
| الآراء، الأسئلة الشائعة، العملاء، الأرقام، رحلتنا | `src/data/content.ts` |
| الألوان والخطوط والأزرار | `src/styles/parts/base.css` |
| القائمة + قائمة الجوال | `src/styles/parts/nav.css` |
| الوضع الفاتح (ألوانه) | `src/styles/parts/light.css` — كل الألوان في أول الملف |
| ستايل كل جزء | `src/styles/parts/*.css` (hero, home, pages, footer, responsive) |
| الحركة | `src/scripts/modules/*.ts` — كل ميزة في ملف، و`main.ts` يشغّلهم |

**إضافة خدمة جديدة:** أضف كائن في `services.ts` مع `page: true` → تنبني صفحتها تلقائياً على `/services/<slug>/` وتظهر في القائمة والفوتر وكاروسيل الرئيسية.

**إضافة صورة لخدمة:** حط الصورة في `src/assets/services/` واستوردها في `services.ts` (شوف مثال social-media).

## الهيكلة
```
src/
  data/         ← كل المحتوى (بدون ما تلمس الكود)
  components/   ← Nav, Footer, Cta, Faq, Reviews, Clients, WhyCards, PageHero, Split, Icon
  scripts/      ← core.ts (GSAP + Lenis) + modules/ (nav, intro, reveal, growth, services, carousel, road, faq, marquee, pointer)
  styles/       ← index.css يجمع parts/
  layouts/Base.astro
  pages/        ← index, about, services/[slug], blog, 404
  assets/       ← الصور (تتحول WebP تلقائياً)
```

## ملاحظات
- المدونة جاهزة كصفحة "قريباً" — ممكن تتوسع بمقالات Markdown أو CMS (مثل Sanity / Decap).
