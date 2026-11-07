import type { Doc } from './trackerProtocol';
import type { CloudSnapshot, WriteResult } from './trackerSession';

// A request captures an owner's bearer token before dispatch. Switching accounts
// cannot attach the new account's token to the old account's queued payload.
export function createTrackerCloud(url: string, publicKey: string, owner: string, token: () => Promise<string>) {
  async function request(path: string, options: RequestInit, parent: AbortSignal) {
    const bearer = await token();
    if (parent.aborted) throw new Error('Account changed; sync cancelled.');
    const timeout = new AbortController(); const abort = () => timeout.abort();
    parent.addEventListener('abort', abort, { once: true });
    const timer = setTimeout(abort, 15_000);
    try {
      const response = await fetch(`${url}/rest/v1/${path}`, { ...options, signal: timeout.signal,
        headers: { apikey: publicKey, Authorization: `Bearer ${bearer}`, 'Content-Type': 'application/json' } });
      const body = await response.json();
      if (!response.ok) {
        const error = new Error(body?.code === 'PGRST202' ? 'Sync upgrade is not active on the server. Your edits remain on this device.' : 'Could not sync right now. Your edits remain saved on this device.');
        Object.assign(error, { code: body?.code }); throw error;
      }
      return body;
    } catch (error) {
      if (timeout.signal.aborted && !parent.aborted) throw new TypeError('Sync timed out; your edits remain saved locally.');
      throw error;
    } finally { clearTimeout(timer); parent.removeEventListener('abort', abort); }
  }
  return {
    async readCloud(signal: AbortSignal): Promise<CloudSnapshot> {
      let rows;
      try { rows = await request(`user_tracker_data?select=data,revision&user_id=eq.${encodeURIComponent(owner)}`, {}, signal); }
      catch (error) {
        if ((error as { code?: string }).code !== '42703') throw error;
        // Read compatibility before the reviewed migration is activated. There is
        // deliberately no fallback to blind upsert for writes.
        rows = await request(`user_tracker_data?select=data&user_id=eq.${encodeURIComponent(owner)}`, {}, signal);
      }
      if (!Array.isArray(rows) || rows.length > 1) throw new Error('Invalid tracker response.');
      const data = rows[0]?.data ?? null, revision = Number(rows[0]?.revision ?? 0);
      if ((data !== null && (typeof data !== 'object' || Array.isArray(data))) || !Number.isSafeInteger(revision) || revision < 0) throw new Error('Invalid tracker response; local data retained.');
      return { data, revision };
    },
    async writeCloud(revision: number, ids: string[], data: Doc, signal: AbortSignal): Promise<WriteResult> {
      const result = await request('rpc/apply_tracker_mutation', { method: 'POST', body: JSON.stringify({ p_expected_revision: revision, p_mutation_ids: ids, p_data: data }) }, signal);
      if (!result || !['applied', 'conflict'].includes(result.status) || typeof result.data !== 'object' || result.data === null || Array.isArray(result.data) || !Number.isSafeInteger(result.revision) || !Array.isArray(result.applied_ids) || new Set(result.applied_ids).size !== result.applied_ids.length || (result.status === 'applied' && result.applied_ids.length !== ids.length) || result.applied_ids.some((id: unknown) => typeof id !== 'string' || !ids.includes(id))) throw new Error('Invalid tracker acknowledgment; local outbox retained.');
      return result;
    },
  };
}
