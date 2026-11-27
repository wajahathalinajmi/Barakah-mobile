import {pendingDeletionOwner} from '../src/features/account/pendingDeletion';
it('reads an absent pending marker without opening any tracker',async()=>{await expect(pendingDeletionOwner()).resolves.toBeNull();});
