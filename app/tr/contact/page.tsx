import { Contact, contactMetadata } from '@/views/Contact';

export const metadata = contactMetadata('tr');

export default function Page() {
  return <Contact locale="tr" />;
}
