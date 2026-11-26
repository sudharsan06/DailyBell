# Technology Stack - DailyBell

Versions are the resolved versions in `package-lock.json` (the ranges are in `package.json`).

## Languages
| Language | Where | Version |
|---|---|---|
| TypeScript | `App.tsx`, `src/`, `__tests__/` | 6.0.3 (`@react-native/typescript-config` base) |
| JavaScript | `index.js`, config files, `scripts/*.js` | Node >= 22.11.0 (`engines`) |
| Kotlin | Android app + widget | 2.2.0 (`android/build.gradle`) |
| Swift | iOS `AppDelegate.swift` | Xcode 26+ (README) |
| Python | `scripts/generate-bells.py` (standard library only) | python3 |

## Frameworks and Runtime Libraries
| Library | Version | Purpose |
|---|---|---|
| react-native | 0.87.1 | App framework (New Architecture) |
| react | 19.2.3 | UI |
| @react-navigation/native | 7.5.1 | Navigation container and theme |
| @react-navigation/native-stack | 7.21.0 | Stack navigator (the only navigator used) |
| react-native-screens | 4.30.1 | Native screen primitives |
| react-native-safe-area-context | 5.11.1 | Safe-area insets |
| zustand | 5.1.0 | State stores + `persist` middleware |
| @react-native-async-storage/async-storage | 3.1.1 | Key-value persistence |
| react-native-notify-kit | 10.10.0 | Local scheduled notifications (Notifee fork) |
| react-native-sound | 0.13.0 | Foreground bell audio |
| react-native-google-mobile-ads | 17.4.0 | AdMob banner and interstitial, UMP consent |
| @react-native-community/datetimepicker | 9.3.0 | Time picker |
| @react-native/new-app-screen | 0.87.1 | Template dependency (no import found in `src/`) |

There is no date library (such as date-fns or dayjs) and no list virtualisation (screens use `ScrollView` + `map`). No chart library.

## Development and Tooling
| Tool | Version | Config |
|---|---|---|
| Jest | 29.7.0 | `jest.config.js` (preset `@react-native/jest-preset`) |
| ESLint | 8.57.1 | `.eslintrc.js` (extends `@react-native`) |
| Prettier | 2.8.8 | `.prettierrc.js` |
| Babel | ^7.25 | `babel.config.js` (`module:@react-native/babel-preset`) |
| Metro | `@react-native/metro-config` 0.87.1 | `metro.config.js` (defaults) |
| React Native CLI | 20.2.0 | android/ios platforms |
| react-test-renderer | 19.2.3 | Installed, but no test uses it |

## Platform Targets
- **Android**: compileSdk 37, targetSdk 36, minSdk 24, NDK 27.1.12297006, JDK 17, `applicationId com.dreamcreators.dailybell`, versionCode 1 / versionName 1.0.
- **iOS**: CocoaPods (`ios/Podfile`, `min_ios_version_supported`), iOS 15.1+ (README).
