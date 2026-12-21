import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

export function targets({ WEB_ORIGIN, API_ORIGIN, GITHUB_SHA }) {
  if (!/^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(WEB_ORIGIN) ||
      !/^https:\/\/[a-z0-9-]+\.onrender\.com$/.test(API_ORIGIN) ||
      !/^[0-9a-f]{40}$/.test(GITHUB_SHA)) {
    throw new Error('Invalid staging origins or commit. See scripts/ci.md.');
  }
  return [WEB_ORIGIN + '/release.json', API_ORIGIN + '/api/health'];
}

export async function ready(env, request = fetch) {
  const statuses = await Promise.all(targets(env).map(async url => {
    try {
      const response = await request(url, {
        redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(8000)
      });
      if (!response.ok) return false;
      const result = await response.json();
      return result.status === 'ok' && result.commit === env.GITHUB_SHA;
    } catch {
      return false;
    }
  }));
  return statuses.every(Boolean);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  targets(process.env);
  if (process.argv[2] !== '--validate-only') {
    for (let attempt = 1; attempt <= 50; attempt++) {
      if (await ready(process.env)) {
        console.log('Both staging services are serving', process.env.GITHUB_SHA);
        break;
      }
      if (attempt === 50) throw new Error('Staging failed to serve the verified commit.');
      console.log('Waiting for staging services', attempt);
      await delay(12000);
    }
  }
}
