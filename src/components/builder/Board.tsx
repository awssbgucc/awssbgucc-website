import Link from 'next/link';
import type { Ranked } from '@/lib/platform/portal';
import { SectionHead } from './ui';

function Row({ row }: { row: Ranked }) {
  return (
    <li className={`grid grid-cols-[36px_minmax(0,1fr)_auto] items-center gap-3 border-b border-border px-4 py-3 text-[15px] last:border-b-0 ${row.me ? 'bg-text-strong text-bg' : ''}`}>
      <span className={`font-display text-sm font-semibold ${row.me ? '' : 'text-text-muted'}`}>{row.rank}</span>
      <span className="min-w-0 truncate">
        {row.me ? 'You' : row.name}
        {!row.me && <span className="ml-2 font-display text-xs text-text-muted">@{row.handle}</span>}
      </span>
      <span className={`font-display text-sm font-semibold ${row.me ? '' : 'text-text-strong'}`}>{row.xp} XP</span>
    </li>
  );
}

/** XP earned this calendar month, for members who chose to show on leaderboards. The member always sees their own row. */
export function Board({ month, rows, me, optedIn }: { month: string; rows: Ranked[]; me: Ranked | null; optedIn: boolean }) {
  const meShown = rows.some((r) => r.me);
  const others = rows.filter((r) => !r.me).length;
  return (
    <section aria-labelledby="board-title">
      <SectionHead id="board-title" title={`${month} board`} meta="XP this month" />
      {others === 0 && (!me || me.xp === 0) ? (
        <p className="border border-t-0 border-border-strong px-4 py-4 text-sm text-text-muted">No XP earned this month yet. A challenge or an invite puts you on the board.</p>
      ) : (
        <ol className="border border-t-0 border-border-strong">
          {rows.map((row) => (
            <Row key={row.userId} row={row} />
          ))}
          {me && !meShown && <Row row={me} />}
        </ol>
      )}
      {!optedIn && (
        <p className="mt-2.5 text-[13px] text-text-muted">
          Only you see your row.{' '}
          <Link href="/builder/me?tab=settings#privacy" className="underline underline-offset-4 hover:text-text-strong">
            Show it to others in Settings
          </Link>
          .
        </p>
      )}
    </section>
  );
}
