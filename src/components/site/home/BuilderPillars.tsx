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
    text: 'Work hands-on with AWS cloud, software and AI tools through campus labs, challenges and collaborative projects that go beyond classroom lectures.',
  },
  {
    num: '02',
    tone: 'mint',
    icon: 'ladder',
    title: 'Stand out before you graduate',
    text: 'Prepare for AWS certifications through structured tracks like our Saturday bootcamp with CITSA, and build a portfolio of projects you actually shipped.',
  },
  {
    num: '03',
    tone: 'blue',
    icon: 'speaker',
    title: 'Learn from people in the field',
    text: 'Join online and campus talks with practicing engineers, cloud practitioners and mentors covering real-world architecture and tech careers.',
  },
  {
    num: '04',
    tone: 'magenta',
    icon: 'teams',
    title: 'Connect campus to global',
    text: 'Build alongside peers at UCC and connect to the wider AWS Builder Center community, with free access to AWS Skill Builder and community events.',
  },
];

export function BuilderPillars() {
  return (
    <ol className="pillars-grid">
      {PILLARS.map((pillar) => (
        <li key={pillar.num} className={`pillar-card pillar-tone-${pillar.tone}`}>
          <div className="pillar-head">
            <SbgIcon name={pillar.icon} tone={pillar.tone} size={28} />
            <span className="type-label text-text-muted">{pillar.num}</span>
          </div>
          <h3>{pillar.title}</h3>
          <p>{pillar.text}</p>
        </li>
      ))}
    </ol>
  );
}
