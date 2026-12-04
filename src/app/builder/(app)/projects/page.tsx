import { FolderGit2 } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { PageTitle } from '@/components/builder/ui';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { db } from '@/lib/db';
import { formatDate } from '@/lib/format';
import { requireMember } from '@/lib/member';

export const metadata: Metadata = { title: 'Your projects' };

export default async function MyProjectsPage() {
  const { user } = await requireMember();
  const projects = await db.project.findMany({ where: { ownerId: user.id }, orderBy: { updatedAt: 'desc' } });
  return (
    <>
      <PageTitle
        label="Projects"
        title="Your projects"
        intro="Write up an AWS project you worked on. Once approved by a reviewer, it appears on the public projects page."
        action={<Button href="/builder/projects/new">Add a project</Button>}
      />
      {projects.length === 0 ? (
        <EmptyState label="No projects yet" action={<Button href="/builder/projects/new">Add a project</Button>}>
          Start a draft whenever you are ready. Nothing goes public until you submit it and a reviewer approves it.
        </EmptyState>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {projects.map((project) => (
            <li key={project.id}>
              <Link
                href={`/builder/projects/${project.id}`}
                className="portal-card-interactive flex h-full flex-col justify-between gap-4 rounded-md border border-border-strong bg-card p-5"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="type-label text-text-muted">Updated {formatDate(project.updatedAt)}</span>
                    <StatusBadge status={project.status} />
                  </div>
                  <div className="mt-3 flex items-start gap-2.5">
                    <FolderGit2 size={18} aria-hidden className="mt-1 shrink-0 text-blue" />
                    <span className="text-lg font-semibold text-text-strong">{project.title}</span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-text-muted">{project.summary}</p>
                </div>

                {project.stack.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 border-t border-border pt-3">
                    {project.stack.slice(0, 4).map((tech) => (
                      <Badge key={tech}>{tech}</Badge>
                    ))}
                  </div>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
