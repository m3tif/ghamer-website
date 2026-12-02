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
| رقم الجوال، الإيميل، روابط السوشيال، القائمة | `src/data/site.ts` |
| الخدمات (إضافة/تعديل/حذف) + صفحاتها | `src/data/services.ts` |
| الآراء، الأسئلة الشائعة، العملاء، الأرقام، رحلتنا | `src/data/content.ts` |
| الألوان والخطوط والستايل | `src/styles/ghamer.css` |
| الحركة (GSAP + Lenis) | `src/scripts/main.ts` |

**إضافة خدمة جديدة:** أضف كائن في `services.ts` مع `page: true` → تنبني صفحتها تلقائياً على `/services/<slug>/` وتظهر في القائمة والفوتر وكاروسيل الرئيسية.

**إضافة صورة لخدمة:** حط الصورة في `src/assets/services/` واستوردها في `services.ts` (شوف مثال social-media).

## الهيكلة
```
src/
  data/         ← كل المحتوى (بدون ما تلمس الكود)
  components/   ← Nav, Footer, Cta, Faq, Reviews, Clients, WhyCards, PageHero, Split, Icon
  layouts/Base.astro
  pages/        ← index, about, services/[slug], blog, 404
  assets/       ← الصور (تتحول WebP تلقائياً)
```

## ملاحظات
- المدونة جاهزة كصفحة "قريباً" — ممكن تتوسع بمقالات Markdown أو CMS (مثل Sanity / Decap).
