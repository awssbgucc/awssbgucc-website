'use client';

import { useEffect, useState } from 'react';
import { useFormState } from '@/components/admin/AdminForm';
import { INTERESTS } from '@/lib/platform/customise';

/** Interest chips inside an AdminForm. Tracks live selection count up to six. */
export function InterestsField({ selected }: { selected: string[] }) {
  const state = useFormState();
  const initial = state.values?.interests !== undefined ? state.values.interests.split('|').filter(Boolean) : selected;
  const [picked, setPicked] = useState<string[]>(initial);

  useEffect(() => {
    if (state.values?.interests !== undefined) {
      setPicked(state.values.interests.split('|').filter(Boolean));
    }
  }, [state.values?.interests]);

  function toggle(interest: string) {
    setPicked((prev) => {
      if (prev.includes(interest)) return prev.filter((item) => item !== interest);
      if (prev.length >= 6) return prev;
      return [...prev, interest];
    });
  }

  return (
    <div role="group" aria-labelledby="interests-label">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p id="interests-label" className="text-sm font-medium text-text-strong">
          Interests
        </p>
        <span className={`font-display text-xs ${picked.length >= 6 ? 'text-lime' : 'text-text-muted'}`}>
          {picked.length} / 6 selected
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {INTERESTS.map((interest) => {
          const checked = picked.includes(interest);
          const capped = !checked && picked.length >= 6;
          return (
            <label key={interest} className={capped ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}>
              <input
                type="checkbox"
                name="interests"
                value={interest}
                checked={checked}
                disabled={capped}
                onChange={() => toggle(interest)}
                className="peer sr-only"
              />
              <span className="inline-flex min-h-10 items-center rounded-full border border-border-strong bg-bg px-3.5 text-sm font-medium text-text-muted transition-colors duration-150 ease-brand peer-checked:border-lime peer-checked:bg-lime/10 peer-checked:text-lime peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus hover:text-text-strong">
                {interest}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
