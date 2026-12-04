'use client';

import { ArrowUpRight, Bookmark, Heart } from 'lucide-react';
import Link from 'next/link';
import { useState, useTransition } from 'react';
import { Badge } from '@/components/ui/Badge';
import { toggleProjectBookmark, toggleProjectKudo } from '../../actions/community';

export function ProjectCommunityCard({
  project,
  initialKudos,
  initialHasKudo,
  initialBookmarked,
}: {
  project: {
    id: string;
    slug: string;
    title: string;
    summary: string;
    stack: string[];
    imageUrl: string | null;
  };
  initialKudos: number;
  initialHasKudo: boolean;
  initialBookmarked: boolean;
}) {
  const [kudos, setKudos] = useState(initialKudos);
  const [hasKudo, setHasKudo] = useState(initialHasKudo);
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [, startTransition] = useTransition();

  function handleKudo() {
    const nextActive = !hasKudo;
    setHasKudo(nextActive);
    setKudos((c) => Math.max(0, c + (nextActive ? 1 : -1)));
    startTransition(async () => {
      const res = await toggleProjectKudo(project.id);
      if (res.ok && res.active !== undefined && res.count !== undefined) {
        setHasKudo(res.active);
        setKudos(res.count);
      }
    });
  }

  function handleBookmark() {
    const nextActive = !bookmarked;
    setBookmarked(nextActive);
    startTransition(async () => {
      const res = await toggleProjectBookmark(project.id);
      if (res.ok && res.active !== undefined) {
        setBookmarked(res.active);
      }
    });
  }

  return (
    <li className="portal-card-interactive flex flex-col justify-between overflow-hidden rounded-md border border-border-strong bg-card">
      {project.imageUrl && (
        <Link href={`/projects/${project.slug}`} className="block h-36 overflow-hidden border-b border-border bg-bg">
          {/* eslint-disable-next-line @next/next/no-img-element -- external/S3 project cover URL */}
          <img src={project.imageUrl} alt={project.title} className="h-full w-full object-cover" />
        </Link>
      )}
      <div className="flex flex-1 flex-col p-4">
        <Link href={`/projects/${project.slug}`} className="group flex items-start justify-between gap-2">
          <p className="font-semibold text-text-strong group-hover:underline group-hover:underline-offset-4">{project.title}</p>
          <ArrowUpRight size={15} aria-hidden className="mt-1 shrink-0 text-text-muted" />
        </Link>
        <p className="mt-1.5 line-clamp-2 flex-1 text-sm text-text-muted">{project.summary}</p>
        {project.stack.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {project.stack.slice(0, 3).map((tech) => (
              <Badge key={tech}>{tech}</Badge>
            ))}
          </div>
        )}
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3">
          <button
            type="button"
            onClick={handleKudo}
            aria-pressed={hasKudo}
            aria-label={`Give kudos to ${project.title}`}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-sm border px-2.5 font-display text-xs transition-colors ${
              hasKudo ? 'border-magenta/60 bg-magenta/10 text-magenta' : 'border-border-strong bg-bg text-text-muted hover:text-text-strong'
            }`}
          >
            <Heart size={13} aria-hidden className={hasKudo ? 'fill-current' : ''} />
            <span>{kudos}</span>
          </button>

          <button
            type="button"
            onClick={handleBookmark}
            aria-pressed={bookmarked}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-sm border px-2.5 text-xs font-medium transition-colors ${
              bookmarked ? 'border-lime/60 bg-lime/10 text-lime' : 'border-border-strong bg-bg text-text-muted hover:text-text-strong'
            }`}
          >
            <Bookmark size={13} aria-hidden className={bookmarked ? 'fill-current' : ''} />
            <span>{bookmarked ? 'Saved' : 'Save'}</span>
          </button>
        </div>
      </div>
    </li>
  );
}
