/** Minutes since local midnight (0–1439). */
export type MinuteOfDay = number;

export interface Activity {
  id: string;
  name: string;
  startMinutes: MinuteOfDay;
  endMinutes: MinuteOfDay;
}

export type ActivityStatus = 'completed' | 'current' | 'upcoming';

export type BellSoundId = 'bell_school' | 'bell_chime' | 'bell_digital';

export interface BellSound {
  id: BellSoundId;
  label: string;
  description: string;
  /** File name bundled in iOS main bundle / Android res/raw. */
  fileName: string;
}

/** Volume slider step: 1 (quietest) … 10 (max). Default is very low; see defaultTimetable.ts. */
export type BellVolumeLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export type ThemePreference = 'system' | 'light' | 'dark';

export type AccentId =
  | 'indigo'
  | 'aubergine'
  | 'purple'
  | 'rose'
  | 'orange'
  | 'amber'
  | 'green'
  | 'teal'
  | 'ocean'
  | 'graphite';

export interface AlarmSettings {
  alarmsEnabled: boolean;
  vibrationEnabled: boolean;
  ringAtEnd: boolean;
  bellSound: BellSoundId;
  bellVolume: BellVolumeLevel;
  theme: ThemePreference;
  accent: AccentId;
}

/** A single bell moment derived from the timetable. */
export interface BellEvent {
  /** Stable id: used as notification id so rescheduling never duplicates. */
  id: string;
  minute: MinuteOfDay;
  kind: 'start' | 'end';
  activity: Activity;
  /** Activity starting at this moment (if any), for "next up" copy. */
  nextActivity?: Activity;
}

export interface ScheduleSnapshot {
  current?: Activity;
  next?: Activity;
  /** Seconds left in current activity, or until next activity when idle. */
  secondsRemaining: number;
  /** 0..1 progress through the current activity. */
  progress: number;
  statusOf: (activity: Activity) => ActivityStatus;
}

export interface ActiveAlarm {
  key: string;
  event: BellEvent;
  firedAt: number;
}

/** Zero-padded local calendar date, `YYYY-MM-DD` (sorts correctly as text). */
export type DateKey = string;

/** Saved daily history: one day record (that date's activities) per date. */
export type HistoryRecords = Record<DateKey, Activity[]>;

/** Derived (never stored) summary of one date for the Weekly Summary screen. */
export interface DaySummary {
  dateKey: DateKey;
  /** False when the app has no day record for this date. */
  hasData: boolean;
  done: number;
  total: number;
  /** Activities in start-time order, each with its done state. */
  items: { activity: Activity; done: boolean }[];
}
