import Link from 'next/link';
import type { ReactNode } from 'react';

/** Page gutter and max width. */
export function Wrap({ children, className = '', as: Tag = 'div', ...rest }: { children: ReactNode; className?: string; as?: 'div' | 'section' | 'header' | 'footer' | 'nav' } & Record<string, unknown>) {
  return (
    <Tag className={`mx-auto w-full max-w-[104rem] px-5 sm:px-8 lg:px-12 ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

export const Arrow = () => (
  <span aria-hidden="true" className="arrow">
    →
  </span>
);

export const ArrowOut = () => (
  <span aria-hidden="true" className="arrow">
    ↗
  </span>
);

export function Button({ href, children, ghost = false, external = false, className = '' }: { href: string; children: ReactNode; ghost?: boolean; external?: boolean; className?: string }) {
  const cls = `btn ${ghost ? 'btn-ghost' : 'btn-primary'} ${className}`;
  if (external || href.startsWith('mailto:')) {
    return (
      <a href={href} className={cls} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {children}
        {external ? <ArrowOut /> : <Arrow />}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
      <Arrow />
    </Link>
  );
}

/** "01 — Work": the numbered label above each scene. */
export function SceneLabel({ n, children, className = '' }: { n?: string; children: ReactNode; className?: string }) {
  return (
    <p className={`label flex items-center gap-3 ${className}`}>
      {n ? <span className="tabular text-ember">{n}</span> : null}
      <span aria-hidden="true" className="h-px w-8 bg-line-2" />
      <span>{children}</span>
    </p>
  );
}

/** Top of every inner page: breadcrumb, a large title, an optional lead. Sets the 3D shape for the page. */
export function PageHead({
  scene,
  crumbs,
  title,
  lead,
  children
}: {
  scene: number;
  crumbs: { name: string; href: string }[];
  title: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <Wrap as="header" data-scene={scene} className="grid gap-7 pb-14 pt-[calc(var(--header-h)+clamp(48px,9vw,128px))]">
      <nav aria-label="Breadcrumb" className="intro">
        <ol className="label flex flex-wrap items-center gap-2">
          {crumbs.map((c, i) => (
            <li key={c.href} className="flex items-center gap-2">
              {i > 0 ? <span aria-hidden="true">/</span> : null}
              {i < crumbs.length - 1 ? (
                <Link href={c.href} className="transition-colors hover:text-text">
                  {c.name}
                </Link>
              ) : (
                <span aria-current="page" className="text-text-2">
                  {c.name}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <h1 className="t-display max-w-[16ch] text-balance">
        <span className="mask">
          <span>{title}</span>
        </span>
      </h1>
      {lead ? (
        <p className="t-lead intro max-w-[58ch]" style={{ '--i': 2 } as React.CSSProperties}>
          {lead}
        </p>
      ) : null}
      {children}
    </Wrap>
  );
}

export const Rule = ({ className = '' }: { className?: string }) => <hr className={`border-0 border-t border-line ${className}`} />;
