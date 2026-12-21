// Staging smoke checks must reach the deployment currently serving this URL.
export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json(
    { status: 'ok', commit: process.env.VERCEL_GIT_COMMIT_SHA || null },
    { headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } }
  );
}
