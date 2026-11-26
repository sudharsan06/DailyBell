# Build Instructions: Weekly Summary Screen

## Dependencies

- Node.js 22.11 or later (`package.json` `engines`).
- Install with `npm install`. This change adds no new packages. It uses AsyncStorage, Zustand, React Navigation and `react-test-renderer`, which are already installed.
- Native builds need the usual React Native toolchains: the Android SDK and a JDK for Android, and Xcode with CocoaPods for iOS. This change touches no native code.

## Environment Setup

- No new environment variables, configuration files or local services.
- On first launch after the update, the app creates a new AsyncStorage key, `dailybell.history.v1`. Nothing needs migrating: the history starts empty.

## Build and Verification Commands

Run these from the project root, in this order:

| # | Command | What it checks |
|---|---|---|
| 1 | `npx tsc --noEmit` | TypeScript compiles with no errors |
| 2 | `npx eslint .` | No lint errors. Four warnings already exist in `Card.tsx`, `EditActivityScreen.tsx` and `TimetableScreen.tsx`; this change does not touch those files |
| 3 | `npx jest` | Full Jest suite: the existing tests plus this change's tests |
| 4 | `npx react-native bundle --platform android --dev false --entry-file index.js --bundle-output <output path>/index.android.bundle --assets-dest <output path>/assets` | The production JavaScript bundle builds and every import resolves |
| 5 | `npm run android` or `npm run ios` | Installs on a device or emulator for the manual checks in `build-and-test-summary.md` |

## Troubleshooting

- **Windows: `Failed to get the SHA-1 for … node_modules\metro-runtime\…`, with a doubled path such as `p:\P:\…`.** This is a Metro problem when the shell's current folder uses a lowercase drive letter. Run the bundle command from a shell whose path starts with an uppercase drive letter, for example PowerShell after `Set-Location 'P:\RN_Projects\DailyBell\DailyBell'`. It happened during this run in Git Bash and was resolved this way. It is not caused by the app's code.
- **Jest: "The module factory of `jest.mock()` is not allowed to reference any out-of-scope variables".** A variable used inside a `jest.mock` factory must have a name starting with `mock`, such as `mockNow`.
- **Weekly summary shows "No data" for every past day after installing.** This is expected. The history starts on the first day the updated app is opened.
