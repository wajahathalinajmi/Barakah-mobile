export type RecoveryCredentials = { kind: 'code'; code: string };

export function recoveryCredentials(raw: string, schemes: readonly string[]): RecoveryCredentials | null {
  try {
    const url = new URL(raw);
    if (!schemes.includes(url.protocol.slice(0, -1)) || url.username || url.password || url.port || url.hash) return null;
    const route = `${url.hostname}${url.pathname}`.replace(/^\/+|\/+$/g, '');
    if (route !== 'reset-password') return null;
    const codes = url.searchParams.getAll('code');
    if (codes.length !== 1 || !codes[0].trim() || url.searchParams.has('access_token') || url.searchParams.has('refresh_token')) return null;
    return { kind: 'code', code: codes[0] };
  } catch {
    return null;
  }
}
