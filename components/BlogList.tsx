'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { Locale } from '@/content/i18n';
import { fill, pageText } from '@/content/pageText';

export interface BlogItem {
  slug: string;
  href: string;
  title: string;
  description: string;
  category: 'web' | 'mobile' | 'ai' | 'engineering' | 'notes';
  tags: string[];
  iso: string;
  date: string;
  minutes: string;
}

/** The article index with a category filter and search. Every article is in the server HTML; filtering only hides rows. */
export default function BlogList({ items, locale }: { items: BlogItem[]; locale: Locale }) {
  const t = pageText[locale];
  const [category, setCategory] = useState<string>('all');
  const [query, setQuery] = useState('');
  const categories = useMemo(() => [...new Set(items.map(i => i.category))], [items]);

  const q = query.trim().toLocaleLowerCase(locale);
  const visible = items.filter(
    i => (category === 'all' || i.category === category) && (!q || `${i.title} ${i.description} ${i.tags.join(' ')}`.toLocaleLowerCase(locale).includes(q))
  );
  const reset = () => {
    setCategory('all');
    setQuery('');
  };

  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label={t.index.filter} className="flex flex-wrap gap-2">
          {['all', ...categories].map(c => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
              className={`inline-flex h-10 items-center rounded-full border px-4 text-sm transition-colors ${
                category === c ? 'border-text bg-text text-bg' : 'border-line-2 text-text-2 hover:border-text hover:text-text'
              }`}
            >
              {c === 'all' ? t.index.all : t.categories[c as BlogItem['category']]}
            </button>
          ))}
        </div>
        <label className="w-full sm:w-72">
          <span className="sr-only">{t.index.search}</span>
          <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={t.index.search} className="field-input !py-2 text-base" />
        </label>
      </div>

      <p className="label" role="status">
        {fill(visible.length === 1 ? t.index.shownOne : t.index.shown, { n: visible.length.toLocaleString(locale === 'fa' ? 'fa-IR' : 'en') })}
      </p>

      {visible.length ? (
        <ul className="border-b border-line">
          {visible.map(a => (
            <li key={a.slug}>
              <Link href={a.href} className="group grid gap-x-8 gap-y-2 border-t border-line py-6 transition-colors hover:border-line-2 md:grid-cols-[9.5rem_minmax(0,1fr)_auto] md:items-baseline md:py-8">
                <time dateTime={a.iso} className="label tabular">
                  {a.date}
                </time>
                <div className="grid gap-2">
                  <h2 className="font-serif text-[clamp(1.5rem,1.1rem+1.6vw,2.5rem)] leading-[1.1] tracking-[-.01em] transition-colors duration-300 group-hover:text-ember [html[lang=fa]_&]:font-bold [html[lang=fa]_&]:leading-[1.5] [html[lang=fa]_&]:tracking-normal">
                    {a.title}
                  </h2>
                  <p className="max-w-[70ch] text-text-2">{a.description}</p>
                </div>
                <p className="label flex items-center gap-3 md:justify-end">
                  <span>{t.categories[a.category]}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular">{a.minutes}</span>
                </p>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="grid justify-items-start gap-3 border-y border-line py-12">
          <p className="t-h2">{t.index.noMatch}</p>
          <p className="text-text-2">{t.index.tryBroader}</p>
          <button type="button" onClick={reset} className="btn btn-ghost mt-2">
            {t.index.showAll}
          </button>
        </div>
      )}
    </div>
  );
}
