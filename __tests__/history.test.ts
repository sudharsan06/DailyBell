import { Activity, HistoryRecords } from '../src/models/types';
import {
  historyDateKey,
  lastNDays,
  pruneHistory,
  sanitizeHistory,
  summarizeDay,
  upsertDayRecord,
} from '../src/utils/history';

const act = (id: string, s: number, e: number, name = id): Activity => ({
  id,
  name,
  startMinutes: s,
  endMinutes: e,
});

// 26 Nov 2026, 10:00 local time.
const NOW = new Date(2026, 10, 26, 10, 0);

describe('historyDateKey', () => {
  it('zero-pads month and day', () => {
    expect(historyDateKey(new Date(2026, 2, 9, 23, 59))).toBe('2026-03-09');
    expect(historyDateKey(new Date(2026, 11, 31))).toBe('2026-12-31');
  });
});

describe('lastNDays', () => {
  it('returns 7 local midnights, oldest first, ending today', () => {
    const days = lastNDays(NOW, 7);
    expect(days).toHaveLength(7);
    expect(days.map(historyDateKey)).toEqual([
      '2026-11-20',
      '2026-11-21',
      '2026-11-22',
      '2026-11-23',
      '2026-11-24',
      '2026-11-25',
      '2026-11-26',
    ]);
    days.forEach(d => {
      expect(d.getHours()).toBe(0);
      expect(d.getMinutes()).toBe(0);
    });
  });

  it('crosses a month and year boundary', () => {
    const keys = lastNDays(new Date(2027, 0, 3, 8, 0)).map(historyDateKey);
    expect(keys).toEqual([
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
    ]);
  });
});

describe('upsertDayRecord', () => {
  it("replaces only the given date's record, sorted by start time", () => {
    const yesterday = [act('a', 540, 600), act('b', 600, 660)];
    const records: HistoryRecords = {
      '2026-11-25': yesterday,
      '2026-11-26': [act('a', 540, 600), act('b', 600, 660)],
    };
    const edited = [act('c', 700, 720), act('a', 540, 600)];
    const next = upsertDayRecord(records, '2026-11-26', edited);

    expect(next['2026-11-26'].map(a => a.id)).toEqual(['a', 'c']);
    expect(next['2026-11-25']).toBe(yesterday);
    expect(next['2026-11-25'].map(a => a.id)).toEqual(['a', 'b']);
    // Input is not mutated.
    expect(records['2026-11-26'].map(a => a.id)).toEqual(['a', 'b']);
  });
});

describe('pruneHistory', () => {
  it('removes a 31-day-old record and keeps the 30-day-old one', () => {
    const records: HistoryRecords = {
      '2026-10-26': [act('old', 540, 600)], // 31 days before 26 Nov
      '2026-10-27': [act('edge', 540, 600)], // 30 days before
      '2026-11-26': [act('today', 540, 600)],
    };
    const pruned = pruneHistory(records, NOW);
    expect(Object.keys(pruned).sort()).toEqual(['2026-10-27', '2026-11-26']);
  });

  it('keeps at most 31 records out of a 40-day history', () => {
    let records: HistoryRecords = {};
    lastNDays(NOW, 40).forEach(d => {
      records = upsertDayRecord(records, historyDateKey(d), [
        act('a', 540, 600),
      ]);
    });
    expect(Object.keys(pruneHistory(records, NOW))).toHaveLength(31);
  });
});

describe('sanitizeHistory', () => {
  it('returns {} for non-object input', () => {
    expect(sanitizeHistory('not-json')).toEqual({});
    expect(sanitizeHistory(null)).toEqual({});
    expect(sanitizeHistory(undefined)).toEqual({});
    expect(sanitizeHistory([act('a', 540, 600)])).toEqual({});
    expect(sanitizeHistory(42)).toEqual({});
  });

  it('drops bad keys and invalid activity lists, keeps valid records', () => {
    const raw = {
      '2026-1-5': [act('a', 540, 600)], // not zero-padded
      bad: 3,
      '2026-11-24': 'nope', // not a list
      '2026-11-25': [act('a', 540, 600), { id: 'x', name: '' }],
    };
    expect(sanitizeHistory(raw)).toEqual({
      '2026-11-25': [act('a', 540, 600)],
    });
  });
});

describe('summarizeDay', () => {
  const list = [act('b', 600, 660), act('a', 540, 600), act('c', 720, 780)];

  it('past date: every activity counts as done', () => {
    const s = summarizeDay('2026-11-23', { '2026-11-23': list }, NOW);
    expect(s.hasData).toBe(true);
    expect(s.done).toBe(3);
    expect(s.total).toBe(3);
    expect(s.items.every(i => i.done)).toBe(true);
  });

  it('today at 10:00: an activity ending exactly at 10:00 is done', () => {
    const s = summarizeDay('2026-11-26', { '2026-11-26': list }, NOW);
    expect(s.items.map(i => [i.activity.id, i.done])).toEqual([
      ['a', true], // 9:00-10:00, ends exactly now
      ['b', false], // 10:00-11:00, current
      ['c', false], // upcoming
    ]);
    expect(s.done).toBe(1);
    expect(s.total).toBe(3);
  });

  it('no record: hasData is false with no items', () => {
    const s = summarizeDay('2026-11-24', { '2026-11-26': list }, NOW);
    expect(s).toEqual({
      dateKey: '2026-11-24',
      hasData: false,
      done: 0,
      total: 0,
      items: [],
    });
  });

  it('record with zero activities: has data, 0 of 0', () => {
    const s = summarizeDay('2026-11-25', { '2026-11-25': [] }, NOW);
    expect(s.hasData).toBe(true);
    expect(s.total).toBe(0);
    expect(s.items).toEqual([]);
  });
});
