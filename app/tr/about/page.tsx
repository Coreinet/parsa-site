import { About, aboutMetadata } from '@/views/About';

export const metadata = aboutMetadata('tr');

export default function Page() {
  return <About locale="tr" />;
}
