import { MDXRemote } from 'next-mdx-remote/rsc';
import rehypePrettyCode from 'rehype-pretty-code';
import remarkGfm from 'remark-gfm';
import { Children, isValidElement, type ReactNode } from 'react';
import { slugify } from '@/lib/content';

const CALLOUT = { note: 'Note', tip: 'Tip', warning: 'Warning' } as const;

/** Labelled aside inside an article. */
function Callout({ type = 'note', children }: { type?: keyof typeof CALLOUT; children: ReactNode }) {
  return (
    <aside className="grid gap-2 rounded-xl border border-line bg-surface px-5 py-4 text-[.95em] text-text-2 sm:grid-cols-[84px_minmax(0,1fr)] sm:gap-4">
      <span className={`label pt-1 ${type === 'warning' ? 'text-ember' : ''}`}>{CALLOUT[type] ?? CALLOUT.note}</span>
      <div className="[&>p+p]:mt-2">{children}</div>
    </aside>
  );
}

const textOf = (node: ReactNode): string =>
  Children.toArray(node)
    .map(child => (typeof child === 'string' || typeof child === 'number' ? String(child) : isValidElement<{ children?: ReactNode }>(child) ? textOf(child.props.children) : ''))
    .join('');

/** Headings get the same ids the table of contents links to (lib/content.ts extractHeadings). */
const heading = (Tag: 'h2' | 'h3') =>
  function Heading({ children }: { children?: ReactNode }) {
    const id = slugify(textOf(children));
    return (
      <Tag id={id}>
        {children}
        <a href={`#${id}`} aria-label="Link to this section" className="anchor">
          #
        </a>
      </Tag>
    );
  };

export default function Mdx({ source }: { source: string }) {
  return (
    <MDXRemote
      source={source}
      components={{ Callout, h2: heading('h2'), h3: heading('h3') }}
      options={{
        mdxOptions: {
          remarkPlugins: [remarkGfm],
          rehypePlugins: [[rehypePrettyCode, { theme: 'vesper', keepBackground: false }]]
        }
      }}
    />
  );
}
