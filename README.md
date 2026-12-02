# موقع غامر — Ghamer Website

موقع ثابت (Static) مبني بـ **Astro**: سريع جداً، بدون JavaScript تقريباً (2KB)، صور WebP متجاوبة تلقائياً، وخطوط مستضافة محلياً.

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
| الألوان والخطوط | `src/styles/global.css` |

**إضافة خدمة جديدة:** أضف كائن في `services.ts` مع `page: true` → تنبني صفحتها تلقائياً على `/services/<slug>/` وتظهر في القائمة والفوتر وكاروسيل الرئيسية.

**إضافة صورة لخدمة:** حط الصورة في `src/assets/services/` واستوردها في `services.ts` (شوف مثال social-media).

## الهيكلة
```
src/
  data/         ← كل المحتوى (بدون ما تلمس الكود)
  components/   ← Header, Footer, ServicesCarousel, NumberedCards, Journey, Testimonials, Faq, CtaBanner, PageHero, Intro, Clients
  layouts/Base.astro
  pages/        ← index, about, services/[slug], blog, 404
  assets/       ← الصور (تتحول WebP تلقائياً)
```

## ملاحظات
- خط العناوين في التصميم "Palestine". حالياً مستخدم Lalezar بديل؛ حط ملف الخط في `public/fonts/` وفعّل الـ @font-face في `global.css`.
- المدونة جاهزة كصفحة "قريباً" — ممكن تتوسع بمقالات Markdown أو CMS (مثل Sanity / Decap).
