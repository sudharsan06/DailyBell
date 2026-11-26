import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { DaySummary } from '../models/types';
import { useTheme } from '../theme/ThemeContext';

interface Props {
  /** Local midnight of the tile's date. */
  date: Date;
  summary: DaySummary;
  selected: boolean;
  onPress: () => void;
}

/** One day in the Weekly Summary row: weekday, day of month and done/total. */
export const DayTile = ({ date, summary, selected, onPress }: Props) => {
  const t = useTheme();
  const weekday = date.toLocaleDateString(undefined, { weekday: 'short' });
  const fullDate = date.toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  const result = summary.hasData ? `${summary.done}/${summary.total}` : '–';
  const a11yResult = summary.hasData
    ? `${summary.done} of ${summary.total} done`
    : 'no data';

  const fg = selected ? t.colors.onPrimary : t.colors.text;
  const muted = selected ? t.colors.onPrimary : t.colors.textMuted;

  return (
    <Pressable
      testID={`day-tile-${summary.dateKey}`}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${fullDate}, ${a11yResult}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.tile,
        {
          backgroundColor: selected ? t.colors.primary : t.colors.surface,
          borderColor: selected ? t.colors.primary : t.colors.border,
          borderRadius: t.radius.md,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <Text style={[styles.weekday, { color: muted }]} numberOfLines={1}>
        {weekday}
      </Text>
      <Text style={[styles.day, { color: fg }]}>{date.getDate()}</Text>
      <Text style={[styles.result, { color: muted }]} numberOfLines={1}>
        {result}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    marginHorizontal: 2,
    borderWidth: StyleSheet.hairlineWidth,
  },
  weekday: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  day: { fontSize: 18, fontWeight: '800', marginVertical: 2 },
  result: { fontSize: 11, fontWeight: '600', fontVariant: ['tabular-nums'] },
});
