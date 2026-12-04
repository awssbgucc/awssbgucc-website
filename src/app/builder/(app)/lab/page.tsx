import type { Metadata } from 'next';
import { PageTitle } from '@/components/builder/ui';
import { requireMember } from '@/lib/member';
import { CloudLabClient } from './CloudLabClient';

export const metadata: Metadata = { title: 'Cloud lab' };

export default async function CloudLabPage() {
  await requireMember();
  return (
    <div className="flex flex-col gap-6">
      <PageTitle
        label="Practice lab"
        title="Cloud lab"
        intro="Inspect real AWS architectures step by step and practise diagnosing common cloud incidents."
      />
      <CloudLabClient />
    </div>
  );
}
