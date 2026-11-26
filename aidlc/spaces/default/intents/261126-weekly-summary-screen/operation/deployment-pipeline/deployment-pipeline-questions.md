# Deployment Pipeline Questions: Weekly Summary Screen

Context from the project: DailyBell ships as a mobile app (`com.dreamcreators.dailybell`). There is no CI or CD pipeline in the repository: no `.github/` folder and no fastlane. Releases are built by hand with `cd android && ./gradlew assembleRelease` (README). `android/app/build.gradle` signs the `release` build with the **debug keystore**, and the app is at version 1.0 (versionCode 1). `store-assets/` holds Play Store graphics, which suggests Google Play is the target store.

## Q1. [Release engineer] How should this update be built and shipped?

This decides whether this work adds pipeline files to the repo or only documents the release steps.

A. Keep releasing by hand. Document the exact steps: build a signed Android App Bundle locally, upload it in Play Console, then promote it. No new pipeline files.
B. Add a GitHub Actions workflow that runs the tests, type check and lint on every push, and builds a signed release bundle when you push a version tag. You upload the bundle to Play Console yourself.
C. Same as B, and also upload the bundle to Play Console's internal testing track automatically, using fastlane and a Play service-account key stored as a GitHub secret.
X. Other (please specify)

[Answer]: A

## Q2. [Release engineer] How should the update reach users?

A. Play Console internal testing first (you check it on your phone), then a staged production rollout at 20%, then 100% if there are no crashes after 2 days.
B. Internal testing first, then straight to 100% production.
C. Straight to 100% production.
X. Other (please specify)

[Answer]: A

## Q3. [Release engineer] Release signing: the release build is currently signed with the debug keystore. What should happen?

Google Play rejects bundles signed with a debug key, so the current release build can't be uploaded as it is.

A. Add a release signing config that reads the keystore path and passwords from your user-level `~/.gradle/gradle.properties`, which is outside the repo and never committed. You keep or create the upload keystore yourself.
B. Leave `build.gradle` as it is. I sign release bundles another way (for example Android Studio's "Generate Signed Bundle").
X. Other (please specify)

[Answer]: B

## Q4. [Product owner] Which platforms get this release?

The scan found that the iOS ad units are still TODOs and `app.json` uses Google's sample AdMob app id for iOS.

A. Android only for now. iOS waits until its ad setup is finished.
B. Android and iOS (App Store through Xcode and TestFlight).
X. Other (please specify)

[Answer]: A
