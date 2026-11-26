# Dependencies - DailyBell

## External Dependencies
The library list with versions is in `technology-stack.md`. This table shows where each runtime library is used.

| Library | Imported by |
|---|---|
| @react-navigation/native, native-stack | `AppNavigator.tsx`, all screens (`NativeStackScreenProps`) |
| zustand (+ `zustand/middleware`) | `src/store/*`, `adsService.ts` |
| @react-native-async-storage/async-storage | `src/store/storage.ts` only |
| react-native-notify-kit | `notificationService.ts`, `alarmController.ts`, `index.js` |
| react-native-sound | `bellService.ts` |
| react-native-google-mobile-ads | `adsService.ts`, `HomeBannerAd.tsx` |
| @react-native-community/datetimepicker | `EditActivityScreen.tsx` |
| react-native-safe-area-context | `App.tsx`, `HomeScreen.tsx`, `HomeBannerAd.tsx` |

Native, not on npm: the app-local Kotlin module `DailyBellWidget`, registered by hand in `MainApplication.kt`. The asset scripts need `sharp`, which is not declared in `package.json`; it is installed by hand (script headers).

## Internal Module Dependencies (adjacency)

```
App.tsx            -> components/{AlarmModal,ErrorBoundary}, hooks/useAlarmSync, navigation/AppNavigator,
                      services/{alarmController,adsService,bellService,notificationService,widgetService},
                      store/{useAlarmStore,useSettingsStore,useTimetableStore}, theme/{theme,ThemeContext}
index.js           -> App, services/alarmController
navigation/*       -> screens/*, theme/ThemeContext
screens/Home       -> components/*, hooks/{useNow,useSchedule}, services/{alarmController,notificationService},
                      store/{useAlarmStore,useSettingsStore}, utils/time
screens/Timetable  -> components/Card, store/useTimetableStore, utils/time
screens/EditActivity -> components/Card, store/useTimetableStore, utils/{schedule,time}
screens/Settings   -> components/*, data/defaultTimetable, services/*, store/*, theme/*
hooks/useSchedule  -> store/useTimetableStore, utils/schedule
hooks/useAlarmSync -> services/notificationService, store/*, utils/{schedule,time}
services/alarmController -> services/{bellService,notificationService}, store/*, utils/{schedule,time}
services/notificationService -> data/defaultTimetable, store/useAlarmStore (type), theme/theme, utils/{schedule,time}
services/bellService -> data/defaultTimetable
store/useTimetableStore -> data/defaultTimetable, utils/schedule, store/storage
store/useSettingsStore  -> data/defaultTimetable, theme/theme, store/storage
components/*       -> theme/ThemeContext, utils/time, models/types (ErrorBoundary -> store/useTimetableStore)
theme/ThemeContext -> store/useSettingsStore, theme/theme
utils/schedule     -> models/types, utils/time
```

## Observations
- **No circular imports** between modules. `notificationService` imports only the `PermissionState` type from `useAlarmStore`, and the store does not import the service.
- **Cross-language coupling**: the JSON contract of `widgetService.update` must match the parser in `WidgetState.kt`. The meaning of "done" and "current" is implemented twice, in `utils/schedule.ts` and `WidgetState.kt`.
- **Hub modules**: `useTimetableStore` and `utils/schedule` are imported by most layers. Changes to the `Activity` shape spread to the notifications, the widget payload, `sanitizeActivities` and the tests.
