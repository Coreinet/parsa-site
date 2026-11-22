import Shell from '@/components/Shell';
import { scenes } from '@/content/scenes';
import { baseMetadata, siteViewport } from '@/lib/metadata';

const meta = scenes('tr').meta['/'];

export const metadata = baseMetadata('tr', meta.title, meta.description);
export const viewport = siteViewport;

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell locale="tr">{children}</Shell>;
}
