# Test Results: Weekly Summary Screen

Run on 2026-11-26T16:56:00Z, Windows 11, Node, in the project root.

## Build

| Command | Exit | Result |
|---|---|---|
| `npx tsc --noEmit` | 0 | No type errors |
| `npx eslint .` | 0 | 0 errors. 4 warnings that already existed, in files this change does not touch: `src/components/Card.tsx:16`, `src/screens/EditActivityScreen.tsx:177,189`, `src/screens/TimetableScreen.tsx:27` |
| `npx eslint __tests__ src App.tsx` (after the tests added in this stage) | 0 | 0 errors on new and changed files |
| `npx react-native bundle --platform android --dev false …` (Git Bash, `p:` drive) | 1 | Metro failed with `Failed to get the SHA-1 for …metro-runtime…require.js`, because the drive letter was lowercase (`p:\P:\…`). This is an environment problem; see `build-instructions.md` |
| Same command from PowerShell at `P:\RN_Projects\DailyBell\DailyBell` | 0 | "Done writing bundle output", 19 assets copied. The production Android bundle builds |

## Unit Tests

| Command | Suites | Tests | Passed | Failed | Skipped |
|---|---|---|---|---|---|
| `npx jest __tests__/history.test.ts __tests__/historyStore.test.ts __tests__/DayTile.test.tsx` (Code Generation's unit command) | 3 | 22 | 22 | 0 | 0 |
| `npx jest __tests__/schedule.test.ts __tests__/edgeCases.test.ts` (existing suite) | 2 | 33 | 33 | 0 | 0 |
| `npx jest` (full suite, final run) | 8 | 64 | 64 | 0 | 0 |

The final full run includes 3 test files added in this stage:

| File | Tests | Covers |
|---|---|---|
| `__tests__/WeeklySummaryScreen.test.tsx` | 4 | 7 tiles for 20-26 Nov, with today selected and showing "2 of 3 done"; tapping a past day selects it and shows "2 of 2 done" with its activities marked done; a day with no record shows "No data for this day"; an empty record shows "No activities scheduled" (FR3.2, FR3.4, FR3.5, FR4.1-FR4.4, FR2.1, FR2.2) |
| `__tests__/HomeWeeklySummaryButton.test.tsx` | 2 | Home header button labelled "Open weekly summary" opens the `WeeklySummary` route; the Settings button still works (FR3.1) |
| `__tests__/useHistoryRecorder.test.tsx` | 3 | Records once both stores have loaded and again after a timetable edit; records nothing before loading or while in the background; records when the app becomes active and every 60 s, and cleans up on unmount (FR1.1, FR1.2, FR1.5) |

`__tests__/DayTile.test.tsx` gained one test (now 4): its colours come from the light and the dark theme tokens (NFR3).

Both new screen-level test files render in Node with `react-test-renderer`. AsyncStorage, the theme, safe-area insets, the clock and the native-backed services are mocked. They are integration-level checks of the component tree, not on-device runs.

## Coverage (new code only)

Command: `npx jest --coverage --collectCoverageFrom=<the five new source files>`

| File | Statements | Branches | Functions | Lines |
|---|---|---|---|---|
| `src/utils/history.ts` | 100% | 100% | 100% | 100% |
| `src/components/DayTile.tsx` | 100% | 92.85% | 100% | 100% |
| `src/screens/WeeklySummaryScreen.tsx` | 100% | 88.88% | 100% | 100% |
| `src/hooks/useHistoryRecorder.ts` | 100% | 91.66% | 100% | 100% |
| `src/store/useHistoryStore.ts` | 89.47% | 80% | 81.81% | 88.88% |
| **All new files** | **98.61%** | **93.33%** | **95.83%** | **98.38%** |

The express scope sets no coverage floor, so these figures are for information. The lines not covered in `useHistoryStore.ts` (34-36) are the branch that logs a failed save.

## Failure Details

No test failed. The only failed command was the Git Bash bundle run, explained above and passing when re-run from PowerShell.

## Fixes Made in This Stage

- Added the 3 test files above, plus one DayTile test, so that every requirement has an automated test (the Minimal strategy's "one test per requirement"). Before this, FR3.1, FR3.5, FR4.1, FR1.1's triggers and NFR3 were left to manual checks.
- `aidlc/spaces/default/intents/261126-weekly-summary-screen/construction/code-generation/traceability.json`: added the missing `NFR5` row, pointing to `src/utils/history.ts`. User Stories had handed NFR5 to Code Generation, but its trace listed only acceptance criteria. No application code changed.
- No changes to application source files in this stage.
