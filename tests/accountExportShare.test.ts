import {shareAccountExport} from '../src/features/account/exportData';
import {defaultTrackerState} from '../src/types/tracker';
const mockWrite=jest.fn(),mockDelete=jest.fn(),mockShare=jest.fn(async(..._args:any[])=>{});const mockAvailable=jest.fn(async()=>true);
jest.mock('expo-file-system',()=>({Paths:{cache:'cache'},File:class{uri='file:///synthetic/export.json';exists=true;create(){}write(s:string){mockWrite(s);}delete(){mockDelete();}}}));
jest.mock('expo-sharing',()=>({isAvailableAsync:()=>mockAvailable(),shareAsync:(...args:any[])=>mockShare(...args)}));
beforeEach(()=>{mockShare.mockClear();mockWrite.mockClear();mockDelete.mockClear();});
it('writes valid JSON with notes, uses existing system share, deletes temporary file',async()=>{const s=defaultTrackerState();s.learnNotes=[{id:'n',title:'a',body:'long'.repeat(20000),date:'2026-11-19'}];s._syncMeta={private:'journal'};await shareAccountExport('A',()=> 'A',s);expect(JSON.parse(mockWrite.mock.calls[0][0]).tracker._syncMeta).toBeUndefined();expect(mockShare).toHaveBeenCalledWith('file:///synthetic/export.json',expect.objectContaining({mimeType:'application/json'}));expect(mockDelete).toHaveBeenCalled();});
it('account switch during async preparation cancels sharing and deletes created file',async()=>{let owner='A';mockAvailable.mockImplementationOnce(async()=>{owner='B';return true;});await expect(shareAccountExport('A',()=>owner,defaultTrackerState())).rejects.toThrow('Account changed');expect(mockShare).not.toHaveBeenCalled();expect(mockDelete).toHaveBeenCalled();});
it('share failures still remove temporary export',async()=>{mockShare.mockRejectedValueOnce(Error('cancelled'));await expect(shareAccountExport('A',()=> 'A',defaultTrackerState())).rejects.toThrow();expect(mockDelete).toHaveBeenCalled();});
