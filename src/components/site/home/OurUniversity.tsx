import type { CSSProperties } from 'react';
import crest from '@assets/pixel-art/ucc-crest.json';
import { PixelGrid } from '@/components/ui/PixelGrid';
import { Cta } from '../Cta';

// Sources, checked 13 Dec 2026: the THE profile (801 to 1000 band, first among Ghanaian universities in the World
// University Rankings 2027) and ucc.edu.gh/main/about (established October 1962, full university 1 Oct 1971, motto).
// TODO(joel): recheck the ranking line when THE publishes the 2028 table.
const THE_PROFILE = 'https://www.timeshighereducation.com/world-university-rankings/university-cape-coast';

const FACTS = [
  { label: 'Ranking', value: '#1 in Ghana', note: 'Times Higher Education World University Rankings 2027', tone: 'green' },
  { label: 'Established', value: '1962', note: 'A university college in 1962, a full university since 1971', tone: 'purple' },
  { label: 'Motto', value: 'Veritas Nobis Lumen', note: 'Truth, our guide', tone: 'blue' },
  { label: 'Location', value: 'Cape Coast', note: 'Central Region, Ghana', tone: 'pink' },
] as const;

/** The university the group belongs to, the way GEU's site presents its own: what UCC is, then the facts. */
export function OurUniversity({ titleId, crestApproved }: { titleId: string; crestApproved: boolean }) {
  return (
    <div className="uni">
      <div className="uni-copy" data-reveal="rise">
        <p className="type-label text-text-muted">Our university</p>
        <h2 id={titleId} className="section-title">University of Cape Coast</h2>
        <p className="uni-lead">
          We are based at the University of Cape Coast, the top-ranked university in Ghana in the Times Higher Education World University
          Rankings 2027.
        </p>
        <p>
          Established in 1962 on the coast of the Central Region, UCC is where our members study and where we hold our in-person sessions. The
          group is independent and student-led, part of the AWS Student Builder Groups program.
        </p>
        <div className="flex flex-wrap items-center gap-6">
          <Cta href="https://ucc.edu.gh/main/about" variant="arrow">About UCC</Cta>
          <Cta href={THE_PROFILE} variant="arrow">See the ranking</Cta>
        </div>
      </div>
      <div className="uni-side">
        {crestApproved && (
          <figure className="uni-crest">
            <PixelGrid data={crest} label="University of Cape Coast crest in pixel art" fade />
          </figure>
        )}
        <dl className="uni-facts" data-reveal="steps">
          {FACTS.map((fact, index) => (
            <div key={fact.label} className={`uni-fact pillar-tone-${fact.tone}`} style={{ '--i': index } as CSSProperties}>
              <dt className="type-label">{fact.label}</dt>
              <dd>
                <strong>{fact.value}</strong>
                <span>{fact.note}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
