# User Stories: Weekly Summary Screen

Persona: **Riya, the routine follower** (`personas.md`, P1). Requirement IDs refer to `../requirements-analysis/requirements.md`.

## Story Plan

- **Breakdown**: by workflow. Epic 1 is what Riya sees and taps (open the screen, scan the week, look at a day). Epic 2 is what the app has to remember for that to work (save each day, keep past days fixed, keep today live).
- **Count**: 6 stories, all Must Have. Together they form the feature, and leaving any one out would show wrong or empty data.
- **Format**: INVEST, with Given/When/Then acceptance criteria.

## Epic 1: See the week

### US1.1 Open the weekly summary from Home
**As** Riya, **I want** a button on Home that opens the weekly summary, **so that** I can check my week without digging through menus.
- **Priority**: Must Have
- **Requirements**: FR3.1
- **Depends on**: none (with no history yet, the screen opens with today only, per US2.1)

**Acceptance criteria**
- **AC1.1.1** Given I am on Home, when I look at the header, then I see a Weekly Summary button next to the existing Settings and Timetable buttons.
- **AC1.1.2** Given I am on Home, when I tap the Weekly Summary button, then the Weekly Summary screen opens with a back button to Home.
- **AC1.1.3** Given I am on the Weekly Summary screen, when I go back, then I return to Home and the Settings and Timetable buttons still work as before.

### US1.2 See the last 7 days at a glance
**As** Riya, **I want** the last 7 days shown in a row at the top, each with its done count, **so that** I can tell at a glance how my week went.
- **Priority**: Must Have
- **Requirements**: FR3.2, FR3.3, FR3.4, NFR3, NFR4
- **Depends on**: US2.1 for real data on past days

**Acceptance criteria**
- **AC1.2.1** Given today is Thursday 26 November, when the screen opens, then 7 tiles show Friday 20 to Thursday 26 November, oldest on the left and today on the right.
- **AC1.2.2** Given a date has a day record with 9 of 13 activities done, when the screen opens, then that tile shows its short weekday, its day of the month, and "9/13".
- **AC1.2.3** Given a date has no day record, when the screen opens, then that tile shows a no-data mark instead of a count.
- **AC1.2.4** Given the screen has just opened, then today's tile is selected and looks visibly different from the others, in both light and dark mode.
- **AC1.2.5** Given a screen reader is on, when focus reaches a tile, then it reads the date and the result (for example "Tuesday 24 November, 5 of 13 done" or "Tuesday 24 November, no data"), says it is a button, and says whether it is selected.

### US1.3 Tap a day to see its summary
**As** Riya, **I want** to tap a day and see which activities were done, **so that** I can see exactly how that day went.
- **Priority**: Must Have
- **Requirements**: FR3.5, FR4.1, FR4.2, FR4.4
- **Depends on**: US1.2

**Acceptance criteria**
- **AC1.3.1** Given the screen is open, when I tap the tile for 3 days ago, then that tile becomes selected and the summary below shows its full date, "N of M done" and a progress bar filled to N / M.
- **AC1.3.2** Given a day's summary is showing, then its activities are listed in start-time order, each with its name, its time range, and a done or not-done mark.
- **AC1.3.3** Given a day record has no activities, when I tap that day, then the summary shows "No activities scheduled" and no progress bar.
- **AC1.3.4** Given I tap the tile that is already selected, then nothing changes and the summary stays the same.

## Epic 2: Remember each day

### US2.1 Keep a record of each day I use the app
**As** Riya, **I want** the app to remember each day's activities, **so that** I can look back at earlier days.
- **Priority**: Must Have
- **Requirements**: FR1.1, FR1.3, FR1.4, FR1.5, FR4.3, NFR1, NFR2
- **Depends on**: none

**Acceptance criteria**
- **AC2.1.1** Given I open the app today, when the app is in the foreground, then a day record for today's date (`YYYY-MM-DD`) is saved with today's activities.
- **AC2.1.2** Given the app saved records yesterday, when I close and reopen the app, then yesterday's tile still shows its record.
- **AC2.1.3** Given I never opened the app 2 days ago, when I view the week, then that tile shows no data, and tapping it shows "No data for this day".
- **AC2.1.4** Given the saved history is corrupt, when the app starts, then it starts with an empty history, saves today's record, and doesn't crash.
- **AC2.1.5** Given a record dated 31 days ago exists, when today's record is saved, then the 31-day-old record is deleted and no more than 31 records remain.

### US2.2 Editing today's timetable leaves past days alone
**As** Riya, **I want** changes to my timetable to affect only today and later, **so that** my past days still show what I actually had scheduled.
- **Priority**: Must Have
- **Requirements**: FR1.2
- **Depends on**: US2.1

**Acceptance criteria**
- **AC2.2.1** Given today's record has 13 activities, when I delete one in the Timetable screen, then today's tile shows a total of 12.
- **AC2.2.2** Given yesterday's record has 13 activities, when I edit today's timetable, then yesterday's tile and its summary are unchanged.
- **AC2.2.3** Given I rename an activity today, when I open today's summary, then it shows the new name, and earlier days show the old one.

### US2.3 Today stays live, past days are final
**As** Riya, **I want** today's count to move as the day goes on and past days to show their final result, **so that** the summary matches what Home shows.
- **Priority**: Must Have
- **Requirements**: FR2.1, FR2.2
- **Depends on**: US2.1

**Acceptance criteria**
- **AC2.3.1** Given it is 10:00 and 3 of today's activities end at or before 10:00, when I view today, then it shows "3 of 13 done", the same as Home.
- **AC2.3.2** Given the screen is open, when an activity's end time passes, then today's tile and summary update without my leaving the screen.
- **AC2.3.3** Given yesterday's record has 13 activities, when I view yesterday, then it shows "13 of 13 done" with every activity marked done.
- **AC2.3.4** Given an activity ends at exactly 10:00, when the time is 10:00, then it counts as done.

## Dependencies

<!-- Text fallback: US2.1 comes first. US2.2 and US2.3 build on US2.1. US1.2 needs US2.1 for past-day data, and US1.3 builds on US1.2. US1.1 has no dependency. -->
```mermaid
flowchart LR
  US2_1["US2.1 Keep daily record"] --> US2_2["US2.2 Past days fixed"]
  US2_1 --> US2_3["US2.3 Today live"]
  US2_1 --> US1_2["US1.2 Week row"]
  US1_2 --> US1_3["US1.3 Day summary"]
  US1_1["US1.1 Open from Home"]
```

## INVEST Notes

- **Independent**: US1.1 and US2.1 can be built on their own. The other stories build on one earlier story each, as shown above. None needs two others.
- **Small**: each story is a day of work or less in this codebase. They reuse `Card`, `ProgressBar`, `TimelineItem` and the persisted-store pattern (codekb `component-inventory.md`).
- **Testable**: every criterion can be checked on screen or by a unit test on the pure helpers (NFR5).

## Assumptions

- [assumption] One persona covers the feature, because the app has a single on-device user and no roles (codekb `business-overview.md`).
- [assumption] Tile counts use the compact form "N/M" to fit 7 tiles across a phone screen. The day summary underneath spells it out as "N of M done" (FR4.1).
