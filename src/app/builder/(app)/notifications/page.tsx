import { Bell, CheckCheck } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { PageTitle } from '@/components/builder/ui';
import { EmptyState } from '@/components/ui/EmptyState';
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
      <PageTitle
        label="Notifications"
        title={unread ? `${unread} unread` : 'Notifications'}
        intro="Updates on check-ins, reviews, achievements and redemptions. Notifications appear here only and are not emailed."
        action={
          unread > 0 ? (
            <form action={markAllRead}>
              <button type="submit" className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-border-strong bg-card px-4 text-sm font-medium text-text-strong hover:border-text-muted">
                <CheckCheck size={16} aria-hidden className="text-lime" />
                <span>Mark all as read</span>
              </button>
            </form>
          ) : undefined
        }
      />
      {notifications.length === 0 ? (
        <EmptyState label="No notifications yet">Updates on your check-ins, reviews and achievements will appear here.</EmptyState>
      ) : (
        <ul className="flex flex-col gap-3">
          {notifications.map((n) => {
            const content = (
              <div className={`flex items-start gap-4 rounded-md border p-4 transition-colors ${n.readAt ? 'border-border bg-card/60' : 'border-lime/40 bg-card'}`}>
                <span aria-hidden className={`mt-1 inline-flex size-8 shrink-0 items-center justify-center rounded-sm border ${n.readAt ? 'border-border text-text-muted' : 'border-lime/40 bg-lime/10 text-lime'}`}>
                  <Bell size={15} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className={`font-medium ${n.readAt ? 'text-text-muted' : 'text-text-strong'}`}>
                    {!n.readAt && <span className="sr-only">Unread: </span>}
                    {n.title}
                  </p>
                  {n.body && <p className="mt-1 text-sm text-text-muted">{n.body}</p>}
                  <p className="type-label mt-1.5 text-[11px] text-text-muted">
                    {formatDate(n.createdAt)}, {formatTime(n.createdAt)}
                  </p>
                </div>
              </div>
            );
            return (
              <li key={n.id}>
                {n.href ? (
                  <Link href={n.href} className="block rounded-md hover:opacity-95">
                    {content}
                  </Link>
                ) : (
                  content
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
