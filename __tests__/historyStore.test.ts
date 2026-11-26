import { Activity } from '../src/models/types';
import { useHistoryStore } from '../src/store/useHistoryStore';

// AsyncStorage replaced by an in-memory Map so persistence runs in Node. The
// Map lives inside the factory because the store hydrates as soon as it is
// imported, before any test-file `const` would be initialised.
jest.mock('@react-native-async-storage/async-storage', () => {
  const data = new Map<string, string>();
  return {
    __esModule: true,
    mockData: data,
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

const mockStorage: Map<string, string> = jest.requireMock(
  '@react-native-async-storage/async-storage',
).mockData;

const KEY = 'dailybell.history.v1';

const act = (id: string, s: number, e: number, name = id): Activity => ({
  id,
  name,
  startMinutes: s,
  endMinutes: e,
});

const TODAY = new Date(2026, 10, 26, 10, 0);
const YESTERDAY = new Date(2026, 10, 25, 18, 0);

const savedRecords = () =>
  JSON.parse(mockStorage.get(KEY) ?? '{}')?.state?.records;

let warnSpy: jest.SpyInstance;

beforeEach(() => {
  warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  useHistoryStore.setState({ records: {}, hydrated: false });
  mockStorage.clear();
});

afterEach(() => {
  warnSpy.mockRestore();
});

describe('recordToday', () => {
  it("saves today's record to storage under the zero-padded date key", () => {
    useHistoryStore
      .getState()
      .recordToday([act('b', 600, 660), act('a', 540, 600)], TODAY);

    const records = useHistoryStore.getState().records;
    expect(Object.keys(records)).toEqual(['2026-11-26']);
    expect(records['2026-11-26'].map(a => a.id)).toEqual(['a', 'b']);
    expect(savedRecords()).toEqual(records);
  });

  it('after a timetable edit replaces today and keeps yesterday unchanged', () => {
    const { recordToday } = useHistoryStore.getState();
    const full = [act('a', 540, 600), act('b', 600, 660)];
    recordToday(full, YESTERDAY);
    recordToday(full, TODAY);

    recordToday([act('a', 540, 600)], TODAY); // user deleted "b" today

    const records = useHistoryStore.getState().records;
    expect(records['2026-11-26'].map(a => a.id)).toEqual(['a']);
    expect(records['2026-11-25'].map(a => a.id)).toEqual(['a', 'b']);
    expect(savedRecords()['2026-11-25']).toHaveLength(2);
  });

  it('does not write again when today is unchanged, and prunes old records', () => {
    const { recordToday } = useHistoryStore.getState();
    recordToday([act('old', 540, 600)], new Date(2026, 9, 26, 9, 0)); // 31 days ago
    recordToday([act('a', 540, 600)], TODAY);
    expect(Object.keys(useHistoryStore.getState().records)).toEqual([
      '2026-11-26',
    ]);

    const before = useHistoryStore.getState().records;
    recordToday([act('a', 540, 600)], TODAY);
    expect(useHistoryStore.getState().records).toBe(before);
  });
});

describe('rehydration', () => {
  it('a value that is not valid JSON hydrates to {} with hydrated: true', async () => {
    mockStorage.set(KEY, 'not-json');
    await useHistoryStore.persist.rehydrate();

    expect(useHistoryStore.getState().records).toEqual({});
    expect(useHistoryStore.getState().hydrated).toBe(true);
    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining('Could not load daily history'),
      expect.anything(),
    );
  });

  it('merge drops corrupt entries and keeps valid saved records', async () => {
    mockStorage.set(
      KEY,
      JSON.stringify({
        state: {
          records: {
            '2026-11-25': [act('a', 540, 600)],
            '2026-1-5': [act('a', 540, 600)],
            bad: 3,
          },
        },
        version: 1,
      }),
    );
    await useHistoryStore.persist.rehydrate();

    expect(useHistoryStore.getState().records).toEqual({
      '2026-11-25': [act('a', 540, 600)],
    });
    expect(useHistoryStore.getState().hydrated).toBe(true);
  });

  it('a records value of the wrong type hydrates to {}', async () => {
    mockStorage.set(
      KEY,
      JSON.stringify({ state: { records: 'oops' }, version: 1 }),
    );
    await useHistoryStore.persist.rehydrate();

    expect(useHistoryStore.getState().records).toEqual({});
    expect(useHistoryStore.getState().hydrated).toBe(true);
  });
});
