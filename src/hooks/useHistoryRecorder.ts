import { useEffect } from 'react';
import { AppState } from 'react-native';
import { useHistoryStore } from '../store/useHistoryStore';
import { useTimetableStore } from '../store/useTimetableStore';

const RECORD_INTERVAL_MS = 60 * 1000;

/**
 * Keeps today's day record in step with the timetable while the app is in the
 * foreground: on every timetable change, whenever the app becomes active, and
 * once a minute (so a new day that starts while the app is open gets its own
 * record). Nothing is recorded in the background, so days the app was never
 * opened have no record. Waits until both stores have loaded from storage.
 */
export const useHistoryRecorder = () => {
  const activities = useTimetableStore(s => s.activities);
  const timetableHydrated = useTimetableStore(s => s.hydrated);
  const historyHydrated = useHistoryStore(s => s.hydrated);
  const ready = timetableHydrated && historyHydrated;

  // Timetable changed (or both stores just loaded).
  useEffect(() => {
    if (!ready || AppState.currentState !== 'active') return;
    useHistoryStore.getState().recordToday(activities);
  }, [ready, activities]);

  // App comes to the foreground, plus a once-a-minute check while it stays there.
  useEffect(() => {
    if (!ready) return;
    const record = () => {
      if (AppState.currentState !== 'active') return;
      useHistoryStore
        .getState()
        .recordToday(useTimetableStore.getState().activities);
    };
    const timer = setInterval(record, RECORD_INTERVAL_MS);
    const sub = AppState.addEventListener('change', state => {
      if (state === 'active') record();
    });
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, [ready]);
};
