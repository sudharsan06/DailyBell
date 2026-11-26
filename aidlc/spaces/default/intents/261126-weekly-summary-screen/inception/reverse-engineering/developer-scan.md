# Developer Code Scan - DailyBell

## Developer Code Scan Results

### Scan Coverage
- **Analyzed deeply**:
  - `App.tsx`
  - `index.js`
  - `package.json`, `package-lock.json` (resolved versions of direct dependencies only)
  - `src/models/`
  - `src/data/`
  - `src/store/`
  - `src/utils/`
  - `src/hooks/`
  - `src/services/`
  - `src/navigation/`
  - `src/screens/`
  - `src/components/` (all files; `StepSlider.tsx` read for its interface only)
  - `src/theme/`
  - `__tests__/`
  - `android/app/src/main/java/com/dreamcreators/dailybell/` (Kotlin app + widget native module)
  - `android/app/src/main/AndroidManifest.xml`
  - `ios/DailyBell/AppDelegate.swift`, `ios/Podfile`
  - Root configs: `.eslintrc.js`, `.prettierrc.js`, `jest.config.js`, `babel.config.js`, `metro.config.js`, `tsconfig.json`, `app.json`, `.gitignore`, `README.md`
- **Skimmed only**:
  - `android/app/build.gradle`, `android/build.gradle` (SDK/version lines only), `android/settings.gradle`, `android/gradle.properties`
  - `android/app/src/main/res/` (layouts, drawables, raw bell WAVs; names only)
  - `ios/DailyBell.xcodeproj/`, `ios/DailyBell/Info.plist`, `ios/DailyBell/Sounds/`, `ios/DailyBell/Images.xcassets/`
  - `scripts/` (header comments only: `generate-bells.py`, `generate-icons.js`, `generate-store-assets.js`)
  - `assets/` (brand SVGs and sound WAVs; names only)
  - `store-assets/` (binary Play Store assets; names only)
  - `Gemfile`, `.bundle/config`, `.watchmanconfig`
- **Left out**:
  - `node_modules/` (dependencies)
  - `ios/Pods/` (dependencies; gitignored)
  - `android/build/`, `android/app/build/`, `ios/build/` (build outputs; gitignored)
  - `android/.gradle/` (tool cache; gitignored)
  - `.vscode/` (IDE settings)
  - `.claude/`, `aidlc/`, `.mcp.json`, `aidlc.settings*.json`, AI-DLC block of `.gitignore` (AI-DLC install)

### Packages Found
- `DailyBell` - mobile app (single package, no workspaces) - TypeScript (React Native) + Kotlin (Android widget) + Swift (iOS entry) - personal daily timetable with bell reminders

### Build System
- **Type**: npm + Metro bundler (JS); Gradle (Android, Kotlin 2.2.0, compileSdk 37, targetSdk 36, minSdk 24); CocoaPods + Xcode (iOS)
- **Config Files**: `package.json`, `babel.config.js`, `metro.config.js`, `tsconfig.json`, `android/build.gradle`, `android/app/build.gradle`, `ios/Podfile`
- **Build Dependencies**: JS bundle -> Android `MainApplication` (autolinked packages + app-local `DailyBellWidgetPackage`); JS bundle -> iOS `AppDelegate` (`RCTReactNativeFactory`)

### APIs Discovered
- No HTTP/REST/GraphQL endpoints (no backend; README "Out of scope": login, backend, cloud sync)
- Native module `DailyBellWidget` (Android only) - `DailyBellWidgetModule.kt` - 3 methods (`setData`, `getStatus`, `requestPin`)
- Local persistence via AsyncStorage through Zustand `persist` - `src/store/` - 2 persisted keys (`dailybell.timetable.v1`, `dailybell.settings.v1`)
- Local notifications via `react-native-notify-kit` - `src/services/notificationService.ts`, `alarmController.ts`
- Internal service objects: `notificationService`, `bellService`, `widgetService`, `adsService` exports; hooks `useNow`, `useSchedule`, `useAlarmSync`

### Frameworks & Libraries
- react-native - 0.87.1 - app framework (New Architecture)
- react - 19.2.3 - UI
- @react-navigation/native - 7.5.1, @react-navigation/native-stack - 7.21.0 - navigation (single native stack)
- zustand - 5.1.0 - state stores with `persist` middleware
- @react-native-async-storage/async-storage - 3.1.1 - persistence backend
- react-native-notify-kit - 10.10.0 - scheduled local notifications (Notifee fork)
- react-native-sound - 0.13.0 - foreground bell playback
- react-native-google-mobile-ads - 17.4.0 - AdMob banner/interstitial + UMP consent
- @react-native-community/datetimepicker - 9.3.0 - time pickers
- react-native-screens - 4.30.1, react-native-safe-area-context - 5.11.1

### Test Coverage
- **Test Directories**: `__tests__/` (`schedule.test.ts`, `edgeCases.test.ts`)
- **Test Frameworks**: Jest 29.7.0 with `@react-native/jest-preset`
- **Coverage Config**: absent (no `collectCoverage`/threshold in `jest.config.js`); tests cover pure logic in `src/utils/` only; no component, store or service tests

### Code Quality Indicators
- **Linting**: ESLint 8.57.1 extending `@react-native` (`.eslintrc.js`); Prettier 2.8.8 (`.prettierrc.js`: single quotes, trailing commas, avoid arrow parens)
- **CI/CD**: none found (no `.github/`, no pipeline files)
- **Documentation**: `README.md` is thorough (features, structure, platform limits); good doc comments on services and utils

### Technical Debt Signals
- 2 TODOs: iOS AdMob banner/interstitial units missing (`src/services/adsService.ts:17`, `:27`)
- `app.json` iOS AdMob app id is Google's sample id (`ca-app-pub-3940256099942544~...`)
- 1 suppressed lint rule: `react-hooks/exhaustive-deps` in `src/hooks/useNow.ts:36` (documented)
- Duplicated schedule logic: `src/utils/schedule.ts#getSnapshot` re-implemented in Kotlin `WidgetStore.snapshot` / `doneCount`
- `SettingsScreen.tsx` is 526 lines (many sections in one component)
- Scripts require `sharp`, which is not in `devDependencies` (documented in script headers)
- README structure lists only `schedule.test.ts` (out of date: `edgeCases.test.ts` exists)

## Handoff Summary
- **Intent-relevant finding**: The app has no task-completion history. "Tasks" are timetable `Activity` records (`id`, `name`, `startMinutes`, `endMinutes`; `src/models/types.ts:4-9`) that repeat identically every day. "Completed" is derived on the fly from the current clock by `getSnapshot().statusOf` (`src/utils/schedule.ts:110-114`: `endMinutes*60 <= nowSec`), not stored. The only persisted state is the activity list (`dailybell.timetable.v1`, `src/store/useTimetableStore.ts:36-38`, `partialize` keeps only `activities`) and settings. There are no completion timestamps, no per-date records, and no user "mark done" action. Handled-alarm keys (`${dateKey}:${eventId}`) exist only in memory (`src/store/useAlarmStore.ts`, capped at 51 entries, not persisted). Navigation is a single `@react-navigation/native-stack` with 4 routes (`src/navigation/AppNavigator.tsx`, `types.ts`); Home is the entry point and links to Settings/Timetable via header buttons.
- **Risks / follow-up**: A weekly summary needs a new decision upstream. Either (a) completion is derived (every activity whose end time has passed counts as done for past days, which uses only today's timetable and ignores edits made since), or (b) a new persisted daily history store is added (a new Zustand persisted key with a migration-safe `merge`, like the existing stores). The timetable is the same every day, so derived per-day data would look identical for each past day. Requirements must resolve this. New screens must be added to `RootStackParamList` and `AppNavigator`, use `useTheme()` tokens, and can reuse `Card`, `SectionHeader`, `TimelineItem`, `ProgressBar`. `dateKey()` in `src/utils/time.ts:63` gives unpadded `YYYY-M-D` keys (fine as ids, but they do not sort as strings).
