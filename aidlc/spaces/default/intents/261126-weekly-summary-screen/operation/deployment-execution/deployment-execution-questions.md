# Deployment Execution Questions: Weekly Summary Screen

Context: the approved release plan (`../deployment-pipeline/cd-config.md`) is manual and Android-only. Signing uses your own upload keystore in Android Studio, and the upload and promotion happen in your Play Console account. I can run the pre-release checks and prepare the repository. I can't sign the bundle or use Play Console. No data migration is needed: the feature only adds the AsyncStorage key `dailybell.history.v1`. The target is Android only, so no AWS or other cloud credentials are involved.

## Q1. [Release engineer] Should I bump the app version now?

`android/app/build.gradle` has `versionCode 1` and `versionName "1.0"`. The release plan assumed 1.1 (versionCode 2).

A. Yes: set `versionCode 2` and `versionName "1.1"` in `android/app/build.gradle`.
B. Yes, but to a different version (say which, for example if a higher versionCode is already on Play).
C. No, I'll change the version myself.
X. Other (please specify)

[Answer]: X. We will do that later.

## Q2. [Release engineer] Should I commit and tag the release on the current branch (`DB_001`)?

The weekly summary code, its tests and the AI-DLC records are not committed yet. I would push nothing.

A. Commit everything for this feature (plus the version bump from Q1) on `DB_001` and create a local tag `v1.1.0`.
B. Commit on `DB_001` but don't tag yet.
C. Don't commit; I'll commit and tag myself.
X. Other (please specify)

[Answer]: C

## Q3. [Release engineer] The signed bundle, the Play upload and the smoke test are yours to do. How should I record them?

A. I'll do the signing, the internal-testing upload and the smoke test now, and reply with the results. You record them in the deployment log, smoke test results and health check report.
B. Record this release as prepared but not uploaded yet. I'll do the Play steps later, and the smoke test and health checks stay open in the report.
X. Other (please specify)

[Answer]: B
