const {readFileSync,readdirSync}=require('node:fs');
const {join}=require('node:path');
const {isUtf8}=require('node:buffer');
declare const __dirname:string;
test('all practice source files are valid UTF-8, including native preview copy',()=>{
 const root=join(__dirname,'../src/features/practice');for(const name of readdirSync(root).filter((n:string)=>/\.(tsx?|json)$/.test(n)))expect({name,valid:isUtf8(readFileSync(join(root,name)))}).toEqual({name,valid:true});
});
