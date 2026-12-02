export function resolveWebOrigin(nodeEnv: string | undefined, configuredOrigin: string | undefined): string {
  if (!configuredOrigin?.trim()) {
    if (nodeEnv === 'production') throw new Error('WEB_ORIGIN must be configured in production.');
    return 'http://localhost:3000';
  }
  let parsed: URL;
  try { parsed = new URL(configuredOrigin); } catch { throw new Error('WEB_ORIGIN must be a valid absolute URL.'); }
  const isLocalHttp = parsed.protocol === 'http:' &&
    (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1' || parsed.hostname === '[::1]');
  if (parsed.protocol !== 'https:' && !isLocalHttp) throw new Error('WEB_ORIGIN must use HTTPS (localhost HTTP is allowed).');
  if (parsed.hostname.includes('*') || parsed.origin !== configuredOrigin || parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new Error('WEB_ORIGIN must contain only an exact origin (no wildcards, path, credentials, query, or fragment).');
  }
  return parsed.origin;
}
export function resolveWebOrigins(nodeEnv: string | undefined, configuredOrigins: string | undefined): string[] {
  if (!configuredOrigins?.trim()) return [resolveWebOrigin(nodeEnv, configuredOrigins)];
  const values = configuredOrigins.split(',').map((value) => value.trim());
  if (values.some((value) => !value)) throw new Error('WEB_ORIGIN contains an empty origin.');
  return [...new Set(values.map((value) => resolveWebOrigin(nodeEnv, value)))];
}
export function resolveApiCorsOrigins(nodeEnv: string | undefined, configuredWebOrigins: string | undefined, configuredGameOrigins: string | undefined): string[] {
  const web = resolveWebOrigins(nodeEnv, configuredWebOrigins);
  if (!configuredGameOrigins?.trim()) return web;
  const game = configuredGameOrigins.split(',').map((value) => value.trim());
  if (game.some((value) => !value)) throw new Error('GAME9K_ALLOWED_GAME_ORIGINS contains an empty origin.');
  return [...new Set([...web, ...resolveWebOrigins('production', game.join(','))])];
}
