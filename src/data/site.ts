// إعدادات الموقع العامة: عدّل هنا بيانات التواصل والروابط وتنعكس على كل الصفحات.
export const site = {
  name: 'غامر',
  nameEn: 'GHAMER',
  url: 'https://ghameragency.com',
  tagline: 'غامر دليلك للتطوير',
  description:
    'شركة غامر للتسويق – شريكك في النمو الرقمي داخل السعودية والخليج. استراتيجية، إبداع، وتنفيذ تحت سقف واحد.',
  contact: {
    phone: '+966 58 385 1020',
    phoneHref: 'tel:+966583851020',
    whatsapp: 'https://wa.me/966583851020',
    email: 'ghamerpluss@gmail.com',
    hq: 'المقر الإداري: بريدة، القصيم',
    tech: 'الفريق التقني: الرياض',
    website: 'ghameragency.com',
  },
  // TODO: حط روابط الحسابات الحقيقية
  socials: [
    { name: 'Instagram', icon: 'instagram', href: '#' },
    { name: 'X', icon: 'x', href: '#' },
    { name: 'TikTok', icon: 'tiktok', href: '#' },
    { name: 'LinkedIn', icon: 'linkedin', href: '#' },
    { name: 'WhatsApp', icon: 'whatsapp', href: 'https://wa.me/966583851020' },
  ],
  nav: [
    { label: 'الرئيسية', href: '/' },
    { label: 'عن غامر', href: '/about/' },
    { label: 'خدماتنا', href: '/#services', dropdown: true },
    { label: 'المدونة', href: '/blog/' },
  ],
  quickLinks: [
    { label: 'الرئيسية', href: '/' },
    { label: 'عن غامر', href: '/about/' },
    { label: 'خدماتنا', href: '/#services' },
    { label: 'أعمالنا', href: '/#works' },
    { label: 'رحلتنا معك', href: '/#journey' },
    { label: 'الأسئلة الشائعة', href: '/#faq' },
  ],
};
