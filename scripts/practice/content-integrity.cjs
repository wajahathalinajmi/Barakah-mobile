// Offline content-lock tooling. No app state, network or source writes.
const {createHash}=require('node:crypto');
function canonical(value){
 if(Array.isArray(value))return '['+value.map(canonical).join(',')+']';
 if(value&&typeof value==='object')return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+canonical(value[k])).join(',')+'}';
 return JSON.stringify(value);
}
const sha256=value=>createHash('sha256').update(value).digest('hex');
const digest=value=>sha256(canonical(value));
function verifyContent(manifest,raw,lock,history){
 const fail=message=>{throw Error('Practice content lock: '+message);};
 if(lock.lockSchemaVersion!==1||history.historySchemaVersion!==1||!history.versions?.[manifest.contentVersion])fail('unknown version');
 if(lock.contentVersion!==manifest.contentVersion||canonical(lock)!==canonical(history.versions[manifest.contentVersion]))fail('version lock history mismatch');
 if(sha256(raw)!==lock.rawSha256)fail('raw source changed; contentVersion review required');
 const rows=JSON.parse(raw.toString('utf8'));
 if(!Array.isArray(rows)||digest(rows)!==lock.canonicalSha256)fail('canonical source changed');
 const identities=manifest.items.map(({itemKey,collections,legacyAliases,sourceRecordOrder})=>({itemKey,collections,legacyAliases,sourceRecordOrder}));
 if(digest(identities)!==lock.identitySha256||rows.length!==manifest.items.length||lock.items.length!==rows.length)fail('identity/order changed');
 rows.forEach((row,index)=>{
  const item=manifest.items[index],frozen=lock.items[index];
  const collections=['morning','evening'].filter(c=>row.type===0||row.type===(c==='morning'?1:2));
  if(item.sourceRecordOrder!==row.order||canonical(item.collections)!==canonical(collections)||item.sourceReference!==row.source||item.sourceDigest!==digest(row)||canonical(frozen)!==canonical({itemKey:item.itemKey,sourceRecordOrder:row.order,sourceDigest:digest(row)}))fail('per-item source or membership changed');
  for(const c of collections)if(item.legacyAliases[c]!==`${c}-${row.order}`)fail('legacy alias changed');
 });
 for(const c of manifest.collections)if(canonical(c.itemKeys)!==canonical(manifest.items.filter(i=>i.collections.includes(c.collectionId)).map(i=>i.itemKey)))fail('collection order changed');
 return {rawSha256:lock.rawSha256,canonicalSha256:lock.canonicalSha256,itemCount:rows.length};
}
module.exports={canonical,sha256,digest,verifyContent};
