const {readFileSync}=require('fs');
declare const __dirname:string;
const {join}=require('path');
test('whole-word restricted vocabulary is absent from practice copy only',()=>{const source=readFileSync(join(__dirname,'../src/features/practice/practiceCopy.ts'),'utf8');expect(source.match(/\b(missed|late|overdue|incomplete|streak|score|points|reward|level|badge|verified|authentic|sahih)\b/gi)).toBeNull();});
