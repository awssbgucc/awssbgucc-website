import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead } from '@/components/builder/ui';
import { db } from '@/lib/db';
import { formatDate, formatTime } from '@/lib/format';
import { requireMember } from '@/lib/member';
import { markAllRead } from '../../actions/notifications';

export const metadata: Metadata = { title: 'Notifications' };

export default async function NotificationsPage() {
  const { user } = await requireMember();
  const notifications = await db.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, take: 100 });
  const unread = notifications.filter((n) => !n.readAt).length;

  return (
    <>
      <PageHead
        title="Notifications"
        sub={unread > 0 ? `${unread} unread. They show here only and are never emailed.` : 'They show here only and are never emailed.'}
        action={
          unread > 0 ? (
            <form action={markAllRead}>
              <button type="submit" className="inline-flex min-h-11 items-center border border-border-strong px-4 font-display text-[13px] font-medium text-text-strong hover:border-text-strong">
                Mark all read
              </button>
            </form>
          ) : undefined
        }
      />
      {notifications.length === 0 ? (
        <p className="border-t border-border-strong py-6 text-sm text-text-muted">Nothing yet. Check-ins, reviews, achievements and redemptions show here.</p>
      ) : (
        <ul className="border-t border-border-strong">
          {notifications.map((n) => {
            const body = (
              <>
                <p className={`font-medium ${n.readAt ? 'text-text-muted' : 'text-text-strong'}`}>
                  {!n.readAt && <span className="sr-only">Unread: </span>}
                  {n.title}
                </p>
                {n.body && <p className="mt-0.5 text-sm text-text-muted">{n.body}</p>}
                <p className="mt-1.5 font-display text-xs text-text-muted">
                  {formatDate(n.createdAt)}, {formatTime(n.createdAt)}
                </p>
              </>
            );
            const edge = n.readAt ? '' : 'shadow-[inset_3px_0_var(--color-sbg-green)]';
            return (
              <li key={n.id} className="border-b border-border">
                {n.href ? (
                  <Link href={n.href} className={`pt-invert block py-4 pr-3 pl-5 ${edge}`}>
                    {body}
                  </Link>
                ) : (
                  <div className={`py-4 pr-3 pl-5 ${edge}`}>{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
