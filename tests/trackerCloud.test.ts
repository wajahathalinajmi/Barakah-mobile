import { createTrackerCloud } from '../src/services/trackerCloud';
const response = (body: unknown, ok = true) => ({ ok, json: async () => body }) as Response;
let fetcher: jest.Mock;
beforeEach(() => { fetcher = jest.fn(); globalThis.fetch = fetcher; });
afterEach(() => { jest.useRealTimers(); });
it('captures the original bearer and owner before dispatch', async () => {
  let bearer = 'A-token';
  fetcher.mockResolvedValue(response([]));
  const cloud = createTrackerCloud('https://fixture.invalid', 'public', 'owner-A', async () => bearer);
  const pending = cloud.readCloud(new AbortController().signal); bearer = 'B-token'; await pending;
  expect(fetcher.mock.calls[0][0]).toContain('user_id=eq.owner-A');
  expect(fetcher.mock.calls[0][1].headers.Authorization).toBe('Bearer A-token');
});
it('cancels a disposed owner before a delayed token dispatch', async () => {
  let resolve!: (value: string) => void;
  const token = new Promise<string>(r => { resolve = r; }); const abort = new AbortController();
  const cloud = createTrackerCloud('https://fixture.invalid', 'public', 'A', () => token);
  const pending = cloud.readCloud(abort.signal); abort.abort(); resolve('A-token');
  await expect(pending).rejects.toThrow('Account changed'); expect(fetcher).not.toHaveBeenCalled();
});
it('retains the outbox on an invalid acknowledgment', async () => {
  fetcher.mockResolvedValue(response({ status: 'applied', data: {}, revision: 1, applied_ids: ['another'] }));
  await expect(createTrackerCloud('https://fixture.invalid', 'public', 'A', async () => 'token').writeCloud(0, ['mine'], {}, new AbortController().signal)).rejects.toThrow('Invalid tracker acknowledgment');
});
it('reads the old schema but never falls back to a blind upsert', async () => {
  fetcher.mockResolvedValueOnce(response({ code: '42703' }, false)).mockResolvedValueOnce(response([{ data: { kept: true } }]));
  const cloud = createTrackerCloud('https://fixture.invalid', 'public', 'A', async () => 'token');
  await expect(cloud.readCloud(new AbortController().signal)).resolves.toEqual({ data: { kept: true }, revision: 0 });
  fetcher.mockResolvedValueOnce(response({ code: 'PGRST202' }, false));
  await expect(cloud.writeCloud(0, ['mine'], {}, new AbortController().signal)).rejects.toThrow('remain on this device');
  expect(fetcher.mock.calls.filter(c => c[1].method === 'POST').map(c => c[0])).toEqual(['https://fixture.invalid/rest/v1/rpc/apply_tracker_mutation']);
});
it('aborts a timed out request', async () => {
  jest.useFakeTimers(); fetcher.mockImplementation((_url, init) => new Promise((_resolve, reject) => init.signal.addEventListener('abort', () => reject(new Error('aborted')))));
  const pending = createTrackerCloud('https://fixture.invalid', 'public', 'A', async () => 'token').readCloud(new AbortController().signal);
  const check = expect(pending).rejects.toThrow('timed out');
  await jest.advanceTimersByTimeAsync(15_000); await check;
});
