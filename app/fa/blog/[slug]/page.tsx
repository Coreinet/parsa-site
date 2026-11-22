import type { Metadata } from 'next';
import { ArticlePage, articleMetadata, articleParams } from '@/views/Blog';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => articleParams('fa');

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return articleMetadata((await params).slug, 'fa');
}

export default async function Page({ params }: Props) {
  return <ArticlePage slug={(await params).slug} locale="fa" />;
}
