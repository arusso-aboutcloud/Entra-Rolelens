// Cloudflare Pages Function: proxies /api/* server-side to the rolelens
// worker, so the browser only ever talks to entrarolelens.aboutcloud.io.
//
// Before this, the frontend called rolelens-worker.russo-antonio76.workers.dev
// directly from the browser. Some privacy-strict browser configurations
// (e.g. Edge InPrivate's default "strict" tracking prevention) block
// requests to *.workers.dev outright -- it's a shared wildcard domain used
// by thousands of unrelated Workers, some historically abused for
// ads/tracking, so some tracking-protection lists flag the whole pattern.
// That showed up as a false "Offline" badge even though the API itself was
// healthy. Proxying through the same origin as the site sidesteps that
// entirely (and drops the CORS dependency too).
const WORKER_ORIGIN = 'https://rolelens-worker.russo-antonio76.workers.dev';

export async function onRequest({ request }) {
  const url = new URL(request.url);
  const target = new URL(url.pathname + url.search, WORKER_ORIGIN);
  const upstream = await fetch(target.toString(), {
    method: request.method,
    headers: request.headers,
  });
  return new Response(upstream.body, upstream);
}
