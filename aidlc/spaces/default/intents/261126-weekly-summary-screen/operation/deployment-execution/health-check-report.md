# Health Check Report: Weekly Summary Screen

**Overall: READY TO RELEASE. Production health is NOT YET MEASURABLE**, because nothing has been uploaded [Q3 B].

## Pre-Release Health (measured 2026-11-26)

| Check | Target | Actual | Verdict |
|---|---|---|---|
| Type check | `npx tsc --noEmit` exits 0 | 0 | Pass |
| Lint | 0 errors | 0 errors (4 known warnings in files this work did not touch) | Pass |
| Unit and component tests | All pass | 64 of 64 | Pass |
| Production JS bundle | Builds | Built (Build and Test run) | Pass |
| Requirement coverage | Every requirement traced | 21 of 21 requirements and 24 of 24 acceptance criteria (`../../construction/build-and-test/cross-unit-traceability.md`) | Pass |

## Release Blockers

These are your steps, deferred by choice. They are not defects.

1. Bump the versionCode in `android/app/build.gradle` above the highest one in Play Console. It is 1 today [Q1].
2. Commit and tag the release on `DB_001` [Q2].
3. Build a bundle signed with your upload keystore. `build.gradle`'s `release` signing still points to `debug.keystore`, so a plain `./gradlew bundleRelease` would be rejected by Play (`../deployment-pipeline/rollback-runbook.md` > Known Risks).
4. Run the on-device checklist and the internal-testing smoke test (`smoke-test-results.md`).

## Production Health Checks (open, run after each rollout step)

Source: `../deployment-pipeline/deployment-strategy.md`. Read in Play Console under *Android vitals*, version 1.1 compared with 1.0.

| Signal | Window | Proceed threshold | Halt threshold | Result |
|---|---|---|---|---|
| User-perceived crash rate | 48 h at 20%, then 7 days at 100% | ≤ 1.09% and at most 1.0's rate + 0.5 points | > 1.09%, or a crash cluster in the new files | Open |
| User-perceived ANR rate | Same | ≤ 0.47% | > 0.47%, or an ANR cluster in the history recorder or AsyncStorage | Open |
| Reviews and ratings | Same | No repeated defect reports | 2 or more independent reports of the same defect | Open |

When a halt threshold is crossed, follow `../deployment-pipeline/rollback-runbook.md`, starting at Level 1.
