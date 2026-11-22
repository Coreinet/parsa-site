import type { Metadata } from 'next';
import { TopicPage, topicMetadata, topicParams } from '@/views/Blog';

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => topicParams();

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return topicMetadata((await params).id, 'fa');
}

export default async function Page({ params }: Props) {
  return <TopicPage id={(await params).id} locale="fa" />;
}
