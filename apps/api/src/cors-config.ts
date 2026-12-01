export function resolveWebOrigin(nodeEnv: string | undefined, configuredOrigin: string | undefined): string {
  if (!configuredOrigin?.trim()) {
    if (nodeEnv === 'production') {
      throw new Error('WEB_ORIGIN must be configured in production.');
    }
    return 'http://localhost:3000';
  }

  let parsed: URL;
  try {
    parsed = new URL(configuredOrigin);
  } catch {
    throw new Error('WEB_ORIGIN must be a valid absolute URL.');
  }

  const isLocalHttp = parsed.protocol === 'http:' &&
    (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1' || parsed.hostname === '[::1]');
  if (parsed.protocol !== 'https:' && !isLocalHttp) {
    throw new Error('WEB_ORIGIN must use HTTPS (localhost HTTP is allowed).');
  }
  if (parsed.origin !== configuredOrigin || parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new Error('WEB_ORIGIN must contain only an origin (no path, credentials, query, or fragment).');
  }
  return parsed.origin;
}
