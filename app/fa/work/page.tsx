import { WorkIndex, workMetadata } from '@/views/Work';

export const metadata = workMetadata('fa');

export default function Page() {
  return <WorkIndex locale="fa" />;
}
