import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import BlogList from '@/components/BlogList';
import { ArticleRow, ProjectSlate } from '@/components/Cards';
import JsonLd from '@/components/JsonLd';
import Mdx from '@/components/Mdx';
import { Arrow, PageHead, Wrap } from '@/components/ui';
import { localePath, ui, type Locale } from '@/content/i18n';
import { fill, pageText } from '@/content/pageText';
import { scenes } from '@/content/scenes';
import { site } from '@/content/site';
import { localizeTopic, topicById, topics, topicsForArticle } from '@/content/topics';
import { displayDate, formatDate, getArticle, getArticles, getProject, getRelated, localesOf } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
import { articleSchema, blogSchema, breadcrumbSchema, collectionPageSchema, graph, personSchema, topicSchema } from '@/lib/schema';

const minutes = (n: number, locale: Locale, template: string) => fill(template, { n: n.toLocaleString(locale === 'fa' ? 'fa-IR' : 'en') });

// ---------- /blog ----------

export const blogMetadata = (locale: Locale) => {
  const t = pageText[locale].blog;
  return pageMetadata({ title: t.metaTitle, description: t.metaDescription, path: localePath(locale, '/blog') });
};

export function BlogIndex({ locale }: { locale: Locale }) {
  const t = pageText[locale];
  const nav = ui[locale].nav;
  const articles = getArticles(locale);
  const path = localePath(locale, '/blog');
  const crumbs = [
    { name: nav.home, path: localePath(locale) },
    { name: nav.blog, path }
  ];

  return (
    <>
      <JsonLd
        data={graph(
          collectionPageSchema(
            path,
            t.blog.title,
            t.blog.metaDescription,
            articles.map(a => ({ name: a.title, path: a.href }))
          ),
          // The Blog entity is the English archive; translated archives list their own articles above.
          ...(locale === 'en' ? [blogSchema(articles)] : []),
          personSchema(),
          breadcrumbSchema(crumbs)
        )}
      />
      <PageHead scene={3} crumbs={crumbs.map(c => ({ name: c.name, href: c.path }))} title={t.blog.title} lead={t.blog.intro}>
        <nav aria-label={t.blog.topicGuides} className="intro grid gap-3 pt-2" style={{ '--i': 3 } as React.CSSProperties}>
          <p className="label">{t.blog.topicGuides}</p>
          <ul className="flex flex-wrap gap-2">
            {topics.map(topic => (
              <li key={topic.id}>
                <Link
                  href={localePath(locale, `/topics/${topic.id}`)}
                  className="link-arrow inline-flex h-11 items-center gap-2 rounded-full border border-line-2 bg-bg/40 px-5 text-[.95rem] backdrop-blur-sm transition-colors hover:border-ember hover:text-ember"
                >
                  {localizeTopic(topic, locale).name} <Arrow />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </PageHead>
      <Wrap className="pb-24">
        {articles.length ? (
          <BlogList
            locale={locale}
            items={articles.map(a => ({
              slug: a.slug,
              href: a.href,
              title: a.title,
              description: a.description,
              category: a.category,
              tags: a.tags,
              iso: formatDate(a.date),
              date: displayDate(a.date, locale),
              minutes: minutes(a.readingMinutes, locale, t.article.minRead)
            }))}
          />
        ) : (
          <p className="t-lead">{t.blog.empty}</p>
        )}
      </Wrap>
    </>
  );
}

// ---------- /blog/[slug] ----------

export const articleParams = (locale: Locale) => getArticles(locale).map(a => ({ slug: a.slug }));

export function articleMetadata(slug: string, locale: Locale): Metadata {
  const article = getArticle(slug, locale);
  if (!article) return {};
  return pageMetadata({
    title: `${article.seoTitle ?? article.title} – ${site.name}`,
    description: article.description,
    path: article.href,
    locales: localesOf('blog', slug),
    type: 'article',
    image: { url: article.cover, alt: article.coverAlt ?? article.title },
    article: {
      publishedTime: article.date.toISOString(),
      modifiedTime: (article.updated ?? article.date).toISOString(),
      tags: article.tags,
      section: pageText[locale].categories[article.category]
    }
  });
}

/** "Part of the topic guide" box under an article: the hub and the sibling articles. */
function TopicGuide({ slug, locale }: { slug: string; locale: Locale }) {
  const t = pageText[locale].topic;
  const guides = topicsForArticle(slug).map(topic => localizeTopic(topic, locale));
  if (!guides.length) return null;
  return (
    <div className="grid gap-4">
      {guides.map(topic => {
        const siblings = [topic.pillar, ...topic.supporting]
          .filter(s => s !== slug)
          .map(s => ({ article: getArticle(s, locale), pillar: s === topic.pillar }))
          .filter(s => s.article !== undefined);
        return (
          <aside key={topic.id} aria-label={fill(t.guideLabel, { topic: topic.name })} className="grid gap-5 rounded-[20px] border border-line bg-surface p-6 sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-text-2">
                {t.partOf}{' '}
                <Link href={localePath(locale, `/topics/${topic.id}`)} className="underline-link font-medium text-text">
                  {topic.name}
                </Link>
              </p>
              <span className="label">{topic.pillar === slug ? t.pillar : t.supporting}</span>
            </div>
            {siblings.length ? (
              <ul className="grid border-t border-line">
                {siblings.map(s => (
                  <li key={s.article?.slug} className="border-b border-line">
                    <Link href={s.article?.href ?? '#'} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 py-3 text-text-2 transition-colors hover:text-text">
                      {s.pillar ? <span className="label text-ember">{t.startHere}</span> : null}
                      {s.article?.title}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </aside>
        );
      })}
    </div>
  );
}

export function ArticlePage({ slug, locale }: { slug: string; locale: Locale }) {
  const article = getArticle(slug, locale);
  if (!article) notFound();
  const related = getRelated(article);
  const t = pageText[locale];
  const s = scenes(locale);
  const nav = ui[locale].nav;
  const blog = localePath(locale, '/blog');
  const about = localePath(locale, '/about');
  const crumbs = [
    { name: nav.home, path: localePath(locale) },
    { name: nav.blog, path: blog },
    { name: article.title, path: article.href }
  ];

  return (
    <>
      <JsonLd data={graph(articleSchema(article), breadcrumbSchema(crumbs))} />
      <div aria-hidden="true" className="progress" />
      <article>
        <Wrap as="header" data-scene="3" className="grid max-w-[76rem] gap-7 pb-12 pt-[calc(var(--header-h)+clamp(40px,7vw,96px))]">
          <div className="label intro flex flex-wrap items-center gap-x-3 gap-y-2">
            <Link href={blog} className="link-arrow inline-flex items-center gap-2 transition-colors hover:text-text">
              <span aria-hidden="true" className="arrow">
                ←
              </span>
              {nav.blog}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-ember">{t.categories[article.category]}</span>
          </div>
          <h1 className="t-h1 max-w-[22ch] text-balance sm:text-[clamp(2.6rem,1.8rem+3.2vw,5rem)]">{article.title}</h1>
          <p className="t-lead max-w-[62ch]">{article.description}</p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-y border-line py-4">
            <Link href={about} rel="author" className="flex items-center gap-3">
              <span className="relative size-9 overflow-hidden rounded-full border border-line-2">
                <Image src={site.portrait.src} alt="" fill sizes="36px" className="object-cover object-[50%_30%] grayscale" />
              </span>
              <span className="font-medium transition-colors hover:text-ember">{s.name}</span>
            </Link>
            <p className="label tabular flex flex-wrap items-center gap-x-3 gap-y-1">
              <time dateTime={formatDate(article.date)}>{displayDate(article.date, locale)}</time>
              {article.updated ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    {t.article.updated} <time dateTime={formatDate(article.updated)}>{displayDate(article.updated, locale)}</time>
                  </span>
                </>
              ) : null}
              <span aria-hidden="true">·</span>
              <span>{minutes(article.readingMinutes, locale, t.article.minRead)}</span>
            </p>
          </div>
        </Wrap>

        <Wrap className="max-w-[76rem] pb-14">
          <div className="frame aspect-[4/3] sm:aspect-[21/9]">
            <Image src={article.cover} alt={article.coverAlt ?? article.title} fill preload sizes="(min-width: 1280px) 76rem, 100vw" className="object-cover" />
          </div>
        </Wrap>

        <Wrap className="grid max-w-[76rem] grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_230px] lg:gap-16">
          {article.headings.length > 1 ? (
            <details className="rounded-xl border border-line bg-surface px-5 py-4 lg:hidden">
              <summary className="label cursor-pointer text-text-2">{t.article.onThisPage}</summary>
              <ul className="mt-4 grid gap-2 text-[.95rem]">
                {article.headings.map(h => (
                  <li key={h.id} className={h.depth === 3 ? 'ps-4' : ''}>
                    <a href={`#${h.id}`} className="text-text-2 hover:text-text">
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          ) : null}

          <div className="prose min-w-0 max-w-[70ch]">
            <Mdx source={article.body} />
          </div>

          <aside className="hidden lg:block">
            <nav aria-label={t.article.onThisPage} className="sticky top-[calc(var(--header-h)+24px)] grid max-h-[calc(100svh-var(--header-h)-48px)] gap-4 overflow-y-auto">
              <p className="label">{t.article.onThisPage}</p>
              <ul className="grid gap-2.5 border-s border-line text-[.88rem] leading-snug">
                {article.headings.map(h => (
                  <li key={h.id} className={h.depth === 3 ? 'ps-8' : 'ps-4'}>
                    <a href={`#${h.id}`} className="text-text-3 transition-colors hover:text-text">
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        </Wrap>

        <Wrap className="grid max-w-[76rem] gap-6 pt-16">
          <ul className="flex flex-wrap gap-1.5">
            {article.tags.map(tag => (
              <li key={tag} className="chip" dir="ltr">
                #{tag}
              </li>
            ))}
          </ul>
          <TopicGuide slug={article.slug} locale={locale} />

          <div className="grid gap-5 rounded-[20px] border border-line bg-surface p-6 sm:grid-cols-[72px_minmax(0,1fr)] sm:items-center sm:p-8">
            <span className="relative size-[72px] overflow-hidden rounded-full border border-line-2">
              <Image src={site.portrait.src} alt="" fill sizes="72px" className="object-cover object-[50%_30%] grayscale" />
            </span>
            <div className="grid gap-2">
              <p className="text-[1.1rem]">
                <span className="text-text-2">{t.article.writtenBy}</span>{' '}
                <Link href={about} rel="author" className="underline-link font-medium">
                  {s.name}
                </Link>
              </p>
              <p className="max-w-[64ch] text-[.97rem] text-text-2">{s.intro}</p>
              <p className="flex flex-wrap gap-x-5 gap-y-1 pt-1 text-[.95rem]">
                <Link href={about} className="text-ember hover:underline">
                  {t.article.moreAboutMe}
                </Link>
                <Link href={blog} className="text-ember hover:underline">
                  {t.blog.all}
                </Link>
                <Link href={localePath(locale, '/contact')} className="text-ember hover:underline">
                  {t.article.workWithMe}
                </Link>
              </p>
            </div>
          </div>
        </Wrap>
      </article>

      {related.length ? (
        <Wrap as="section" className="grid max-w-[76rem] gap-4 pb-12 pt-20">
          <h2 className="t-h2">{t.article.related}</h2>
          <div className="border-b border-line">
            {related.map(a => (
              <ArticleRow key={a.slug} article={a} locale={locale} />
            ))}
          </div>
        </Wrap>
      ) : null}
    </>
  );
}

// ---------- /topics/[id] ----------

export const topicParams = () => topics.map(t => ({ id: t.id }));

function resolveTopic(id: string, locale: Locale) {
  const found = topicById(id);
  if (!found) return null;
  const topic = localizeTopic(found, locale);
  const pillar = getArticle(topic.pillar, locale);
  const supporting = topic.supporting.map(a => getArticle(a, locale)).filter(a => a !== undefined);
  const projects = topic.projects.map(p => getProject(p, locale)).filter(p => p !== undefined);
  return { topic, pillar, supporting, projects };
}

export function topicMetadata(id: string, locale: Locale): Metadata {
  const data = resolveTopic(id, locale);
  if (!data) return {};
  const t = pageText[locale].topic;
  return pageMetadata({
    title: fill(t.metaTitle, { topic: data.topic.name }),
    description: `${data.topic.definition} ${t.metaSuffix}`,
    path: localePath(locale, `/topics/${data.topic.id}`)
  });
}

export function TopicPage({ id, locale }: { id: string; locale: Locale }) {
  const data = resolveTopic(id, locale);
  if (!data) notFound();
  const { topic, pillar, supporting, projects } = data;
  const articles = [pillar, ...supporting].filter(a => a !== undefined);
  const t = pageText[locale].topic;
  const s = scenes(locale);
  const nav = ui[locale].nav;
  const path = localePath(locale, `/topics/${topic.id}`);

  return (
    <>
      <JsonLd
        data={graph(
          topicSchema(topic, articles, projects, locale),
          breadcrumbSchema([
            { name: nav.home, path: localePath(locale) },
            { name: topic.name, path }
          ])
        )}
      />
      <PageHead
        scene={3}
        crumbs={[
          { name: nav.home, href: localePath(locale) },
          { name: nav.blog, href: localePath(locale, '/blog') },
          { name: topic.name, href: path }
        ]}
        title={topic.name}
        lead={topic.definition}
      >
        <p className="intro max-w-[62ch] text-text-3" style={{ '--i': 3 } as React.CSSProperties}>
          {t.guideBy}{' '}
          <Link href={localePath(locale, '/about')} rel="author" className="underline-link text-text">
            {s.name}
          </Link>
          {t.guideRest}
        </p>
      </PageHead>

      <Wrap className="grid gap-16 pb-24">
        {pillar ? (
          <section aria-labelledby="start-h" className="grid gap-4">
            <h2 id="start-h" className="t-h2">
              {t.startHere}
            </h2>
            <div className="border-b border-line">
              <ArticleRow article={pillar} locale={locale} />
            </div>
          </section>
        ) : null}

        <section aria-labelledby="deeper-h" className="grid gap-4">
          <h2 id="deeper-h" className="t-h2">
            {t.goDeeper}
          </h2>
          {supporting.length ? (
            <div className="border-b border-line">
              {supporting.map(a => (
                <ArticleRow key={a.slug} article={a} locale={locale} />
              ))}
            </div>
          ) : (
            <p className="text-text-2">{t.morePlanned}</p>
          )}
        </section>

        {projects.length ? (
          <section aria-labelledby="practice-h" className="grid gap-6">
            <h2 id="practice-h" className="t-h2">
              {t.inPractice}
            </h2>
            <ol className="grid gap-6">
              {projects.map((p, i) => (
                <li key={p.slug}>
                  <ProjectSlate project={p} index={i} total={projects.length} cta={s.caseStudy} />
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        <nav aria-label={t.otherTopics} className="grid gap-4 border-t border-line pt-10">
          <h2 className="label">{t.otherTopics}</h2>
          <ul className="flex flex-wrap gap-2">
            {topics
              .filter(other => other.id !== topic.id)
              .map(other => localizeTopic(other, locale))
              .map(other => (
                <li key={other.id}>
                  <Link href={localePath(locale, `/topics/${other.id}`)} className="inline-flex h-11 items-center rounded-full border border-line-2 px-5 text-[.95rem] text-text-2 transition-colors hover:border-ember hover:text-ember">
                    {other.name}
                  </Link>
                </li>
              ))}
          </ul>
        </nav>
      </Wrap>
    </>
  );
}
