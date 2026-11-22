import Home, { homeMetadata } from '@/views/Home';

export const metadata = homeMetadata('fa');

export default function Page() {
  return <Home locale="fa" />;
}
