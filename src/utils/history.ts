import {
  Activity,
  DateKey,
  DaySummary,
  HistoryRecords,
} from '../models/types';
import { getSnapshot, sanitizeActivities, sortActivities } from './schedule';

const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const pad2 = (n: number) => n.toString().padStart(2, '0');

/**
 * Zero-padded local calendar date `YYYY-MM-DD` for `d` (e.g. 9 Mar 2026 →
 * `2026-03-09`). Unlike `dateKey()` in `time.ts`, these keys sort as text.
 */
export const historyDateKey = (d: Date): DateKey =>
  `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;

/**
 * Local midnights for the last `n` days ending today, oldest first. Built with
 * `setDate` so month ends and daylight-saving changes stay correct.
 */
export const lastNDays = (now: Date, n = 7): Date[] => {
  const days: Date[] = [];
  for (let offset = n - 1; offset >= 0; offset--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    d.setDate(d.getDate() - offset);
    days.push(d);
  }
  return days;
};

/** Plain, start-time-sorted copy of activities holding only the stored fields. */
const toDayRecord = (activities: Activity[]): Activity[] =>
  sortActivities(activities).map(a => ({
    id: a.id,
    name: a.name,
    startMinutes: a.startMinutes,
    endMinutes: a.endMinutes,
  }));

/** True when two day records hold the same activities (order-insensitive). */
export const sameDayRecord = (
  a: Activity[] | undefined,
  b: Activity[],
): boolean => {
  if (!a || a.length !== b.length) return false;
  const left = toDayRecord(a);
  const right = toDayRecord(b);
  return left.every(
    (x, i) =>
      x.id === right[i].id &&
      x.name === right[i].name &&
      x.startMinutes === right[i].startMinutes &&
      x.endMinutes === right[i].endMinutes,
  );
};

/**
 * Returns a new history where only `key`'s record is replaced by a sorted copy
 * of `activities`. Every other date stays exactly as it was.
 */
export const upsertDayRecord = (
  records: HistoryRecords,
  key: DateKey,
  activities: Activity[],
): HistoryRecords => ({ ...records, [key]: toDayRecord(activities) });

/**
 * Drops every record dated earlier than `now - maxAgeDays` (local dates), so
 * with the default of 30 at most 31 records (today plus 30 earlier) remain.
 */
export const pruneHistory = (
  records: HistoryRecords,
  now: Date,
  maxAgeDays = 30,
): HistoryRecords => {
  const cutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  cutoff.setDate(cutoff.getDate() - maxAgeDays);
  const cutoffKey = historyDateKey(cutoff);
  const kept: HistoryRecords = {};
  Object.keys(records).forEach(key => {
    if (key >= cutoffKey) kept[key] = records[key];
  });
  return kept;
};

/**
 * Cleans history read from storage. Keeps only `YYYY-MM-DD` keys whose value
 * is a valid activity list (via `sanitizeActivities`); anything that is not a
 * plain object gives `{}`, so corrupt storage never crashes the app.
 */
export const sanitizeHistory = (raw: unknown): HistoryRecords => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const clean: HistoryRecords = {};
  Object.entries(raw as Record<string, unknown>).forEach(([key, value]) => {
    if (!DATE_KEY_PATTERN.test(key)) return;
    const activities = sanitizeActivities(value);
    if (activities) clean[key] = activities;
  });
  return clean;
};

/**
 * Summary of one date. No record → `hasData: false`. A past date counts every
 * activity as done; today uses the same clock rule as Home
 * (`getSnapshot(...).statusOf(a) === 'completed'`, so an activity ending
 * exactly at `now` is done). Items are in start-time order.
 */
export const summarizeDay = (
  key: DateKey,
  records: HistoryRecords,
  now: Date,
): DaySummary => {
  const record = records[key];
  if (!record) {
    return { dateKey: key, hasData: false, done: 0, total: 0, items: [] };
  }
  const todayKey = historyDateKey(now);
  const { statusOf } = getSnapshot(record, now);
  const items = sortActivities(record).map(activity => ({
    activity,
    done:
      key < todayKey ||
      (key === todayKey && statusOf(activity) === 'completed'),
  }));
  return {
    dateKey: key,
    hasData: true,
    done: items.filter(i => i.done).length,
    total: items.length,
    items,
  };
};
