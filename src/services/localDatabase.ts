import {isAccountFrozen} from '../features/account/lifecycle';
import * as SQLite from 'expo-sqlite';
import type { TrackerState } from '@/types/tracker';
let database: Promise<SQLite.SQLiteDatabase> | undefined;
const writes = new Map<string, Promise<void>>();
async function db() {
  database ??= (async () => {
    const value = await SQLite.openDatabaseAsync('barakah.db');
    await value.execAsync(`PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS tracker_state (
        user_id TEXT PRIMARY KEY NOT NULL, data TEXT NOT NULL,
        updated_at TEXT NOT NULL, pending INTEGER NOT NULL DEFAULT 0
      );`);
    return value;
  })().catch(error => { database = undefined; throw error; });
  return database;
}
export async function readLocalState(userId: string): Promise<{ state: TrackerState; pending: boolean } | null> {
  // A rapid A → B → A switch must wait for A's earlier queued local writes.
  await writes.get(userId)?.catch(() => {});
  const row = await (await db()).getFirstAsync<{ data: string; pending: number }>('SELECT data, pending FROM tracker_state WHERE user_id = ?', userId);
  if (!row) return null;
  try { return { state: JSON.parse(row.data), pending: row.pending === 1 }; }
  catch { throw new Error('Saved tracker data could not be read. It has not been overwritten; recovery is required.'); }
}
export function writeLocalState(userId: string, state: TrackerState, pending = true): Promise<void> {
  if(isAccountFrozen(userId))return Promise.reject(Error('Account deletion is pending.'));
  const snapshot = JSON.stringify(state);
  const task = (writes.get(userId) ?? Promise.resolve()).catch(() => {}).then(async () => {
    if(isAccountFrozen(userId))return;
    await (await db()).runAsync(`INSERT INTO tracker_state(user_id, data, updated_at, pending) VALUES (?, ?, ?, ?)
      ON CONFLICT(user_id) DO UPDATE SET data=excluded.data, updated_at=excluded.updated_at, pending=excluded.pending`,
      userId, snapshot, new Date().toISOString(), pending ? 1 : 0);
  });
  writes.set(userId, task);
  void task.finally(() => { if (writes.get(userId) === task) writes.delete(userId); }).catch(() => {});
  return task;
}

export async function deleteOwnerLocalState(owner:string){
 if(!owner||!isAccountFrozen(owner))throw Error('Freeze owner before cleanup.');
 await writes.get(owner)?.catch(()=>{});
 await (await db()).runAsync('DELETE FROM tracker_state WHERE user_id = ?',owner);
}
