import { WorkIndex, workMetadata } from '@/views/Work';

export const metadata = workMetadata('en');

export default function Page() {
  return <WorkIndex locale="en" />;
}
