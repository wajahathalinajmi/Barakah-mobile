async function checkStagingAuth() {
  const endpoint = new URL('/auth/v1/settings', process.env.EXPO_PUBLIC_SUPABASE_URL);
  const response = await fetch(endpoint, {
    headers: { apikey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`Staging auth settings returned HTTP ${response.status}`);
  const settings = await response.json();
  if (settings.external?.email !== true) throw new Error('Email sign-in is disabled in staging');
  console.log('Staging auth accepted the publishable key and supports email sign-in.');
}

checkStagingAuth().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
