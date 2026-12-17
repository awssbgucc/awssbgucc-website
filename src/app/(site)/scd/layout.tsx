import localFont from 'next/font/local';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { getSiteSettings } from '@/lib/content/queries';
import '@/styles/scd.css';

// Mona Sans, one variable family for headings and text: expanded and heavy for headings, normal width for reading
// (docs/DESIGN.md, AWS Student Community Day identity). It is GitHub's typeface under the SIL OFL with the reserved name
// "Mona", so the file is the unmodified font, only converted to WOFF2; the licence sits beside it. Only these pages
// load it, so the rest of the site downloads nothing new.
const mona = localFont({
  src: '../../../../public/fonts/scd/mona-sans.woff2',
  weight: '200 900',
  display: 'swap',
  preload: true,
  declarations: [{ prop: 'font-stretch', value: '75% 125%' }],
});

// The site header sits above this layout, so the face is named on :root for it too. scd.css only uses it under
// :root:has(.scd), which holds while an event page is on screen.
const FACES = `:root{--scd-face:${mona.style.fontFamily}}`;

/**
 * Every Community Day page. They wear the event's own identity (docs/DESIGN.md, Student Community Day identity); the
 * header carries the event menu (see Nav) and the group's footer stays. All of them are off, and answer 404, until
 * scdPageEnabled is switched on in Site settings.
 */
export default async function ScdLayout({ children }: { children: ReactNode }) {
  const settings = await getSiteSettings();
  if (!settings.scdPageEnabled) notFound();
  return (
    <>
      <style>{FACES}</style>
      <div className="scd">{children}</div>
    </>
  );
}
