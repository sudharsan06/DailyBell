# Unit Test Instructions: Weekly Summary Screen

## Framework and Configuration

- Jest 29 with the existing `jest.config.js` (`preset: '@react-native/jest-preset'`). No configuration changes.
- Component rendering uses `react-test-renderer` 19.2.3, which is already a dev dependency.
- Methodology: test-after, Minimal strategy. One test per requirement at the narrowest level, plus at least one happy-path test per new component.

## How to Run This Work's Tests

Run from the workspace root:

```
npx jest __tests__/history.test.ts __tests__/historyStore.test.ts __tests__/DayTile.test.tsx
```

The existing suite must stay green. Build and Test runs it separately:

```
npx jest __tests__/schedule.test.ts __tests__/edgeCases.test.ts
```

## Test Files and What They Cover

| File | Covers | Requirements |
|---|---|---|
| `__tests__/history.test.ts` | `historyDateKey`, `lastNDays`, `upsertDayRecord`, `pruneHistory`, `sanitizeHistory`, `summarizeDay` | FR1.1, FR1.2, FR1.4, FR1.5, FR2.1, FR2.2, FR3.2, FR4.2, FR4.3, FR4.4, NFR2, NFR5 |
| `__tests__/historyStore.test.ts` | `useHistoryStore.recordToday`, rehydration from corrupt storage | FR1.1, FR1.2, FR1.3 |
| `__tests__/DayTile.test.tsx` | Tile text, no-data mark, accessibility label and selected state, press handler | FR3.3, FR3.4, NFR4 |

About 15 tests in total. Each file includes its happy path and at least two edge or error cases (for example a month boundary, the exact-end-time boundary, corrupt input, and no-data dates).

Not covered by automated tests, and checked by hand in Build and Test: the screen's layout (FR3.2, FR3.5, FR4.1), the Home button and navigation (FR3.1), the `AppState` and interval triggers in `useHistoryRecorder` (FR1.1), and light/dark theming (NFR3).

## Expected Coverage Targets

The express scope sets no line-coverage floor. Every exported function in `src/utils/history.ts` has at least one test, and so do `recordToday` and the store's `merge`.

## Mocking and Stubbing

- **AsyncStorage**: `@react-native-async-storage/async-storage` 3.x ships no Jest mock, so `historyStore.test.ts` defines an in-memory `jest.mock` with `getItem`, `setItem` and `removeItem` backed by a `Map`. Each test clears it, and seeds it to simulate saved or corrupt data.
- **Theme**: `DayTile.test.tsx` mocks `../src/theme/ThemeContext` so that `useTheme()` returns `buildTheme('indigo', false)`. This avoids loading the settings store.
- **Time**: pure functions take `now` as a parameter, so tests pass fixed local `Date`s such as `new Date(2026, 10, 26, 10, 0)`, with no fake timers. The store's `recordToday` also takes `now`.

## Test Data

- Activities are small inline arrays, for example `{ id: 'a1', name: 'Study', startMinutes: 540, endMinutes: 600 }`, plus `DEFAULT_TIMETABLE` where a full day is useful.
- History records are built inline with zero-padded keys, for example `{ '2026-11-25': [...] }`. A corrupt case uses `'not-json'` for raw storage and `{ '2026-1-5': [...], bad: 3 }` for `sanitizeHistory`.
