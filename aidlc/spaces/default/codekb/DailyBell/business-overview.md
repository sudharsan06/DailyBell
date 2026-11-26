# Business Overview - DailyBell

## Purpose
DailyBell is a personal daily timetable app that works like a school timetable. It shows the current and next activity with a live countdown and rings a bell at each activity's start, and optionally at its end. Everything runs on the device: there is no login, backend, analytics or cloud sync (README "Out of scope for Phase 1").

## Business Domain
- **Domain**: personal productivity / time-blocking.
- **Users**: one person per device, following a fixed daily routine.
- **Monetisation**: Google AdMob. A banner is anchored on Home and an interstitial shows on Settings visits, at most once every 3 minutes (`src/services/adsService.ts`).
- **Platforms**: Android (with a home-screen widget) and iOS (no widget yet). App id `com.dreamcreators.dailybell`.

## Key Domain Concepts
| Concept | Meaning | Source |
|---|---|---|
| Activity | A named time block (start/end in minutes since local midnight) that repeats every day | `src/models/types.ts` |
| Timetable | The ordered, non-overlapping list of activities (13 defaults, 7:30 AM-7:00 PM) | `src/data/defaultTimetable.ts` |
| Activity status | `completed` / `current` / `upcoming`, worked out from the clock time, never stored | `src/utils/schedule.ts#getSnapshot` |
| Bell event | A start or end moment, delivered as a daily-repeating local notification | `src/utils/schedule.ts#buildBellEvents` |
| Alarm settings | On/off, ring at end, vibration, sound, volume, theme, accent | `src/store/useSettingsStore.ts` |

## Key Functionality
1. **Home dashboard**: date, current activity hero card with countdown and progress, next activity, alarm toggle, today's timeline with a `completed/total` count.
2. **Timetable editing**: add, rename, retime and delete activities, restore defaults. Overlaps and inverted ranges are rejected.
3. **Bell alarms**: native scheduled notifications for the background; an in-app sound plus modal for the foreground; "Got it" / "Dismiss" actions.
4. **Settings**: alarm toggles, 3 bell sounds, 10-step volume, notification and exact-alarm permissions, widget pinning, theme and accent colour.
5. **Android widget**: current activity, countdown, up next and "N of M done" for today.

## Business Constraints Relevant to Change
- "Completed" means only that the clock has passed the activity's end time **today**. The app keeps no history of past days and has no explicit "mark done" action (see `architecture.md` > Data Flow).
- Bells are best-effort because of OS limits (Doze, Focus, permissions). See README.
