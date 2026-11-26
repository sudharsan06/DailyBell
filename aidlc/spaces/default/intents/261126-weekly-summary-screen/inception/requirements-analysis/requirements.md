# Requirements: Weekly Summary Screen

## Intent Analysis

Initial description: "Add a weekly summary screen to DailyBell showing completed tasks per day. This list has to show all the recent week in the top and by tapping we need to see the summary of the tasks per day." [desc]

- **Goal**: let the user look back over the last week and see how each day went: how many of that day's activities were completed, and which ones.
- **Type**: enhancement to an existing app (brownfield). It adds one new screen, one new persisted store, and an entry button on Home.
- **Complexity**: standard. The screen itself is simple, but the app currently keeps no record of past days (codekb `architecture.md` > Data Flow), so a daily history has to be added first. [Q1]

**Terms used below**
- *Activity*: a named time block in the timetable (`src/models/types.ts`); the user's "task".
- *Day record*: the saved copy of the timetable as it was on one local calendar date.
- *Done*: an activity's end time has passed on that date. This is the same rule Home and the Android widget use today. [Q5]

## Functional Requirements

### FR1. Daily history recording [Q1]
- **FR1.1** While the app is open (in the foreground) on a local calendar date, the app shall save a day record for that date. The record contains each activity's id, name, start and end time. Its key is the zero-padded date `YYYY-MM-DD`.
- **FR1.2** When the timetable is edited, the day record for today shall be updated to the edited timetable. Records for earlier dates shall never change when the timetable is edited. [Q5]
- **FR1.3** Day records shall persist across app restarts in on-device storage (AsyncStorage). If the saved history is missing or corrupt, the app shall start with an empty history and shall not crash.
- **FR1.4** The app shall keep at least the most recent 7 dates and shall delete day records older than 30 days.
- **FR1.5** A date on which the app was never open has no day record. The app shall not create records for past dates after the fact.

### FR2. Completion rule [Q5]
- **FR2.1** For a date before today, every activity in that date's day record shall count as done.
- **FR2.2** For today, an activity shall count as done when its end time is earlier than or equal to the current time, exactly as `getSnapshot().statusOf` decides on Home. The count shall update while the screen is open.

### FR3. Weekly summary screen [Q2, Q3, Q4]
- **FR3.1** Home's header shall have a new button that opens the Weekly Summary screen. The existing Settings and Timetable buttons stay. [Q4]
- **FR3.2** At the top, the screen shall show a row of 7 day tiles covering the last 7 days ending today, oldest on the left and today on the right. [Q2, Q3]
- **FR3.3** Each tile shall show the short weekday name, the day of the month, and either "done / total" for that date or a "no data" mark when the date has no day record. [Q3]
- **FR3.4** When the screen opens, today's tile shall be selected. The selected tile shall look visibly different from the others. [Q3]
- **FR3.5** Tapping a tile shall select it and show that date's day summary below the row, on the same screen. [desc, Q3]

### FR4. Day summary [Q4]
- **FR4.1** The day summary shall show the full date, "N of M done", and a progress bar filled to N / M.
- **FR4.2** Below that, it shall list the date's activities in start-time order. Each row shows the name, the time range in the user's time format, and a done or not-done mark.
- **FR4.3** For a date with no day record, the summary shall show "No data for this day" in place of the count, bar and list.
- **FR4.4** For a date whose record has no activities, the summary shall show "No activities scheduled".

**Acceptance criteria (Given/When/Then)**
- *Happy path*: Given day records exist for today and the 6 previous days, when the user taps Home's Weekly Summary button, then 7 tiles show, today's tile is selected, and today's summary shows the live "N of M done" and the activity list.
- *Past day*: Given a record for 3 days ago with 13 activities, when the user taps that tile, then the summary shows "13 of 13 done" and all 13 activities marked done.
- *No data*: Given the app was not opened 2 days ago, when the screen opens, then that tile shows the no-data mark, and tapping it shows "No data for this day".
- *Edit today*: Given today's record has 13 activities, when the user deletes one in the Timetable screen, then today's tile shows a total of 12, and yesterday's tile is unchanged.
- *Corrupt storage*: Given the saved history is not valid JSON, when the app starts, then it starts with an empty history, today's record is created, and nothing crashes.
- *Pruning*: Given a record dated 31 days ago, when today's record is saved, then the 31-day-old record is removed.

## Non-Functional Requirements

- **NFR1 (Offline / privacy)**: The history shall be stored only on the device. The feature adds no network calls, accounts or analytics.
- **NFR2 (Storage bound)**: The history shall hold at most 31 day records (today plus 30 earlier days).
- **NFR3 (Theme)**: The screen shall use the existing `useTheme()` colour tokens and shall display correctly in light and dark mode and with every accent colour.
- **NFR4 (Accessibility)**: Each day tile shall have an accessibility label naming the date and the result (for example "Tuesday 24 November, 5 of 13 done", or "Tuesday 24 November, no data") and the accessibility role of a button. The selected tile shall report its selected state.
- **NFR5 (Testability)**: The week window, the date key and the per-day done count shall be pure functions that take `now` as a parameter, with Jest unit tests, following the existing `src/utils` pattern.

## Constraints

- Build on the existing stack: React Native 0.87, Zustand with the `persist` + validating `merge` pattern, AsyncStorage, and `@react-navigation/native-stack` (codekb `technology-stack.md`, `code-structure.md`).
- The rule for "done" does not change, so the Android widget's Kotlin copy of that rule (`WidgetState.kt`) needs no change (codekb `architecture.md` > Improvement Opportunities).
- The new history uses zero-padded date keys. The existing `dateKey()` (`src/utils/time.ts`) returns `YYYY-M-D` without padding, which does not sort as text. That function's current behaviour and its callers stay as they are. (Reverse Engineering finding)
- No new third-party libraries unless Code Generation shows one is needed.

## Assumptions

- [assumption] Dates are the device's local calendar dates when the record is saved. Changing time zone or daylight-saving time does not rewrite earlier records. Rationale: the app already works entirely in device local time (codekb `code-structure.md` > Time model).
- [assumption] Day tiles show the weekday and date using the device locale, and time ranges use the same time format as the rest of the app. Rationale: this keeps the screen consistent with Home.
- [assumption] The header button uses an icon in the same style as the existing Settings and Timetable buttons. The exact icon is chosen in Code Generation.

## Out of Scope

- History for dates before this feature ships, or for days the app was never opened (FR1.5). [Q1]
- Recording history in the background while the app is closed.
- A "Mark as done" action, or using bell acknowledgements as completion. [Q1, Q5]
- Weeks other than the last 7 days (no paging back to earlier weeks, no calendar-week view). [Q2]
- Showing history on the Android widget or adding an iOS widget.
- Charts, streaks, exporting or sharing the history.

## Open Questions

None. The choice of header icon is left to Code Generation (see Assumptions).

## Sources

- [desc] Initial description: the user's request, quoted under Intent Analysis.
- [scope] Workflow-selected scope: express.
- [Q1]-[Q5] `requirements-analysis-questions.md`: Q1 A (save a daily history), Q2 A (last 7 days ending today), Q3 A (one screen with tiles and summary underneath), Q4 A (Home header button, with "N of M done", progress bar and activity list), Q5 A (keep the clock rule).
- Code knowledge base `aidlc/spaces/default/codekb/DailyBell/`: `business-overview.md`, `architecture.md`, `code-structure.md`.
