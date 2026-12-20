'use client';

import { AdminForm } from './AdminForm';
import { SelectField, TextArea, TextField } from './fields';
import type { FormState } from '@/lib/admin/forms';

type TrackValues = {
  id: string;
  code: string;
  slug: string;
  title: string;
  certLevel: string;
  description: string | null;
  defaultDurationMinutes: number;
  defaultPassingScorePct: number;
  defaultQuestionCount: number;
  order: number;
};

export function ExamTrackForm({
  action,
  track,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  track?: TrackValues;
}) {
  return (
    <AdminForm action={action} submitLabel={track ? 'Save track' : 'Create track'}>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="code" label="Exam code" defaultValue={track?.code ?? ''} help="For example CLF-C02, AIF-C01, or SAA-C03." />
        <TextField name="slug" label="Slug" defaultValue={track?.slug ?? ''} help="Leave blank to generate from the code." />
      </div>
      <TextField name="title" label="Certification title" defaultValue={track?.title ?? ''} />
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          name="certLevel"
          label="Level"
          defaultValue={track?.certLevel ?? 'FOUNDATIONAL'}
          options={[
            { value: 'FOUNDATIONAL', label: 'Foundational' },
            { value: 'ASSOCIATE', label: 'Associate' },
            { value: 'PROFESSIONAL', label: 'Professional' },
            { value: 'SPECIALTY', label: 'Specialty' },
          ]}
        />
        <TextField name="order" label="Display order" type="number" defaultValue={track?.order ?? 0} />
      </div>
      <TextArea name="description" label="Description" rows={2} defaultValue={track?.description ?? ''} />
      <div className="grid gap-5 sm:grid-cols-3">
        <TextField name="defaultQuestionCount" label="Default question count" type="number" defaultValue={track?.defaultQuestionCount ?? 65} />
        <TextField name="defaultDurationMinutes" label="Default duration (minutes)" type="number" defaultValue={track?.defaultDurationMinutes ?? 90} />
        <TextField name="defaultPassingScorePct" label="Default pass score (%)" type="number" defaultValue={track?.defaultPassingScorePct ?? 70} />
      </div>
    </AdminForm>
  );
}
