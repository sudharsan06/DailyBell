# Smoke Test Results: Weekly Summary Screen

**Status: NOT RUN (open).** The smoke test runs on a phone with the build installed from Play internal testing. You chose to do the Play steps later [Q3 B], so no installed build exists yet. When you run it, fill in the Result column.

## Internal Testing Smoke Test (from `../deployment-pipeline/deployment-strategy.md`)

| # | Check | Pass criterion | Result |
|---|---|---|---|
| 1 | App opens | Home shows the current activity, the timeline and the alarm toggle, as before | Open |
| 2 | Weekly summary opens | The 📅 button opens "Weekly summary"; 7 tiles show; today is selected and its count matches Home's "Today's timetable · N/M" | Open |
| 3 | Day without history | Tapping an earlier day shows "No data for this day" (expected on the first day) | Open |
| 4 | History is kept | Reopening the app the next day, yesterday's tile shows its count | Open (needs the next day) |
| 5 | Alarms still work | A bell rings at an activity's start | Open |

## What Has Been Verified Without a Device

These come from the automated suite (`npx jest`, 64 of 64 passed on 2026-11-26). The tests render the screens in Node, which does not replace the checks above.

| Check | Automated evidence |
|---|---|
| 2 (tiles, today selected, live count) | `__tests__/WeeklySummaryScreen.test.tsx`; `__tests__/HomeWeeklySummaryButton.test.tsx` |
| 3 (no-data day) | `__tests__/WeeklySummaryScreen.test.tsx` |
| 4 (history kept and recorded) | `__tests__/historyStore.test.ts`; `__tests__/useHistoryRecorder.test.tsx` |
| 5 (bells) | `__tests__/schedule.test.ts` and `__tests__/edgeCases.test.ts`, the existing 33 tests, unchanged and passing |
