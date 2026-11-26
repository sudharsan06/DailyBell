# Code Generation Plan: Weekly Summary Screen

## Summary

- Builds: a saved daily history, a Weekly Summary screen (7 day tiles plus the selected day's summary), and a Home header button that opens it
- Touches: new `src/utils/history.ts`, `src/store/useHistoryStore.ts`, `src/hooks/useHistoryRecorder.ts`, `src/components/DayTile.tsx`, `src/screens/WeeklySummaryScreen.tsx`; changes `src/models/types.ts`, `src/navigation/types.ts`, `src/navigation/AppNavigator.tsx`, `src/screens/HomeScreen.tsx`, `App.tsx`
- Tests: about 15 Jest unit tests in 3 new files (pure history logic, history store, DayTile render)

## Context

- Scope: express, zero-Unit work. Inputs: `../../inception/requirements-analysis/requirements.md` (FR1-FR4, NFR1-NFR5), `../../inception/user-stories/stories.md` (US1.1-US2.3), and the code knowledge base at `aidlc/spaces/default/codekb/DailyBell/`.
- Testing Contract: test-after, Minimal strategy. Implement each layer, then write and run its tests. The existing suite (`__tests__/schedule.test.ts`, `__tests__/edgeCases.test.ts`) must stay green.
- Conventions followed: named-export function components, `useTheme()` colour tokens, the persisted-store recipe (`persist` + validating `merge` + `hydrated` flag), pure logic that takes `now: Date`, and Prettier style (single quotes, trailing commas, `arrowParens: avoid`).
- Blast radius: low to medium. New files are isolated. The five edited files get additive changes only: a type, a route, a header button, and one hook call in `AlarmEngine`. Nothing changes the timetable store, the bell scheduling or the Android widget, and the "done" rule stays the same, so `WidgetState.kt` is untouched.

## Steps

### Step 1: Project structure (no new configuration)
- [x] Confirm there are no new dependencies. AsyncStorage, Zustand, React Navigation and `react-test-renderer` are already installed. No changes to `package.json`, `babel.config.js` or `metro.config.js`.
- Stories: all (enabler).

### Step 2: Verify the test runner
- [x] Confirm `jest.config.js` (`@react-native/jest-preset`) runs the existing suite. Record the unit-scoped command in `unit-test-instructions.md`: `npx jest __tests__/history.test.ts __tests__/historyStore.test.ts __tests__/DayTile.test.tsx`.
- Stories: all (enabler).

### Step 3: Data model: add the day-record types
- [x] In `src/models/types.ts`, add:
  - `DateKey`, a `string` alias for a zero-padded local date `YYYY-MM-DD` (FR1.1, AC2.1.1).
  - `HistoryRecords`, a `Record<DateKey, Activity[]>` holding one day record per date: that date's activities with `id`, `name`, `startMinutes`, `endMinutes` (FR1.1).
  - `DaySummary` (derived, not stored): `{ dateKey: DateKey; hasData: boolean; done: number; total: number; items: { activity: Activity; done: boolean }[] }` (FR4.1, FR4.2, FR4.3).
- Stories: US2.1, US1.3.

### Step 4: Business logic: implement `src/utils/history.ts` (pure, takes `now`)
- [x] `historyDateKey(d: Date): DateKey` returns zero-padded local `YYYY-MM-DD`. The existing `dateKey()` in `time.ts` is left as it is (requirements Constraints).
- [x] `lastNDays(now: Date, n = 7): Date[]` returns local midnights from `n-1` days ago through today, oldest first. Built with `setDate` so month ends and daylight-saving changes stay correct (FR3.2, AC1.2.1).
- [x] `upsertDayRecord(records, key, activities): HistoryRecords` replaces only `key`'s record with a copy of the activities sorted by start time. Every other date stays as it was (FR1.2, AC2.2.1, AC2.2.2, AC2.2.3).
- [x] `pruneHistory(records, now, maxAgeDays = 30): HistoryRecords` drops every key earlier than `now - 30 days`, so at most 31 records remain (FR1.4, NFR2, AC2.1.5).
- [x] `sanitizeHistory(raw: unknown): HistoryRecords` keeps only keys matching `^\d{4}-\d{2}-\d{2}$` whose value passes the existing `sanitizeActivities`. Anything else gives `{}` (FR1.3, AC2.1.4).
- [x] `summarizeDay(key, records, now): DaySummary`. No record gives `hasData: false` (FR1.5, FR4.3). A past date marks every activity done (FR2.1, AC2.3.3). Today uses `getSnapshot(activities, now).statusOf(a) === 'completed'`, so an activity ending exactly at `now` counts as done (FR2.2, AC2.3.1, AC2.3.4). Items are listed in start-time order (FR4.2).
- Stories: US2.1, US2.2, US2.3, US1.2, US1.3.

### Step 5: Business logic: tests in `__tests__/history.test.ts` (test-after)
- [x] Write and run tests: zero-padded key (9 Mar gives `2026-03-09`); 7 days across a month boundary, oldest first, ending today; upsert changes today only; prune removes a 31-day-old key and keeps the 30-day-old one; sanitize turns non-object input and bad keys or activities into `{}` or drops them; summarize covers a past day (all done), today at 10:00 with the boundary at exactly 10:00 counting as done, a no-data date, and a record with zero activities.
- Stories: US2.1, US2.2, US2.3, US1.2, US1.3.

### Step 6: Data access: implement `src/store/useHistoryStore.ts`
- [x] A persisted Zustand store under the AsyncStorage key `dailybell.history.v1` (`version: 1`), holding `records: HistoryRecords` and `hydrated: boolean` (FR1.1, FR1.3, NFR1).
- [x] `recordToday(activities, now = new Date())` writes `upsertDayRecord` for `historyDateKey(now)`, then `pruneHistory`. It skips the write when today's record already equals the activities, so repeated calls don't keep writing to storage (FR1.1, FR1.2, FR1.4).
- [x] `merge` runs `sanitizeHistory` on the persisted value, so corrupt storage gives an empty history and no crash (FR1.3). `partialize` keeps only `records`. `onRehydrateStorage` sets `hydrated` once loading finishes, whether it succeeded or failed (logged with `console.warn('[DailyBell] ...')`).
- Stories: US2.1, US2.2.

### Step 7: Data access: tests in `__tests__/historyStore.test.ts`
- [x] Replace `@react-native-async-storage/async-storage` with an in-memory `jest.mock` (the package ships no Jest mock). Write and run tests: `recordToday` saves today's record; recording again after a timetable edit replaces today and keeps yesterday; a corrupt persisted value hydrates to `{}` with `hydrated: true`.
- Stories: US2.1, US2.2.

### Step 8: Recording: implement `src/hooks/useHistoryRecorder.ts` and wire it into `App.tsx`
- [x] The hook reads `useTimetableStore` (activities, hydrated) and `useHistoryStore` (hydrated). Once both have loaded, it calls `recordToday` when the timetable changes, when `AppState` becomes `active`, and on a 60-second interval while the app is open, so a day that starts while the app is open still gets its record (FR1.1, FR1.2). It records nothing while the app is in the background, so no records are made for days the app wasn't opened (FR1.5). The listener and interval are removed when the component unmounts.
- [x] Call `useHistoryRecorder()` inside `AlarmEngine` in `App.tsx`. Nothing else in `AlarmEngine` changes.
- Stories: US2.1, US2.2.

### Step 9: Frontend: implement `src/components/DayTile.tsx`
- [x] A pressable tile showing the short weekday (`toLocaleDateString(undefined, { weekday: 'short' })`), the day of the month, and `N/M` or a "–" no-data mark (FR3.3). The selected tile uses `primary` / `onPrimary` colours and the others `surface` / `border` (FR3.4, NFR3).
- [x] Accessibility: `accessibilityRole="button"`, `accessibilityState={{ selected }}`, and an `accessibilityLabel` such as "Tuesday 24 November, 5 of 13 done" or "Tuesday 24 November, no data" (NFR4, AC1.2.5). `testID="day-tile-<dateKey>"`.
- Stories: US1.2.

### Step 10: Frontend: implement `src/screens/WeeklySummaryScreen.tsx`
- [x] Uses `useNow()` for the live clock (AC2.3.2), `lastNDays(now, 7)` and `summarizeDay` for each date. A row of 7 `DayTile`s across the top in a `flexDirection: 'row'` container, each tile `flex: 1` so all 7 fit without scrolling (FR3.2). The selected date is kept in state and starts on today (FR3.4). Tapping a tile selects it (FR3.5); tapping the selected tile changes nothing (AC1.3.4).
- [x] The day summary card below shows the full date, "N of M done" and a `ProgressBar` at `done / total` (FR4.1); then the activities in start-time order, each with name, `formatRange` time and a done or not-done mark (FR4.2, `testID="day-summary-item-<id>"`). "No data for this day" appears when there is no record (FR4.3), and "No activities scheduled" when the record is empty (FR4.4). A note under the tiles says that history starts from the day the app is first opened after this update.
- [x] Styling follows the existing screens: `Card`, `SectionHeader`, `useTheme()` tokens, `maxWidth: 720` centred.
- Stories: US1.2, US1.3, US2.3.

### Step 11: Frontend: add the route and the Home entry button
- [x] `src/navigation/types.ts`: add `WeeklySummary: undefined` to `RootStackParamList`.
- [x] `src/navigation/AppNavigator.tsx`: register `WeeklySummary` with `options={{ title: 'Weekly summary' }}`. The native-stack header supplies the back button (AC1.1.2, AC1.1.3).
- [x] `src/screens/HomeScreen.tsx`: add a "📅" icon button in the header, styled like the existing settings button, before it in `headerRight`, with `accessibilityLabel="Open weekly summary"`, `testID="open-weekly-summary"`, and `onPress={() => navigation.navigate('WeeklySummary')}`. The settings button and the timetable "Edit" link are unchanged (FR3.1, AC1.1.1). Note: Home's header has only a Settings button today; Timetable opens from the "Edit" link, which stays as it is.
- Stories: US1.1.

### Step 12: Frontend: tests in `__tests__/DayTile.test.tsx`
- [x] `jest.mock('../src/theme/ThemeContext')` returns `buildTheme('indigo', false)`, so the test doesn't load the settings store. Using `react-test-renderer`, write and run tests: a tile with data shows `5/13` and the accessibility label "…, 5 of 13 done"; a no-data tile shows "–" and "…, no data"; pressing calls `onPress`, and `accessibilityState.selected` follows the prop.
- Stories: US1.2.

### Step 13: Environment and build check
- [x] Run `npx tsc --noEmit` and `npx eslint src/utils/history.ts src/store/useHistoryStore.ts src/hooks/useHistoryRecorder.ts src/components/DayTile.tsx src/screens/WeeklySummaryScreen.tsx src/screens/HomeScreen.tsx src/navigation App.tsx`. Fix any errors in the files this plan touches.
- Stories: all.

### Step 14: Documentation and traceability
- [x] Add TSDoc comments to the public functions in `history.ts` and to the store. Write `code-summary.md` and `traceability.json` in this folder. The README is not changed.
- Stories: all.

## Story-to-Step Traceability

| Story | Steps |
|---|---|
| US1.1 Open from Home | 11 |
| US1.2 Week at a glance | 4, 5, 9, 10, 12 |
| US1.3 Tap a day | 3, 4, 5, 10 |
| US2.1 Keep a daily record | 3, 4, 5, 6, 7, 8 |
| US2.2 Past days fixed | 4, 5, 6, 7, 8 |
| US2.3 Today live, past final | 4, 5, 10 |

## Testing Contract

```json
{
  "version": 1,
  "methodology": "test-after",
  "source": "org",
  "ordering": "implement each applicable testable layer, then write and run that layer's tests.",
  "scope": "express",
  "test_strategy": "minimal",
  "project_type": "brownfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop`, `classic` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
    }
  ],
  "obligations": {
    "strategy": "minimal",
    "strategy_volume": [
      "One verifiable test per requirement at the narrowest effective level.",
      "At least one happy-path unit test per component.",
      "Unit tests are the default; a bugfix/security scope floor may require an integration or E2E regression when that is the narrowest level that reproduces the defect."
    ],
    "scope_floor": [
      "Keep the existing test suite green.",
      "This scope adds no extra new-test floor beyond the selected test strategy."
    ],
    "combination_rule": "Apply every selected-strategy obligation and every scope-floor obligation; neither replaces the other, and a targeted scope regression may add the narrowest necessary test type beyond the strategy default."
  },
  "plan_profile": {
    "methodology": "test-after",
    "runner_step": "Verify the existing test runner/configuration and record the exact unit-scoped command.",
    "runner_ready_before_first_test": true,
    "testable_layers": [
      "Data model / database behavior",
      "Repository / data access",
      "Business logic",
      "API / endpoint",
      "Frontend behavior"
    ],
    "steps": [
      "Project structure and production configuration skeleton.",
      "Verify the existing test runner/configuration and record the exact unit-scoped command.",
      "Data model / database behavior - implement.",
      "Data model / database behavior - write and run its tests after implementation.",
      "Repository / data access - implement.",
      "Repository / data access - write and run its tests after implementation.",
      "Business logic - implement.",
      "Business logic - write and run its tests after implementation.",
      "API / endpoint - implement.",
      "API / endpoint - write and run its tests after implementation.",
      "Frontend behavior - implement.",
      "Frontend behavior - write and run its tests after implementation.",
      "Environment/build configuration.",
      "Documentation and traceability."
    ]
  },
  "input_sha256": "sha256:cff7d75ead70300a3346098ff62caa3129571437ff17d6c28091c2ae9e854e86",
  "contract_sha256": "sha256:8dc162b647d4a0393008077356256bc796702bc876b60dcef87cbd9e02362c9f"
}
```
