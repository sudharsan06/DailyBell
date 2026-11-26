# Reverse Engineering Timestamp

## Run Record

- Date: 2026-11-26T14:17:53Z
- Commit: ca7b58d033ed9a990a87942174e7b81f2b3200e1
- Intent: weekly-summary-screen (express scope, Minimal depth)
- Kind: first full scan, with no existing store (NO_STORE)
- Deep coverage: all hand-written JS/TS (`App.tsx`, `index.js`, `src/`, `__tests__/`), Android Kotlin sources and manifest, the iOS `AppDelegate.swift` and `Podfile`, and the root configs and README. Native resources, Xcode project files, asset folders and generator scripts were skimmed only. Dependency, build-output and IDE folders, and the AI-DLC install, were left out unopened (see `developer-scan.md`).

## Scope of Analysis

```yaml
scope_version: 1
kind: full
intent: weekly-summary-screen
fingerprint: de41b329c344f071036c4817675bf4b8699c864a
analyzed:
  paths:
    - ./
  components:
    - App
    - AppNavigator
    - HomeScreen
    - TimetableScreen
    - EditActivityScreen
    - SettingsScreen
    - Card
    - SectionHeader
    - TimelineItem
    - ProgressBar
    - CurrentActivityCard
    - NextActivityCard
    - AlarmToggle
    - AlarmModal
    - PermissionBanner
    - SettingRow
    - StepSlider
    - HomeBannerAd
    - ErrorBoundary
    - ThemeProvider
    - useTimetableStore
    - useSettingsStore
    - useAlarmStore
    - useNow
    - useSchedule
    - useAlarmSync
    - notificationService
    - alarmController
    - bellService
    - widgetService
    - adsService
    - schedule utils
    - time utils
    - defaultTimetable
    - theme
    - DailyBellWidgetModule
    - DailyBellWidgetProvider
    - WidgetState
    - MainApplication / MainActivity
    - AppDelegate
shallow:
  paths:
    - android/app/src/main/res/
    - android/app/build.gradle
    - android/build.gradle
    - android/settings.gradle
    - android/gradle.properties
    - ios/DailyBell.xcodeproj/
    - ios/DailyBell/Info.plist
    - ios/DailyBell/Sounds/
    - ios/DailyBell/Images.xcassets/
    - scripts/
    - assets/
    - store-assets/
```
