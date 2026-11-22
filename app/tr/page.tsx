import Home, { homeMetadata } from '@/views/Home';

export const metadata = homeMetadata('tr');

export default function Page() {
  return <Home locale="tr" />;
}
