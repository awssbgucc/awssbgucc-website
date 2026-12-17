/**
 * Cape Coast in outline behind the AWS Student Community Day hero, in the line style of the event's flyers: Cape Coast
 * Castle on the left, the lighthouse of Fort William on its hill on the right, palms and the sea between, clouds and
 * birds above.
 * Shapes are filled with the page colour so lines behind them stay hidden, and CSS sets the stroke (scd.css). Drawn
 * by hand on a 1600 by 560 grid with the ground at 540; it is decoration, so screen readers skip it.
 */

const GROUND = 540;

/** A wall from x0 to x1 with a battlement along its top at y, open at the bottom where the ground line runs. */
function wall(x0: number, x1: number, y: number, bottom = GROUND, merlon = 12, gap = 10, rise = 9) {
  let d = `M${x0} ${bottom} V${y}`;
  let x = x0;
  while (x + merlon <= x1) {
    d += ` V${y - rise} H${x + merlon} V${y}`;
    x += merlon;
    const next = Math.min(x + gap, x1);
    d += ` H${next}`;
    x = next;
  }
  if (x < x1) d += ` H${x1}`;
  return `${d} V${bottom}`;
}

/** A window with a round top, w wide and h tall from its top edge. */
const arched = (x: number, y: number, w: number, h: number) => `M${x} ${y + h} V${y + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} V${y + h} Z`;

const square = (x: number, y: number, w: number, h: number) => `M${x} ${y} h${w} v${h} h${-w} Z`;

/** An archway standing on the ground, open at the bottom. */
const archway = (x: number, w: number, h: number) => `M${x} ${GROUND} V${GROUND - h + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${GROUND - h + w / 2} V${GROUND}`;

/** A coconut palm: a leaning trunk from the ground to its crown, seven fronds and two coconuts. */
function Palm({ x, crownX, crownY }: { x: number; crownX: number; crownY: number }) {
  const midY = (GROUND + crownY) / 2;
  const fronds = [
    [-24, -14, -54, 4],
    [-20, -28, -44, -30],
    [-2, -34, 12, -42],
    [22, -26, 48, -22],
    [28, -8, 56, 12],
    [8, 4, 20, 28],
    [-10, 4, -24, 26],
  ];
  return (
    <g className="o">
      <path d={`M${x} ${GROUND} Q${x - 16} ${midY} ${crownX} ${crownY}`} />
      <path d={`M${x + 9} ${GROUND} Q${x - 6} ${midY} ${crownX + 5} ${crownY + 3}`} />
      {fronds.map(([cx, cy, ex, ey]) => (
        <path key={`${cx}${cy}`} d={`M${crownX} ${crownY} Q${crownX + cx} ${crownY + cy} ${crownX + ex} ${crownY + ey}`} />
      ))}
      <circle cx={crownX - 3} cy={crownY + 7} r={3} />
      <circle cx={crownX + 5} cy={crownY + 8} r={3} />
    </g>
  );
}

/** A bird in flight, two shallow arcs. */
const bird = (x: number, y: number, s: number) => `M${x} ${y} q${s / 2} ${-s / 2} ${s} 0 q${s / 2} ${-s / 2} ${s} 0`;

/** A cloud in outline, three bumps on a flat base, s wide. */
const cloud = (x: number, y: number, s: number) => {
  const k = s / 100;
  return `M${x} ${y} a${14 * k} ${14 * k} 0 0 1 ${12 * k} ${-20 * k} a${22 * k} ${22 * k} 0 0 1 ${40 * k} ${-12 * k} a${18 * k} ${18 * k} 0 0 1 ${34 * k} ${10 * k} a${12 * k} ${12 * k} 0 0 1 ${14 * k} ${22 * k} Z`;
};

/** A run of small waves. */
const waves = (x: number, y: number, count: number) => `M${x} ${y} q10 -5 20 0${' t20 0'.repeat(count - 1)}`;

export function ScdSkyline({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1600 560" aria-hidden="true" focusable="false">
      {/* The ground, broken in the middle by the sea. */}
      <path className="o" d={`M0 ${GROUND} H716 M1084 ${GROUND} H1600`} />

      {/* Cape Coast Castle: the right wing with its archways and stair, the main block, its tower, the sea wall. */}
      <path d={wall(470, 600, 380)} />
      <path className="o" d={`${archway(486, 26, 40)} ${archway(522, 26, 40)}`} />
      <path d={[486, 512, 538, 564].map((x) => square(x, 400, 12, 20)).join(' ')} />
      <path className="o" d={`M600 ${GROUND}${' v-7 h-7'.repeat(6)} M600 526 L558 484 M579 505 V519 M565 491 V505`} />
      <path d={wall(170, 470, 318)} />
      <path className="o" d="M170 386 H470" />
      <path d={[0, 1, 2, 3, 4, 5, 6].map((i) => arched(188 + i * 40, 336, 16, 36)).join(' ')} />
      <path d={[0, 1, 2, 3, 4, 5, 6].map((i) => square(188 + i * 40, 398, 16, 28)).join(' ')} />
      <path d={wall(198, 278, 248, 318)} />
      <path d={arched(232, 266, 12, 30)} />
      <path className="o" d="M238 239 V190 M238 192 L270 200 L238 208" />
      <path d={`M30 ${GROUND} L46 452${wall(46, 330, 452).replace(/^M\S+ \S+ V452/, '')}`} />
      <path d={`M40 452 V428 A12 12 0 0 1 64 428 V452`} />
      <path className="o" d="M52 432 V444" />
      <path className="o" d={archway(150, 44, 56)} />
      <circle cx={96} cy={482} r={4} />
      <circle cx={250} cy={482} r={4} />
      <circle cx={292} cy={482} r={4} />

      <Palm x={660} crownX={676} crownY={412} />

      <path className="o" d={`${waves(716, GROUND, 18)} ${waves(746, 549, 7)} ${waves(926, 549, 7)} ${waves(806, 557, 3)} ${waves(966, 557, 3)}`} />

      {/* Fort William: the lighthouse tower, its gallery and lantern, the fort's wall, the hill. */}
      <path d="M1294 470 L1306 236 H1354 L1366 470 Z" />
      <path className="o" d="M1302.7 300 Q1330 307 1357.3 300 M1299.1 370 Q1330 377 1360.9 370" />
      <path d={`${arched(1325, 318, 10, 24)} ${arched(1325, 388, 10, 24)}`} />
      <path d="M1310 226 V180 H1350 V226 Z" />
      <path className="o" d="M1323 180 V226 M1337 180 V226" />
      <path d="M1310 180 Q1330 150 1350 180 Z" />
      <path className="o" d="M1304 180 H1356 M1330 157 V136" />
      <circle cx={1330} cy={161} r={4} />
      <path d="M1290 226 H1370 V236 H1290 Z" />
      <path className="o" d={`M1294 212 H1366 ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `M${1294 + i * 9} 212 V226`).join(' ')}`} />
      <path d={wall(1236, 1424, 426, 492)} />
      <circle cx={1272} cy={452} r={4} />
      <circle cx={1388} cy={452} r={4} />
      <path d={`M1100 ${GROUND} C1190 522 1226 478 1330 474 C1434 478 1474 522 1568 ${GROUND} Z`} />

      <Palm x={1186} crownX={1176} crownY={424} />
      <Palm x={1540} crownX={1552} crownY={430} />

      {/* The lantern's light, out to sea on the right. */}
      <path className="o" d="M1358 194 L1600 142 M1358 212 L1600 262" />

      {/* The sky: clouds and birds high on both sides, clear of the name in the middle. */}
      <path d={`${cloud(70, 112, 170)} ${cloud(1420, 92, 130)} ${cloud(500, 150, 90)}`} />
      <path className="o" d={`${bird(1150, 150, 16)} ${bird(1188, 128, 12)} ${bird(1122, 122, 10)} ${bird(372, 206, 14)} ${bird(402, 186, 10)} ${bird(250, 52, 14)} ${bird(282, 40, 10)}`} />
    </svg>
  );
}
