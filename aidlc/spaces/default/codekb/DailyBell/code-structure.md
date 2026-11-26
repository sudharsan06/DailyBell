# Code Structure - DailyBell

## Layout

```
App.tsx, index.js            Root component; registration + background notification handler
src/
  models/types.ts            Domain types
  data/defaultTimetable.ts   Default timetable, bell catalogue, volume curve
  utils/                     Pure logic (schedule.ts, time.ts)
  store/                     Zustand stores + AsyncStorage adapter
  services/                  Side-effect wrappers (notifications, bell, widget, ads, alarm controller)
  hooks/                     useNow, useSchedule, useAlarmSync
  navigation/                Native stack navigator + param list
  screens/                   Home, Settings, Timetable, EditActivity
  components/                Reusable presentational components
  theme/                     Theme builder + context
__tests__/                   Jest unit tests (pure logic)
android/app/src/main/java/com/dreamcreators/dailybell/   MainActivity, MainApplication, widget/
ios/DailyBell/               AppDelegate.swift, Info.plist, sounds, assets
scripts/                     Asset generators (bells, icons, store graphics)
assets/, store-assets/       Brand SVGs, source WAVs, Play Store graphics
```

## File Classification
| Category | Files |
|---|---|
| Model/Entity | `src/models/types.ts`; `src/navigation/types.ts` (route params) |
| Configuration / seed data | `src/data/defaultTimetable.ts`, `app.json`, `babel.config.js`, `metro.config.js`, `tsconfig.json`, `jest.config.js`, `.eslintrc.js`, `.prettierrc.js` |
| Repository/DAO (state + persistence) | `src/store/storage.ts`, `useTimetableStore.ts`, `useSettingsStore.ts`, `useAlarmStore.ts` (in memory) |
| Service/UseCase | `src/services/notificationService.ts`, `alarmController.ts`, `bellService.ts`, `widgetService.ts`, `adsService.ts` |
| Utility/Helper | `src/utils/schedule.ts`, `src/utils/time.ts`, `src/theme/theme.ts` |
| Controller (screens + routing) | `src/navigation/AppNavigator.tsx`, `src/screens/*.tsx` |
| UI components | `src/components/*.tsx`, `src/theme/ThemeContext.tsx` |
| Hooks | `src/hooks/useNow.ts`, `useSchedule.ts`, `useAlarmSync.ts` |
| Native | Kotlin `MainActivity.kt`, `MainApplication.kt`, `widget/*.kt`; Swift `AppDelegate.swift` |
| Test | `__tests__/schedule.test.ts`, `__tests__/edgeCases.test.ts` |
| Static/Asset | `assets/`, `android/app/src/main/res/`, `ios/DailyBell/Sounds/`, `store-assets/` |
| Tooling scripts | `scripts/generate-bells.py`, `generate-icons.js`, `generate-store-assets.js` |

## Code Patterns
- **Named exports, function components** (`export const HomeScreen = (...) =>`). The one class component is `ErrorBoundary`.
- **Screen typing**: `type Props = NativeStackScreenProps<RootStackParamList, '<Route>'>`. Navigation goes through `navigation.navigate('<Route>', params)`.
- **Header buttons** are set in `useLayoutEffect` with `navigation.setOptions`. `EditActivityScreen` routes the button handlers through refs so the options are set only once.
- **Styling**: `StyleSheet.create` for static styles, plus inline colours from `const t = useTheme()` (`t.colors.*`). Content is capped at `maxWidth: 720` and centred.
- **Store selectors**: `useStore(s => s.field)` per field. Imperative access goes through `useStore.getState()` in services.
- **Persisted store recipe**: `persist(..., { name, storage: persistStorage, partialize, version?, migrate?, merge (validate), onRehydrateStorage -> set hydrated })`.
- **Services** are plain object literals with async methods. Errors are swallowed with `.catch(() => undefined)` or logged with `console.warn('[DailyBell] ...')`.
- **Pure logic** takes `now: Date` as a parameter so it can be tested (see `__tests__`).
- **Time model**: `MinuteOfDay` numbers (0-1440) in device local time. There are no Date objects in the persisted data.
- **Formatting**: Prettier, with single quotes, trailing commas and `arrowParens: avoid`.
