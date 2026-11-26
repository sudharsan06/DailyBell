import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist, StateStorage } from 'zustand/middleware';
import { Activity, HistoryRecords } from '../models/types';
import {
  historyDateKey,
  pruneHistory,
  sameDayRecord,
  sanitizeHistory,
  upsertDayRecord,
} from '../utils/history';

interface HistoryState {
  /** Day records keyed by zero-padded local date `YYYY-MM-DD`. */
  records: HistoryRecords;
  /** True once the saved history has been loaded (or failed to load). */
  hydrated: boolean;
  /**
   * Saves `activities` as the day record for `now`'s local date, then drops
   * records older than 30 days. No-op when today's record is unchanged.
   */
  recordToday: (activities: Activity[], now?: Date) => void;
}

/**
 * AsyncStorage adapter for the history. A failed write is logged rather than
 * left as an unhandled rejection; the next `recordToday` call retries it.
 * Read failures still propagate so `onRehydrateStorage` sees and logs them.
 */
const historyStorage: StateStorage = {
  getItem: name => AsyncStorage.getItem(name),
  setItem: (name, value) =>
    AsyncStorage.setItem(name, value).catch(error => {
      console.warn('[DailyBell] Could not save daily history', error);
    }),
  removeItem: name => AsyncStorage.removeItem(name),
};

/**
 * Persisted daily history (on-device only, AsyncStorage key
 * `dailybell.history.v1`). Past records are never rewritten: only today's key
 * is replaced by `recordToday`.
 */
export const useHistoryStore = create<HistoryState>()(
  persist(
    (set, get) => ({
      records: {},
      hydrated: false,
      recordToday: (activities, now = new Date()) => {
        const key = historyDateKey(now);
        const { records } = get();
        if (sameDayRecord(records[key], activities)) return;
        set({
          records: pruneHistory(upsertDayRecord(records, key, activities), now),
        });
      },
    }),
    {
      name: 'dailybell.history.v1',
      storage: createJSONStorage(() => historyStorage),
      version: 1,
      partialize: state => ({ records: state.records }),
      // Never trust storage blindly: a corrupted save gives an empty history.
      merge: (persisted, current) => ({
        ...current,
        records: sanitizeHistory(
          (persisted as { records?: unknown } | undefined)?.records,
        ),
      }),
      onRehydrateStorage: () => (_state, error) => {
        if (error) {
          console.warn(
            '[DailyBell] Could not load daily history; starting empty',
            error,
          );
        }
        useHistoryStore.setState({ hydrated: true });
      },
    },
  ),
);
