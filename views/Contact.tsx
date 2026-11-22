import ContactForm from '@/components/ContactForm';
import JsonLd from '@/components/JsonLd';
import { Button, PageHead, Wrap } from '@/components/ui';
import { localePath, ui, type Locale } from '@/content/i18n';
import { scenes } from '@/content/scenes';
import { site } from '@/content/site';
import { pageMetadata } from '@/lib/metadata';
import { breadcrumbSchema, contactPageSchema, graph, personSchema, translatedPageSchema } from '@/lib/schema';

// ---------- /contact ----------

export const contactMetadata = (locale: Locale) => pageMetadata({ ...scenes(locale).meta['/contact'], path: localePath(locale, '/contact') });

export function Contact({ locale }: { locale: Locale }) {
  const s = scenes(locale);
  const nav = ui[locale].nav;
  const meta = s.meta['/contact'];
  const crumbs = [
    { name: nav.home, path: localePath(locale) },
    { name: nav.contact, path: localePath(locale, '/contact') }
  ];

  return (
    <>
      <JsonLd
        data={graph(
          locale === 'en' ? contactPageSchema(meta.description) : translatedPageSchema('ContactPage', locale, '/contact', meta.title, meta.description),
          personSchema(),
          breadcrumbSchema(crumbs)
        )}
      />
      <PageHead
        scene={4}
        crumbs={crumbs.map(c => ({ name: c.name, href: c.path }))}
        title={
          <>
            {s.contactBand[0]} <span className="italic text-ember [html[lang=fa]_&]:not-italic">{s.contactBand[1]}</span>
          </>
        }
        lead={s.contactText}
      />

      <Wrap className="grid gap-14 pb-24 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-20">
        <div className="grid content-start gap-10">
          <div className="grid gap-3">
            <p className="label">{s.email}</p>
            <a href={`mailto:${site.email}`} dir="ltr" className="underline-link w-fit break-all font-serif text-[clamp(1.4rem,1rem+1.4vw,2.1rem)] leading-tight" style={{ textAlign: 'start' }}>
              {site.email}
            </a>
          </div>
          <div className="grid gap-3">
            <p className="label">{s.elsewhere}</p>
            <ul className="grid border-t border-line">
              {site.socials.map(social => (
                <li key={social.label} className="border-b border-line">
                  <a href={social.href} target="_blank" rel="me noopener noreferrer" className="link-arrow flex items-center justify-between gap-4 py-3.5 transition-colors hover:text-ember">
                    <span>{social.label}</span>
                    <span className="label flex items-center gap-2" dir="ltr">
                      {social.handle} <span aria-hidden="true">↗</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          {site.available ? (
            <p className="label flex items-center gap-2 text-text-2">
              <span aria-hidden="true" className="pulse size-1.5 rounded-full bg-ok" />
              {s.availability}
            </p>
          ) : null}
        </div>

        <section aria-labelledby="form-h" className="rounded-[24px] border border-line bg-bg/70 p-6 backdrop-blur-md sm:p-10">
          <h2 id="form-h" className="t-h2 mb-10">
            {s.formTitle}
          </h2>
          <ContactForm email={site.email} locale={locale} />
        </section>
      </Wrap>
    </>
  );
}

// ---------- 404 ----------

export function NotFound({ locale }: { locale: Locale }) {
  const s = scenes(locale);
  return (
    <Wrap data-scene="4" className="grid min-h-[86svh] content-center justify-items-start gap-7 pt-[var(--header-h)]">
      <p className="label tabular text-ember">404</p>
      <h1 className="t-display max-w-[14ch]">{s.notFoundTitle}</h1>
      <p className="t-lead">{s.notFoundText}</p>
      <div className="flex flex-wrap gap-3">
        <Button href={localePath(locale)}>{s.goHome}</Button>
        <Button href={localePath(locale, '/work')} ghost>
          {s.seeWork}
        </Button>
      </div>
    </Wrap>
  );
}
