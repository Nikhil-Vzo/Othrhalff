import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Optionally load local env files if dotenv is installed (local testing)
try {
  const dotenv = await import('dotenv');
  dotenv.default?.config({ path: path.resolve(__dirname, '../client/.env') });
  dotenv.default?.config({ path: path.resolve(__dirname, '../client/.env.local') });
  dotenv.default?.config({ path: path.resolve(__dirname, '../server/.env') });
} catch {
  // In CI, variables are injected directly via process.env
}

const SUPABASE_URL = (
  process.env.VITE_SUPABASE_URL ||
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  process.env.SUPABASE_URL ||
  'https://cthyiegohnvqtepzoqjf.supabase.co'
).trim();

const SUPABASE_ANON_KEY = (
  process.env.VITE_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  ''
).trim();

async function sendKeepAliveRequests() {
  console.log(`[${new Date().toISOString()}] Starting Supabase Keep-Alive & Site Ping...`);

  // Probe availability without downloading student data or requiring a user session.
  let authHealthy = false;
  if (SUPABASE_ANON_KEY) {
    const headers = { apikey: SUPABASE_ANON_KEY };
    // The public board is sufficient to wake the database. Private tables
    // require a signed-in student and are unsuitable for a scheduled probe.
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/confessions?select=id&limit=1`, {
        headers, method: 'HEAD', signal: AbortSignal.timeout(10000), redirect: 'error'
      });
      console.log(`  Public board (HEAD): HTTP ${res.status}`);
      if (!res.ok) process.exitCode = 1;
    } catch {
      console.error('  Public board probe unavailable.');
      process.exitCode = 1;
    }
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/health`, {
        headers, signal: AbortSignal.timeout(10000), redirect: 'error'
      });
      authHealthy = res.ok;
      console.log(`  Supabase Auth Health Ping: HTTP ${res.status}`);
    } catch {
      console.error('  Supabase Auth health check unavailable.');
    }
  } else {
    console.error('Missing public Supabase key. Configure VITE_SUPABASE_ANON_KEY in GitHub Actions.');
  }

  // Frontend Site Ping (wakes up client and server)
  const siteUrls = ['https://othrhalff.in', 'https://othrhalff.vercel.app'];
  for (const siteUrl of siteUrls) {
    try {
      const res = await fetch(siteUrl, {
        signal: AbortSignal.timeout(15000),
        headers: { 'User-Agent': 'Othrhalff-Supabase-KeepAliveBot/1.0' }
      });
      console.log(`  Site Ping (${siteUrl}): HTTP ${res.status}`);
    } catch (err) {
      console.warn(`  ✗ Site Ping (${siteUrl}) failed:`, err?.message || err);
    }
  }

  if (!authHealthy) {
    process.exitCode = 1;
    console.error('Supabase Auth health check failed.');
  }
}

// Execute immediately
await sendKeepAliveRequests();

// If --watch or --loop argument is passed, repeat every 24 hours
if (process.argv.includes('--watch') || process.argv.includes('--loop')) {
  console.log('Bot is running in continuous mode (pinging every 24 hours)...');
  const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;
  setInterval(async () => {
    await sendKeepAliveRequests();
  }, TWENTY_FOUR_HOURS);
}
