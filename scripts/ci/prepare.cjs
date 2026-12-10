const fs=require('node:fs');
if(process.env.CI!=='true')throw Error('Cloud preparation is CI-only');
const workspace='pnpm-workspace.yaml';
fs.writeFileSync(workspace,fs.readFileSync(workspace,'utf8').replace(/^virtualStoreDir:.*$/m,'virtualStoreDir: node_modules/.pnpm'));
if (process.argv.includes('--android') && process.env.GITHUB_REF_NAME === 'codex/gate-01-actions' && process.env.GITHUB_JOB === 'android') {
 const file = 'app.json';
 const config = JSON.parse(fs.readFileSync(file, 'utf8'));
 config.expo.name = 'Barakah Gate 01 QA';
 config.expo.scheme = 'barakah-gate01-qa';
 config.expo.android.package = 'com.barakah.spiritualtracker.gate01qa';
 config.expo.android.versionCode = Number(process.env.GITHUB_RUN_NUMBER || 1);
 fs.writeFileSync(file, JSON.stringify(config, null, 2) + '\n');
 fs.appendFileSync(process.env.GITHUB_ENV, [
  'EXPO_PUBLIC_SUPABASE_URL=https://offline-test.invalid',
  'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=synthetic-test-key',
  'EXPO_PUBLIC_SANCTUARY_EVIDENCE=1',
  '',
 ].join('\n'));
} else if(process.argv.includes('--android')){
 const url=process.env.EXPO_PUBLIC_SUPABASE_URL;
 if(url!=='https://hskfztwamaogkvlmzxbf.supabase.co')throw Error('Only verified staging endpoint allowed');
 if(!process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY)throw Error('Staging public key required');
 const file='app.json',config=JSON.parse(fs.readFileSync(file,'utf8'));
 config.expo.name='Barakah STAGING';config.expo.scheme='barakah-cloud-qa';
 config.expo.android.package='com.barakah.spiritualtracker.cloudqa';
 config.expo.android.versionCode=10000+Number(process.env.GITHUB_RUN_NUMBER||1);
 fs.writeFileSync(file,JSON.stringify(config,null,2)+'\n');
 if(process.env.BARAKAH_STAGING_JOURNEY==='true'){
  // Only this verified staging build copy changes; canonical production stays off.
  const flags='src/config/featureFlags.ts',source=fs.readFileSync(flags,'utf8');
  const baseline="policy: 'off', developmentOverride: false";
  if(!source.includes(baseline))throw Error('Unexpected Journey release configuration');
  fs.writeFileSync(flags,source.replace(baseline,"policy: 'eligible-users', developmentOverride: false"));
  console.log('Contextual Journey available in staging; saved user opt-in remains authoritative');
 }

}
