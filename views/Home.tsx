import Link from 'next/link';
import type { CSSProperties } from 'react';
import { ArticleRow, ProjectSlate } from '@/components/Cards';
import JsonLd from '@/components/JsonLd';
import { Arrow, Button, SceneLabel, Wrap } from '@/components/ui';
import { localePath, ui, type Locale } from '@/content/i18n';
import { pageText } from '@/content/pageText';
import { scenes } from '@/content/scenes';
import { site } from '@/content/site';
import { topics } from '@/content/topics';
import { getArticles, getProjects } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
import { blogSchema, graph, personSchema, translatedPageSchema, websiteSchema } from '@/lib/schema';

export const homeMetadata = (locale: Locale) => pageMetadata({ ...scenes(locale).meta['/'], path: localePath(locale) });

const delay = (i: number) => ({ '--i': i }) as CSSProperties;

/** The home page as one continuous shot: title card, about, work, writing, contact. The 3D field changes shape with each. */
export default function Home({ locale }: { locale: Locale }) {
  const s = scenes(locale);
  const t = pageText[locale];
  const nav = ui[locale].nav;
  const projects = getProjects(locale);
  const articles = getArticles(locale);
  const to = (path: string) => localePath(locale, path);
  const num = (n: number) => n.toLocaleString(locale === 'fa' ? 'fa-IR' : 'en');

  return (
    <>
      <JsonLd
        data={
          locale === 'en'
            ? graph(websiteSchema(), personSchema(), blogSchema(articles))
            : graph(translatedPageSchema('WebPage', locale, '/', s.meta['/'].title, s.meta['/'].description), personSchema())
        }
      />

      {/* ---------- Title card ---------- */}
      <section data-scene="0" className="relative flex min-h-svh flex-col overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-bg via-bg/55 to-transparent" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute start-1/2 top-[24%] size-[64vmin] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70 blur-3xl lg:start-[76%] lg:top-[40%] rtl:translate-x-1/2"
          style={{ background: 'radial-gradient(circle, rgb(255 90 31 / .34), rgb(255 90 31 / .08) 45%, transparent 70%)' }}
        />

        <Wrap className="hero-out relative flex flex-1 flex-col justify-between gap-[clamp(1rem,3.5svh,2.5rem)] pb-[clamp(1rem,3.5svh,2.5rem)] pt-[calc(var(--header-h)+clamp(.5rem,4svh,4rem))]">
          <div className="label intro">
            <span>{s.roles}</span>
          </div>

          <h1 className="t-mega relative">
            <span className="sr-only">{s.name}</span>
            <span className="mask" aria-hidden="true">
              <span style={delay(0)}>{s.nameLines[0]}</span>
            </span>
            <span className="mask ms-[11vw]" aria-hidden="true">
              <span style={delay(1)} className="italic text-ember [html[lang=fa]_&]:not-italic">
                {s.nameLines[1]}
                <span className="text-text">.</span>
              </span>
            </span>
          </h1>

          <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_auto]">
            <div className="intro grid max-w-[46ch] gap-[clamp(1rem,3svh,1.75rem)]" style={delay(4)}>
              <p className="t-lead text-text">{s.intro}</p>
              <div className="flex flex-wrap gap-3">
                <Button href={to('/contact')}>{s.startProject}</Button>
                <Button href={to('/work')} ghost>
                  {s.seeWork}
                </Button>
              </div>
            </div>
            <div className="intro hidden items-center gap-4 lg:flex" style={delay(6)} aria-hidden="true">
              <span className="label">{s.scroll}</span>
              <span className="scroll-cue" />
            </div>
          </div>
        </Wrap>
      </section>

      {/* ---------- 01 · About ---------- */}
      <section data-scene="1" aria-labelledby="about-h" className="flex min-h-[112svh] items-center py-24">
        <Wrap className="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div className="grid gap-9">
            <SceneLabel n={num(1).padStart(2, num(0))} className="reveal">
              {nav.about}
            </SceneLabel>
            <h2 id="about-h" className="t-display reveal text-balance">
              {s.statement}
            </h2>
            <div className="reveal grid max-w-[56ch] gap-4 text-[1.08rem] text-text-2">
              {s.bio.map(p => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <dl className="reveal grid max-w-[640px] border-t border-line">
              {s.facts.map(f => (
                <div key={f.label} className="grid gap-1 border-b border-line py-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-6">
                  <dt className="label pt-1">{f.label}</dt>
                  <dd className="text-text">{f.value}</dd>
                </div>
              ))}
            </dl>
            <Link href={to('/about')} className="link-arrow reveal inline-flex w-fit items-center gap-2 border-b border-ember pb-1">
              {s.fullProfile} <Arrow />
            </Link>
          </div>
        </Wrap>
      </section>

      {/* ---------- 02 · Work ---------- */}
      <section data-scene="2" aria-labelledby="work-h" className="py-24">
        <Wrap className="grid gap-12">
          <div className="grid items-end gap-6 md:grid-cols-[minmax(0,1fr)_auto]">
            <div className="grid gap-7">
              <SceneLabel n={num(2).padStart(2, num(0))} className="reveal">
                {nav.work}
              </SceneLabel>
              <h2 id="work-h" className="t-display reveal">
                {s.selectedWork}
              </h2>
            </div>
            <p className="reveal max-w-[40ch] text-text-2">{s.workIntro}</p>
          </div>

          <ol className="pile grid gap-6">
            {projects.map((p, i) => (
              <li key={p.slug} style={{ '--n': i } as CSSProperties}>
                <ProjectSlate project={p} index={i} total={projects.length} cta={s.caseStudy} />
              </li>
            ))}
          </ol>

          <div className="flex justify-center pt-4">
            <Button href={to('/work')} ghost>
              {s.allProjects}
            </Button>
          </div>
        </Wrap>
      </section>

      {/* Interests, running across the frame */}
      <div aria-hidden="true" dir="ltr" className="overflow-hidden border-y border-line bg-bg/60 py-7 backdrop-blur-sm">
        <div className="marquee-track flex w-max">
          {[0, 1].map(k => (
            <ul key={k} className="flex shrink-0 items-center">
              {s.interests.map(word => (
                <li key={word} className="flex items-center font-serif text-[clamp(2rem,5vw,4.25rem)] leading-none [html[lang=fa]_&]:font-bold">
                  <span className="px-8 italic text-text-2 [html[lang=fa]_&]:not-italic">{word}</span>
                  <span className="size-2.5 rounded-full bg-ember" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      {/* ---------- 03 · Writing ---------- */}
      <section data-scene="3" aria-labelledby="writing-h" className="py-28">
        <Wrap className="grid gap-12 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
          <div className="grid gap-10">
            <div className="grid gap-7">
              <SceneLabel n={num(3).padStart(2, num(0))} className="reveal">
                {nav.blog}
              </SceneLabel>
              <h2 id="writing-h" className="t-display reveal">
                {s.writingTitle}
              </h2>
              <p className="t-lead reveal max-w-[52ch]">{s.writingText}</p>
            </div>

            <div className="border-b border-line">
              {articles.slice(0, 4).map(a => (
                <div key={a.slug} className="reveal">
                  <ArticleRow article={a} locale={locale} />
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
              <Button href={to('/blog')} ghost>
                {s.readBlog}
              </Button>
              <p className="label flex flex-wrap gap-x-6 gap-y-1">
                <span>
                  <span className="tabular text-text">{num(articles.length)}</span> {t.blog.all}
                </span>
                <span>
                  <span className="tabular text-text">{num(topics.length)}</span> {t.blog.topicGuides}
                </span>
              </p>
            </div>
          </div>
        </Wrap>
      </section>

      {/* ---------- 04 · Contact ---------- */}
      <section data-scene="4" aria-labelledby="contact-h" className="flex min-h-svh items-center py-[clamp(4rem,10svh,7rem)]">
        <Wrap className="grid justify-items-center gap-[clamp(1.25rem,4svh,2.5rem)] text-center">
          <SceneLabel n={num(4).padStart(2, num(0))} className="reveal">
            {nav.contact}
          </SceneLabel>
          <h2 id="contact-h" className="t-mega reveal text-[clamp(2.8rem,min(11vw,19svh),11.5rem)]">
            <span className="block">{s.contactBand[0]}</span>
            <span className="block italic text-ember [html[lang=fa]_&]:not-italic">{s.contactBand[1]}</span>
          </h2>
          <p className="t-lead reveal max-w-[48ch]">{s.contactText}</p>
          <div className="reveal flex flex-wrap justify-center gap-3">
            <Button href={to('/contact')}>{s.startProject}</Button>
            <Button href={`mailto:${site.email}`} ghost>
              <span dir="ltr">{site.email}</span>
            </Button>
          </div>
        </Wrap>
      </section>
    </>
  );
}
