import { Award, Headset, Shirt, Utensils, type LucideIcon } from 'lucide-react';
import type { CSSProperties } from 'react';
import { SCD_VOLUNTEER_PERKS, type ScdPerkIcon } from '@/lib/content/scd';

const ICONS: Record<ScdPerkIcon, LucideIcon> = { crew: Headset, shirt: Shirt, meals: Utensils, certificate: Award };

/** What every volunteer gets, as tiles in the kit's colours: side by side on wide screens, two by two on phones. */
export function ScdPerks() {
  return (
    <div className="scd-perks">
      <p className="type-label" id="perks-title">What you get</p>
      <ul aria-labelledby="perks-title" data-reveal="steps">
        {SCD_VOLUNTEER_PERKS.map((perk, index) => {
          const Icon = ICONS[perk.icon];
          return (
            <li key={perk.title} className={`tone-${perk.tone}`} style={{ '--i': index } as CSSProperties}>
              <span className="scd-perk-icon" aria-hidden="true">
                <Icon size={20} strokeWidth={2.2} />
              </span>
              <span>{perk.title}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
