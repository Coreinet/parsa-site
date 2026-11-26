import Link from 'next/link';
import type { ReactNode } from 'react';
import '@/app/globals.css';
import Header from '@/components/Header';
import LocalTime from '@/components/LocalTime';
import { LOCALE_META, ui, type Locale } from '@/content/i18n';
import { GAMES_PATH, gamesLabel } from '@/content/games';
import { pagesFor } from '@/content/nav';
import { scenes } from '@/content/scenes';
import { site } from '@/content/site';
import { fontVariables } from '@/lib/fonts';

/** The document for one language: 3D stage, header, the page, footer. */
export default function Shell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const t = ui[locale];
  const s = scenes(locale);
  const year = new Date().getFullYear();

  return (
    <html lang={locale} dir={LOCALE_META[locale].dir} className={fontVariables} suppressHydrationWarning>
      <body>
        {/* Applies the saved theme before the first paint, so a light-mode visitor never sees a dark flash. */}
        <script dangerouslySetInnerHTML={{ __html: `try{if(localStorage.getItem('theme')==='light')document.documentElement.dataset.theme='light'}catch(e){}` }} />
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-ember focus:px-4 focus:py-2 focus:text-bg">
          {t.skip}
        </a>
        <Header locale={locale} menuLabel={s.menu} name={s.name} themeLabels={{ light: s.lightMode, dark: s.darkMode }} />
        <div aria-hidden="true" className="grain" />

        <div className="stage">
          <main id="main">{children}</main>

          <footer className="relative mt-24 overflow-hidden border-t border-line bg-bg/80 backdrop-blur-sm">
            <div className="mx-auto grid w-full max-w-[104rem] gap-12 px-5 pb-8 pt-14 sm:px-8 lg:px-12">
              <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
                <div className="grid content-start gap-4">
                  <p className="t-h2 max-w-[16ch]">{s.contactHome}</p>
                  <a href={`mailto:${site.email}`} className="underline-link w-fit text-text-2" dir="ltr">
                    {site.email}
                  </a>
                </div>
                <nav aria-label="Footer" className="grid content-start gap-3">
                  <p className="label">{s.menu}</p>
                  <ul className="grid gap-1.5">
                    {pagesFor(locale).map(p => (
                      <li key={p.id}>
                        <Link href={p.href} className="text-text-2 transition-colors hover:text-text">
                          {p.label}
                        </Link>
                      </li>
                    ))}
                    <li>
                      <Link href={GAMES_PATH} className="text-text-2 transition-colors hover:text-text">
                        {gamesLabel[locale]}
                      </Link>
                    </li>
                  </ul>
                </nav>
                <div className="grid content-start gap-3">
                  <p className="label">{s.elsewhere}</p>
                  <ul className="grid gap-1.5">
                    {site.socials.map(social => (
                      <li key={social.label}>
                        <a href={social.href} target="_blank" rel="me noopener noreferrer" className="link-arrow text-text-2 transition-colors hover:text-text">
                          {social.label} <span aria-hidden="true">↗</span>
                        </a>
                      </li>
                    ))}
                    <li>
                      <a href="/blog/rss.xml" className="text-text-2 transition-colors hover:text-text">
                        RSS
                      </a>
                    </li>
                  </ul>
                </div>
              </div>

              <p aria-hidden="true" dir="ltr" className="t-mega -mb-[.08em] select-none whitespace-nowrap text-center text-[clamp(3rem,13.4vw,16rem)] text-text/90">
                Parsa <span className="em">Alizadeh</span>
              </p>

              <div className="label flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line pt-6">
                <span>
                  © {year} {s.name}
                </span>
                <span className="flex items-center gap-2">
                  <LocalTime timeZone={site.timeZone} locale={locale} /> · {s.localTime}
                </span>
                <a href="#main" className="transition-colors hover:text-text">
                  {s.backToTop} ↑
                </a>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
