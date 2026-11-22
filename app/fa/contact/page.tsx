import { Contact, contactMetadata } from '@/views/Contact';

export const metadata = contactMetadata('fa');

export default function Page() {
  return <Contact locale="fa" />;
}
