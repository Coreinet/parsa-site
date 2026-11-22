import Image from 'next/image';
import Link from 'next/link';
import { Arrow } from '@/components/ui';
import type { Locale } from '@/content/i18n';
import { fill, pageText } from '@/content/pageText';
import { displayDate, formatDate, type Article, type Project } from '@/lib/content';

const pad = (n: number) => String(n).padStart(2, '0');

/** A project as a wide film frame: cover on one side, the slate on the other. Stacks under the header on the home page. */
export function ProjectSlate({ project, index, total, cta, eager = false }: { project: Project; index: number; total: number; cta: string; eager?: boolean }) {
  return (
    <Link
      href={project.href}
      className="group grid overflow-hidden rounded-[20px] border border-line bg-surface shadow-[0_-24px_60px_-20px_var(--shadow)] transition-colors duration-500 hover:border-line-2 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
    >
      <div className="grid content-between gap-[clamp(1rem,3svh,2rem)] p-6 sm:p-9 lg:p-[clamp(1.5rem,4svh,2.75rem)]">
        <div className="label flex items-center justify-between gap-4">
          <span className="tabular">
            <span className="text-ember">{pad(index + 1)}</span> / {pad(total)}
          </span>
          <span className="tabular">{project.year}</span>
        </div>
        <div className="grid gap-4">
          <h3 className="t-h1 transition-colors duration-300 group-hover:text-ember">{project.title}</h3>
          <p className="max-w-[44ch] text-text-2">{project.summary}</p>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <ul className="flex flex-wrap gap-1.5">
            {project.stack.map(tool => (
              <li key={tool} className="chip" dir="ltr">
                {tool}
              </li>
            ))}
          </ul>
          <span className="link-arrow inline-flex items-center gap-2 text-[.95rem]">
            {cta} <Arrow />
          </span>
        </div>
      </div>
      <div className="relative aspect-[16/10] overflow-hidden border-t border-line bg-bg-2 lg:aspect-auto lg:min-h-[min(27.5rem,58svh)] lg:border-s lg:border-t-0">
        <Image
          src={project.cover}
          alt={project.coverAlt ?? project.title}
          fill
          sizes="(min-width: 1024px) 55vw, 100vw"
          {...(eager ? { preload: true } : {})}
          className="object-cover object-top transition-transform duration-[1200ms] ease-[var(--ease-out)] group-hover:scale-[1.04]"
        />
      </div>
    </Link>
  );
}

/** One article as a row of the index: date, title, summary, category, reading time. */
export function ArticleRow({ article, locale, heading: Heading = 'h3' }: { article: Article; locale: Locale; heading?: 'h2' | 'h3' }) {
  const t = pageText[locale];
  return (
    <Link href={article.href} className="group grid gap-x-8 gap-y-2 border-t border-line py-6 transition-colors hover:border-line-2 md:grid-cols-[9.5rem_minmax(0,1fr)_auto] md:items-baseline md:py-7">
      <time dateTime={formatDate(article.date)} className="label tabular">
        {displayDate(article.date, locale)}
      </time>
      <div className="grid gap-1.5">
        <Heading className="font-serif text-[clamp(1.45rem,1.1rem+1.3vw,2.15rem)] leading-[1.12] tracking-[-.01em] transition-colors duration-300 group-hover:text-ember [html[lang=fa]_&]:font-bold [html[lang=fa]_&]:leading-[1.5] [html[lang=fa]_&]:tracking-normal">
          {article.title}
        </Heading>
        <p className="max-w-[68ch] text-[.97rem] text-text-2">{article.description}</p>
      </div>
      <p className="label flex items-center gap-3 md:justify-end">
        <span>{t.categories[article.category]}</span>
        <span aria-hidden="true">·</span>
        <span className="tabular">{fill(t.article.minRead, { n: article.readingMinutes.toLocaleString(locale) })}</span>
        <span className="arrow hidden text-text md:inline-block" aria-hidden="true">
          →
        </span>
      </p>
    </Link>
  );
}
