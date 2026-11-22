import type { Metadata } from 'next';
import { ProjectPage, projectMetadata, projectParams } from '@/views/Work';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => projectParams('tr');

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return projectMetadata((await params).slug, 'tr');
}

export default async function Page({ params }: Props) {
  return <ProjectPage slug={(await params).slug} locale="tr" />;
}
