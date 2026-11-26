import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card } from '../components/Card';
import { DayTile } from '../components/DayTile';
import { ProgressBar } from '../components/ProgressBar';
import { SectionHeader } from '../components/SectionHeader';
import { useNow } from '../hooks/useNow';
import { DateKey, DaySummary } from '../models/types';
import { RootStackParamList } from '../navigation/types';
import { useHistoryStore } from '../store/useHistoryStore';
import { useTheme } from '../theme/ThemeContext';
import { historyDateKey, lastNDays, summarizeDay } from '../utils/history';
import { formatRange } from '../utils/time';

type Props = NativeStackScreenProps<RootStackParamList, 'WeeklySummary'>;

/** The last 7 days as tiles, with the selected day's summary underneath. */
export const WeeklySummaryScreen = (_props: Props) => {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const now = useNow();
  const records = useHistoryStore(s => s.records);
  const [selectedKey, setSelectedKey] = useState<DateKey>(() =>
    historyDateKey(now),
  );

  const days = useMemo(
    () =>
      lastNDays(now, 7).map(date => {
        const key = historyDateKey(date);
        return { date, summary: summarizeDay(key, records, now) };
      }),
    [now, records],
  );

  // If the selected date scrolls out of the 7-day window (e.g. past midnight),
  // fall back to today, which is always the last tile.
  const selected =
    days.find(d => d.summary.dateKey === selectedKey) ?? days[days.length - 1];

  const select = (key: DateKey) => {
    if (key !== selected.summary.dateKey) setSelectedKey(key);
  };

  return (
    <ScrollView
      style={{ backgroundColor: t.colors.background }}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + 32 },
      ]}
    >
      <View style={styles.tiles}>
        {days.map(d => (
          <DayTile
            key={d.summary.dateKey}
            date={d.date}
            summary={d.summary}
            selected={d.summary.dateKey === selected.summary.dateKey}
            onPress={() => select(d.summary.dateKey)}
          />
        ))}
      </View>
      <Text style={[styles.note, { color: t.colors.textFaint }]}>
        History starts from the day you first open DailyBell after this update.
      </Text>

      <SectionHeader title="Day summary" />
      <DaySummaryCard date={selected.date} summary={selected.summary} />
    </ScrollView>
  );
};

const DaySummaryCard = ({
  date,
  summary,
}: {
  date: Date;
  summary: DaySummary;
}) => {
  const t = useTheme();
  const c = t.colors;
  const fullDate = date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  let body: React.ReactNode;
  if (!summary.hasData) {
    body = (
      <Text style={[styles.empty, { color: c.textMuted }]}>
        No data for this day
      </Text>
    );
  } else if (summary.total === 0) {
    body = (
      <Text style={[styles.empty, { color: c.textMuted }]}>
        No activities scheduled
      </Text>
    );
  } else {
    body = (
      <>
        <Text style={[styles.count, { color: c.text }]}>
          {`${summary.done} of ${summary.total} done`}
        </Text>
        <View style={styles.bar}>
          <ProgressBar
            progress={summary.done / summary.total}
            color={c.success}
            track={c.border}
          />
        </View>
        {summary.items.map(({ activity, done }) => (
          <View
            key={activity.id}
            testID={`day-summary-item-${activity.id}`}
            accessible
            accessibilityLabel={`${activity.name}, ${formatRange(
              activity.startMinutes,
              activity.endMinutes,
            )}, ${done ? 'done' : 'not done'}`}
            style={[styles.item, { borderTopColor: c.border }]}
          >
            <View
              style={[
                styles.mark,
                done
                  ? { backgroundColor: c.success, borderColor: c.success }
                  : { borderColor: c.border },
              ]}
            >
              {done && <Text style={styles.check}>✓</Text>}
            </View>
            <View style={styles.itemText}>
              <Text
                style={[styles.itemName, { color: c.text }]}
                numberOfLines={2}
              >
                {activity.name}
              </Text>
              <Text style={[styles.itemTime, { color: c.textMuted }]}>
                {formatRange(activity.startMinutes, activity.endMinutes)}
              </Text>
            </View>
            <Text
              style={[
                styles.itemStatus,
                { color: done ? c.success : c.textFaint },
              ]}
            >
              {done ? 'Done' : 'Not done'}
            </Text>
          </View>
        ))}
      </>
    );
  }

  return (
    <Card>
      <Text style={[styles.date, { color: c.primary }]}>{fullDate}</Text>
      {body}
    </Card>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    paddingTop: 12,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  tiles: { flexDirection: 'row', marginHorizontal: -2 },
  note: { fontSize: 12, marginTop: 8, paddingHorizontal: 4 },
  date: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  count: { fontSize: 22, fontWeight: '800', marginTop: 6 },
  bar: { marginTop: 10, marginBottom: 6 },
  empty: { fontSize: 15, marginTop: 10 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  mark: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  check: { color: '#fff', fontSize: 10, fontWeight: '900', lineHeight: 12 },
  itemText: { flex: 1, marginRight: 8 },
  itemName: { fontSize: 15, fontWeight: '600' },
  itemTime: { fontSize: 12, marginTop: 2 },
  itemStatus: { fontSize: 12, fontWeight: '700' },
});
