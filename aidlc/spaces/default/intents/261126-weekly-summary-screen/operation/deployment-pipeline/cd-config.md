# Release Configuration: Weekly Summary Screen (Android, manual)

## Decisions

| Topic | Decision | Source |
|---|---|---|
| Pipeline | Manual, documented release. No CI/CD files are added to the repo | Q1 A |
| Rollout | Play internal testing, then staged production at 20%, then 100% | Q2 A |
| Signing | `android/app/build.gradle` stays as it is. You sign the release bundle yourself, for example with Android Studio's "Generate Signed Bundle" | Q3 B |
| Platforms | Android only. iOS waits until its AdMob setup is finished | Q4 A |

## Release Inputs

- **App id**: `com.dreamcreators.dailybell`. It is permanent on Google Play.
- **Version bump**: [assumption] 1.0 (versionCode 1) becomes **1.1 (versionCode 2)**. Edit `android/app/build.gradle`: `versionCode 2`, `versionName "1.1"`. Play requires a higher versionCode for every upload. If 1.0 was never uploaded, or a different code is already live, use the next code above the highest one in Play Console.
- **Artifact**: a signed Android App Bundle (`.aab`). Play accepts only bundles for new uploads. Do not upload the APK that `./gradlew assembleRelease` produces.
- **Secrets**: the upload keystore and its passwords stay on your machine and in Android Studio's key dialog. Nothing is committed. `build.gradle` still names `debug.keystore` for `release`, so a plain `./gradlew bundleRelease` would make a debug-signed bundle that Play rejects. Always build the release bundle through your own signing step.

## Pre-Release Gate (run on the release commit)

Every command must exit 0 before you build the bundle. These are the same checks Build and Test passed.

| # | Command (project root) | Pass criterion |
|---|---|---|
| 1 | `npm ci` | Dependencies install from `package-lock.json` |
| 2 | `npx tsc --noEmit` | No type errors |
| 3 | `npx eslint .` | 0 errors (4 warnings already exist and are known) |
| 4 | `npx jest` | All tests pass (64 at this release) |
| 5 | Manual on-device checklist in `../../construction/build-and-test/build-and-test-summary.md` | All 6 checks pass on a phone with a debug build (`npm run android`) |

## Release Steps

1. **Commit and tag.** Commit the version bump on the branch you release from. Tag the release commit: `git tag v1.1.0`. The tag is the rollback reference (see `rollback-runbook.md`).
2. **Build the signed bundle.** In Android Studio, open `android/`, choose *Build > Generate Signed App Bundle / APK > Android App Bundle*, pick your upload keystore and the `release` variant. The output is `android/app/release/app-release.aab`, or the folder Studio shows.
3. **Check the bundle.** In Studio's *Build > Analyze APK…*, open the `.aab` and confirm that the version is 1.1 / 2 and the package is `com.dreamcreators.dailybell`.
4. **Upload to internal testing.** Play Console, then *Testing > Internal testing > Create new release*. Upload the `.aab` and add release notes, for example: "New: Weekly summary. Tap the 📅 button on Home to see the last 7 days and each day's completed activities. History starts today."
5. **Promote** as `deployment-strategy.md` describes: internal, then 20% production, then 100%.
6. **Keep the bundle.** Store the uploaded `.aab` and its tag together, outside the repo. Play also keeps every uploaded bundle under *App bundle explorer*.

## Environment Promotion Matrix

| Stage | Audience | Entry gate | Exit gate | Owner |
|---|---|---|---|---|
| Local debug | You | Pre-release gate rows 1-4 pass | On-device checklist passes | Developer |
| Play internal testing | Internal testers (your own account) | Signed `.aab` uploaded, versionCode 2 | Smoke test passes on the tester's phone (`deployment-strategy.md`) | Developer |
| Production 20% | 20% of users | Internal smoke test passed | After 48 h: crash and ANR rates meet the thresholds below | Product owner |
| Production 100% | All users | 20% exit gate met | No halt condition in the first 7 days | Product owner |

## Feature Flags

None. The feature is additive: a new screen, a new storage key and a Home button. It changes no existing behaviour. Turning it off means rolling back (`rollback-runbook.md`). The app has no remote config or flag service, and adding one is out of scope.

## Security and Privacy Notes

- No new Android permissions, network calls, SDKs or credentials. The history is stored only on the device, in AsyncStorage key `dailybell.history.v1` (NFR1).
- The Play Data safety form needs no change: the data stays on the device and is never collected or shared.
- No IAM, network-policy or encryption settings are involved.

## Out of Scope

- CI/CD automation (GitHub Actions, fastlane), by Q1.
- Changing the release signing config in `build.gradle`, by Q3. This is a standing risk; see `rollback-runbook.md` > Known Risks.
- An iOS release, by Q4.
