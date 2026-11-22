import Image from 'next/image';
import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import { Arrow, Button, PageHead, SceneLabel, Wrap } from '@/components/ui';
import { localePath, ui, type Locale } from '@/content/i18n';
import { fill, pageText } from '@/content/pageText';
import { scenes } from '@/content/scenes';
import { site } from '@/content/site';
import { stackFor } from '@/content/stack';
import { localizeTopic, topics } from '@/content/topics';
import { getArticles, getProjects } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
import { breadcrumbSchema, collectionPageSchema, faqSchema, graph, personSchema, profilePageSchema, translatedPageSchema } from '@/lib/schema';

// ---------- /about ----------

export const aboutMetadata = (locale: Locale) => pageMetadata({ ...scenes(locale).meta['/about'], path: localePath(locale, '/about'), type: 'profile' });

export function About({ locale }: { locale: Locale }) {
  const s = scenes(locale);
  const nav = ui[locale].nav;
  const to = (path: string) => localePath(locale, path);
  const projects = getProjects(locale);
  const articles = getArticles(locale);
  const meta = s.meta['/about'];
  const modified = [...articles.map(a => a.updated ?? a.date)].sort((a, b) => b.getTime() - a.getTime())[0]?.toISOString().slice(0, 10) ?? '2026-09-19';
  const crumbs = [
    { name: nav.home, path: to('/') },
    { name: nav.about, path: to('/about') }
  ];
  // Lists in the language's own style: "A, B and C" / «الف، ب و ج» / "A, B ve C".
  const list = (items: string[]) => new Intl.ListFormat(locale, { style: 'long', type: 'conjunction' }).format(items);
  const faq = s.faq.items.map(item => ({
    q: item.q,
    a: fill(item.a, {
      projects: list(projects.map(p => p.title)),
      stack: list([...new Set(projects.flatMap(p => p.stack))]),
      topics: list(topics.map(topic => localizeTopic(topic, locale).name)),
      email: site.email,
      socials: list(site.socials.map(social => social.label))
    })
  }));

  return (
    <>
      <JsonLd
        data={graph(
          locale === 'en' ? profilePageSchema('/about', modified) : translatedPageSchema('ProfilePage', locale, '/about', meta.title, meta.description),
          personSchema(),
          faqSchema(to('/about'), faq),
          breadcrumbSchema(crumbs)
        )}
      />
      {/* The lead is the one-sentence, third-person answer to "who is this?": what search and answer engines quote. */}
      <PageHead scene={1} crumbs={crumbs.map(c => ({ name: c.name, href: c.path }))} title={s.aboutTitle} lead={faq[0].a} />

      <Wrap className="grid gap-24 pb-24">
        <section className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <figure className="grid content-start gap-3 lg:sticky lg:top-[calc(var(--header-h)+24px)] lg:self-start">
            <div className="frame aspect-[3/4] max-w-[520px]">
              <Image
                src={site.portrait.src}
                alt={s.portraitAlt}
                width={site.portrait.width}
                height={site.portrait.height}
                preload
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="size-full object-cover object-[50%_30%] grayscale"
              />
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg/70 via-transparent to-transparent" />
            </div>
            <figcaption className="label flex max-w-[520px] items-center justify-between gap-4">
              <span>{s.name}</span>
              {site.available ? (
                <span className="flex items-center gap-2 text-text-2">
                  <span aria-hidden="true" className="pulse size-1.5 rounded-full bg-ok" />
                  {s.availability}
                </span>
              ) : null}
            </figcaption>
          </figure>

          <div className="grid content-start gap-12">
            <div className="grid gap-5">
              {s.bio.map((p, i) => (
                <p key={p} className={i === 0 ? 'font-serif text-[clamp(1.6rem,1.2rem+1.6vw,2.5rem)] leading-[1.22] tracking-[-.01em] text-text [html[lang=fa]_&]:font-sans [html[lang=fa]_&]:text-[1.4rem] [html[lang=fa]_&]:font-medium [html[lang=fa]_&]:leading-[1.8] [html[lang=fa]_&]:tracking-normal' : 't-lead'}>
                  {p}
                </p>
              ))}
            </div>

            <dl className="grid border-t border-line">
              {[...s.facts, { label: s.email, value: site.email }].map(f => (
                <div key={f.label} className="grid gap-1 border-b border-line py-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6">
                  <dt className="label pt-1">{f.label}</dt>
                  <dd className="text-text">{f.value.includes('@') ? <a href={`mailto:${f.value}`} className="underline-link" dir="ltr">{f.value}</a> : f.value}</dd>
                </div>
              ))}
              <div className="grid gap-1 border-b border-line py-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6">
                <dt className="label pt-1">{s.elsewhere}</dt>
                <dd>
                  <ul className="flex flex-wrap gap-x-5 gap-y-1">
                    {site.socials.map(social => (
                      <li key={social.label}>
                        <a href={social.href} target="_blank" rel="me noopener noreferrer" className="underline-link">
                          {social.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap gap-3">
              <Button href={to('/contact')}>{s.startProject}</Button>
              <Button href={to('/work')} ghost>
                {s.seeWork}
              </Button>
            </div>
          </div>
        </section>

        <section aria-labelledby="timeline-h" className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div className="grid content-start gap-5">
            <SceneLabel>{s.timelineTitle}</SceneLabel>
            <h2 id="timeline-h" className="t-h1">
              {s.timelineTitle}
            </h2>
          </div>
          <ol className="grid border-t border-line">
            {s.timeline.map(item => (
              <li key={item.year} className="reveal grid gap-2 border-b border-line py-7 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-6">
                <p className="t-h1 tabular text-ember">{item.year}</p>
                <div className="grid gap-1.5">
                  <h3 className="text-[1.3rem] font-medium">{item.title}</h3>
                  <p className="text-text-2">{item.text}</p>
                  <p className="label" dir="ltr">
                    {item.version}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="faq-h" className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div className="grid content-start gap-5">
            <SceneLabel>{s.faq.title}</SceneLabel>
            <h2 id="faq-h" className="t-h1">
              {s.faq.title}
            </h2>
          </div>
          <dl className="grid border-t border-line">
            {faq.map(item => (
              <div key={item.q} className="reveal grid gap-2 border-b border-line py-6">
                <dt className="text-[1.25rem] font-medium">{item.q}</dt>
                <dd className="max-w-[68ch] text-text-2">{item.a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="grid gap-px overflow-hidden rounded-[20px] border border-line bg-line md:grid-cols-2 lg:grid-cols-4">
          {[
            { title: s.interestsTitle, href: null, items: s.interests.map(name => ({ name, href: null as string | null })) },
            { title: nav.work, href: to('/work'), items: projects.map(p => ({ name: p.title, href: p.href as string | null })) },
            { title: s.writesAbout, href: to('/blog'), items: topics.map(topic => ({ name: localizeTopic(topic, locale).name, href: to(`/topics/${topic.id}`) as string | null })) },
            { title: nav.stack, href: to('/stack'), items: stackFor(locale).map(layer => ({ name: layer.name, href: to(`/stack#${layer.id}`) as string | null })) }
          ].map(group => (
            <div key={group.title} className="grid content-start gap-5 bg-bg-2 p-7">
              <h2 className="label">
                {group.href ? (
                  <Link href={group.href} className="link-arrow inline-flex items-center gap-2 transition-colors hover:text-text">
                    {group.title} <Arrow />
                  </Link>
                ) : (
                  group.title
                )}
              </h2>
              <ul className="grid gap-2">
                {group.items.map(item => (
                  <li key={item.name} className="text-[1.05rem]">
                    {item.href ? (
                      <Link href={item.href} className="text-text-2 transition-colors hover:text-ember">
                        {item.name}
                      </Link>
                    ) : (
                      <span className="text-text-2">{item.name}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

      </Wrap>
    </>
  );
}

// ---------- /stack ----------

export const stackMetadata = (locale: Locale) => {
  const t = pageText[locale].stack;
  return pageMetadata({ title: t.metaTitle, description: t.metaDescription, path: localePath(locale, '/stack') });
};

export function Stack({ locale }: { locale: Locale }) {
  const t = pageText[locale].stack;
  const nav = ui[locale].nav;
  const path = localePath(locale, '/stack');
  const projects = getProjects(locale);
  const crumbs = [
    { name: nav.home, path: localePath(locale) },
    { name: nav.stack, path }
  ];

  return (
    <>
      <JsonLd data={graph(collectionPageSchema(path, t.title, t.metaDescription, []), personSchema(), breadcrumbSchema(crumbs))} />
      <PageHead scene={3} crumbs={crumbs.map(c => ({ name: c.name, href: c.path }))} title={t.title} lead={t.intro} />
      <Wrap className="grid gap-20 pb-24">
        {stackFor(locale).map((layer, i) => (
          <section key={layer.id} id={layer.id} aria-labelledby={`${layer.id}-h`} className="grid scroll-mt-28 gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
            <div className="grid content-start gap-4 lg:sticky lg:top-[calc(var(--header-h)+24px)] lg:self-start">
              <p className="label tabular text-ember">{String(i + 1).padStart(2, '0')}</p>
              <h2 id={`${layer.id}-h`} className="t-h1">
                {layer.name}
              </h2>
              <p className="max-w-[36ch] text-text-2">{layer.summary}</p>
            </div>
            <ul className="grid border-t border-line">
              {layer.items.map(item => {
                const used = item.usedIn.map(slug => projects.find(p => p.slug === slug)).filter(p => p !== undefined);
                return (
                  <li key={item.name} className="reveal grid gap-x-8 gap-y-1.5 border-b border-line py-5 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                    <h3 className="font-serif text-[1.75rem] leading-tight" dir="ltr" style={{ textAlign: 'start' }}>
                      {item.name}
                    </h3>
                    <div className="grid gap-2">
                      <p className="text-text-2">{item.note}</p>
                      {used.length ? (
                        <p className="label flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span>{t.usedIn}</span>
                          {used.map(p => (
                            <Link key={p.slug} href={p.href} className="text-text-2 transition-colors hover:text-ember">
                              {p.title}
                            </Link>
                          ))}
                        </p>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </Wrap>
    </>
  );
}
