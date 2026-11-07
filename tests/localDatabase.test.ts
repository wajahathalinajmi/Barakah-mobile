import { readLocalState, writeLocalState } from '../src/services/localDatabase';
import { defaultTrackerState } from '../src/types/tracker';
const mockRows = new Map<string, { data: string; pending: number }>();
let mockGate: Promise<void> | undefined;
const mockRun = jest.fn(async (_sql: string, owner: string, data: string, _time: string, pending: number) => {
  const gate = mockGate; mockGate = undefined; if (gate) await gate;
  mockRows.set(owner, { data, pending });
});
jest.mock('expo-sqlite', () => ({ openDatabaseAsync: async () => ({ execAsync: async () => {}, runAsync: (...args: Parameters<typeof mockRun>) => mockRun(...args), getFirstAsync: async (_sql: string, owner: string) => mockRows.get(owner) ?? null }) }));
beforeEach(() => { mockRows.clear(); mockRun.mockClear(); });
it('serializes immutable owner snapshots and reads after outstanding writes', async () => {
  let release!: () => void; mockGate = new Promise<void>(r => { release = r; });
  const first = defaultTrackerState(); first.profile.displayName = 'first';
  const one = writeLocalState('A', first); first.profile.displayName = 'mutated after enqueue';
  const next = defaultTrackerState(); next.profile.displayName = 'second'; const two = writeLocalState('A', next);
  let readDone = false; const read = readLocalState('A').then(result => { readDone = true; return result; });
  await Promise.resolve(); expect(readDone).toBe(false); release(); await Promise.all([one, two]);
  expect((await read)?.state.profile.displayName).toBe('second');
  expect(JSON.parse(mockRun.mock.calls[0][2]).profile.displayName).toBe('first');
});
it('does not mix accounts and preserves corrupt rows for recovery', async () => {
  const a = defaultTrackerState(), b = defaultTrackerState(); a.profile.displayName = 'A'; b.profile.displayName = 'B';
  await Promise.all([writeLocalState('A', a), writeLocalState('B', b)]);
  expect((await readLocalState('A'))?.state.profile.displayName).toBe('A');
  expect((await readLocalState('B'))?.state.profile.displayName).toBe('B');
  mockRows.set('bad', { data: '{corrupt', pending: 1 });
  await expect(readLocalState('bad')).rejects.toThrow('not been overwritten'); expect(mockRows.get('bad')?.data).toBe('{corrupt');
});
