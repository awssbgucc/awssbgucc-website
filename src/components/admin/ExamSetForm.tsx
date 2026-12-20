'use client';

import { AdminForm } from './AdminForm';
import { CheckboxField, SelectField, TextArea, TextField } from './fields';
import type { FormState } from '@/lib/admin/forms';

type TrackOption = {
  id: string;
  code: string;
  title: string;
  defaultDurationMinutes: number;
  defaultPassingScorePct: number;
  defaultQuestionCount: number;
};

type SetValues = {
  id: string;
  trackId: string;
  title: string;
  slug: string;
  description: string | null;
  durationMinutes: number;
  passingScorePct: number;
  questionCount: number;
  allowPracticeMode: boolean;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  maxIntegrityStrikes: number | null;
  status: string;
  order: number;
};

export function ExamSetForm({
  action,
  tracks,
  examSet,
  defaultTrackId,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  tracks: TrackOption[];
  examSet?: SetValues;
  defaultTrackId?: string;
}) {
  const initialTrack =
    tracks.find((t) => t.id === (examSet?.trackId ?? defaultTrackId)) ?? tracks[0];

  return (
    <AdminForm action={action} submitLabel={examSet ? 'Save exam set' : 'Create exam set'}>
      <SelectField
        name="trackId"
        label="Certification track"
        defaultValue={examSet?.trackId ?? initialTrack?.id ?? ''}
        options={tracks.map((t) => ({ value: t.id, label: `${t.code}: ${t.title}` }))}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="title" label="Set title" defaultValue={examSet?.title ?? ''} help="For example Practice Set 1." />
        <TextField name="slug" label="Slug" defaultValue={examSet?.slug ?? ''} help="Leave blank to generate from the title." />
      </div>
      <TextArea name="description" label="Description" rows={2} defaultValue={examSet?.description ?? ''} />

      <div className="grid gap-5 sm:grid-cols-3">
        <TextField
          name="questionCount"
          label="Questions per attempt"
          type="number"
          defaultValue={examSet?.questionCount ?? initialTrack?.defaultQuestionCount ?? 65}
          help="Draws up to this many active questions."
        />
        <TextField
          name="durationMinutes"
          label="Exam duration (minutes)"
          type="number"
          defaultValue={examSet?.durationMinutes ?? initialTrack?.defaultDurationMinutes ?? 90}
        />
        <TextField
          name="passingScorePct"
          label="Pass score (%)"
          type="number"
          defaultValue={examSet?.passingScorePct ?? initialTrack?.defaultPassingScorePct ?? 70}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <TextField
          name="maxIntegrityStrikes"
          label="Exam auto-submit strike limit"
          type="number"
          defaultValue={examSet?.maxIntegrityStrikes ?? ''}
          help="Leave blank to warn and log only. Set e.g. 5 to auto-submit after 5 tab switches, blurs, or fullscreen exits."
        />
        <SelectField
          name="status"
          label="Status"
          defaultValue={examSet?.status ?? 'DRAFT'}
          options={[
            { value: 'DRAFT', label: 'Draft (hidden from members)' },
            { value: 'PUBLISHED', label: 'Published (visible to granted members)' },
          ]}
        />
        <TextField name="order" label="Display order" type="number" defaultValue={examSet?.order ?? 0} />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <CheckboxField
          name="allowPracticeMode"
          label="Allow practice mode"
          help="Immediate checking and domain focus."
          defaultChecked={examSet?.allowPracticeMode ?? true}
        />
        <CheckboxField
          name="shuffleQuestions"
          label="Shuffle questions"
          help="Fresh order on every attempt and retake."
          defaultChecked={examSet?.shuffleQuestions ?? true}
        />
        <CheckboxField
          name="shuffleOptions"
          label="Shuffle answer options"
          help="Fresh choice order on every attempt."
          defaultChecked={examSet?.shuffleOptions ?? true}
        />
      </div>
    </AdminForm>
  );
}
