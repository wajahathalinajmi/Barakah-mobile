import {freezeAccount} from '../src/features/account/lifecycle';
import {writeLocalState,deleteOwnerLocalState} from '../src/services/localDatabase';
import {writeNoteDraft,deleteOwnerNoteDraft} from '../src/services/noteDrafts';
import {defaultTrackerState} from '../src/types/tracker';
const mockRun=jest.fn(async(..._args:any[])=>{});
jest.mock('expo-sqlite',()=>({openDatabaseAsync:async()=>({execAsync:async()=>{},runAsync:(...args:any[])=>mockRun(...args)})}));
it('requires freeze, deletes only the bound owner and leaves another owner writable',async()=>{
 await expect(deleteOwnerLocalState('cleanup-A')).rejects.toThrow('Freeze');await freezeAccount('cleanup-A');await deleteOwnerLocalState('cleanup-A');await deleteOwnerNoteDraft('cleanup-A');
 expect(mockRun).toHaveBeenCalledWith('DELETE FROM tracker_state WHERE user_id = ?','cleanup-A');expect(mockRun).toHaveBeenCalledWith('DELETE FROM note_drafts WHERE owner = ?','cleanup-A');
 await expect(writeLocalState('cleanup-A',defaultTrackerState())).rejects.toThrow('pending');await expect(writeNoteDraft('cleanup-A',{version:1,editing:'',title:'x',body:'x'})).rejects.toThrow('pending');
 await writeLocalState('cleanup-B',defaultTrackerState());expect(mockRun.mock.calls.some(a=>String(a[0]).includes('INSERT')&&a[1]==='cleanup-B')).toBe(true);
});
it('drains already-running SQLite work before cleanup and skips not-started snapshots',async()=>{
 let release!:()=>void;const gate=new Promise<void>(r=>release=r);let running!:()=>void;const started=new Promise<void>(r=>running=r);
 mockRun.mockImplementationOnce(async()=>{running();await gate;});const first=writeLocalState('cleanup-C',defaultTrackerState());await started;const next=writeLocalState('cleanup-C',defaultTrackerState());await freezeAccount('cleanup-C');let deleted=false;const cleanup=deleteOwnerLocalState('cleanup-C').then(()=>{deleted=true;});await Promise.resolve();expect(deleted).toBe(false);release();await Promise.all([first,next,cleanup]);
 expect(mockRun.mock.calls.filter(a=>String(a[0]).includes('INSERT')&&a[1]==='cleanup-C')).toHaveLength(1);
 expect(mockRun.mock.calls.at(-1)).toEqual(['DELETE FROM tracker_state WHERE user_id = ?','cleanup-C']);
});
