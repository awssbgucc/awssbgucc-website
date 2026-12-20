'use client';

import { useMemo, useState } from 'react';
import { AdminForm } from './AdminForm';
import { CheckboxField, SelectField, TextArea, TextField } from './fields';
import type { FormState } from '@/lib/admin/forms';

type MemberOption = {
  id: string;
  name: string;
  email: string;
  handle: string | null;
};

type EventOption = {
  id: string;
  title: string;
  checkInCount: number;
};

export function ExamAccessManager({
  members,
  events,
  existingUserIds,
  grantAction,
  bulkEventAction,
  bulkEmailAction,
}: {
  members: MemberOption[];
  events: EventOption[];
  existingUserIds: string[];
  grantAction: (state: FormState, formData: FormData) => Promise<FormState>;
  bulkEventAction: (state: FormState, formData: FormData) => Promise<FormState>;
  bulkEmailAction: (state: FormState, formData: FormData) => Promise<FormState>;
}) {
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'member' | 'event' | 'emails'>('member');
  const existingSet = useMemo(() => new Set(existingUserIds), [existingUserIds]);

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    const candidates = members.filter((m) => !existingSet.has(m.id));
    if (!q) return candidates.slice(0, 60);
    return candidates
      .filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.email.toLowerCase().includes(q) ||
          (m.handle ?? '').toLowerCase().includes(q),
      )
      .slice(0, 60);
  }, [members, existingSet, search]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        {[
          { key: 'member' as const, label: 'Single member' },
          { key: 'event' as const, label: 'From event check-ins' },
          { key: 'emails' as const, label: 'Paste email list' },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`min-h-9 border px-3.5 text-sm font-medium transition-colors ${
              tab === item.key
                ? 'border-primary bg-primary text-on-primary'
                : 'border-border-strong bg-bg text-text-muted hover:text-text-strong'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'member' && (
        <div className="space-y-4">
          <div>
            <label htmlFor="member-search" className="mb-1.5 block text-sm font-medium text-text-strong">
              Filter members without access
            </label>
            <input
              id="member-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, handle, or email"
              className="min-h-10 w-full max-w-md border border-input-border bg-input px-3.5 py-2 text-sm text-text-strong placeholder:text-text-faint focus:border-focus focus:outline-none"
            />
          </div>
          {filteredMembers.length === 0 ? (
            <p className="text-sm text-text-muted">No matching members without access.</p>
          ) : (
            <AdminForm action={grantAction} submitLabel="Grant access">
              <SelectField
                name="userId"
                label="Member"
                defaultValue={filteredMembers[0]?.id ?? ''}
                options={filteredMembers.map((m) => ({
                  value: m.id,
                  label: `${m.name}${m.handle ? ` (@${m.handle})` : ''} (${m.email})`,
                }))}
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField name="expiresAt" label="Expiry date (optional)" type="date" help="Leave blank for ongoing access." />
                <TextField name="note" label="Admin note (optional)" help="For example Cohort 2 bootcamp." />
              </div>
              <CheckboxField name="sendNotification" label="Notify member in portal" defaultChecked />
            </AdminForm>
          )}
        </div>
      )}

      {tab === 'event' && (
        <AdminForm action={bulkEventAction} submitLabel="Grant checked-in members">
          <SelectField
            name="eventId"
            label="Session or event"
            defaultValue={events[0]?.id ?? ''}
            options={
              events.length > 0
                ? events.map((ev) => ({ value: ev.id, label: `${ev.title} (${ev.checkInCount} check-ins)` }))
                : [{ value: '', label: 'No events with check-ins yet' }]
            }
          />
          <TextField name="note" label="Admin note (optional)" />
          <CheckboxField name="sendNotification" label="Notify newly granted members in portal" defaultChecked />
        </AdminForm>
      )}

      {tab === 'emails' && (
        <AdminForm action={bulkEmailAction} submitLabel="Grant matching accounts">
          <TextArea
            name="emails"
            label="Email addresses"
            rows={4}
            help="Separate emails with commas, spaces, or new lines. Only verified accounts already in the portal will receive access."
          />
          <TextField name="note" label="Admin note (optional)" />
          <CheckboxField name="sendNotification" label="Notify newly granted members in portal" defaultChecked />
        </AdminForm>
      )}
    </div>
  );
}
