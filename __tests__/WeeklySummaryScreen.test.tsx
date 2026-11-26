import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { Activity } from '../src/models/types';
import { WeeklySummaryScreen } from '../src/screens/WeeklySummaryScreen';
import { useHistoryStore } from '../src/store/useHistoryStore';

// In-memory AsyncStorage so the persisted history store can load in Node.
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

// A fixed theme, so the test does not load the persisted settings store.
jest.mock('../src/theme/ThemeContext', () => {
  const { buildTheme } = jest.requireActual('../src/theme/theme');
  const theme = buildTheme('indigo', false);
  return { useTheme: () => theme };
});

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

// Thursday 26 November 2026, 10:00 local time.
const mockNow = new Date(2026, 10, 26, 10, 0, 0);
jest.mock('../src/hooks/useNow', () => ({
  useNow: () => mockNow,
}));

const act = (id: string, s: number, e: number): Activity => ({
  id,
  name: `Activity ${id}`,
  startMinutes: s,
  endMinutes: e,
});

// Today: 2 of 3 activities end at or before 10:00.
const TODAY = [act('a', 480, 540), act('b', 540, 600), act('c', 600, 660)];
// Three days ago (23 Nov): 2 activities, all done because the day is over.
const PAST = [act('p1', 480, 540), act('p2', 900, 960)];

let mounted: ReactTestRenderer.ReactTestRenderer | undefined;

const render = () => {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(
      <WeeklySummaryScreen {...({} as any)} />,
    );
  });
  mounted = renderer;
  return renderer;
};

afterEach(() => {
  ReactTestRenderer.act(() => mounted?.unmount());
  mounted = undefined;
});

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAllByType(Text).map(n => {
    const c = n.props.children;
    return Array.isArray(c) ? c.join('') : String(c);
  });

const tile = (r: ReactTestRenderer.ReactTestRenderer, key: string) =>
  r.root.findByProps({ testID: `day-tile-${key}` });

beforeEach(() => {
  useHistoryStore.setState({
    records: { '2026-11-26': TODAY, '2026-11-23': PAST },
    hydrated: true,
  });
});

describe('WeeklySummaryScreen', () => {
  it('shows 7 tiles for 20-26 November with today selected and its live summary', () => {
    const r = render();
    const keys = [20, 21, 22, 23, 24, 25, 26].map(d => `2026-11-${d}`);
    keys.forEach(k => expect(tile(r, k)).toBeTruthy());
    expect(r.root.findAll(n => /^day-tile-/.test(n.props.testID ?? '')).length)
      .toBeGreaterThanOrEqual(7);
    expect(tile(r, '2026-11-26').props.accessibilityState).toEqual({
      selected: true,
    });
    expect(texts(r)).toContain('2 of 3 done');
    expect(r.root.findByProps({ testID: 'day-summary-item-c' })).toBeTruthy();
  });

  it("tapping a past day shows that day's summary with every activity done", () => {
    const r = render();
    ReactTestRenderer.act(() => {
      tile(r, '2026-11-23').props.onPress();
    });
    expect(tile(r, '2026-11-23').props.accessibilityState).toEqual({
      selected: true,
    });
    expect(tile(r, '2026-11-26').props.accessibilityState).toEqual({
      selected: false,
    });
    expect(texts(r)).toContain('2 of 2 done');
    const item = r.root.findByProps({ testID: 'day-summary-item-p2' });
    expect(item.props.accessibilityLabel).toMatch(/, done$/);
  });

  it('a day without a record shows "No data for this day"', () => {
    const r = render();
    ReactTestRenderer.act(() => {
      tile(r, '2026-11-24').props.onPress();
    });
    expect(texts(r)).toContain('No data for this day');
    expect(texts(r)).not.toContain('2 of 3 done');
  });

  it('a record with no activities shows "No activities scheduled"', () => {
    useHistoryStore.setState({ records: { '2026-11-26': [] } });
    const r = render();
    expect(texts(r)).toContain('No activities scheduled');
  });
});
