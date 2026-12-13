const fs=require('node:fs');
const {generateTimingReview}=require('../scripts/practice/export-timing-review.cjs');
const definitions=require('../src/features/practice/core-window-definitions.json');
test('timing review export is deterministic and current',()=>{
 const output=generateTimingReview(definitions);
 expect(output).toBe(generateTimingReview(definitions));expect(fs.readFileSync('scripts/practice/review/timing-review.md','utf8')).toBe(output);
});
test('review includes both anchors, proxy, no fallback, disabled extensions and all required questions with blank decisions',()=>{
 const output=generateTimingReview(definitions);
 for(const text of ['Fajr','Sunrise','Asr','Sunset','Maghrib','No fallback','endpoint=unset','enabled=false','high-latitude','Muslim World League (MWL), Karachi, ISNA, Umm Al-Qura and Egyptian','acceptable defaults','no religious ruling'])expect(output).toContain(text);
 const rows=output.split('\n').filter((line:string)=>line.startsWith('| ')&&!line.startsWith('| Window')&&!line.startsWith('| Behavior')&&!line.startsWith('| Question'));
 expect(rows.length).toBeGreaterThan(5);for(const row of rows)expect(row).toMatch(/\| \| \| \| \| \|$/);
});
