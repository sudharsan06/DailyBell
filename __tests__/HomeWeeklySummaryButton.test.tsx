import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { HomeScreen } from '../src/screens/HomeScreen';

// In-memory AsyncStorage so the persisted stores can load in Node.
jest.mock('@react-native-async-storage/async-storage', () => {
  const data = new Map<string, string>();
  return {
    __esModule: true,
    default: {
      getItem: jest.fn((key: string) =>
        Promise.resolve(data.has(key) ? data.get(key)! : null),
      ),
      setItem: jest.fn((key: string, value: string) => {
        data.set(key, value);
        return Promise.resolve();
      }),
      removeItem: jest.fn((key: string) => {
        data.delete(key);
        return Promise.resolve();
      }),
    },
  };
});

// Native-backed services and the ad banner are not part of this check.
jest.mock('../src/services/alarmController', () => ({
  checkForegroundBell: jest.fn(),
}));
jest.mock('../src/services/notificationService', () => ({
  notificationService: {
    requestPermission: jest.fn(),
    openSettings: jest.fn(),
    openExactAlarmSettings: jest.fn(),
  },
}));
jest.mock('../src/components/HomeBannerAd', () => ({
  HomeBannerAd: () => null,
}));

jest.mock('../src/theme/ThemeContext', () => {
  const { buildTheme } = jest.requireActual('../src/theme/theme');
  const theme = buildTheme('indigo', false);
  return { useTheme: () => theme };
});

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const mockNow = new Date(2026, 10, 26, 10, 0, 0);
jest.mock('../src/hooks/useNow', () => ({
  useNow: () => mockNow,
}));

const renderHome = () => {
  const navigation = { navigate: jest.fn() };
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(
      <HomeScreen {...({ navigation, route: {} } as any)} />,
    );
  });
  return { renderer, navigation };
};

describe('Home weekly summary button', () => {
  it('is in the header and opens the WeeklySummary route', () => {
    const { renderer, navigation } = renderHome();
    const button = renderer.root.findByProps({
      testID: 'open-weekly-summary',
    });
    expect(button.props.accessibilityLabel).toBe('Open weekly summary');
    expect(button.props.accessibilityRole).toBe('button');

    ReactTestRenderer.act(() => {
      button.props.onPress();
    });
    expect(navigation.navigate).toHaveBeenCalledWith('WeeklySummary');
    ReactTestRenderer.act(() => renderer.unmount());
  });

  it('keeps the existing settings button working', () => {
    const { renderer, navigation } = renderHome();
    const settings = renderer.root.findByProps({
      accessibilityLabel: 'Open settings',
    });
    ReactTestRenderer.act(() => {
      settings.props.onPress();
    });
    expect(navigation.navigate).toHaveBeenCalledWith('Settings');
    expect(navigation.navigate).not.toHaveBeenCalledWith('WeeklySummary');
    ReactTestRenderer.act(() => renderer.unmount());
  });
});
