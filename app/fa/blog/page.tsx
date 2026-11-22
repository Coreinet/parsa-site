import { BlogIndex, blogMetadata } from '@/views/Blog';

export const metadata = blogMetadata('fa');

export default function Page() {
  return <BlogIndex locale="fa" />;
}
