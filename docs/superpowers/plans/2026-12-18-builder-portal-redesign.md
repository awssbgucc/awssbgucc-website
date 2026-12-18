# Builder portal redesign implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the builder portal as four places (Home, Sessions, Build, Me) in a sidebar shell, with quests, a monthly board, a meeting ticket and a stamp pass, per `docs/superpowers/specs/2026-12-18-builder-portal-redesign-design.md`.

**Architecture:** Pure rules for quests, ranking, stamps and dates live in a new `src/lib/platform/portal.ts`, tested with Vitest. Reads live in `member-data.ts`. Pages stay server components; only the code cells, copy buttons and existing forms are client components. Old routes become redirects in `next.config.ts`. The only engine change is paying a referral on the friend's first approved challenge.

**Tech stack:** Next.js 15 App Router, TypeScript strict, Tailwind v4 tokens, Prisma 7 on PostgreSQL, Vitest, Playwright, lucide-react.

**Visual source:** `review/mockups/portal/d-mix.html`, `e-pages.html` and `shell.css`. Class names and sizes in UI tasks come from there.

## Global constraints

- No data model change. No new dependency.
- XP and credits change only in `src/lib/platform/engine.ts`.
- "By registering, you agree to the AWS Event Terms and Conditions" (`AWS_EVENT_TERMS_URL`) sits next to every RSVP on Meetup link.
- No radius, no gradients on surfaces, stepped motion only, skipped under `prefers-reduced-motion`.
- Role tokens (`text-text-strong`, `bg-card`, `border-border`) so light mode works; brights only as `sbg-*` meaning colours.
- Copy: no em or en dashes, no emojis, sentence case, British spelling, dates from `formatDate` (`Sat 14 Nov 2026`).
- Local database only: `DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5433/postgres?sslmode=disable`. Never Neon.
- Commit only when Joel asks. Steps that say "commit" are checkpoints: run the checks instead.

## File map

| File | Responsibility |
|---|---|
| `src/lib/platform/portal.ts` (new) | `monthBounds`, `greeting`, `daysUntil`, `buildQuests`, `rankBoard`, `stampSlots` |
| `src/lib/platform/portal.test.ts` (new) | Unit tests for the above |
| `src/lib/platform/member-data.ts` | `checkInSessions` gains `tag`; new `monthlyBoard`, `referralSummary`, `pastMeetings` |
| `src/lib/platform/engine.ts` | `rewardReferral` takes `how`; called from `reviewSubmission`; new notification links |
| `src/lib/platform/engine.int.test.ts` | Referral on first approval, paid once |
| `src/components/builder/nav.ts`, `ShellNav.tsx` | Four places, sidebar, rail, phone tab bar |
| `src/components/builder/LevelMeter.tsx` (new) | Ten-cell meter |
| `src/components/builder/Ticket.tsx`, `TicketCheckIn.tsx` (new) | Next meeting ticket and its code cells |
| `src/components/builder/StampPass.tsx` (new) | Pass head and stamp grid |
| `src/components/builder/QuestList.tsx`, `Board.tsx` (new) | Home lists |
| `src/components/builder/ui.tsx` | `PageHead`, `Section`, `Pill`, `Tabs` |
| `src/styles/portal.css` | Ticket, stamps, hatch, perforation, stepped animations |
| `src/app/builder/(app)/layout.tsx` | New shell |
| `src/app/builder/(app)/page.tsx` | Home |
| `src/app/builder/(app)/sessions/**` | Sessions and session page |
| `src/app/builder/(app)/build/**` (new) | Build tabs |
| `src/app/builder/(app)/me/**` (new) | Me tabs |
| `next.config.ts` (the old `{progress,rewards,profile,challenges,projects,community,lab}` pages are deleted) | `redirects()` |
| `src/app/r/[code]/route.ts` (new) | Share link |
| `src/app/sign-in/page.tsx` | New sign-in, passes `ref` |
| `src/app/builder/welcome/*` | Prefill `ref` only |
| `e2e/dev/*.spec.ts` | New addresses, redirects |

---

### Task 1: Pure portal rules

**Files:** Create `src/lib/platform/portal.ts`, `src/lib/platform/portal.test.ts`.

**Interfaces (produces):**

```ts
export function monthBounds(now: Date): { start: Date; end: Date }
export function greeting(now: Date): 'Good morning' | 'Good afternoon' | 'Good evening'
export function daysUntil(target: Date, now: Date): number
export type Cell = 'on' | 'half' | 'off'
export type Quest = { key: string; kind: 'challenge' | 'invite' | 'project'; title: string; detail: string; xpLabel: string; done: boolean; href: string; cells?: Cell[] }
export type QuestInput = {
  challenges: { slug: string; title: string; endsAt: Date; xp: number | null; status: SubmissionStatus | null }[];
  submissionXp: number;
  invites: { counted: number; joined: number; goal: { threshold: number; title: string } | null; xpEach: number };
  project: { draft: { id: string; title: string } | null; pending: { id: string; title: string } | null; xp: number };
}
export function buildQuests(input: QuestInput): Quest[]
export type BoardEntry = { userId: string; name: string; handle: string; xp: number }
export type Ranked = BoardEntry & { rank: number; me: boolean }
export function rankBoard(entries: BoardEntry[], meId: string, top?: number): { rows: Ranked[]; me: Ranked | null }
export type StampSession = { id: string; slug: string; title: string; tag: EventTag; startsAt: Date; checkInClosesAt: Date | null }
export type Slot = { kind: 'stamp' | 'missed' | 'open'; session: StampSession } | { kind: 'empty' }
export function stampSlots(sessions: StampSession[], attended: Set<string>, now: Date, options?: { min?: number; row?: number }): Slot[]
```

- [ ] **Step 1: Write the failing tests** in `portal.test.ts`:
  - `monthBounds(new Date('2026-12-18T10:00:00Z'))` gives `2026-12-01T00:00:00Z` and `2027-01-01T00:00:00Z`; 31 Dec at 23:59 stays in December.
  - `greeting` at 08:00Z is morning, 13:00Z afternoon, 19:00Z evening.
  - `daysUntil(10 Jan 2027 16:30Z, 18 Dec 2026 22:00Z)` is 23; same day is 0; a past date is 0.
  - `buildQuests`: at most two challenges, soonest first; status `PENDING` gives detail "In review", `APPROVED` gives `done: true`; challenge xp falls back to `submissionXp`; invite cells for goal 3 with 1 counted and 1 joined are `['on','half','off']`; joined beyond the goal never adds cells; no goal gives title "Invite friends" and no cells; a draft gives "Continue {title}"; a pending project gives detail "In review".
  - `rankBoard`: sorts by XP then name; equal XP shares a rank (10, 10, 5 gives 1, 1, 3); returns at most `top` rows; `me` is found even outside the top rows; entries with 0 XP are left out unless they are `me`.
  - `stampSlots`: attended is `stamp`, closed and not attended is `missed`, not yet closed is `open`; pads with `empty` to `max(min, ceil(n / row) * row)`.
- [ ] **Step 2:** `pnpm vitest run src/lib/platform/portal.test.ts`, expect failures (module not found).
- [ ] **Step 3: Implement** `portal.ts`. Africa/Accra is GMT all year, so calendar maths uses UTC fields. `rankBoard` uses competition ranking: `rank = 1 + count of entries with more XP`.
- [ ] **Step 4:** Run the tests, expect all to pass.

### Task 2: Reads for Home, Sessions and Me

**Files:** Modify `src/lib/platform/member-data.ts`.

**Interfaces (produces):**

```ts
checkInSessions(): Promise<StampSession & { endsAt: Date }[]>   // adds tag
monthlyBoard(meId: string, now: Date): Promise<BoardEntry[]>   // XP summed this month; opted-in active members plus me
referralSummary(userId: string): Promise<{
  friends: { userId: string; name: string; joinedAt: Date; countedAt: Date | null }[];
  counted: number; joined: number;
  goals: { id: string; title: string; description: string; threshold: number; earned: boolean }[];
  nextGoal: { threshold: number; title: string } | null;
}>
pastMeetings(userId: string, now: Date): Promise<{ id; slug; title; tag; startsAt; venue; attended: boolean; rating: number | null; resources: number }[]>
```

- [ ] **Step 1:** Add `tag: true` to the `checkInSessions` select.
- [ ] **Step 2:** `monthlyBoard`: `ledgerEntry.groupBy({ by: ['userId'], where: { createdAt: { gte: start, lt: end } }, _sum: { xp: true } })`, then profiles `where: { userId: { in }, status: 'ACTIVE', OR: [{ showOnLeaderboards: true }, { userId: meId }] }`. Always include `meId` (0 XP when absent).
- [ ] **Step 3:** `referralSummary`: friends from `memberProfile.findMany({ where: { referredById: userId } })`; counted from `ledgerEntry.findMany({ where: { userId, reason: 'REFERRAL' } })` keyed by `sourceId`; goals from active `REFERRALS` achievements by threshold, `earned` from `memberAchievement`; `nextGoal` is the first unearned.
- [ ] **Step 4:** `pastMeetings`: published events with `endsAt < now`, newest first, with `_count.resources`, the member's check-in and feedback rating.
- [ ] **Step 5:** `pnpm typecheck`.

### Task 3: Referral on first approved challenge

**Files:** Modify `src/lib/platform/engine.ts`, `src/lib/platform/rules.ts` (label), `src/lib/platform/engine.int.test.ts`.

- [ ] **Step 1: Failing integration test**: a referred member with no check-ins gets a submission approved, the referrer gets one `REFERRAL` entry with note "{name} got their first challenge approved"; the friend then checks in and the referrer still has one entry.
- [ ] **Step 2:** `pnpm test:int` with the local `DATABASE_URL`, expect the new test to fail.
- [ ] **Step 3:** Give `rewardReferral` a `how: 'meeting' | 'challenge'` argument for the note and notification. In `reviewSubmission`, after the approval award: count the member's approved submissions; if it is 1 and the profile has `referredById`, call `rewardReferral(tx, referredById, userId, displayName, 'challenge')`. The check-in path passes `'meeting'`. Change `CRITERION_LABELS.REFERRALS` to "Friends who came to a meeting or got a challenge approved". Notification links: `/builder/progress` to `/builder/me`, `/builder/rewards` to `/builder/me?tab=rewards`.
- [ ] **Step 4:** `pnpm test:int`, expect pass. `pnpm test`, expect pass.

### Task 4: Shell, nav and sign-in

**Files:** `nav.ts`, `ShellNav.tsx`, `LevelMeter.tsx`, `(app)/layout.tsx`, `portal.css`, `src/app/sign-in/page.tsx`, `src/app/r/[code]/route.ts`, `src/app/builder/welcome/page.tsx`, `WelcomeForm.tsx`.

- [ ] **Step 1:** `nav.ts`: `NAV = [Home /builder, Sessions /builder/sessions, Build /builder/build, Me /builder/me]` and `isActive` where Sessions also matches `/builder/check-in`, Build matches `/builder/challenges` and `/builder/projects`.
- [ ] **Step 2:** `ShellNav.tsx`: `SidebarNav({ unread })` (labels at lg, icons only at md), `TabBar()` (phone, four items, green top edge on the active one).
- [ ] **Step 3:** `LevelMeter({ progress, cells = 10, className })`: `role="meter"` with `aria-valuenow`, cells lit `Math.floor(progress * cells)`.
- [ ] **Step 4:** Layout: sidebar (brand, level block linking to `/builder/me`, nav, Notifications with count, footer with avatar, Admin dashboard for admins, Public site, Sign out), md rail, phone top bar (mark, level and mini meter, bell, avatar) and `TabBar`. Remove `AppearanceRow`, `MobileNav` and the More sheet.
- [ ] **Step 5:** `/r/[code]` route: valid active code redirects to `/sign-in?ref=CODE`, otherwise `/sign-in`.
- [ ] **Step 6:** Sign-in: typed heading, lede, Google row, assembling empty pass; `ref` passes to the callback as `/builder/welcome?ref=CODE`. Welcome page reads `ref` and gives `WelcomeForm` an `initialReferral`.
- [ ] **Step 7:** `pnpm typecheck && pnpm lint`; look at `/sign-in` at 375 and 1280.

### Task 5: Home

**Files:** `Ticket.tsx`, `TicketCheckIn.tsx`, `StampPass.tsx`, `QuestList.tsx`, `Board.tsx`, `ui.tsx`, `(app)/page.tsx`, `portal.css`.

- [ ] **Step 1:** `Ticket({ event, state, attended, now, wide? })` server component with the three states and the terms line; `TicketCheckIn({ slug })` client component using the existing check-in server action, six cells, error under them, `router.refresh()` on success.
- [ ] **Step 2:** `StampPass({ profile, slots, stamps, compact? })`.
- [ ] **Step 3:** `QuestList({ quests, resetsOn, inviteUrl })` and `Board({ month, rows, me, optedIn })`.
- [ ] **Step 4:** Home page: greeting, sub-line, two columns (quests and board left; ticket and pass right); one column order ticket, quests, pass, board below lg.
- [ ] **Step 5:** Check at 375 and 1280 signed in as the fixture member.

### Task 6: Sessions and session page

- [ ] **Step 1:** `sessions/page.tsx`: title, "You came to X of the last Y", wide ticket, Past meetings rows from `pastMeetings`.
- [ ] **Step 2:** `sessions/[slug]/page.tsx`: head with tag glyph, materials rows, linked challenge, Your stamp box (checked in, `TicketCheckIn` while open, closed note), rating form (existing `SessionFeedbackForm`, restyled squares) for attendees, RSVP with terms and calendar for upcoming.
- [ ] **Step 3:** Check both pages at 375 and 1280.

### Task 7: Build and challenge page

- [ ] **Step 1:** `ui.tsx` `Tabs({ base, current, tabs })` as links with `aria-current`.
- [ ] **Step 2:** `build/page.tsx` with `ChallengesTab`, `ProjectsTab` (yours, from members grid, kudos and save actions, `?saved=1`), `PeopleTab` (search `q`, `collab=1`, logic moved from `community/page.tsx`).
- [ ] **Step 3:** Restyle `challenges/[slug]/page.tsx` into brief left, submission and leaderboard right.
- [ ] **Step 4:** Check all three tabs and a challenge at 375 and 1280.

### Task 8: Me, notifications, redirects

- [ ] **Step 1:** `me/page.tsx` with `RecordTab` (pass, stats, achievements with progress cells, certifications, history, How XP works), `RewardsTab` (balance, invite link and friends, goals, `RewardsStudio`, redemptions), `SettingsTab` (profile form, privacy, `ThemeSelector`, `DataControls`, sign out). Move code from `progress`, `rewards`, `profile` pages.
- [ ] **Step 2:** Restyle notifications.
- [ ] **Step 3:** Delete the old pages, add them to `redirects()` in `next.config.ts`, and update every `revalidatePath` and link to the old addresses (`grep -rn "/builder/(progress|rewards|profile|community|lab)\b" src`).
- [ ] **Step 4:** Update e2e specs and add an old-address redirect test.

### Task 9: Verify

- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm check:copy`, `pnpm test:int` (local), Playwright journeys (local, one worker).
- [ ] Every page at 375 and 1280 in the browser, light and dark spot check, no horizontal overflow.
- [ ] Update `tasks/todo.md` with what shipped and what is left.
