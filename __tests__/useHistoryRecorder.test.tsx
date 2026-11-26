import React from 'react';
import { AppState } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { useHistoryRecorder } from '../src/hooks/useHistoryRecorder';
import { Activity } from '../src/models/types';
import { useHistoryStore } from '../src/store/useHistoryStore';
import { useTimetableStore } from '../src/store/useTimetableStore';

// In-memory AsyncStorage so the persisted stores can load in Node.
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

const Probe = () => {
  useHistoryRecorder();
  return null;
};

const A: Activity = { id: 'a', name: 'Study', startMinutes: 540, endMinutes: 600 };
const B: Activity = { id: 'b', name: 'Walk', startMinutes: 600, endMinutes: 660 };

let changeHandler: ((s: string) => void) | undefined;
const remove = jest.fn();
let recordSpy: jest.Mock;
const realRecordToday = useHistoryStore.getState().recordToday;

const setAppState = (state: string) => {
  Object.defineProperty(AppState, 'currentState', {
    value: state,
    configurable: true,
  });
};

// Let both persisted stores finish their own startup load first, so it cannot
// flip `hydrated` or replace the activities in the middle of a test.
const loaded = (store: {
  persist: {
    hasHydrated: () => boolean;
    onFinishHydration: (fn: () => void) => () => void;
  };
}) =>
  new Promise<void>(resolve => {
    if (store.persist.hasHydrated()) return resolve();
    const unsub = store.persist.onFinishHydration(() => {
      unsub();
      resolve();
    });
  });

beforeAll(async () => {
  await Promise.all([
    loaded(useTimetableStore as any),
    loaded(useHistoryStore as any),
  ]);
});

beforeEach(() => {
  jest.useFakeTimers();
  changeHandler = undefined;
  remove.mockClear();
  jest
    .spyOn(AppState, 'addEventListener')
    .mockImplementation((_type: any, handler: any) => {
      changeHandler = handler;
      return { remove } as any;
    });
  setAppState('active');
  useTimetableStore.setState({ activities: [A], hydrated: true });
  useHistoryStore.setState({ records: {}, hydrated: true });
  // A fresh mock each test, put in the store where the hook looks it up.
  recordSpy = jest.fn();
  useHistoryStore.setState({ recordToday: recordSpy });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

afterAll(() => {
  useHistoryStore.setState({ recordToday: realRecordToday });
});

const mount = () => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  ReactTestRenderer.act(() => {
    r = ReactTestRenderer.create(<Probe />);
  });
  return r;
};

describe('useHistoryRecorder', () => {
  it("records today's timetable once both stores have loaded, and again after an edit", () => {
    const r = mount();
    expect(recordSpy).toHaveBeenCalledWith([A]);

    ReactTestRenderer.act(() => {
      useTimetableStore.setState({ activities: [A, B] });
    });
    expect(recordSpy).toHaveBeenLastCalledWith([A, B]);
    ReactTestRenderer.act(() => r.unmount());
  });

  it('records nothing until the stores have loaded, or while in the background', () => {
    useHistoryStore.setState({ hydrated: false });
    const r = mount();
    expect(recordSpy).not.toHaveBeenCalled();

    setAppState('background');
    ReactTestRenderer.act(() => {
      useHistoryStore.setState({ hydrated: true });
    });
    ReactTestRenderer.act(() => {
      jest.advanceTimersByTime(60 * 1000);
    });
    expect(recordSpy).not.toHaveBeenCalled();
    ReactTestRenderer.act(() => r.unmount());
  });

  it('records when the app becomes active and every 60 seconds, and cleans up on unmount', () => {
    const r = mount();
    recordSpy.mockClear();

    ReactTestRenderer.act(() => {
      changeHandler?.('active');
    });
    expect(recordSpy).toHaveBeenCalledTimes(1);

    ReactTestRenderer.act(() => {
      jest.advanceTimersByTime(60 * 1000);
    });
    expect(recordSpy).toHaveBeenCalledTimes(2);

    ReactTestRenderer.act(() => r.unmount());
    expect(remove).toHaveBeenCalled();
    ReactTestRenderer.act(() => {
      jest.advanceTimersByTime(120 * 1000);
    });
    expect(recordSpy).toHaveBeenCalledTimes(2);
  });
});
