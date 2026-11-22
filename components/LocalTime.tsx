'use client';

import { useEffect, useState } from 'react';

/** Parsa's local clock. Rendered only in the browser, so the server HTML never holds a stale time. */
export default function LocalTime({ timeZone, locale }: { timeZone: string; locale: string }) {
  const [now, setNow] = useState<string | null>(null);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat(locale === 'fa' ? 'fa-IR' : 'en-GB', { hour: '2-digit', minute: '2-digit', timeZone });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, [timeZone, locale]);

  return <span className="tabular">{now ?? '--:--'}</span>;
}
