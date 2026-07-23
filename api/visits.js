// /api/visits — visitor counter backend (Vercel Serverless Function)
//
// Storage: Upstash Redis (add it free from the Vercel Marketplace:
// Project → Storage → Create Database → Upstash for Redis).
// Vercel then injects these env vars automatically:
//   KV_REST_API_URL   (or UPSTASH_REDIS_REST_URL)
//   KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_TOKEN)
//
// GET /api/visits          -> { count } (read only)
// GET /api/visits?hit=1    -> { count } (increment, then read)

const KEY = 'portfolio:unique-visitors';

export default async function handler(req, res) {
  const url =
    process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token =
    process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    // Backend not configured yet — frontend will use its fallback counter.
    return res.status(503).json({ error: 'kv-not-configured' });
  }

  const cmd = req.query.hit === '1' ? ['INCR', KEY] : ['GET', KEY];

  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(cmd),
    });
    const data = await r.json();
    const count = Number(data.result) || 0;

    // Cache reads briefly at the edge; never cache increments.
    res.setHeader(
      'Cache-Control',
      req.query.hit === '1' ? 'no-store' : 's-maxage=30, stale-while-revalidate'
    );
    return res.status(200).json({ count });
  } catch (e) {
    return res.status(500).json({ error: 'kv-error' });
  }
}
