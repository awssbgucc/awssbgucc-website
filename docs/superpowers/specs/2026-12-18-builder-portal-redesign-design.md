# Builder portal redesign

Date: Fri 18 Dec 2026. Owner: Joel. Mockups: `review/mockups/portal/d-mix.html` (sign-in, Home, shell) and `review/mockups/portal/e-pages.html` (Sessions, Build, Me). Both approved by Joel.

## Why

The portal has 11 menu items, a 484-line Home with nine panels, and a sign-in page that reads as a template. Members open it once a month for the general meeting and find little to do between meetings. Joel asked for fewer things, made more fun, starting from sign-in.

The group meets about once a month. So the portal must give members something to earn between meetings: challenges and invites. Never assume weekly sessions.

## What changes, in one table

| Today | After |
|---|---|
| 11 menu items in three groups | Four places, Home, Sessions, Build, Me, plus Notifications |
| Top bar on phones with a More sheet | Phone: slim top bar and a four-item tab bar. Tablet: icon rail. Desktop: 248px sidebar |
| Sign-in page with feature list | Empty pass that assembles, typed heading, one Google button |
| Home with nine panels | Greeting, "This month" quests, the monthly board, the next-meeting ticket and the pass |
| Sessions list, Check in page | Sessions: ticket on top, past meetings with your stamp. Check in leaves the menu; its page stays for the room QR |
| Challenges, Projects, Members and projects, Cloud lab | Build, with tabs Challenges, Projects, People |
| Progress, Rewards, Profile | Me, with tabs Record, Rewards, Settings |

Cut from the portal: Cloud lab, study roadmaps and interest picks, the getting-started checklist, the announcements panel, the recent activity panel and the activity calendar. Onboarding (`/builder/welcome`) is out of scope and keeps its current design.

## Rules this design keeps

- No data model change. Everything here reads and writes existing tables.
- XP and credits only move through `src/lib/platform/engine.ts`, as today.
- The AWS Event Terms line ("By registering, you agree to the AWS Event Terms and Conditions", `AWS_EVENT_TERMS_URL`) sits next to every RSVP on Meetup link, including the Home ticket.
- Brand: pure black, the five brights with their meanings, no radius, no gradients, stepped motion (`steps()`), Geist Mono for display and numbers, Geist for body. Role tokens only, so light mode works.
- Motion respects `prefers-reduced-motion`: stepped animations are skipped and the end state shows.
- Copy rules: no dashes as punctuation, no emojis, sentence case, British spelling, dates as `Sat 14 Nov 2026`.

## Shell

`src/app/builder/(app)/layout.tsx` and `src/components/builder/ShellNav.tsx`.

- **Desktop (lg and up):** a sticky 248px sidebar. Top: brand mark and "Builder Portal". Then the level block: `LV 4`, `640 / 850 XP`, a 10-cell meter (cells lit by progress to the next level), credits and the session streak ("2 in a row"). The block links to Me. Then the menu: Home, Sessions, Build, Me, a rule, Notifications with an unread count. Footer: avatar, name and handle (links to Me), Admin dashboard (admins only), Public site, Sign out.
- **Tablet (md to lg):** a 72px icon rail with the same items, labels as `aria-label` and `title`.
- **Phone (below md):** a solid top bar (mark, `LV 4` with a mini meter, bell with a dot when unread, avatar to Me) and a fixed bottom tab bar with Home, Sessions, Build and Me. No More sheet.
- The active item has a 2px green left edge (sidebar) or top edge (tab bar).
- The theme selector moves to Me, Settings.

## Sign-in (`src/app/sign-in/page.tsx`)

Two columns on desktop, text first on phones.

- Left: a typed heading `> Builder Portal` with a block cursor (sized with `clamp` so it never overflows its column), the lede "Collect a stamp at every meeting. Earn XP between them with challenges and invites.", the Google button as a full-width row that fills green in eight steps on hover, and the existing error and domain notes.
- Right: an empty pass (no name, twelve empty stamp slots, the five-colour top rule) that assembles cell by cell with `clip-path` and `steps(10)`.
- Signed-in members are sent on as today.

## Home (`/builder`)

Greeting: `> Good evening, Ama` (morning, afternoon or evening in Africa/Accra). Sub-line: "Next meeting in 23 days. Until then, earn XP with challenges and invites." When there is no next meeting: "Earn XP with challenges and invites."

Two columns on desktop. Left: quests, then the board. Right: the ticket, then the pass. On tablet and phone one column in this order: ticket, quests, pass, board.

### This month (quests)

A list of up to four rows, each with a glyph tile, a title, a one-line status and the XP it pays. Built by `buildQuests()` in a new pure module `src/lib/platform/portal.ts`, from real records:

1. **Open challenges**, up to two, soonest closing first: title, "Closes Sun 28 Dec", the member's status (Not started, In review, Changes requested, Approved), and `+150 XP` from the challenge or the SUBMISSION_APPROVED rule. Links to the challenge.
2. **Invites**: the next REFERRALS achievement the member has not earned, as "Bring 3 friends: Sticker pack" with one cell per friend needed. Counted friends fill the cell, friends who joined but have not counted yet half-fill it. Shows `+25 XP each` from the REFERRAL rule and a Copy invite link button. If no REFERRALS achievement is left, the row reads "Invite friends" with the same XP.
3. **Something you built**: "Add something you built" with `+100 XP` from PROJECT_APPROVED, or "Continue {title}" if the member has a draft, or "{title} is in review".

A finished quest shows a green tick in place of the XP. The header says "This month" and, on the right, "Board resets Fri 1 Jan".

### The board

"December board": the top five members by XP earned this calendar month (Africa/Accra), counting only members with `showOnLeaderboards` on. The member always sees their own row, marked "You", with their rank among everyone who opted in. If they have not opted in, their row says "Only you see this row" with a link to Settings. Computed by `monthlyBoard()` in `member-data.ts`, ranked by `rankBoard()` in `portal.ts`.

### The ticket

A boarding-pass card for the next published meeting that has not ended:

- Top: `NEXT MEETING`, the date in large mono (`SAT 10 JAN`), the tag glyph and title, time and venue.
- A perforated rule.
- Bottom, by check-in state:
  - **Waiting** (`not-open` or `not-set`): a two-digit day countdown ("23 days to go", or "Today" and "Tomorrow"), "Check-in opens on the day. The code is shown in the room.", RSVP on Meetup, Add to calendar, Session page, and the AWS Event Terms line.
  - **Open**: six code cells and Check in (the existing `checkInWithCode` action). On success the ticket is punched and the pass gains a stamp.
  - **Checked in**: "You are in. +50 XP" with the stamp.
  - **Closed**: "Check-in has closed. Ask an organiser to mark you present."
- No next meeting: "No meeting is scheduled yet. Meetup has the next date first." with the Meetup link from site settings.

### The pass

`BuilderPass` is replaced by a smaller `StampPass`: the five-colour top rule, a head in the member's banner with avatar (accent and frame), name, handle, "member since Aug 2026" and title if set, then a stamp grid. One slot per meeting that ran check-in, oldest first: attended slots show the event's tag glyph in its colour, missed slots are hatched, and empty dashed slots fill the row to a multiple of six (minimum twelve). Header: "3 stamps", right "One per meeting". A new stamp lands with a stepped scale.

## Sessions (`/builder/sessions`)

- Title "Sessions", sub-line "About one a month. You came to 3 of the last 4." (counts from the last four meetings that ran check-in).
- The wide ticket for the next meeting (same component, horizontal on desktop).
- "Past meetings" with "3 of 4 stamped" on the right: one row per past published meeting, newest first: tag glyph (hatched if missed), title, date, venue, and one action: Rate (attended, not rated), "Rated 4 of 5" (attended, rated), or Materials (missed, has resources).

### Session page (`/builder/sessions/[slug]`)

- Crumb back to Sessions, a 72px tag glyph, title, date, time and venue.
- Left: Materials (rows with a mono kind label, SLIDES, LAB, REPO, and the link; rows invert on hover), then "Challenge from this session" if one is linked.
- Right: "Your stamp" box (Checked in, or the check-in form while open, or the closed note), then "Rate this meeting" (attended only): five square buttons, "What should we cover next", "Anything else", Send, using the existing `SessionFeedbackForm` action. After sending: "Thanks. The core team reads every rating before planning the next meeting."
- Upcoming meeting: RSVP on Meetup with the AWS Event Terms line, and Add to calendar.

## Build (`/builder/build`)

Tabs as links, `?tab=challenges` (default), `projects`, `people`, so each tab can be linked and works without JavaScript.

- **Challenges**: Open now, Coming up (published, not started, "Opens Mon 12 Jan"), Closed. Each row: title, the session it was set after if linked ("Set after From Code to Cloud"), dates, XP and the member's status. Closed rows the member did not enter say "You did not enter".
- **Projects**: Yours (every status, with Continue for drafts) and Add project, then "From members": approved member projects in a three-column grid with stack tags, Kudos with count, and Save. A "Saved only" toggle (`?saved=1`). Uses the existing kudos and bookmark actions.
- **People**: the member directory moved from `/builder/community`: search, an "Open to collaborate" filter, rows with avatar, name, handle, programme, the collaborate focus and stamp count. The privacy note stays.

### Challenge page (`/builder/challenges/[slug]`)

Brief, Requirements and Rules on the left. On the right: "Your submission" with a status pill and the existing form (GitHub repository, Live link, Notes), then the leaderboard of approved, opted-in members. Logic unchanged.

## Me (`/builder/me`)

Tabs `?tab=record` (default), `rewards`, `settings`.

- **Record**: the pass with "Style pass" (links to Rewards), a stats grid (level with XP to next and the meter, XP, credits, streak "2 in a row, best 2", meetings), the achievements as tiles (earned solid, locked dashed with progress cells), Certifications (the existing Credly section), History (ledger rows, newest first, 30 at a time as today), and a closed `<details>` "How XP works" with the award rules and level table.
- **Rewards**: the credit balance, Invite friends (the full share link `{SITE_URL}/r/{code}` with Copy, the friends who joined with Counted or Joined, and the REFERRALS achievements as goals with progress cells and "The core team sets the goals and the swag."), Style your pass (the existing `RewardsStudio`, restyled), and Your redemptions.
- **Settings**: the existing profile form, privacy settings, Appearance (System, Light, Dark), and Your data (download, delete, sign out).

## Notifications (`/builder/notifications`)

Same list, restyled as rows; unread rows have a green left edge. Mark all read stays.

## Old addresses

Each old address is a redirect in `next.config.ts`, so it answers before the portal layout renders:

| Old | New |
|---|---|
| `/builder/progress` | `/builder/me` |
| `/builder/rewards` | `/builder/me?tab=rewards` |
| `/builder/profile` | `/builder/me?tab=settings` |
| `/builder/challenges` | `/builder/build` |
| `/builder/projects` | `/builder/build?tab=projects` |
| `/builder/community` | `/builder/build?tab=people` |
| `/builder/lab` | `/builder/build` |

`/builder/check-in`, `/builder/challenges/[slug]`, `/builder/projects/new` and `/builder/projects/[id]` stay. Notification links written by the engine move to the new addresses; old notifications still work through the redirects. `revalidatePath` calls move with them.

## Referrals

Two changes, both in the engine and both without a schema change:

1. **A referral also counts when the friend's first challenge submission is approved**, not only at their first check-in, whichever comes first. `reviewSubmission` calls `rewardReferral` when the approval is the member's first. The ledger key (`REFERRAL`, referred user id) already stops a second payment, and the monthly cap stays. The note says what happened: "{name} came to their first meeting" or "{name} got their first challenge approved".
2. **A share link**: `/r/{code}` checks the code and redirects to `/sign-in?ref={code}`. Sign-in passes the code through to `/builder/welcome?ref={code}`, and the welcome form starts with it filled in. The member can still clear it. An unknown code redirects to `/sign-in` with no code.

**Swag goals** are REFERRALS achievements, which the core team already manages in Admin, Achievements: "3 friends: Sticker pack" is an achievement with threshold 3 whose description says how to collect it. The engine gives it automatically and the team sees who earned it. No new reward field.

Meetup joins and LinkedIn follows are not counted: the portal cannot verify them.

## Units

| Unit | Holds | Tested by |
|---|---|---|
| `src/lib/platform/portal.ts` | Pure: `buildQuests`, `rankBoard`, `stampSlots`, `monthBounds`, `greeting`, `daysUntil` | `portal.test.ts` (Vitest) |
| `src/lib/platform/member-data.ts` | Reads: `monthlyBoard`, `referralSummary`, `pastMeetings` | Integration tests where they hold logic |
| `src/lib/platform/engine.ts` | `rewardReferral` from approval | `engine.int.test.ts` |
| `src/components/builder/` | `Sidebar`, `PhoneBars`, `LevelMeter`, `Ticket`, `StampPass`, `QuestList`, `Board`, `Tabs`, `Row` primitives | Playwright journeys |
| `src/app/r/[code]/route.ts` | Share link redirect | Playwright |

## Errors and empty states

- Every list has an empty state that says what to do next, in one line.
- Server actions keep their current error messages. The ticket's check-in shows the `RuleError` message under the code cells.
- A member with no stamps sees twelve empty slots and "Your first stamp comes at the next meeting."

## Testing

- Unit: every function in `portal.ts`, including month boundaries in Africa/Accra, rank ties (same XP shares a rank, ordered by name), quest order and the half-filled invite cells.
- Integration: a referral pays once whether the friend first checks in or first gets a challenge approved, and the cap still holds.
- End to end: update `e2e/dev/journeys.spec.ts`, `boundaries.spec.ts`, `csp.spec.ts` and `theme.spec.ts` for the new addresses; add a check that each old address redirects.
- Done means `pnpm typecheck`, `pnpm lint`, `pnpm test` and `pnpm check:copy` pass, and every page has been looked at in a browser at 375px and 1280px against a local database.

## Out of scope

- Onboarding redesign.
- Deleting `cloud-lab.ts`, `roadmaps.ts` and the `StudyTrackProgress` table: the portal stops showing them; removing the code and data is a separate change once the cuts have settled.
- Admin dashboard changes.
