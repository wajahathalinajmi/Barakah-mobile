// Reads bundled inputs only; writes ONLY the two requested review documents.
const fs=require('node:fs'),path=require('node:path');
const {verifyContent}=require('./content-integrity.cjs');
const root=path.resolve(__dirname,'../..');
function inputs(){
 const read=name=>JSON.parse(fs.readFileSync(path.join(root,'src/features/practice',name),'utf8'));
 return {manifest:read('morning-evening.manifest.json'),lock:read('morning-evening.lock.json'),history:read('version-lock-history.json'),raw:fs.readFileSync(path.join(root,'assets/data/morning-evening-adhkar-en.json'))};
}
const columns=['itemKey','collections','Arabic','translation','count','count_description','source','classification','reviewer_decision','requested_changes','citation','variant_group','reviewer_name','review_date'];
function reviewRows(manifest,raw){
 const rows=JSON.parse(raw.toString('utf8'));
 return manifest.items.map(item=>{
  const source=rows.find(row=>row.order===item.sourceRecordOrder);
  if(!source)throw Error('Missing review source record');
  return [item.itemKey,item.collections.join(';'),source.content??'',source.translation??'',String(source.count??''),source.count_description??'',source.source??'',source.type===0?'shared':source.type===1?'morning-only':'evening-only','','','','','',''];
 });
}
const csvCell=value=>'"'+String(value).replace(/"/g,'""')+'"';
function literal(value){
 const runs=String(value).match(/`+/g)||[];
 const fence='`'.repeat(Math.max(3,...runs.map(run=>run.length+1)));
 return fence+'\n'+value+'\n'+fence;
}
function generateReview(manifest,raw){
 const rows=reviewRows(manifest,raw);
 const csv=[columns,...rows].map(row=>row.map(csvCell).join(',')).join('\r\n')+'\r\n';
 let markdown='# Morning and evening content review\n\nContent version: '+manifest.contentVersion+'. All manifest reviews remain draft; variants unresolved.\n\nSource fields below are copied verbatim. This export does not independently grade or approve content. Blank decision/citation/variant/reviewer fields are for human review; editing this export never changes the manifest automatically. No network was used.\n';
 for(const row of rows){markdown+='\n## '+row[0]+'\n';for(let i=1;i<columns.length;i++)markdown+='\n'+columns[i]+':\n\n'+literal(row[i])+'\n';}
 return {markdown,csv,rows};
}
function main(check=false){
 const {manifest,raw,lock,history}=inputs();verifyContent(manifest,raw,lock,history);
 const output=generateReview(manifest,raw),dir=path.join(root,'docs/practice-review');
 const files=[['morning-evening-review.md',output.markdown],['morning-evening-review.csv',output.csv]];
 if(check){for(const [name,text]of files)if(fs.readFileSync(path.join(dir,name),'utf8')!==text)throw Error('Review export differs: '+name);}
 else{fs.mkdirSync(dir,{recursive:true});for(const [name,text]of files)fs.writeFileSync(path.join(dir,name),text,'utf8');}
 console.log((check?'Checked':'Generated')+' review exports: '+output.rows.length+' items; source files unchanged.');
}
if(require.main===module)main(process.argv.includes('--check'));
module.exports={columns,reviewRows,generateReview};
