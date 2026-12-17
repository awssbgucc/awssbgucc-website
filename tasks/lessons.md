# Lessons

Patterns from Joel's corrections, each with a rule that stops the mistake happening again. Read this at the start of every session. Add to it after every correction.

Format:

```
## Short name of the mistake
What happened: one line.
Rule: one line, written as an instruction.
```

## Writing tells

What happened: nothing yet; these are standing rules from the start of the project.
Rule: no em dashes, no en dashes, no emojis, none of the banned phrases in CLAUDE.md. Run `pnpm check:copy` before saying a task is done.

## Invented content

What happened: nothing yet; standing rule.
Rule: if a fact is missing, leave TODO(joel) and render nothing. Never fill the gap with plausible copy or numbers.

## Reporting compiled work as finished

What happened: the platform build was reported as complete while the Playwright flows and the production build had not run; Joel had to say it was not verified.
Rule: say "done" only for what a test or a browser check exercised; list everything else as implemented but not verified, with the reason.

## Recaps written before the run sheet

What happened: the From Code to Cloud recap was first written from the photos alone, with the advertised times. Joel then supplied the run sheet, the check-in count and the real times (into the lab at 10:00 AM, closed at 2:00 PM) (16 Nov 2026).
Rule: before writing a recap, ask for the run sheet, the check-in count and the actual start and end. Photos show what happened, not when or what was planned.

## A reveal that hides the thing it watches

What happened: the mask reveal set `clip-path: inset(0 0 100% 0)` on the observed element. Chrome's IntersectionObserver counts the element's own clip-path, so it reported zero intersection and anything that started below the fold stayed hidden (16 Nov 2026).
Rule: never hide an observed element with its own clip-path. Clip its children, and check a reveal below the fold, not only in the first screen.

## Test infrastructure on a low-memory laptop

What happened: next dev restarted itself on memory, and the local PGlite server rejected connections over its limit and stopped on a dropped client, so tests failed for reasons that were not in the app.
Rule: read the server logs before changing a test; run one Next server at a time, flows against `next start`, PGlite with 100 connections.


## Holding back supplied assets

What happened: the 10 Nov redesign kept the official SBG kit, three of five flyers and most photos off the site on cautious readings, so Joel had to ask a second time for a redesign that used them.
Rule: use every supplied asset the rules allow; for each one held back, name the exact rule it conflicts with. A doubt about one file never removes the whole set.
Repeated 17 Nov 2026: Joel approved every From Code to Cloud photo, but 21 of 75 went up after an editor's cut. Approval of a set means publish the set; curate only the order, and offer a shorter selection where space demands it (a home strip), never in place of the full set.

## Content prepared but never loaded

What happened: verified events sat in a JSON file and a local preview database, so the Events page Joel looked at stayed empty.
Rule: when content is ready, finish the path to the database the site reads, or hand Joel the exact command, and check the page against that database.
Repeated 16 Nov 2026: the From Code to Cloud work was checked on a local database only, while Neon had no published events, so Joel saw a 404 and a home page without the build day section. Before calling content work done, say plainly whether Neon has it, and if not, put the import and publish steps first in the reply.

## Narrow positioning

What happened: the copy read like a Cloud Practitioner course, although Student Builder Groups cover software, AI, data, security and more.
Rule: position the group around building with technology. Separate what we have run (with sources) from areas open to explore, and never claim the second as the first.
Repeated 24 Nov 2026: the editorial pass made the hero and footer narrower ("people working in cloud", "a Saturday bootcamp", "build sessions where you put a project online"). Student Builder Groups grew out of AWS Cloud Clubs precisely to go beyond cloud. When tightening copy, describe formats generally (talks with people in the industry, training bootcamps, hands-on sessions on campus) and keep cloud, software development and AI named together; put one programme's specifics (Saturdays, LT5) only where that programme is described.
Background Joel gives in chat (where the program came from) explains a correction; it is not copy to publish unless he asks for it.

## Tightening copy that was written that way on purpose

What happened: the bootcamp steps on the home page describe what happens at every session; the editorial pass anchored them to week 3, and Joel had to restore them (24 Nov 2026).
Rule: before narrowing a general description to one dated instance, check whether the general version is the point. "Is this claim true of every session?" is a question for Joel, not a reason to rewrite.

## Measuring LCP after a scripted scroll

What happened: the first motion baseline reported a 4 s home LCP; the script had scrolled the page first, and a script's scroll does not end LCP, so photos further down became late candidates.
Rule: read LCP at rest before any scripted scrolling, and confirm a surprising vitals number with a waterfall before acting on it.

## Internal rules written as public copy

What happened: the site told visitors where dates came from, that RSVPs are not attendance, that photos had permission and that projects are reviewed; Joel had to ask for a full editorial pass (15 Nov 2026).
Rule: apply content rules silently. Public copy says what happened and what to do next; a rule appears only when the reader needs it to act or the law requires it. Check with `docs/CONTENT_VOICE_GUIDE.md`.

## Event copy that outlives the date

What happened: From Code to Cloud still read as upcoming the day after it ran, and the board still had AI "on the calendar".
Rule: when an event passes, change its body to the past tense, label the plan "On the agenda", and update any status that depended on the date.

## Overflow hidden by overflow-x: clip

What happened: the technology board grew to 944 px on phones, but `.public-site { overflow-x: clip }` cut it off, so the page-width check passed while half the board was unreachable.
Rule: in grids that hold horizontal scrollers, use minmax(0, 1fr) tracks; check element widths, not only document scroll width.

## Letting the compliance doc water down a supplied identity

What happened: for the new SBG identity (10 Dec 2026) the plan kept orange out of the UI, kept the campus name under the logo and held the lockup back on readings of COMPLIANCE.md; Joel said to ignore those restrictions and implement the kit as it is meant to be used.
Rule: when Joel supplies a brand kit, apply it fully as the kit shows it (palette, logos, lockup, chips, layout). Where COMPLIANCE.md disagrees with the kit, the kit wins: update the doc to match instead of restricting the design.

## A route-level loading file changes more than the spinner

What happened: a `loading.tsx` in the portal and dashboard made `notFound()` answer 200 (streaming had started) and stopped pages refreshing after some server actions; four e2e flows failed (20 Nov 2026).
Rule: add loading feedback with `<Suspense>` around a slow section or a pending button state, not a route `loading.tsx`, and run the member and admin flow specs in e2e/dev before calling it done.

## Placing a kit's assets is not a redesign

What happened: the first pass of the new SBG identity (10 Dec 2026) swapped in the palette, logos, chips and glyph tiles, and stopped there. Joel: no creativity, no animation, nothing memorable; it read as amateur.
Rule: when a new identity lands, design with it as well as applying it. Plan at least one signature moment per surface (loading, hero, navigation, calls to action), use the identity's own grammar for motion (here: square cells, stepped timing, glyph tiles, the five-colour strip), look at the reference site Joel names, and show it moving before calling it done.

## Check brand changes in a production build

What happened: after the identity push (10 Dec 2026) the live site drew the pixel mark with black squares. Its five dark fills were CSS variables named only in code (`var(--color-sbg-${fill})`); Tailwind v4 drops theme variables it cannot see used, but only in production, so development looked right. The first-visit intro also stayed on a phone screen because its end state depended on the animation finishing.
Rule: never build a token name from a template string unless the theme is `@theme static`; draw exact brand marks from hex. Give any overlay a resting state of hidden plus a timed removal, never an animation end state alone. Before calling brand or motion work done, look at a production build (`pnpm build` and `pnpm start`) on a phone width.

## Follow the named reference, and keep copy that already works

What happened: asked for a mission and a UCC section like Graphic Era's (13 Dec 2026), I replaced the working "What you build here" section with a new who we are block, put the university inside it as a side card about rooms and venues, and swapped the bootcamp flyer for a photo. Joel: poor, the earlier section talked about the group, GEU's section sells the university (rankings, accreditation), and the bootcamp should show its flyer.
Rule: when Joel names a reference site, copy its structure and intent (GEU: a section of its own for the university, led by its standing; Ilorin: mission, then vision, then how the community works), not a loose reinterpretation. Add new sections beside approved ones instead of rewriting them, and use the published artwork (flyers) where it exists. Facts about the university come from a source, recorded in a code comment.

## A flagship event page built as a template fill

What happened: the Student Community Day page (14 Dec 2026) reused the edition skeleton, put the stopgap "Anticipate" flyer in the hero and copied the sponsorship deck almost line for line. Joel: lazy and poorly designed; the team does not like that flyer, and flagship pages (TTWU, DevCon26, PyCon Ghana 2026) have their own identity, clean structure and writing that makes people stay (15 Dec 2026).
Rule: a flagship event gets its own identity inside the brand, designed from a study of the references Joel names (look at them, do not only read them). Ask whether a supplied flyer or deck is liked before building around it; a deck is a source of facts, never of copy. Show the direction before building, then build to that standard.

## Screenshots are not a review

What happened: the rebuilt Community Day pages (15 Dec 2026) were called checked after a scroll through screenshots. Joel found a double navigation bar (site header plus the event menu, two Meetup buttons), button text unreadable mid-hover, the "One stage." highlight covering the line above it on phones, copy aimed at the wrong people ("Worth the trip to Oguaa" when the builders already live here, "Made for every department"), a childish canoe scene and a hero that said only a place and a year.
Rule: review a page the way a visitor uses it. Look at the whole header stack against the rest of the site; hover every control and watch the whole transition, in both themes; check every heading at 375 for lines that touch; read each heading aloud and ask who it is for. The Student Community Day is for our community: students, developers and tech enthusiasts in Cape Coast. Departments are not a selling point. Script checks (contrast, overflow) are a floor, not the review.

## A true fact is not a reason to print it

What happened: the Community Day "What it is" block carried "Student Builder Groups ran 33 of them around the world in 2025" from the deck, and the page stated the draft hackathon rule (AI-built projects welcome, the idea counts most). Joel (15 Dec 2026): no need for the 33, no need to talk about the hackathon rule now.
Rule: put a fact on the page only when the visitor needs it to decide or act. Programme statistics and draft rules stay in the plan until Joel asks for them. When asked for something ordinary (volunteer perks), write it plainly, the way other groups do: "a T-shirt for the day and a certificate of volunteering".


## Name the event, and give the countdown its own place

What happened: the event-identity build (15 Dec 2026) opened the Community Day hero with "The builders of Cape Coast" and tucked the countdown into the hero as small text. Joel: the line sounds lame, and the countdown should be designed properly, after the hero. A review he ran with another AI agreed: "builders" reads as construction to anyone outside the group, and the headline should simply be the event's name.
Rule: a flagship event's headline is its name, with what it is, when, where and how to get in right under it. Group words such as "builders" stay out of public copy; say students, developers or tech enthusiasts. A countdown is a section of its own, designed in the event's identity, placed straight after the hero. When Joel shares another reviewer's notes, take the facts and plain-language fixes, and leave anything that breaks a standing rule (the theme embargo).

## Pick type from samples, centre what is meant to be centred, and say the whole name

What happened: Joel (15 Dec 2026) found the event pages' type very poor, worst on headings and session titles (Antonio, condensed and uppercase, with DM Sans). The hero and inner page heads were left-aligned with the right side empty, the speakers page showed rows of placeholder slots before anyone was confirmed, and the copy said "Student Community Day" without "AWS".
Rule: choose a display face by rendering the real headings in three or more candidates side by side, and avoid condensed all-caps faces and the defaults every template uses (Inter, Poppins, Montserrat, DM Sans, Space Grotesk). A hero or page head that stands alone is centred and balanced; a half-empty row is a layout bug. A page with nothing to show yet says so in one line ("Speakers will be announced soon.") and stops. The event is always "AWS Student Community Day", with "Cape Coast" when the place is meant, in copy, labels, metadata and tags.

## A hero is not finished when its text is

What happened: after the type and centring fixes (15 Dec 2026), Joel found the Community Day hero background "so empty", wanted the status chip ("Registration opens soon") gone from above the name, wanted his own AWS logo file as the first line of the name, and wanted the four side photos to rotate through every photo he had sent, with no photo on two cards at once.
Rule: a centred hero needs something of the place behind it, drawn in the event's own style (the flyers' outline Cape Coast), kept faint and filled with the page colour so it never runs through text. Do not stack a chip above an event's name; the facts row already says when and whether to register. When Joel supplies a logo and asks for it, record his decision and the trademark caution in COMPLIANCE.md instead of refusing; make any on-dark version from his file and say so. A rotating gallery keeps a queue of the photos not on a card, swaps only after the new photo has loaded, skips a photo that is slow, holds still on hover, off screen and under reduced motion, and has a pause button. Check rotation by sampling the cards over a full cycle, and wait for hydration before scrolling in a test.

## Check the first screen at the size the user has

What happened: Joel opened the Community Day page on his laptop (16 Dec 2026) and the first screen held only the logo, the name and the intro: the skyline, facts and buttons were all below it, so the background still looked empty. My checks had used 1280 by 900, taller than his window. He also found the inner page heads bare, with a trail ("AWS Student Community Day / Speakers") he did not want.
Rule: review heroes at a short laptop window too (about 1150 by 530 under the browser's bars), not only 1280 by 900. A hero meant as the first screen sizes its type and spacing by the window's height as well as its width, and anchors its backdrop to the bottom of that screen. Inner pages carry the same backdrop and a ruled facts row, so no page head is a lone title on an empty band; the header's menu already says where you are, so no trail. Facts the dashboard also stores (the date) must change in both places.

## Do the follow-up yourself when Joel says to

What happened: after the third round on the Community Day pages (17 Dec 2026) I ended with steps for Joel to do himself (change the date on the dashboard, seed the teams, add the core team) and repeated an old compliance note. Joel: stop talking about the compliance doc and do the work. The live database was reachable from this machine all along.
Rule: when a change needs data in the database and Joel has asked for the result, make the change yourself in one transaction, scoped to exactly the rows needed (not a full re-seed, which would bring back anything he deleted), stamped with who made it, then confirm it on his dev server. Report what changed, not what he should do. Do not repeat a standing caveat he has already seen.

## Refresh public pages by their file path, route group included

What happened: the volunteer form's switch and every Community Day edit in the dashboard called revalidatePath('/scd', 'layout'). Found in the browser test of the volunteer form (17 Dec 2026): the public /scd pages kept their old copy until the 30-second cache ran out. Next tags a cached page by its file path, so pages under src/app/(site)/scd carry "/(site)/scd/layout", which "/scd/layout" never matches.
Rule: with type 'layout', pass the path as the files are laid out, route group included: revalidatePath('/(site)/scd', 'layout'). A bare URL with no type (revalidatePath('/team')) refreshes only that one page. After adding a refresh, check it: change the setting, then fetch the public page and look for the change at once, not a minute later.

## A server page cannot hand a client component a function

What happened: /scd/volunteers passed apply={{ href: (slug) => ... }} to VolunteerTeamsSection, a client component. Type checks, lint and the build all passed, because the page only took that branch with the form open. In the browser test the page failed to render and the cache went on serving the old copy, which hid it; after a fresh deploy it would have been an error page.
Rule: props from a server component into a 'use client' component are plain data (strings, numbers, arrays, objects) or server actions. Pass the base link and build the rest inside the component. Test every branch a switch can turn on, and read the server log after, not only the screen.


## Read CI after every push

What happened: CI on main had failed since early December and nobody looked (found 17 Dec 2026). The database job stopped at its schema check, because a migration gave two updatedAt columns a default the schema did not declare, so the database tests behind it never ran. The end-to-end job failed on tests for homepage parts that had been removed, on the intro script the strict policy blocked, and on a policy report from zod: zod 4 tests for eval with new Function the first time a schema is built, and the browser reports that test even though zod catches the error. On the live site that meant a CSP report on most page views.
Rule: after a push, read the CI result, and fix a red job before the next change lands. When a migration's SQL and the schema differ, make the schema say what the database has, so the live database needs no change. When a page part is removed, remove or rewrite its end-to-end test in the same change. Every inline script in the root layout needs its hash in the strict policy. Keep z.config({ jitless: true }) in src/instrumentation-client.ts, and after adding a browser library, load a production build and look for CSP violations.

## A cover is judged at the shape it is shown in

What happened: the home blog strip (17 Dec 2026) had one post with a cover and two without, and that one cover was an upright photo cropped to a wide frame, so it showed mostly hair and a laptop. On phones the three full cards ran to about 1,600 px. Joel: poor.
Rule: every post gets a cover. Choose it at the frame's shape (a wide photo for a wide frame; for an online event, its flyer), and look at the crop before calling it done. A home strip on phones leads with one card and lists the rest as compact rows.
