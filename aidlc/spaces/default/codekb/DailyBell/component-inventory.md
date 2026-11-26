# Component Inventory - DailyBell

The full list of components. Method signatures are in `api-documentation.md`. Versions of external packages are in `technology-stack.md`.

## App Shell

### App
`App.tsx`. The root: `ErrorBoundary > SafeAreaProvider > ThemeProvider > [AlarmEngine, AppNavigator, AlarmModal]`. The renderless `AlarmEngine` inside it runs `useAlarmSync`, `notificationService.init`, `initAds`, `registerForegroundHandler`, bell preload, widget update and the first-launch permission prompt. Depends on: every store and service.

### AppNavigator
`src/navigation/AppNavigator.tsx`. A native stack with the routes Home, Settings, Timetable and EditActivity. It maps theme colours into the React Navigation theme. Depends on: screens, `useTheme`.

## Screens

### HomeScreen
`src/screens/HomeScreen.tsx`. The dashboard: header (day, date, clock, settings button), `CurrentActivityCard`, `NextActivityCard`, `AlarmToggle`, permission banners, "Today's timetable · completed/total" with a `TimelineItem` list, and `HomeBannerAd`. Ticks with `useNow(checkForegroundBell)`. Depends on: `useSchedule`, `useSettingsStore`, `useAlarmStore`, `notificationService`.

### TimetableScreen
`src/screens/TimetableScreen.tsx`. A numbered list of activities. Tap to edit, long-press or tap the cross to delete, "Add" in the header, and restore defaults. Depends on: `useTimetableStore`, `Card`.

### EditActivityScreen
`src/screens/EditActivityScreen.tsx`. A modal form (name, start and end time pickers at 5-minute steps). Validates, then upserts or deletes. New ids look like `act-<base36 time>-<rand>`. Depends on: `useTimetableStore`, `validateActivity`, the DateTimePicker library.

### SettingsScreen
`src/screens/SettingsScreen.tsx`. Sections for Alarms, Bell sound, Volume, Test bell, Notifications, Timetable, Home screen widget, Appearance, theme segment and "Reschedule all bells". Shows an interstitial on each visit. Depends on: `useSettingsStore`, `useAlarmStore`, `useTimetableStore`, `notificationService`, `bellService`, `widgetService`, `adsService`.

## Reusable UI Components

### Card
`src/components/Card.tsx`. A themed surface (padding 16, radius `lg`, hairline border, light shadow). Props: `children`, `style?`.

### SectionHeader
`src/components/SectionHeader.tsx`. An uppercase muted title with an optional `right` node. Props: `title`, `right?`.

### TimelineItem
`src/components/TimelineItem.tsx`. A timeline row (time, dot and rail, card) styled by `status`; "Done" items get a check and strikethrough. Props: `activity`, `status`, `progress?`, `isFirst`, `isLast`, `onPress?`.

### ProgressBar
`src/components/ProgressBar.tsx`. A horizontal bar. Props: `progress (0..1)`, `color`, `track`, `height?`.

### CurrentActivityCard
`src/components/CurrentActivityCard.tsx`. The hero card with NOW / FREE TIME / NO ACTIVITIES, a countdown and progress.

### NextActivityCard
`src/components/NextActivityCard.tsx`. The "UP NEXT" card. Renders nothing when there is no next activity.

### AlarmToggle
`src/components/AlarmToggle.tsx`. A large animated switch. Props: `value`, `onChange`, `title?`, `subtitle?`.

### AlarmModal
`src/components/AlarmModal.tsx`. The in-app alarm with a swinging bell, "Got it" and "Dismiss". Reads `useAlarmStore.activeAlarm`.

### PermissionBanner
`src/components/PermissionBanner.tsx`. A warning banner with an action. Props: `message`, `actionLabel`, `onPress`.

### SettingRow
`src/components/SettingRow.tsx`. A settings row with a switch, a chevron or a custom `right` node.

### StepSlider
`src/components/StepSlider.tsx`. A stepped slider with -/+ buttons, written in pure JS with a PanResponder.

### HomeBannerAd
`src/components/HomeBannerAd.tsx`. An anchored adaptive AdMob banner. Renders nothing until ads are ready or when loading fails.

### ErrorBoundary
`src/components/ErrorBoundary.tsx`. A class component that shows a recovery screen with "Try again" and "Restore default timetable".

### ThemeProvider
`src/theme/ThemeContext.tsx`. Builds the theme from the settings (theme preference, accent) and the system colour scheme. Read with `useTheme()`.

## State Stores

### useTimetableStore
`src/store/useTimetableStore.ts`. The persisted activity list. It is the source of truth for "tasks".

### useSettingsStore
`src/store/useSettingsStore.ts`. Persisted alarm and appearance settings.

### useAlarmStore
`src/store/useAlarmStore.ts`. Runtime alarm state, kept in memory only.

## Hooks

### useNow
`src/hooks/useNow.ts`. A foreground clock that ticks once per second.

### useSchedule
`src/hooks/useSchedule.ts`. Memoised sorted activities plus the snapshot.

### useAlarmSync
`src/hooks/useAlarmSync.ts`. Reconciles OS notifications with the stores.

## Services

### notificationService
`src/services/notificationService.ts`. Notify-kit channels, permissions and trigger sync.

### alarmController
`src/services/alarmController.ts`. Foreground bell detection and notification event handling.

### bellService
`src/services/bellService.ts`. Sound and vibration playback through `react-native-sound`.

### widgetService
`src/services/widgetService.ts`. The JS bridge to the Android widget.

### adsService
`src/services/adsService.ts`. AdMob consent, initialisation and the interstitial.

## Pure Logic and Data

### schedule utils
`src/utils/schedule.ts`. Snapshot, bell events, validation, sanitisation and signature.

### time utils
`src/utils/time.ts`. Local-time maths and formatting.

### defaultTimetable
`src/data/defaultTimetable.ts`. The 13 default activities, `BELL_SOUNDS` and the volume curve.

### theme
`src/theme/theme.ts`. `ACCENTS` (10 colours) and `buildTheme`.

## Native (Android)

### DailyBellWidgetModule
`widget/DailyBellWidgetModule.kt`. The React Native bridge (`DailyBellWidget`), registered by `DailyBellWidgetPackage` in `MainApplication`.

### DailyBellWidgetProvider
`widget/DailyBellWidgetProvider.kt`. The AppWidgetProvider. Redraws at activity boundaries with AlarmManager and on time or zone changes.

### WidgetState
`widget/WidgetState.kt`. `WidgetStore`: parses the JSON and re-implements snapshot, `doneCount` and formatting in Kotlin.

### MainApplication / MainActivity
The Android React Native host. `MainApplication` adds `DailyBellWidgetPackage`.

## Native (iOS)

### AppDelegate
`ios/DailyBell/AppDelegate.swift`. Starts React Native with `RCTReactNativeFactory`. No custom native modules.
