# Deployment Log: Weekly Summary Screen

**Status: PREPARED, NOT DEPLOYED.** The release passed every check that can run here. You chose to do the version bump, the commit and tag, the signing and the Play upload later yourself [Q1, Q2, Q3 B]. Nothing has reached any user.

## Target

| Item | Value | Source |
|---|---|---|
| Platform | Android only | Deployment Pipeline Q4 A |
| Store | Google Play, `com.dreamcreators.dailybell` | `cd-config.md` |
| Path | Manual: signed App Bundle, then internal testing, then 20%, then 100% | `cd-config.md`, `deployment-strategy.md` |
| Environments | Local debug, Play internal testing, Play production. No cloud environments, no backend | `cd-config.md` > Environment Promotion Matrix |
| Data migration | None. The feature adds the AsyncStorage key `dailybell.history.v1` only | `deployment-strategy.md` > Data Compatibility |

## Run Record (2026-11-26)

| # | Step (from `cd-config.md`) | Who | Result |
|---|---|---|---|
| 1 | `npm ci` | — | **Not run.** It would delete and reinstall `node_modules`. The existing install is the one the tests and bundle ran against |
| 2 | `npx tsc --noEmit` | Me | Exit 0 |
| 3 | `npx eslint .` | Me | Exit 0: 0 errors, 4 warnings already known in files this work did not touch |
| 4 | `npx jest` | Me | Exit 0: 8 suites, 64 of 64 tests passed |
| 5 | Production JavaScript bundle (`react-native bundle`, Android, `--dev false`) | Me, during Build and Test | Exit 0 from PowerShell on `P:\` (see `../../construction/build-and-test/test-results.md`) |
| 6 | Manual on-device checklist (6 checks) | You | **Open** |
| 7 | Version bump to the next versionCode in `android/app/build.gradle` | You, later [Q1] | **Open**. The file still has `versionCode 1` / `versionName "1.0"` |
| 8 | Commit and tag `v1.1.0` | You [Q2 C] | **Open**. The work is uncommitted on branch `DB_001`, base commit `ca7b58d` |
| 9 | Signed App Bundle (Android Studio) | You [Q3 B] | **Open** |
| 10 | Upload to Play internal testing and run the smoke test | You [Q3 B] | **Open** |
| 11 | Production 20% for 48 h, then 100% | You | **Open** |

## Uncommitted Changes Making Up the Release

- Changed: `App.tsx`, `src/models/types.ts`, `src/navigation/AppNavigator.tsx`, `src/navigation/types.ts`, `src/screens/HomeScreen.tsx`.
- New source: `src/utils/history.ts`, `src/store/useHistoryStore.ts`, `src/hooks/useHistoryRecorder.ts`, `src/components/DayTile.tsx`, `src/screens/WeeklySummaryScreen.tsx`.
- New tests: `__tests__/history.test.ts`, `historyStore.test.ts`, `DayTile.test.tsx`, `WeeklySummaryScreen.test.tsx`, `HomeWeeklySummaryButton.test.tsx`, `useHistoryRecorder.test.tsx`.
- AI-DLC records: `aidlc/spaces/default/codekb/` and `aidlc/spaces/default/intents/`.

## Rollback

Nothing is deployed, so nothing needs rolling back. Once the release is uploaded, `../deployment-pipeline/rollback-runbook.md` applies.
