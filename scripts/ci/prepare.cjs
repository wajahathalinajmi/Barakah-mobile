const fs=require('node:fs');
if(process.env.CI!=='true')throw Error('Cloud preparation is CI-only');
const workspace='pnpm-workspace.yaml';
fs.writeFileSync(workspace,fs.readFileSync(workspace,'utf8').replace(/^virtualStoreDir:.*$/m,'virtualStoreDir: node_modules/.pnpm'));
if(process.argv.includes('--android')){
 const url=process.env.EXPO_PUBLIC_SUPABASE_URL;
 if(url!=='https://hskfztwamaogkvlmzxbf.supabase.co')throw Error('Only verified staging endpoint allowed');
 if(!process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY)throw Error('Staging public key required');
 const file='app.json',config=JSON.parse(fs.readFileSync(file,'utf8'));
 config.expo.name='Barakah STAGING';config.expo.scheme='barakah-cloud-qa';
 config.expo.android.package='com.barakah.spiritualtracker.cloudqa';
 config.expo.android.versionCode=10000+Number(process.env.GITHUB_RUN_NUMBER||1);
 fs.writeFileSync(file,JSON.stringify(config,null,2)+'\n');
}
