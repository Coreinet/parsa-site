import { about } from '@/content/about';
import { copy, type Locale, type PageCopy } from '@/content/i18n';
import { site } from '@/content/site';

/**
 * Page copy for every language in one shape. Persian and Turkish come from content/i18n.ts;
 * English is assembled here from content/site.ts and content/about.ts. Same rule as those
 * files: only facts Parsa has confirmed.
 */
export interface Scenes extends PageCopy {
  /** The name split for the title card: first line, second line. */
  nameLines: [string, string];
  aboutTitle: string;
  scroll: string;
  caseStudy: string;
  menu: string;
  lightMode: string;
  darkMode: string;
  backToTop: string;
  elsewhere: string;
  email: string;
  writesAbout: string;
  /** Questions people (and answer engines) ask about Parsa, answered only from confirmed facts. {placeholders} are filled on the page. */
  faq: { title: string; items: { q: string; a: string }[] };
  notFoundTitle: string;
  notFoundText: string;
  goHome: string;
}

const english: PageCopy = {
  name: site.name,
  portraitAlt: site.portrait.alt,
  meta: {
    '/': {
      title: `${site.name} – Software, Web & Mobile Developer`,
      description: `${site.name} is a software developer building web and mobile applications and working with AI. Projects, writing, and how to get in touch.`
    },
    '/about': {
      title: `About ${site.name} – Software Developer`,
      description: `${site.name} is a freelance software developer working on web and mobile applications and artificial intelligence, programming since 2021. Profile, skills, projects and links.`
    },
    '/work': {
      title: `Work & Projects – ${site.name}`,
      description: `Projects by ${site.name}, freelance software developer: web, mobile and AI work, each with a case study covering the problem, the approach and the result.`
    },
    '/contact': {
      title: `Contact ${site.name} – Hire a Software Developer`,
      description: `Contact ${site.name}, freelance software developer, about a web, mobile or AI project. Email, contact form, GitHub, LinkedIn and Instagram.`
    }
  },
  roles: 'Software developer · Web · Mobile · AI',
  intro: site.intro,
  availability: site.availability,
  localTime: 'local time',
  startProject: 'Start a project',
  seeWork: 'See the work',
  statement: about.statement,
  bio: [...about.bio],
  interestsTitle: 'Interests',
  interests: [...about.interests],
  facts: site.facts.map(f => ({ ...f })),
  timelineTitle: 'Timeline',
  timeline: about.timeline.map(t => ({ ...t })),
  fullProfile: 'Full profile',
  selectedWork: 'Selected work',
  workTitle: `Work by ${site.name}`,
  workIntro: 'Web, mobile and AI projects, each with a short case study: the problem, the approach and the result.',
  allProjects: 'All projects',
  writingTitle: 'Writing',
  writingText: 'I write about building for the web, mobile and AI, and every article cites its sources.',
  readBlog: 'Read the blog',
  contactTitle: `Contact ${site.name}`,
  contactHome: 'Let’s build something.',
  contactText: `Work with me on a web, mobile or AI project, or just say hello. ${site.responseTime}`,
  contactBand: ['Have something to build?', 'Let’s talk.'],
  formTitle: 'Contact form'
};

const extra: Record<Locale, Omit<Scenes, keyof PageCopy>> = {
  en: {
    nameLines: ['Parsa', 'Alizadeh'],
    aboutTitle: `About ${site.name}`,
    scroll: 'Scroll',
    caseStudy: 'Case study',
    menu: 'Menu',
    lightMode: 'Switch to light mode',
    darkMode: 'Switch to dark mode',
    backToTop: 'Back to top',
    elsewhere: 'Elsewhere',
    email: 'Email',
    writesAbout: 'Writes about',
    faq: {
      title: 'Questions and answers',
      items: [
        { q: 'Who is Parsa Alizadeh?', a: site.description },
        { q: 'What has Parsa Alizadeh built?', a: 'Parsa Alizadeh’s projects include {projects}, built with {stack}. Each one has a case study on this site.' },
        { q: 'What does Parsa Alizadeh write about?', a: 'Parsa Alizadeh writes about {topics}. Every article cites its sources.' },
        { q: 'Which languages does Parsa Alizadeh work in?', a: 'Persian, English and Turkish. This site is available in all three.' },
        { q: 'How can I contact Parsa Alizadeh?', a: 'By email at {email}, through the contact form on this site, or on {socials}. Replies usually come within 2 working days.' }
      ]
    },
    notFoundTitle: 'This page does not exist.',
    notFoundText: 'The link may be old or mistyped.',
    goHome: 'Go home'
  },
  fa: {
    nameLines: ['پارسا', 'علیزاده'],
    aboutTitle: 'درباره‌ی پارسا علیزاده',
    scroll: 'اسکرول کنید',
    caseStudy: 'مطالعه‌ی موردی',
    menu: 'منو',
    lightMode: 'حالت روشن',
    darkMode: 'حالت تیره',
    backToTop: 'بازگشت به بالا',
    elsewhere: 'جاهای دیگر',
    email: 'ایمیل',
    writesAbout: 'موضوع‌های نوشته‌ها',
    faq: {
      title: 'پرسش و پاسخ',
      items: [
        {
          q: 'پارسا علیزاده کیست؟',
          a: 'پارسا علیزاده (Parsa Alizadeh) توسعه‌دهنده‌ی نرم‌افزار و فریلنسر است که اپلیکیشن‌های وب و موبایل می‌سازد و با هوش مصنوعی کار می‌کند. از سال ۲۰۲۱ برنامه‌نویسی می‌کند و از سال ۲۰۲۴ فریلنسر است.'
        },
        { q: 'پارسا علیزاده چه چیزهایی ساخته است؟', a: 'پروژه‌های پارسا علیزاده شامل {projects} است که با {stack} ساخته شده‌اند. هر کدام در همین سایت یک مطالعه‌ی موردی دارد.' },
        { q: 'پارسا علیزاده درباره‌ی چه می‌نویسد؟', a: 'پارسا علیزاده درباره‌ی {topics} می‌نویسد و هر مقاله منابعش را ذکر می‌کند.' },
        { q: 'پارسا علیزاده به چه زبان‌هایی کار می‌کند؟', a: 'فارسی، انگلیسی و ترکی. این سایت به هر سه زبان در دسترس است.' },
        { q: 'چطور می‌توان با پارسا علیزاده تماس گرفت؟', a: 'با ایمیل {email}، از طریق فرم تماس همین سایت، یا در {socials}. معمولاً ظرف ۲ روز کاری پاسخ داده می‌شود.' }
      ]
    },
    notFoundTitle: 'این صفحه وجود ندارد.',
    notFoundText: 'ممکن است لینک قدیمی یا اشتباه باشد.',
    goHome: 'رفتن به خانه'
  },
  tr: {
    nameLines: ['Parsa', 'Alizadeh'],
    aboutTitle: 'Parsa Alizadeh hakkında',
    scroll: 'Kaydır',
    caseStudy: 'Vaka çalışması',
    menu: 'Menü',
    lightMode: 'Açık moda geç',
    darkMode: 'Koyu moda geç',
    backToTop: 'Başa dön',
    elsewhere: 'Diğer yerler',
    email: 'E-posta',
    writesAbout: 'Yazdığı konular',
    faq: {
      title: 'Sorular ve yanıtlar',
      items: [
        {
          q: 'Parsa Alizadeh kimdir?',
          a: 'Parsa Alizadeh, web ve mobil uygulamalar geliştiren ve yapay zekâ ile çalışan serbest yazılım geliştiricidir. 2021’den beri programlama yapıyor, 2024’ten beri serbest çalışıyor.'
        },
        { q: 'Parsa Alizadeh neler geliştirdi?', a: 'Parsa Alizadeh’in projeleri arasında {projects} yer alıyor; bunlar {stack} ile geliştirildi. Her birinin bu sitede bir vaka çalışması var.' },
        { q: 'Parsa Alizadeh ne hakkında yazıyor?', a: 'Parsa Alizadeh {topics} üzerine yazıyor; her yazı kaynaklarını belirtir.' },
        { q: 'Parsa Alizadeh hangi dillerde çalışıyor?', a: 'Farsça, İngilizce ve Türkçe. Bu site üç dilde de yayında.' },
        { q: 'Parsa Alizadeh ile nasıl iletişime geçilir?', a: '{email} adresine e-posta ile, bu sitedeki iletişim formuyla ya da {socials} üzerinden. Genellikle 2 iş günü içinde yanıt verilir.' }
      ]
    },
    notFoundTitle: 'Bu sayfa mevcut değil.',
    notFoundText: 'Bağlantı eski ya da hatalı olabilir.',
    goHome: 'Ana sayfaya dön'
  }
};

export const scenes = (locale: Locale): Scenes => ({ ...(locale === 'en' ? english : copy[locale]), ...extra[locale] });
