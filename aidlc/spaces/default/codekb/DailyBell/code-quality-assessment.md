# Code Quality Assessment - DailyBell

## Tests
- **Framework**: Jest 29 with `@react-native/jest-preset`. Run with `npm test`.
- **Suites**: `__tests__/schedule.test.ts` (time formatting, snapshot, bell events, validation) and `__tests__/edgeCases.test.ts` (empty and tiny timetables, day boundaries, sanitisation, signatures, formatting).
- **Scope**: pure logic in `src/utils/` only. No tests for stores (persist `merge`/`migrate`), services, hooks, components or screens. `react-test-renderer` is installed but not used.
- **Coverage**: no coverage configuration or threshold. Not measured in this scan (no programs were run).

## Linting and Formatting
- ESLint 8 extending `@react-native` (`npm run lint`). There is one suppression: `react-hooks/exhaustive-deps` in `src/hooks/useNow.ts:36`, with a comment giving the reason.
- Prettier 2.8.8 (`singleQuote`, `trailingComma: all`, `arrowParens: avoid`).
- TypeScript checked with `npx tsc --noEmit` (README), using the `@react-native/typescript-config` base.

## CI/CD
- None. There is no `.github/`, pipeline or fastlane configuration in the repo. Builds and releases are manual (README: `./gradlew assembleRelease`).

## Documentation
- `README.md` is thorough: features, project structure, setup, how alarms work and their platform limits, bell sound generation, troubleshooting. A small gap: the structure section lists only `schedule.test.ts`.
- Source comments are good: services and utils explain why they work as they do (channels, signatures, foreground suppression).

## Quick Ratings
| Aspect | Rating | Note |
|---|---|---|
| Naming clarity | good | Domain names are consistent (`Activity`, `BellEvent`, `snapshot`) |
| Function size | fair | Most functions are small; `SettingsScreen` (526 lines) and `EditActivityScreen` (353 lines) are large |
| Error handling | fair | Persistence is validated defensively; many service calls swallow errors with `.catch(() => undefined)`, and sync errors appear only in `lastSyncError` |
| Test presence | fair | The core schedule logic is well tested; there are no UI or store tests |
| Duplication | fair | Snapshot and formatting logic is repeated in Kotlin `WidgetStore` |
| Dead code | good | No commented-out blocks found; `@react-native/new-app-screen` dependency looks unused |

## Technical Debt
- TODO: iOS AdMob banner and interstitial unit ids (`src/services/adsService.ts:17`, `:27`). The iOS app id in `app.json` is Google's sample id.
- The JS schedule logic is duplicated in Kotlin, so a change to the meaning of "done" must be made in both.
- `useAlarmStore.handledKeys` is in memory only, so a bell moment already acknowledged in the background can ring again after an app restart within the 60-second window. This is inferred from the code and was not tested.
- Asset scripts depend on `sharp`, which is not declared in `devDependencies`.
- There is no persisted history model, which limits reporting features. This matters for the weekly summary intent.
