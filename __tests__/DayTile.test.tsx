import React from 'react';
import { StyleSheet, Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { DayTile } from '../src/components/DayTile';
import { DaySummary } from '../src/models/types';

// Return a fixed theme so the test does not load the persisted settings store.
// `mockDark` lets one test switch the fixed theme to dark mode.
let mockDark = false;
jest.mock('../src/theme/ThemeContext', () => {
  const { buildTheme } = jest.requireActual('../src/theme/theme');
  return { useTheme: () => buildTheme('indigo', mockDark) };
});

const DATE = new Date(2026, 10, 24); // Tuesday 24 November 2026

const withData: DaySummary = {
  dateKey: '2026-11-24',
  hasData: true,
  done: 5,
  total: 13,
  items: [],
};
const noData: DaySummary = {
  dateKey: '2026-11-24',
  hasData: false,
  done: 0,
  total: 0,
  items: [],
};

const render = (summary: DaySummary, selected = false, onPress = jest.fn()) => {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(
      <DayTile
        date={DATE}
        summary={summary}
        selected={selected}
        onPress={onPress}
      />,
    );
  });
  const tile = renderer.root.findByProps({ testID: 'day-tile-2026-11-24' });
  const texts = renderer.root.findAllByType(Text).map(n => n.props.children);
  return { tile, texts };
};

describe('DayTile', () => {
  it('shows done/total, day of month and a "N of M done" label', () => {
    const { tile, texts } = render(withData);
    expect(texts).toContain('5/13');
    expect(texts).toContain(24);
    expect(tile.props.accessibilityRole).toBe('button');
    expect(tile.props.accessibilityLabel).toMatch(/24/);
    expect(tile.props.accessibilityLabel).toMatch(/, 5 of 13 done$/);
  });

  it('shows the no-data mark and a "no data" label without a record', () => {
    const { tile, texts } = render(noData);
    expect(texts).toContain('–');
    expect(texts).not.toContain('0/0');
    expect(tile.props.accessibilityLabel).toMatch(/, no data$/);
  });

  it('calls onPress when tapped and reports the selected state', () => {
    const onPress = jest.fn();
    const selected = render(withData, true, onPress);
    expect(selected.tile.props.accessibilityState).toEqual({ selected: true });
    ReactTestRenderer.act(() => {
      selected.tile.props.onPress();
    });
    expect(onPress).toHaveBeenCalledTimes(1);

    const unselected = render(withData, false);
    expect(unselected.tile.props.accessibilityState).toEqual({
      selected: false,
    });
  });

  it('takes its colours from the light and dark theme tokens', () => {
    const { buildTheme } = jest.requireActual('../src/theme/theme');
    const colorsOf = (selected: boolean) => {
      const { tile } = render(withData, selected);
      return StyleSheet.flatten(tile.props.style({ pressed: false }));
    };
    try {
      for (const dark of [false, true]) {
        mockDark = dark;
        const c = buildTheme('indigo', dark).colors;
        expect(colorsOf(true).backgroundColor).toBe(c.primary);
        expect(colorsOf(false).backgroundColor).toBe(c.surface);
        expect(colorsOf(false).borderColor).toBe(c.border);
      }
      expect(buildTheme('indigo', true).colors.surface).not.toBe(
        buildTheme('indigo', false).colors.surface,
      );
    } finally {
      mockDark = false;
    }
  });
});
