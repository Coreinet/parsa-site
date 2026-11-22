import { WorkIndex, workMetadata } from '@/views/Work';

export const metadata = workMetadata('tr');

export default function Page() {
  return <WorkIndex locale="tr" />;
}
