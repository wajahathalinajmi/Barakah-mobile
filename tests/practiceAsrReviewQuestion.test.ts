const fs=require('node:fs');
test('timing review includes Asr school question verbatim with blank decision columns',()=>{
 const question="The app exposes no Asr calculation school setting. Asr time differs between calculation schools, so the evening window's start differs. Is the app's current Asr acceptable as the evening window start, and should a school setting be required before the evening window is offered?";
 const review=fs.readFileSync('scripts/practice/review/timing-review.md','utf8');expect(review).toContain('| '+question+' | | | | | |');
});
