import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArticleRow, ProjectSlate } from '@/components/Cards';
import JsonLd from '@/components/JsonLd';
import Mdx from '@/components/Mdx';
import { Arrow, Button, PageHead, Wrap } from '@/components/ui';
import { localePath, ui, type Locale } from '@/content/i18n';
import { fill, pageText } from '@/content/pageText';
import { scenes } from '@/content/scenes';
import { localizeTopic, topicsForProject } from '@/content/topics';
import { getArticle, getProject, getProjects, localesOf } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
import { breadcrumbSchema, collectionPageSchema, graph, personSchema, projectSchema, translatedPageSchema } from '@/lib/schema';

// ---------- /work ----------

export const workMetadata = (locale: Locale) => pageMetadata({ ...scenes(locale).meta['/work'], path: localePath(locale, '/work') });

export function WorkIndex({ locale }: { locale: Locale }) {
  const s = scenes(locale);
  const nav = ui[locale].nav;
  const projects = getProjects(locale);
  const path = localePath(locale, '/work');
  const meta = s.meta['/work'];
  const crumbs = [
    { name: nav.home, path: localePath(locale) },
    { name: nav.work, path }
  ];

  return (
    <>
      <JsonLd
        data={graph(
          locale === 'en'
            ? collectionPageSchema(
                '/work',
                s.workTitle,
                meta.description,
                projects.map(p => ({ name: p.title, path: p.href }))
              )
            : translatedPageSchema('CollectionPage', locale, '/work', s.workTitle, meta.description),
          personSchema(),
          ...projects.map(projectSchema),
          breadcrumbSchema(crumbs)
        )}
      />
      <PageHead scene={2} crumbs={crumbs.map(c => ({ name: c.name, href: c.path }))} title={s.workTitle} lead={s.workIntro} />
      <Wrap className="pb-24">
        <ol className="grid gap-6">
          {projects.map((p, i) => (
            <li key={p.slug} className="reveal">
              <ProjectSlate project={p} index={i} total={projects.length} cta={s.caseStudy} eager={i === 0} />
            </li>
          ))}
        </ol>
      </Wrap>
    </>
  );
}

// ---------- /work/[slug] ----------

export const projectParams = (locale: Locale) => getProjects(locale).map(p => ({ slug: p.slug }));

export function projectMetadata(slug: string, locale: Locale): Metadata {
  const project = getProject(slug, locale);
  if (!project) return {};
  const t = pageText[locale].project;
  return pageMetadata({
    title: fill(t.metaTitle, { title: project.title }),
    description: fill(t.metaDescription, { summary: project.summary, role: project.role, stack: project.stack.slice(0, 4).join(', ') }),
    path: project.href,
    locales: localesOf('work', slug),
    image: { url: project.cover, alt: project.coverAlt ?? project.title }
  });
}

export function ProjectPage({ slug, locale }: { slug: string; locale: Locale }) {
  const project = getProject(slug, locale);
  if (!project) notFound();
  const t = pageText[locale].project;
  const s = scenes(locale);
  const nav = ui[locale].nav;
  const work = localePath(locale, '/work');
  const all = getProjects(locale);
  const next = all[(all.findIndex(p => p.slug === slug) + 1) % all.length];
  const related = topicsForProject(project.slug).flatMap(topic => {
    const local = localizeTopic(topic, locale);
    return [local.pillar, ...local.supporting].map(a => getArticle(a, locale)).filter(a => a !== undefined);
  });
  const crumbs = [
    { name: nav.home, path: localePath(locale) },
    { name: nav.work, path: work },
    { name: project.title, path: project.href }
  ];
  const spec: [string, string][] = [
    [t.role, project.role],
    [t.year, String(project.year)],
    [t.platform, project.platform],
    [t.status, ui[locale].status[project.status]]
  ];

  return (
    <article>
      <JsonLd data={graph(projectSchema(project), breadcrumbSchema(crumbs))} />
      <PageHead scene={2} crumbs={crumbs.map(c => ({ name: c.name, href: c.path }))} title={project.title} lead={project.summary}>
        <div className="intro flex flex-wrap gap-3" style={{ '--i': 3 } as React.CSSProperties}>
          {project.links.live ? (
            <Button href={project.links.live} external>
              {t.visit}
            </Button>
          ) : null}
          {project.links.repo ? (
            <Button href={project.links.repo} external ghost>
              {t.viewSource}
            </Button>
          ) : null}
        </div>
      </PageHead>

      <Wrap className="grid gap-16 pb-24">
        <div className="frame aspect-[16/10] lg:aspect-[2.1/1]">
          <Image src={project.cover} alt={project.coverAlt ?? project.title} fill preload sizes="100vw" className="zoom object-cover object-top" />
        </div>

        <div className="grid gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
          <aside className="grid content-start gap-8 lg:sticky lg:top-[calc(var(--header-h)+24px)] lg:self-start">
            <dl className="grid border-t border-line">
              {spec.map(([label, value]) => (
                <div key={label} className="flex items-baseline justify-between gap-6 border-b border-line py-3.5">
                  <dt className="label">{label}</dt>
                  <dd className="text-end text-text">{value}</dd>
                </div>
              ))}
              <div className="grid gap-3 border-b border-line py-3.5">
                <dt className="label">{t.stack}</dt>
                <dd>
                  <ul className="flex flex-wrap gap-1.5">
                    {project.stack.map(tool => (
                      <li key={tool} className="chip" dir="ltr">
                        {tool}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>
            <p className="text-sm text-text-3">
              {t.builtBy}{' '}
              <Link href={localePath(locale, '/about')} rel="author" className="underline-link text-text-2">
                {s.name}
              </Link>
            </p>
          </aside>

          <div className="grid gap-14">
            <div className="prose max-w-[68ch]">
              <Mdx source={project.body} />
            </div>

            {project.outcomes.length ? (
              <dl className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
                {project.outcomes.map(o => (
                  <div key={o.label} className="grid gap-2 bg-surface p-6">
                    <dd className="t-h1 tabular text-ember">{o.value}</dd>
                    <dt className="text-sm text-text-2">{o.label}</dt>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
        </div>

        {project.screens.length ? (
          <section aria-label={fill(t.screens, { title: project.title })} className="grid gap-6">
            {project.screens.map((src, i) => (
              <div key={src} className="frame reveal aspect-[16/10]">
                <Image src={src} alt={fill(t.screen, { title: project.title, n: i + 1 })} fill sizes="100vw" className="object-cover object-top" />
              </div>
            ))}
          </section>
        ) : null}

        {related.length ? (
          <section className="grid gap-4">
            <h2 className="t-h2">{t.relatedWriting}</h2>
            <div className="border-b border-line">
              {related.map(a => (
                <ArticleRow key={a.slug} article={a} locale={locale} />
              ))}
            </div>
          </section>
        ) : null}

        {next && next.slug !== project.slug ? (
          <Link href={next.href} className="group grid gap-4 border-t border-line pt-10">
            <span className="label">{t.next}</span>
            <span className="t-display link-arrow flex flex-wrap items-baseline gap-x-6 transition-colors duration-300 group-hover:text-ember">
              {next.title} <Arrow />
            </span>
            <span className="max-w-[56ch] text-text-2">{next.summary}</span>
          </Link>
        ) : null}
      </Wrap>
    </article>
  );
}
