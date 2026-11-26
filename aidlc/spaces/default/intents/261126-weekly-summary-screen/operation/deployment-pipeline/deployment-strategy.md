# Deployment Strategy: Weekly Summary Screen

## Strategy

The update ships as a **staged rollout on Google Play**: internal testing, then 20% of production, then 100%. Google Play's staged rollout plays the role a canary release plays for a server: a percentage of users gets the new version, and you can halt the rollout before everyone does [Q2 A].

## Stage 1: Internal Testing

- **Audience**: the internal testers list. At minimum your own Google account.
- **Smoke test** on a real phone, installed from the Play internal link (not a debug build):
  1. The app opens and Home looks as before: current activity, timeline and alarm toggle.
  2. The 📅 button opens "Weekly summary". Seven tiles show, today is selected, and today's count matches Home's "Today's timetable · N/M".
  3. Tapping an earlier day shows "No data for this day". This is expected on day one.
  4. Close the app, reopen it the next day: yesterday's tile shows its count.
  5. A bell still rings at an activity's start, so there is no regression in alarms.
- **Exit**: all 5 steps pass. Steps 1-3 and 5 can be checked on the first day. Step 4 needs the next day; you may go to 20% before it, because a failure there does not harm existing features.

## Stage 2: Production 20%

- **Action**: Play Console, *Production > Create new release*, promote the internal release, and set the rollout percentage to **20%**.
- **Watch** for **48 hours** in *Android vitals* (Play Console), comparing version 1.1 with 1.0:

| Signal | Proceed when | Halt (abort) when |
|---|---|---|
| User-perceived crash rate | ≤ 1.09% (Play's bad-behaviour threshold) **and** no higher than 1.0's rate + 0.5 points | > 1.09%, or any new crash cluster whose stack trace points to `WeeklySummaryScreen`, `DayTile`, `useHistoryStore`, `useHistoryRecorder` or `history.ts` |
| User-perceived ANR rate | ≤ 0.47% (Play's threshold) | > 0.47%, or an ANR cluster that points to the history recorder or AsyncStorage |
| Reviews and ratings for 1.1 | No pattern of reports about missing data, crashes or missing bells | Two or more independent reports of the same defect |

- **Traffic-shift rule**: the rollout only goes up, to 100%, and only after the full 48 hours with every row under "Proceed when". It is never raised for part of a condition.
- **Abort rule**: on any "Halt" condition, choose *Halt rollout* in Play Console at once and follow `rollback-runbook.md`.

## Stage 3: Production 100%

- **Action**: *Release > Increase rollout* to **100%**.
- **Watch** the same Android vitals signals for **7 days**. A halt condition in that time follows `rollback-runbook.md`.

## Data Compatibility

- The new version adds one AsyncStorage key, `dailybell.history.v1`. It doesn't read or change the timetable (`dailybell.timetable.v1`) or settings (`dailybell.settings.v1`) keys. Upgrading needs no migration.
- An older version ignores the new key, so mixed versions during the rollout, and any rollback, are safe.

## Release Windows

[assumption] Start each promotion step (internal, 20%, 100%) on a day you can check Play Console again within 24 hours, so a halt can happen quickly.
