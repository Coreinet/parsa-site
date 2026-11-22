import { BlogIndex, blogMetadata } from '@/views/Blog';

export const metadata = blogMetadata('en');

export default function Page() {
  return <BlogIndex locale="en" />;
}
