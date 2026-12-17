import type { CSSProperties } from 'react';

/**
 * The theme line under the hero. Before the unveiling it is a ring of dots and a plain note, and the theme itself is not
 * in the page at all: it lives only in the dashboard until the team saves it. Once saved, the theme takes this line.
 */
export function ThemeTeaser({ theme }: { theme: string | null }) {
  if (theme) {
    return (
      <div className="scd-teaser is-unveiled">
        <span className="type-label">This year&rsquo;s theme</span>
        <p className="scd-teaser-theme">{theme}</p>
      </div>
    );
  }
  return (
    <div className="scd-teaser">
      <span className="scd-loader" aria-hidden="true">
        {Array.from({ length: 8 }, (_, index) => <b key={index} style={{ '--i': index } as CSSProperties} />)}
      </span>
      <span className="type-label">Theme announcement coming soon</span>
    </div>
  );
}
