const fs=require('node:fs');
const {verifyContent,digest}=require('../scripts/practice/content-integrity.cjs');
const manifest=require('../src/features/practice/morning-evening.manifest.json');
const lock=require('../src/features/practice/morning-evening.lock.json');
const history=require('../src/features/practice/version-lock-history.json');
const raw=fs.readFileSync('assets/data/morning-evening-adhkar-en.json');
const clone=(v:unknown)=>JSON.parse(JSON.stringify(v));
test('raw, canonical, identity and all item digests match the locked source',()=>{
 expect(verifyContent(manifest,raw,lock,history)).toEqual({rawSha256:'eec053c4138bed6f3ec7dc3c0e06e926a935dca24663788e5b97a0bfb5f71896',canonicalSha256:'df8e67da344f8fb4a4605fc36680c120098cdb1b7b58eef0904ce03a8701e82f',itemCount:34});
});
test('initial version history is anchored independently, not recomputed from current source',()=>{
 expect(digest({historySchemaVersion:1,versions:{'seen-me-1':history.versions['seen-me-1']}})).toBe('1cfe34fc975c394b6e83ef0be871cd808963b940e842e43ccbbd6e2e25b30cef');
});
test.each(['order','content','count','source'])('source %s changes fail under the existing version',field=>{
 const rows=JSON.parse(raw.toString('utf8'));
 if(field==='order')rows.reverse();else if(field==='count')rows[0].count+=1;else rows[0][field]+=' TEST-ONLY mutation';
 expect(()=>verifyContent(manifest,JSON.stringify(rows),lock,history)).toThrow();
});
test('format-only edits also fail raw lock without changing canonical meaning',()=>{
 expect(()=>verifyContent(manifest,JSON.stringify(JSON.parse(raw.toString('utf8')),null,4),lock,history)).toThrow();
});
test('recomputing current source hashes alone cannot bypass existing version lock',()=>{
 const changed=clone(lock);changed.rawSha256='0'.repeat(64);changed.canonicalSha256='1'.repeat(64);
 expect(()=>verifyContent(manifest,raw,changed,history)).toThrow(/history/);
 const rewritten=clone(history);rewritten.versions['seen-me-1']=changed;
 expect(digest({historySchemaVersion:1,versions:{'seen-me-1':rewritten.versions['seen-me-1']}})).not.toBe('1cfe34fc975c394b6e83ef0be871cd808963b940e842e43ccbbd6e2e25b30cef');
});
test('contentVersion bump requires its own lock entry and keeps initial history',()=>{
 expect(()=>verifyContent({...manifest,contentVersion:'seen-me-2'},raw,lock,history)).toThrow(/version/);
});
test('identity and alias edits cannot pass an unchanged source lock',()=>{
 const m=clone(manifest);m.items[0].legacyAliases.morning='morning-999';expect(()=>verifyContent(m,raw,lock,history)).toThrow();
});
