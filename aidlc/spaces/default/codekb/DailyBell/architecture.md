# Architecture - DailyBell

## Architecture Analysis

### System Overview
DailyBell is a single, offline React Native 0.87 app (New Architecture) with no backend. The JS layer holds the domain logic, state and UI. A thin native layer provides the OS-scheduled notifications (library), sound playback (library), and an app-local Android widget module written in Kotlin.

### Architectural Style
A monolithic client app in layers: **screens/components -> hooks -> stores and services -> pure utils/models**. Evidence:
- Pure, side-effect-free domain logic lives in `src/utils/schedule.ts` and `src/utils/time.ts`, and it is the only tested code.
- Global state lives in Zustand stores (`src/store/`). Two are persisted to AsyncStorage and one is in memory only.
- Side effects (notifications, sound, widget, ads) are wrapped in service objects (`src/services/`).
- `App.tsx` mounts a renderless `AlarmEngine` component that does the cross-cutting work: alarm sync, widget update, permission prompt, ads init.

### Component Relationships

```mermaid
flowchart TD
  App[App.tsx] --> EB[ErrorBoundary]
  App --> AE[AlarmEngine]
  App --> Nav[AppNavigator]
  App --> AM[AlarmModal]
  Nav --> Home[HomeScreen]
  Nav --> Settings[SettingsScreen]
  Nav --> Timetable[TimetableScreen]
  Nav --> Edit[EditActivityScreen]
  Home --> Hooks[useNow / useSchedule]
  Hooks --> TS[useTimetableStore]
  Hooks --> Utils[utils/schedule + utils/time]
  AE --> Sync[useAlarmSync]
  Sync --> NS[notificationService]
  AE --> WS[widgetService]
  AE --> Ads[adsService]
  Home --> AC[alarmController]
  AC --> BS[bellService]
  AC --> AS[useAlarmStore]
  NS --> Notifee[react-native-notify-kit]
  WS --> Native[DailyBellWidget Kotlin module]
  TS --> Storage[AsyncStorage]
  SS[useSettingsStore] --> Storage
  Timetable --> TS
  Edit --> TS
  Settings --> SS
```
<!-- Text fallback: App wraps ErrorBoundary, AlarmEngine, AppNavigator and AlarmModal. The navigator hosts Home, Settings, Timetable and EditActivity. Home uses useNow/useSchedule, which read useTimetableStore and the pure utils. AlarmEngine runs useAlarmSync (calls notificationService, which uses notify-kit), widgetService (Kotlin widget module) and adsService. Home's per-second tick calls alarmController, which uses bellService and useAlarmStore. The timetable and settings stores persist to AsyncStorage. -->

### Data Flow
- **Source of truth**: `useTimetableStore.activities` (persisted as `dailybell.timetable.v1`, schema version 2) and `useSettingsStore` (persisted as `dailybell.settings.v1`). On rehydrate, `merge` sanitizes the stored data, so a corrupt save falls back to defaults.
- **Derived views**: `getSnapshot(activities, now)` gives current/next, the countdown, progress and `statusOf`. Status is recomputed every second from wall-clock time; it is never stored.
- **Outputs**: `buildBellEvents` -> `notificationService.sync` (OS triggers); `widgetService.update` -> Android SharedPreferences `dailybell_widget`; `alarmController` -> `useAlarmStore.activeAlarm` -> `AlarmModal`.
- **No history**: nothing records past days, completions or acknowledgements. `useAlarmStore.handledKeys` (`<dateKey>:<eventId>`) is in memory only and keeps the last 51 keys.

### Key Design Decisions
- **OS-owned background bells**: one daily-repeating trigger per bell moment, with stable ids (`db-start-<id>`, `db-end-<id>`). No JS runs in the background.
- **Signature-based resync**: `useAlarmSync` skips rescheduling when the signature of events and settings is unchanged and the scheduled count matches.
- **Defensive persistence**: each persisted store validates its fields in `merge`, and the timetable has a versioned `migrate`.
- **Android channel per sound/volume/vibration** (`CHANNEL_VERSION` `v4`), because Android channels cannot be edited after they are created.
- **Theme from accent**: `buildTheme(accent, dark)` produces every colour token, read through `useTheme()`.

### Improvement Opportunities
- The schedule logic is duplicated in Kotlin (`WidgetStore`). Changes to what "done" means must be made in both places.
- There is no persisted activity history. Any history or reporting feature needs a new store.
- `SettingsScreen.tsx` is large (526 lines). It could be split into section components.

## Interaction Diagrams

### Create or edit an activity (the "task")

```mermaid
sequenceDiagram
  participant U as User
  participant E as EditActivityScreen
  participant V as utils/schedule.validateActivity
  participant T as useTimetableStore
  participant A as AsyncStorage
  participant S as useAlarmSync
  participant N as notificationService
  participant W as widgetService
  U->>E: Enter name and times, tap Save
  E->>V: validateActivity(candidate, activities)
  V-->>E: ok or error message
  E->>T: upsertActivity(candidate)
  T->>A: persist dailybell.timetable.v1
  T-->>S: activities changed (debounced 300 ms)
  S->>N: sync(activities, settings)
  N->>N: cancel stale ids, createTriggerNotification per bell
  T-->>W: AlarmEngine effect calls update(activities, color)
```
<!-- Text fallback: The user saves in EditActivityScreen. validateActivity checks the name, the range and overlaps. On success upsertActivity updates the store, which persists to AsyncStorage. The changed activities trigger useAlarmSync (debounced 300 ms), which calls notificationService.sync to cancel stale triggers and create one per bell event. AlarmEngine also pushes the new timetable to the Android widget. -->

### Activity "completion" and the foreground bell

```mermaid
sequenceDiagram
  participant C as useNow (1 s tick)
  participant H as HomeScreen
  participant G as getSnapshot
  participant AC as alarmController.checkForegroundBell
  participant AS as useAlarmStore
  participant B as bellService
  participant M as AlarmModal
  C->>H: now
  H->>G: getSnapshot(activities, now)
  G-->>H: current, next, statusOf
  H->>H: completedCount = activities with statusOf == completed
  C->>AC: onTick(now)
  AC->>AC: find bell event due within 60 s
  AC->>AS: markHandled(dateKey:eventId)
  AC->>AS: showAlarm(alarm)
  AC->>B: ring(sound, volume, vibrate)
  AS-->>M: activeAlarm shows the modal
  M->>AC: acknowledgeAlarm (Got it / Dismiss)
```
<!-- Text fallback: useNow ticks every second while the app is in the foreground. HomeScreen derives the snapshot, and an activity counts as completed when its end time has passed today; this is not stored. On the same tick checkForegroundBell finds a bell due within 60 seconds, marks it handled (in memory), shows the alarm and rings the bell. AlarmModal renders it, and Got it/Dismiss calls acknowledgeAlarm. -->

### Background bell (notification)

```mermaid
sequenceDiagram
  participant OS as OS AlarmManager / UNNotification
  participant NK as notify-kit
  participant I as index.js onBackgroundEvent
  participant AC as alarmController.handleNotificationEvent
  participant AS as useAlarmStore
  OS->>NK: trigger fires at scheduled minute (daily repeat)
  NK->>OS: show notification with bell sound
  OS->>I: user taps Got it / Dismiss / notification
  I->>AC: handleNotificationEvent(event)
  AC->>AS: markHandled(dateKey:eventId)
  AC->>NK: cancelDisplayedNotification(id)
```
<!-- Text fallback: The OS fires the daily trigger and notify-kit shows the notification with the bell sound. A user action reaches the background handler registered in index.js, which calls handleNotificationEvent. That marks the event handled in memory (so the bell does not ring again when the app opens) and cancels the displayed notification. -->
