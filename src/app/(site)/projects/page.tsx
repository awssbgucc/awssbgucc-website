import type { Metadata } from 'next';
import { Container } from '@/components/ui/Container';
import { Cta } from '@/components/site/Cta';
import { PageIntro } from '@/components/site/PageIntro';
import { ProjectBrowser } from '@/components/site/ProjectBrowser';
import { ProjectSlots } from '@/components/site/ProjectCard';
import { getProjects } from '@/lib/content/queries';
import { projectCredit } from '@/lib/content/selectors';

export const metadata: Metadata = { title: 'Projects', description: 'Websites, apps and tools built on AWS by members of the AWS Student Builder Group at University of Cape Coast.' };

export default async function ProjectsPage() {
  const projects = await getProjects();
  return (
    <section className="band band-top">
      <Container>
        <PageIntro label="Member showcase" title="Projects" intro="Apps, websites and cloud tools built by UCC students, with source code and the AWS services behind each one.">
          {projects.length > 0 && (
            <dl className="intro-stats">
              <div><dt>Projects</dt><dd>{projects.length}</dd></div>
              <div><dt>Technologies</dt><dd>{new Set(projects.flatMap((p) => p.stack)).size}</dd></div>
            </dl>
          )}
        </PageIntro>
        {projects.length > 0 ? (
          <ProjectBrowser
            projects={projects.map((p) => ({ id: p.id, slug: p.slug, title: p.title, summary: p.summary, imageUrl: p.imageUrl, stack: p.stack, repoUrl: p.repoUrl, demoUrl: p.demoUrl, credit: projectCredit(p)?.name ?? null }))}
          />
        ) : (
          <div className="projects-empty">
            <div className="projects-empty-copy" data-reveal="rise">
              <p className="type-label text-pink">Share your work</p>
              <h2 className="section-title">Be the first to share a project</h2>
              <p>
                Submit a project through the Builder Portal to share it here, whether you built it at a campus session or on your own.
              </p>
              <div className="flex flex-wrap items-center gap-6">
                <Cta href="/builder/projects/new" variant="green">Submit a project</Cta>
                <Cta href="/events" variant="arrow">Find a build session</Cta>
              </div>
              <p className="type-label mt-10 text-text-muted">What to include</p>
              <ProjectSlots />
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}
