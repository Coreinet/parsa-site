'use client';

export default function Error({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <div className="mx-auto grid min-h-[86svh] w-full max-w-[104rem] content-center justify-items-start gap-7 px-5 pt-[var(--header-h)] sm:px-8 lg:px-12">
      <p className="label text-ember">{error.digest ? `error ${error.digest}` : 'render error'}</p>
      <h1 className="t-display max-w-[14ch]">This page failed to load.</h1>
      <p className="t-lead max-w-[52ch]">Something broke while rendering it. Trying again usually works; if it doesn&apos;t, the rest of the site is fine.</p>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={retry} className="btn btn-primary">
          Try again
        </button>
        <a href="/" className="btn btn-ghost">
          Go home
        </a>
      </div>
    </div>
  );
}
