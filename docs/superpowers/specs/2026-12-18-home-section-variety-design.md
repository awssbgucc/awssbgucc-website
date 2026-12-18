# Home page: section variety, and a Community menu

Approved by Joel on 18 Dec 2026 from the mockup at `review/mockups/home-direction.html` (not committed: `review/` is ignored).

## Why

The home page repeated one pattern fourteen times: a small label, a monospace heading, an "All X" link, then a grid of ruled boxes with grey paragraphs. About 10,000 px and 1,400 words, almost no photos after the hero, no solid colour, nothing live. The AWS Student Community Day pages feel alive because of large type, few words per screen, solid colour blocks, moving photos and a countdown. The home page keeps the SBG kit (square cells, mono display face, the five brights) and borrows that craft.

The desktop header had ten items and read as crowded.

## Decisions

- Desktop header: Projects, Team, Writing and Resources go under one **Community** menu. The bar keeps About, Events, Community, AWS Student Community Day (while its page is on) and Contact, with Builder Portal and Join on Meetup on the right. Phones keep today's flat menu.
- Look: same kit, more energy. No rounded shapes and no Community Day fonts on the main site.
- Sections stay, except Mission and vision, which shrinks to one statement on the home page; the full text moves to About.

## Header: Community menu

- `nav-links.ts` describes the bar as items that are either a link or a group `{ label, items }`. Each group item has a kit tone and a short line. A flat list for the mobile menu is derived from it, in today's order.
- `NavLinks` renders a group as a disclosure button (`aria-expanded`, `aria-controls`) with a panel of four links in a 2 by 2 grid, each with its colour square, label and line. Opens on click and on pointer hover (a click right after a hover keeps it open; the next click closes it); closes on Escape (focus returns to the button), outside click, focus leaving the group, pointer leaving after a short delay, and route change. The green marker cell sits on the Community button when the current page is one of its links.
- Panel copy: Projects "What members built", Team "Who runs the group", Writing "Recaps and notes", Resources "Where to learn".

## Home sections, top to bottom

1. Hero and glyph ticker: unchanged.
2. **Who we are** (replaces Mission and vision as the second band, and absorbs its "how we work" list): one large mono statement, "A community where UCC students learn, build and connect through cloud, software and AI.", with learn, build and connect in purple, green and blue. Under it the three ways we work as one line each, and a link "Mission and vision" to `/about#mission`.
3. **What you build here**: four solid colour tiles (purple, green, blue, pink) with black text, the existing SBG glyph icon, number, bold title and one line. Hover moves a tile one step with a hard white offset shadow, stepped timing; no movement under reduced motion.
4. **Photo strip** (new): twelve approved From Code to Cloud photos in square frames, drifting left in a CSS loop, paused on hover and focus, static under reduced motion. Caption row: "From Code to Cloud, Sat 14 Nov 2026" and a link to the event.
5. **Programmes and sessions**: flyer, large name, one sentence, three fact cells (Saturdays / 4:30 to 6:00 PM, LT5 / University of Cape Coast, 12 weeks / from Sat 17 Oct 2026), the session as one line of steps (Concepts, Hands-on lab, Troubleshooting, Review quiz), then the existing links. The other formats (online talks, build sessions, Community Day) stay as one compact row of titled links with one line each.
6. **Events**: when something is coming, a "Next up" block leads: title, date, time and place in one line, two actions, and a live countdown in four square tiles (purple, orange, green, blue). "Next up" is the earlier of the next published event and AWS Student Community Day while its page is on. With nothing coming, the block is not rendered. Past events keep today's row.
7. From the blog: unchanged.
8. **University of Cape Coast**: the four facts become solid colour tiles with the value large. Copy and sources unchanged; the second paragraph goes.
9. Member projects: unchanged (renders only when there are projects).
10. **Builder Portal**: a drawn example record (participation grid of twelve sessions, nine lit, 560 XP and the achievements First session, Five sessions and Three in a row, worked out with the seeded award rules so the example matches what the portal really gives), labelled "Example record", beside the title, one sentence, the four features as one line and the button. Cells light one after another when the section comes into view; all lit at once under reduced motion.
11. Team, Partner with us (its cards are already a title and one line), FAQ, newsletter, closing: unchanged.

## About page

Gains the full mission and vision (today's `MissionVision` statements) with `id="mission"`, so the home link lands on it.

## Rules that apply

Role tokens for text and surfaces; kit brights only through literal class names or CSS written with literal variable names (no template-string token names). Every animation has a resting state that shows the content, and none hides an observed element with its own clip-path. Sentence case, British spelling, no dashes as punctuation, no emojis.

## Testing

Update the e2e specs that check removed or renamed home parts and the main navigation. Add checks: the Community menu opens on click and Escape closes it, and its links reach their pages; the countdown renders when Community Day is on. Review a production build at 375 and 1280 wide and at a short laptop window, in both themes.
