import type { Metadata } from 'next';
import { ProjectGuidance } from '@/components/builder/ProjectGuidance';
import { MemberProjectForm } from '@/components/builder/ProjectForm';
import { PageTitle, Panel } from '@/components/builder/ui';
import { requireMember } from '@/lib/member';

export const metadata: Metadata = { title: 'Add a project' };

export default async function NewProjectPage() {
  await requireMember();
  return (
    <>
      <PageTitle label="Projects" title="Add a project" intro="Save a draft first, then upload a screenshot or architecture diagram and submit it for review." />
      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <Panel tone="blue">
          <MemberProjectForm />
        </Panel>
        <Panel tone="green" title="Before you submit" className="self-start">
          <ProjectGuidance />
        </Panel>
      </div>
    </>
  );
}
