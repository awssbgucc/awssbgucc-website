import { SbgIcon, type SbgIconName, type SbgTone } from '../SbgIcon';

type Pillar = {
  num: string;
  tone: Exclude<SbgTone, 'white'>;
  icon: SbgIconName;
  title: string;
  text: string;
};

const PILLARS: Pillar[] = [
  {
    num: '01',
    tone: 'purple',
    icon: 'wrench',
    title: 'Build real things',
    text: 'Labs, challenges and projects in cloud, software and AI.',
  },
  {
    num: '02',
    tone: 'green',
    icon: 'ladder',
    title: 'Stand out before you graduate',
    text: 'Certification tracks and a portfolio of projects you shipped.',
  },
  {
    num: '03',
    tone: 'blue',
    icon: 'speaker',
    title: 'Learn from people in the field',
    text: 'Talks with engineers and mentors, online and on campus.',
  },
  {
    num: '04',
    tone: 'pink',
    icon: 'teams',
    title: 'Connect campus to global',
    text: 'The AWS Builder Center community and free Skill Builder access.',
  },
];

/** Four solid tiles in the kit's colours (18 Dec 2026): number, glyph, a bold title and one line each. */
export function BuilderPillars() {
  return (
    <ol className="pillar-tiles">
      {PILLARS.map((pillar) => (
        <li key={pillar.num} className={`pillar-tile block-${pillar.tone}`}>
          <div className="pillar-tile-head">
            <span className="pillar-tile-num">{pillar.num}</span>
            <SbgIcon name={pillar.icon} tone={pillar.tone} size={30} />
          </div>
          <h3>{pillar.title}</h3>
          <p>{pillar.text}</p>
        </li>
      ))}
    </ol>
  );
}
