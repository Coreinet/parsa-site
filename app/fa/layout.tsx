import Shell from '@/components/Shell';
import { scenes } from '@/content/scenes';
import { baseMetadata, siteViewport } from '@/lib/metadata';

const meta = scenes('fa').meta['/'];

export const metadata = baseMetadata('fa', meta.title, meta.description);
export const viewport = siteViewport;

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell locale="fa">{children}</Shell>;
}
