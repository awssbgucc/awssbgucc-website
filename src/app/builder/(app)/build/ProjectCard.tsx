'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { toggleProjectBookmark, toggleProjectKudo } from '../../actions/community';

type Props = {
  project: { id: string; slug: string; title: string; summary: string; stack: string[]; owner: string | null };
  initialKudos: number;
  initialHasKudo: boolean;
  initialBookmarked: boolean;
};

/** A member's approved project, with kudos and save. Both update at once and settle on the server's answer. */
export function ProjectCard({ project, initialKudos, initialHasKudo, initialBookmarked }: Props) {
  const [kudos, setKudos] = useState(initialKudos);
  const [hasKudo, setHasKudo] = useState(initialHasKudo);
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [, startTransition] = useTransition();

  function handleKudo() {
    const next = !hasKudo;
    setHasKudo(next);
    setKudos((c) => Math.max(0, c + (next ? 1 : -1)));
    startTransition(async () => {
      const res = await toggleProjectKudo(project.id);
      if (res.ok && res.active !== undefined && res.count !== undefined) {
        setHasKudo(res.active);
        setKudos(res.count);
      }
    });
  }

  function handleBookmark() {
    const next = !bookmarked;
    setBookmarked(next);
    startTransition(async () => {
      const res = await toggleProjectBookmark(project.id);
      if (res.ok && res.active !== undefined) setBookmarked(res.active);
    });
  }

  return (
    <li className="flex flex-col border border-border-strong bg-card">
      <div className="flex flex-1 flex-col p-4">
        <Link href={`/projects/${project.slug}`} className="font-semibold text-text-strong underline-offset-4 hover:underline">
          {project.title}
        </Link>
        {project.owner && <p className="mt-0.5 font-display text-xs text-text-muted">@{project.owner}</p>}
        <p className="mt-2 line-clamp-2 flex-1 text-sm text-text-muted">{project.summary}</p>
        {project.stack.length > 0 && (
          <p className="mt-3 flex flex-wrap gap-1.5">
            {project.stack.slice(0, 3).map((tech) => (
              <span key={tech} className="border border-border-strong px-1.5 py-0.5 font-display text-[11px] text-text-muted">
                {tech}
              </span>
            ))}
          </p>
        )}
      </div>
      <div className="grid grid-cols-2 border-t border-border">
        <button
          type="button"
          onClick={handleKudo}
          aria-pressed={hasKudo}
          aria-label={`Kudos for ${project.title}, ${kudos} so far`}
          className={`min-h-11 border-r border-border font-display text-[13px] font-medium ${hasKudo ? 'bg-sbg-pink text-black' : 'text-text-muted hover:text-text-strong'}`}
        >
          Kudos {kudos}
        </button>
        <button
          type="button"
          onClick={handleBookmark}
          aria-pressed={bookmarked}
          className={`min-h-11 font-display text-[13px] font-medium ${bookmarked ? 'bg-text-strong text-bg' : 'text-text-muted hover:text-text-strong'}`}
        >
          {bookmarked ? 'Saved' : 'Save'}
        </button>
      </div>
    </li>
  );
}
