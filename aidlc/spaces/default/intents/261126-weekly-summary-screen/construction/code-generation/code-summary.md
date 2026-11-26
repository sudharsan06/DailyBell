# Code Summary: Weekly Summary Screen

## Files Created

| File | Purpose |
|---|---|
| `src/utils/history.ts` | Pure history logic: `historyDateKey` (zero-padded `YYYY-MM-DD`), `lastNDays`, `upsertDayRecord`, `pruneHistory` (30-day retention), `sanitizeHistory`, `summarizeDay` (done rule), `sameDayRecord` |
| `src/store/useHistoryStore.ts` | Persisted Zustand store under AsyncStorage key `dailybell.history.v1` (version 1): `records`, `hydrated`, `recordToday(activities, now)` |
| `src/hooks/useHistoryRecorder.ts` | Saves today's record when the timetable changes, when the app becomes active, and every 60 s while in the foreground. Runs only after both stores have loaded |
| `src/components/DayTile.tsx` | Day tile showing weekday, date, `N/M` or "–", selected styling, and accessibility role, state and label |
| `src/screens/WeeklySummaryScreen.tsx` | Row of 7 tiles, today selected by default, live `useNow()`, and a day summary card with date, "N of M done", progress bar, activity list and empty states |
| `__tests__/history.test.ts` | 12 unit tests for the pure history logic |
| `__tests__/historyStore.test.ts` | 6 store tests, using an in-memory AsyncStorage mock |
| `__tests__/DayTile.test.tsx` | 3 render tests, with the theme mocked |

## Files Modified

| File | Change |
|---|---|
| `src/models/types.ts` | Added the `DateKey`, `HistoryRecords` and `DaySummary` types |
| `src/navigation/types.ts` | Added `WeeklySummary: undefined` |
| `src/navigation/AppNavigator.tsx` | Registered the `WeeklySummary` route, titled "Weekly summary" |
| `src/screens/HomeScreen.tsx` | Added the 📅 header button (`testID="open-weekly-summary"`) before Settings |
| `App.tsx` | Calls `useHistoryRecorder()` inside `AlarmEngine` |

## Key Implementation Decisions

- **Own storage adapter for the history store.** A failed save is logged as `[DailyBell] Could not save daily history` and retried on the next `recordToday`, so it never surfaces as an unhandled error. A failed load is logged and still sets `hydrated: true`. The shared `src/store/storage.ts` is unchanged.
- **Skip unchanged writes.** `sameDayRecord` compares today's saved record with the current timetable, so the 60-second timer and app-resume triggers don't write to storage when nothing changed.
- **Selected day after midnight.** If the selected date leaves the 7-day window while the screen is open, the screen selects today instead.
- **Future dates.** A date after today, which can only happen if the device clock moves back, counts nothing as done.
- **The done rule is unchanged.** Today uses `getSnapshot().statusOf`, so the Android widget's Kotlin copy of the rule needed no change.

## Test Coverage Summary

| Command | Result |
|---|---|
| `npx jest __tests__/history.test.ts __tests__/historyStore.test.ts __tests__/DayTile.test.tsx` | 3 suites, 21 tests passed |
| `npx jest __tests__/schedule.test.ts __tests__/edgeCases.test.ts` (existing suite) | 33 tests passed, same as before the change |
| `npx tsc --noEmit` | No errors |
| `npx eslint` on the changed and new files | 0 errors, 0 warnings |

All 24 acceptance criteria are mapped in `traceability.json`.

## Tests Written but Not Executed / Not Automated

- No tests were written and left unrun.
- These are not automated and need a manual on-device check in Build and Test: the screen layout and tile tap flow (AC1.2.4, AC1.3.1-AC1.3.4), navigation from the Home button and back (AC1.1.1-AC1.1.3), the app-resume and 60-second triggers in `useHistoryRecorder` (AC2.1.3), live updating of today's count (AC2.3.2), and light/dark theming (NFR3). The project has no end-to-end test setup.

## Deviations from the Plan

- The plan and `unit-test-instructions.md` say AsyncStorage 3.x ships no Jest mock. It does ship one, under `lib/typescript/jest/`. The in-memory mock was used as planned, so the only effect is that this sentence in those files is inaccurate.
- `sameDayRecord` was added to `history.ts` to support the plan's "skip unchanged writes" step. It is a function and adds no stored data.
- ESLint also ran on `src/models/types.ts` and the three new test files, beyond the plan's file list.
- `NFR2` (at most 31 records) relies on removing records older than 30 days. A record dated in the future, which only happens if the device clock is moved back, would not be removed. This edge case is noted here and left out of scope.
