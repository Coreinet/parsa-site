import { BlogIndex, blogMetadata } from '@/views/Blog';

export const metadata = blogMetadata('tr');

export default function Page() {
  return <BlogIndex locale="tr" />;
}
