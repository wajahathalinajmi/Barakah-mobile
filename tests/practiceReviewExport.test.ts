const fs=require('node:fs');
const {generateReview,columns}=require('../scripts/practice/export-review.cjs');
const manifest=require('../src/features/practice/morning-evening.manifest.json');
const raw=fs.readFileSync('assets/data/morning-evening-adhkar-en.json');
const source=JSON.parse(raw.toString('utf8'));
const output=generateReview(manifest,raw);
test('34 review rows preserve exact source text, counts and classification; review fields blank',()=>{
 expect(output.rows).toHaveLength(34);
 output.rows.forEach((row:string[],i:number)=>{
  const s=source[i];expect(row.slice(2,7)).toEqual([s.content,s.translation,String(s.count),s.count_description??'',s.source??'']);
  expect(row[7]).toBe(s.type===0?'shared':s.type===1?'morning-only':'evening-only');
  expect(row.slice(8)).toEqual(['','','','','','']);
  expect(output.markdown).toContain(s.content);expect(output.markdown).toContain(s.translation);
 });
});
test('generated review documents are deterministic and current',()=>{
 expect(fs.readFileSync('scripts/practice/review/morning-evening-review.md','utf8')).toBe(output.markdown);
 expect(fs.readFileSync('scripts/practice/review/morning-evening-review.csv','utf8')).toBe(output.csv);
 expect(generateReview(manifest,raw)).toEqual(output);
});
test('CSV quotes fields, preserves Unicode/newlines, and escapes embedded quotes',()=>{
 const row=output.rows.find((r:string[])=>r[2].includes('\n'));
 expect(output.csv).toContain('"'+source[0].content.replace(/"/g,'""')+'"');
 if(row)expect(output.csv).toContain('"'+row[2].replace(/"/g,'""')+'"');
 expect(columns.slice(-6)).toEqual(['reviewer_decision','requested_changes','citation','variant_group','reviewer_name','review_date']);
});
