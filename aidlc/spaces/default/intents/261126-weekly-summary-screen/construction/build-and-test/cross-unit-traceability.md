# Cross-Unit Traceability: Weekly Summary Screen

**Verdict: PASS.** All 21 requirements and all 24 acceptance criteria are covered. Nothing is uncovered or handed off. This is zero-Unit work, so every ID is built in the single Code Generation pass.

Source: `aidlc engine sensor-traceability --stage build-and-test` (final run: `pass: true`, `uncovered: []`). The first run reported `NFR5` uncovered because it had no row in Code Generation's trace. The row was added (see `test-results.md`, Fixes) and the second run passed.

## Requirements

| Requirement | Covered through | Status |
|---|---|---|
| FR1.1, FR1.3, FR1.4, FR1.5, FR4.3, NFR1, NFR2 | AC2.1.1-AC2.1.5 | Covered |
| FR1.2 | AC2.2.1-AC2.2.3 | Covered |
| FR2.1, FR2.2 | AC2.3.1-AC2.3.4 | Covered |
| FR3.1 | AC1.1.1-AC1.1.3 | Covered |
| FR3.2, FR3.3, FR3.4, NFR3, NFR4 | AC1.2.1-AC1.2.5 | Covered |
| FR3.5, FR4.1, FR4.2, FR4.4 | AC1.3.1-AC1.3.4 | Covered |
| NFR5 | `src/utils/history.ts`, built directly | Covered |

## Acceptance Criteria

| AC | Owning stage | Target file | Automated test |
|---|---|---|---|
| AC1.1.1 | code-generation | `src/screens/HomeScreen.tsx` | `__tests__/HomeWeeklySummaryButton.test.tsx` |
| AC1.1.2 | code-generation | `src/navigation/AppNavigator.tsx` | `HomeWeeklySummaryButton.test.tsx` (navigates to the route); the back button comes from native-stack and needs a device check |
| AC1.1.3 | code-generation | `src/navigation/AppNavigator.tsx` | `HomeWeeklySummaryButton.test.tsx` (Settings still works) |
| AC1.2.1 | code-generation | `__tests__/history.test.ts` | `history.test.ts`, `WeeklySummaryScreen.test.tsx` |
| AC1.2.2 | code-generation | `src/components/DayTile.tsx` | `DayTile.test.tsx` |
| AC1.2.3 | code-generation | `src/components/DayTile.tsx` | `DayTile.test.tsx` |
| AC1.2.4 | code-generation | `src/screens/WeeklySummaryScreen.tsx` | `WeeklySummaryScreen.test.tsx`, `DayTile.test.tsx` (light and dark) |
| AC1.2.5 | code-generation | `__tests__/DayTile.test.tsx` | `DayTile.test.tsx` |
| AC1.3.1 | code-generation | `src/screens/WeeklySummaryScreen.tsx` | `WeeklySummaryScreen.test.tsx` |
| AC1.3.2 | code-generation | `src/screens/WeeklySummaryScreen.tsx` | `WeeklySummaryScreen.test.tsx` |
| AC1.3.3 | code-generation | `src/screens/WeeklySummaryScreen.tsx` | `WeeklySummaryScreen.test.tsx` |
| AC1.3.4 | code-generation | `src/screens/WeeklySummaryScreen.tsx` | Code inspection (`select` ignores the tile that is already selected) |
| AC2.1.1 | code-generation | `__tests__/historyStore.test.ts` | `historyStore.test.ts` |
| AC2.1.2 | code-generation | `src/store/useHistoryStore.ts` | `historyStore.test.ts` (rehydration) |
| AC2.1.3 | code-generation | `src/hooks/useHistoryRecorder.ts` | `useHistoryRecorder.test.tsx`, `WeeklySummaryScreen.test.tsx` |
| AC2.1.4 | code-generation | `__tests__/historyStore.test.ts` | `historyStore.test.ts` |
| AC2.1.5 | code-generation | `__tests__/history.test.ts` | `history.test.ts` |
| AC2.2.1 | code-generation | `__tests__/historyStore.test.ts` | `historyStore.test.ts` |
| AC2.2.2 | code-generation | `__tests__/history.test.ts` | `history.test.ts` |
| AC2.2.3 | code-generation | `src/utils/history.ts` | `history.test.ts` (upsert replaces today's names) |
| AC2.3.1 | code-generation | `__tests__/history.test.ts` | `history.test.ts`, `WeeklySummaryScreen.test.tsx` |
| AC2.3.2 | code-generation | `src/screens/WeeklySummaryScreen.tsx` | Code inspection (counts recompute from `useNow()` every tick); needs a device check |
| AC2.3.3 | code-generation | `__tests__/history.test.ts` | `history.test.ts`, `WeeklySummaryScreen.test.tsx` |
| AC2.3.4 | code-generation | `__tests__/history.test.ts` | `history.test.ts` |

## Findings

- **Resolved:** NFR5 had no trace row in Code Generation's record. The row was added, and the requirement is met by the pure functions in `src/utils/history.ts`, which `history.test.ts` covers.
- **Not covered by an automated test (left for the on-device check):** the native back button (AC1.1.2), today's count updating live on screen (AC2.3.2), and tapping an already-selected tile (AC1.3.4, verified by code inspection only).
