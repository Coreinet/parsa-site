import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import { Arrow, ArrowOut, PageHead, Wrap } from '@/components/ui';
import { GAMES_PATH, games, privacyPath } from '@/content/games';
import { site } from '@/content/site';
import { pageMetadata } from '@/lib/metadata';
import { breadcrumbSchema, collectionPageSchema, graph, personSchema } from '@/lib/schema';

const title = `Games by ${site.name}`;
const description = `Games made by iNET, the games label of ${site.name}: what each one is, where to get it, and its privacy policy.`;

export const metadata = pageMetadata({ title: `Games – ${site.name}`, description, path: GAMES_PATH, locales: ['en'] });

const pad = (n: number) => String(n).padStart(2, '0');

/** Every game, with its store link (once published) and its privacy policy. */
export default function Page() {
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Games', path: GAMES_PATH }
  ];

  return (
    <>
      <JsonLd
        data={graph(
          collectionPageSchema(
            GAMES_PATH,
            title,
            description,
            games.map(g => ({ name: `${g.name} privacy policy`, path: privacyPath(g.slug) }))
          ),
          personSchema(),
          breadcrumbSchema(crumbs)
        )}
      />
      <PageHead scene={2} crumbs={crumbs.map(c => ({ name: c.name, href: c.path }))} title="Games" lead={description} />

      <Wrap className="pb-24">
        <ol className="grid gap-6">
          {games.map((game, i) => (
            <li key={game.slug} id={game.slug} className="reveal scroll-mt-28 overflow-hidden rounded-[20px] border border-line bg-surface">
              <article className="grid gap-8 p-6 sm:p-9 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:p-11">
                <div className="grid gap-5">
                  <p className="label flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="tabular">
                      <span className="text-ember">{pad(i + 1)}</span> / {pad(games.length)}
                    </span>
                    <span>
                      {game.genre} · {game.platform}
                    </span>
                  </p>
                  <h2 className="t-h1">{game.name}</h2>
                  <p className="max-w-[56ch] text-text-2">{game.summary}</p>
                  <ul className="flex flex-wrap gap-1.5">
                    {game.facts.map(fact => (
                      <li key={fact} className="chip">
                        {fact}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap gap-3 lg:justify-end">
                  {game.store ? (
                    <a href={game.store} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                      Get it on Google Play <ArrowOut />
                    </a>
                  ) : null}
                  <Link href={privacyPath(game.slug)} className="btn btn-ghost">
                    Privacy policy <Arrow />
                  </Link>
                </div>
              </article>
            </li>
          ))}
        </ol>
      </Wrap>
    </>
  );
}
