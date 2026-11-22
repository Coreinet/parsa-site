'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { LOCALE_META, LOCALES, localePath, splitLocale, ui, type Locale } from '@/content/i18n';
import { pageForPath, pagesFor } from '@/content/nav';
import { site } from '@/content/site';
import Field from '@/components/Field';

/** The same page in another language. Every page, article and case study exists in all three. */
function LanguageLinks({ locale, path, className = '' }: { locale: Locale; path: string; className?: string }) {
  return (
    <ul className={`flex items-center gap-1 ${className}`} aria-label={ui[locale].language}>
      {LOCALES.map(l => (
        <li key={l}>
          <Link
            href={localePath(l, path)}
            hrefLang={l}
            lang={l}
            aria-current={l === locale ? 'true' : undefined}
            title={LOCALE_META[l].name}
            className={`lang-link grid h-9 min-w-9 place-items-center rounded-full px-2 font-mono text-[11px] tracking-[.1em] ${l === locale ? 'bg-text text-bg' : 'text-text-2'}`}
          >
            {LOCALE_META[l].short}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Light / dark switch. Dark is the default; the choice is remembered in this browser. */
function ThemeToggle({ labels }: { labels: { light: string; dark: string } }) {
  const [light, setLight] = useState(false);
  useEffect(() => setLight(document.documentElement.dataset.theme === 'light'), []);
  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next = !light;
    const root = document.documentElement;
    const apply = () => {
      setLight(next);
      if (next) root.dataset.theme = 'light';
      else delete root.dataset.theme;
    };
    // The new theme opens as a circle growing out of the button. Browsers without view
    // transitions, and visitors who asked for less motion, get a plain switch.
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || still) apply();
    else {
      const box = e.currentTarget.getBoundingClientRect();
      root.style.setProperty('--theme-x', `${box.left + box.width / 2}px`);
      root.style.setProperty('--theme-y', `${box.top + box.height / 2}px`);
      // Exactly far enough to reach the farthest corner, so the circle is still moving when it finishes.
      const cx = box.left + box.width / 2;
      const cy = box.top + box.height / 2;
      const reach = Math.hypot(Math.max(cx, window.innerWidth - cx), Math.max(cy, window.innerHeight - cy));
      root.style.setProperty('--theme-r', `${Math.ceil(reach) + 8}px`);
      root.classList.add('theme-switch');
      const transition = document.startViewTransition(() => {
        // flushSync: the page must already be in the new theme when the browser takes its snapshot.
        flushSync(apply);
        window.dispatchEvent(new Event('themechange'));
      });
      transition.finished.finally(() => root.classList.remove('theme-switch'));
    }
    try {
      localStorage.setItem('theme', next ? 'light' : 'dark');
    } catch {
      // Private windows may refuse storage; the switch still works for this visit.
    }
  };
  const label = light ? labels.dark : labels.light;
  return (
    <button type="button" onClick={toggle} aria-label={label} title={label} className="lang-link grid size-10 place-items-center rounded-full border border-line-2 text-text-2">
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[1.05rem]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        {light ? (
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" strokeLinejoin="round" />
        ) : (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
          </>
        )}
      </svg>
    </button>
  );
}

export default function Header({ locale, menuLabel, name, themeLabels }: { locale: Locale; menuLabel: string; name: string; themeLabels: { light: string; dark: string } }) {
  const pathname = usePathname();
  const { path } = splitLocale(pathname);
  const active = pageForPath(pathname);
  const pages = pagesFor(locale).filter(p => p.id !== 'home');
  const t = ui[locale];
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the menu after navigating.
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <>
      <Field home={path === '/'} rtl={LOCALE_META[locale].dir === 'rtl'} />
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,border-color] duration-500 ${
          scrolled ? 'border-b border-line bg-bg/70 backdrop-blur-xl' : 'border-b border-transparent'
        }`}
      >
        <div className="mx-auto flex h-[var(--header-h)] w-full max-w-[104rem] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
          <Link href={localePath(locale)} aria-label={t.homeLabel} className="group flex items-center gap-3 transition-opacity hover:opacity-75">
            <span aria-hidden="true" className="pulse size-2 rounded-full bg-ember" />
            <span className="font-serif text-[1.45rem] leading-none tracking-[-.01em] [html[lang=fa]_&]:text-[1.15rem] [html[lang=fa]_&]:font-bold">{name}</span>
          </Link>

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {pages.map(p => (
                <li key={p.id}>
                  <Link
                    href={p.href}
                    aria-current={active === p.id ? 'page' : undefined}
                    className={`nav-link inline-flex h-10 items-center rounded-full px-4 text-[.92rem] ${active === p.id ? 'text-text' : 'text-text-2'}`}
                  >
                    {p.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <LanguageLinks locale={locale} path={path} className="hidden sm:flex" />
            <ThemeToggle labels={themeLabels} />
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={open}
              className="inline-flex h-10 items-center gap-2.5 rounded-full border border-line-2 px-4 text-[.92rem] transition-colors hover:border-text lg:hidden"
            >
              {menuLabel}
              <span aria-hidden="true" className="grid gap-[5px]">
                <span className="block h-px w-4 bg-text" />
                <span className="block h-px w-4 bg-text" />
              </span>
            </button>
          </div>
        </div>
      </header>

      <dialog
        ref={dialog}
        onClose={() => setOpen(false)}
        aria-label={menuLabel}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-bg/95 text-text backdrop-blur-2xl backdrop:bg-transparent open:flex open:flex-col"
      >
        <div className="flex h-[var(--header-h)] shrink-0 items-center justify-between px-5 sm:px-8">
          <span className="label">{menuLabel}</span>
          <button type="button" onClick={() => setOpen(false)} className="inline-flex h-10 items-center rounded-full border border-line-2 px-4 text-[.92rem] hover:border-text">
            {t.close} <span aria-hidden="true" className="ms-2">✕</span>
          </button>
        </div>
        <nav aria-label={menuLabel} className="flex-1 overflow-y-auto px-5 pb-8 pt-4 sm:px-8">
          <ul className="grid">
            {pagesFor(locale).map((p, i) => (
              <li key={p.id} className="border-b border-line">
                <Link href={p.href} aria-current={active === p.id ? 'page' : undefined} className="flex items-baseline justify-between gap-4 py-4">
                  <span className={`t-h1 ${active === p.id ? 'text-ember' : ''}`}>{p.label}</span>
                  <span className="label tabular">{String(i).padStart(2, '0')}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <LanguageLinks locale={locale} path={path} />
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-text-2">
              {site.socials.map(s => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="me noopener noreferrer" className="hover:text-text">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </dialog>
    </>
  );
}
