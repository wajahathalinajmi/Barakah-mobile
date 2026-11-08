const {execFileSync}=require('node:child_process');
const {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync}=require('node:fs');
const {tmpdir}=require('node:os');
const {join,resolve}=require('node:path');
const script=resolve('scripts/ci/prepare.cjs');
function prepare(url,enabled){
 const dir=mkdtempSync(join(tmpdir(),'barakah-build-'));
 mkdirSync(join(dir,'src/config'),{recursive:true});
 writeFileSync(join(dir,'pnpm-workspace.yaml'),'virtualStoreDir: local\n');
 writeFileSync(join(dir,'app.json'),JSON.stringify({expo:{android:{}}}));
 writeFileSync(join(dir,'src/config/featureFlags.ts'),"policy: 'off', developmentOverride: false");
 try {execFileSync(process.execPath,[script,'--android'],{cwd:dir,env:{...process.env,CI:'true',EXPO_PUBLIC_SUPABASE_URL:url,EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'synthetic-public',BARAKAH_STAGING_JOURNEY:String(enabled)},stdio:'pipe'});return readFileSync(join(dir,'src/config/featureFlags.ts'),'utf8');}finally{rmSync(dir,{recursive:true,force:true});}
}
test('staging-only opt-in build enables eligibility, default remains off',()=>{
 const url='https://hskfztwamaogkvlmzxbf.supabase.co';
 expect(prepare(url,true)).toContain("policy: 'eligible-users'");
 expect(prepare(url,false)).toContain("policy: 'off'");
});
test('Journey build cannot target production',()=>{
 expect(()=>prepare('https://axbzivqsxvjwnrmvcocu.supabase.co',true)).toThrow();
});
