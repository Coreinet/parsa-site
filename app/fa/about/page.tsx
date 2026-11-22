import { About, aboutMetadata } from '@/views/About';

export const metadata = aboutMetadata('fa');

export default function Page() {
  return <About locale="fa" />;
}
