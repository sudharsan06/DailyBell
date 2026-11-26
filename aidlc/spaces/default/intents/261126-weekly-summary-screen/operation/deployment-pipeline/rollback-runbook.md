# Rollback Runbook: Weekly Summary Screen

Google Play has no "downgrade" button: users who already installed 1.1 (versionCode 2) keep it until a **higher** versionCode reaches them. Rolling back therefore has two levels.

## When to Roll Back

Any halt condition in `deployment-strategy.md`: crash or ANR rate over its threshold, a crash cluster in the new code, or repeated reports of the same defect. A failed internal smoke test also stops the release before it reaches production.

## Level 1: Halt the Rollout (minutes)

Use this during the 20% stage, or whenever 1.1 is not yet at 100%.

1. Play Console, then *Production > Releases*, select the 1.1 release, and choose **Halt rollout**.
2. Result: no new users get 1.1. Users already on 1.1 keep it, and everyone else stays on 1.0.
3. Note what triggered the halt: the vitals screenshot or crash cluster ID, and the time. Fix forward (Level 2) or resume the rollout once the cause is known to be harmless.

**Check**: the release shows status "Halted" in Play Console, and new installs from the store page report version 1.0 (*Settings > Apps > DailyBell* on a fresh device).

## Level 2: Ship a Corrective Version (hours)

Use this when users on 1.1 need to get off it, or the rollout was already at 100%.

**Option A: revert the feature.** Use this for a crash, or data problems you can't fix quickly.

1. On the release branch, revert the weekly summary commit or commits: `git revert <commit-sha>`. Code Generation listed the files: 8 new and 5 changed.
2. Bump `versionCode` to **3** with `versionName "1.1.1"` in `android/app/build.gradle`. It must be higher than 2.
3. Run the pre-release gate in `cd-config.md` (rows 1-4). The existing 33 tests must pass. The feature's tests are removed by the revert.
4. Build and sign the bundle in Android Studio, upload it to internal testing, run smoke steps 1 and 5, and then release to **100%** at once. A rollback is not staged.
5. Tag it as `v1.1.1`.

**Option B: fix forward.** Use this for a small, understood bug.

1. Fix the bug on top of `v1.1.0`, add a regression test, and bump to versionCode 3 / 1.1.1.
2. Follow the full release steps in `cd-config.md`, including the staged rollout.

## Data After a Rollback

- Reverting leaves the `dailybell.history.v1` key in AsyncStorage. The reverted app never reads it, so it is harmless and uses about 31 small records at most. Reinstalling the feature later picks the history up again. Records older than 30 days are deleted on the next save.
- Timetable and settings data are never touched by this feature, so they need no repair.

## Escalation

[assumption] The person releasing (the app owner) is the only responder. There is no on-call rotation for this app. Record the developer's contact in the Play Console account details and in the repository README if someone else takes over releases.

## Known Risks

- **Release signing.** `android/app/build.gradle` signs `release` with `debug.keystore` (Q3 B: left as it is). A bundle built with plain `./gradlew bundleRelease` or `assembleRelease` would be debug-signed and rejected by Play. Always build through your own signing step. **Losing the upload keystore** blocks every future update, including a rollback version, until Play support resets the upload key. Keep a backup of the keystore and its passwords outside this machine.
- **No automation.** With no CI (Q1 A), the pre-release gate depends on someone running it. Run every row in `cd-config.md` for both the release and any rollback build.
