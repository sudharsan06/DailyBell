# API Documentation - DailyBell

The app has no HTTP APIs and no backend. Its API surfaces are the native modules, the local storage, the notifications, the navigation routes and the internal TypeScript interfaces. Component-level props are listed in `component-inventory.md`.

## Navigation Routes (`src/navigation/types.ts`)
| Route | Params | Screen | Options |
|---|---|---|---|
| `Home` | none | `HomeScreen` | `headerShown: false` (entry route) |
| `Settings` | none | `SettingsScreen` | default header |
| `Timetable` | none | `TimetableScreen` | title "Edit timetable", header right "Add" |
| `EditActivity` | `{ activityId?: string } \| undefined` | `EditActivityScreen` | `presentation: 'modal'` |

A navigator is `createNativeStackNavigator<RootStackParamList>()`. Adding a route means adding it to `RootStackParamList` and adding a `Stack.Screen` in `AppNavigator.tsx`.

## Persisted Storage (AsyncStorage via Zustand `persist`)
| Key | Version | Persisted shape | Validation |
|---|---|---|---|
| `dailybell.timetable.v1` | 2 | `{ activities: Activity[] }` | `sanitizeActivities`: drops malformed entries, duplicate ids and overlaps; a list that is not an array falls back to defaults; `migrate` (v<2) renames old default activity names |
| `dailybell.settings.v1` | 0 (unset) | `AlarmSettings` + `lastScheduleSignature?` | each field is type-checked in `merge` |

Android widget storage: SharedPreferences `dailybell_widget` / key `data`, holding the JSON written by `DailyBellWidget.setData`.

## Store Interfaces
- `useTimetableStore`: `activities: Activity[]`, `hydrated`, `upsertActivity(a)` (keeps the list sorted), `removeActivity(id)`, `resetToDefault()`.
- `useSettingsStore`: the `AlarmSettings` fields, `hydrated`, `lastScheduleSignature`, `update(patch)`, `setLastScheduleSignature(sig)`; selector `selectAlarmSettings`.
- `useAlarmStore` (not persisted): `activeAlarm`, `handledKeys`, `permission`, `exactAlarmAllowed`, `scheduledCount`, `lastSyncError`, `showAlarm`, `clearAlarm`, `markHandled(key): boolean`, `setStatus(patch)`.
- `useAdsStore` (in `adsService.ts`): `{ ready: boolean }`.

## Domain Types (`src/models/types.ts`)
`Activity { id, name, startMinutes, endMinutes }`, `ActivityStatus = 'completed'|'current'|'upcoming'`, `BellEvent { id, minute, kind: 'start'|'end', activity, nextActivity? }`, `ScheduleSnapshot { current?, next?, secondsRemaining, progress, statusOf(a) }`, `ActiveAlarm { key, event, firedAt }`, `AlarmSettings`, `BellSoundId`, `BellVolumeLevel (1..10)`, `ThemePreference`, `AccentId`.

There is no type for completion records, dated history or a week.

## Pure Logic API
- `src/utils/schedule.ts`: `sortActivities`, `validateActivity(candidate, all) -> {ok, error?}`, `buildBellEvents(activities, ringAtEnd)`, `getSnapshot(activities, now)`, `scheduleSignature(events, extra)`, `sanitizeActivities(raw)`.
- `src/utils/time.ts`: `MINUTES_PER_DAY`, `toMinutes('HH:mm')`, `minutesOfDate`, `secondsOfDate`, `formatMinutes`, `formatRange`, `formatDuration`, `formatCountdown`, `nextOccurrence(minute, from)`, `dateKey(d) -> 'YYYY-M-D'` (not zero-padded), `minutesToDate`, `dateToMinutes`, `timeZoneSignature`.

## Hooks
- `useNow(onTick?) -> Date`: ticks each second, aligned to the wall clock, and only while the app is active.
- `useSchedule(now) -> { activities (sorted), ...ScheduleSnapshot }`.
- `useAlarmSync() -> { resync() }`: keeps the OS triggers in sync with the stores.

## Services
- `notificationService`: `init()`, `getPermissionInfo()`, `requestPermission()`, `openSettings()`, `openExactAlarmSettings()`, `getScheduledIds()`, `cancelAll()`, `cancelDisplayed(id)`, `sync(activities, settings) -> count`. Exports the constants `NOTIFICATION_ID_PREFIX 'db-'`, `CHANNEL_VERSION 'v4'`, `ACTION_ACKNOWLEDGE`, `ACTION_DISMISS`.
- `alarmController`: `checkForegroundBell(now)`, `acknowledgeAlarm()`, `handleNotificationEvent(event)`, `registerForegroundHandler() -> unsubscribe`.
- `bellService`: `preload(id)`, `ring(id, volume, vibrate)`, `stop()`.
- `widgetService`: `available`, `update(activities, color)`, `getStatus()`, `requestPin()`.
- `adsService`: `initAds()`, `maybeShowSettingsInterstitial()`, `homeBannerUnitId()`, `useAdsStore`.

## Native Module: `DailyBellWidget` (Android only)
| Method | Input | Result | Errors |
|---|---|---|---|
| `setData(json)` | `{"color":"#RRGGBB","activities":[{"name","start","end"}]}` | `Promise<void>`; saves the data and redraws every widget | `widget_update_failed` |
| `getStatus()` | none | `{ installed: number, pinSupported: boolean }` | `widget_status_failed` |
| `requestPin()` | none | `Promise<boolean>` | `widget_pin_failed` |

## Notification Payload (`react-native-notify-kit`)
- Id is the bell event id (`db-start-<activityId>` or `db-end-<activityId>`). The trigger is a `TIMESTAMP` with `RepeatFrequency.DAILY`, exact when the user allows exact alarms.
- `data: { eventId, kind, activityId, minute }`; actions `acknowledge` ("Got it") and `dismiss` ("Dismiss"); iOS category `dailybell-bell`.
- The background handler is registered in `index.js` (`notifee.onBackgroundEvent`).
