import Link from 'next/link';
import { CopyButton } from '@/app/builder/(app)/CopyButton';
import { GlyphTile } from '@/components/ui/brand/GlyphTile';
import type { Quest } from '@/lib/platform/portal';
import { Cells, Pill, SectionHead } from './ui';

const GLYPH = {
  challenge: { glyph: 'link', tone: 'pink' },
  project: { glyph: 'link', tone: 'pink' },
  invite: { glyph: 'trio', tone: 'green' },
} as const;

/** "This month": what a member can do between meetings, each with what it pays. */
export function QuestList({ quests, inviteUrl, resetsOn }: { quests: Quest[]; inviteUrl: string; resetsOn: string }) {
  return (
    <section aria-labelledby="quests-title">
      <SectionHead id="quests-title" title="This month" meta={`Board resets ${resetsOn}`} />
      <ul className="@container">
        {quests.map((quest) => {
          const mark = GLYPH[quest.kind];
          const counted = quest.cells?.filter((c) => c === 'on').length ?? 0;
          const waiting = quest.cells?.filter((c) => c === 'half').length ?? 0;
          return (
            <li key={quest.key} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3.5 gap-y-3 border-b border-border py-[18px] @md:grid-cols-[auto_minmax(0,1fr)_auto] @md:gap-x-[18px]">
              <GlyphTile glyph={mark.glyph} tone={mark.tone} className="size-10 @md:size-12" />
              <div className="min-w-0">
                <h3 className={`text-lg leading-snug font-semibold ${quest.done ? 'text-text-muted' : 'text-text-strong'}`}>
                  <Link href={quest.href} className="underline-offset-4 hover:underline">
                    {quest.title}
                  </Link>
                </h3>
                <p className="mt-0.5 text-sm text-text-muted">{quest.detail}</p>
                {quest.cells && (
                  <p className="mt-2.5 flex flex-wrap items-center gap-2">
                    <Cells cells={quest.cells} label={`${counted} counted, ${waiting} joined and waiting`} />
                    {waiting > 0 && <span className="font-display text-xs text-text-muted">Hatched: joined, not counted yet</span>}
                  </p>
                )}
              </div>
              <div className="col-start-2 flex flex-wrap items-center gap-x-4 gap-y-2 @md:col-start-auto @md:grid @md:justify-items-end">
                {quest.done ? <Pill tone="ok">Done</Pill> : <span className="font-display text-[15px] font-semibold whitespace-nowrap text-lime">{quest.xpLabel}</span>}
                {quest.kind === 'invite' && (
                  <CopyButton
                    value={inviteUrl}
                    label="Copy invite link"
                    className="min-h-10 border border-border-strong px-3.5 font-display text-[13px] font-medium text-text-strong hover:border-text-strong"
                  />
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
