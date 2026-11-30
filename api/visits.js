// /api/visits: counts human visitors. Vercel function + Upstash Redis.
//
//   POST  counts this visit if it is a new person, then returns { count }
//   GET   only returns { count } (open it in a browser to check the setup)
//
// Needs KV_REST_API_URL and KV_REST_API_TOKEN. Vercel adds both when you
// connect an Upstash Redis database to the project. See README.md.

const KEY = 'portfolio:unique-visitors';
const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|curl|wget|python|axios|node-fetch|go-http|facebookexternalhit|whatsapp|telegram|discord|slack|monitor|uptime|pingdom/i;

async function redis(url, token, command) {
  const r = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
  });
  if (!r.ok) throw new Error(`redis ${r.status}`);
  return (await r.json()).result;
}

function looksHuman(req) {
  const ua = String(req.headers['user-agent'] || '');
  const site = req.headers['sec-fetch-site']; // browsers send it; absent in old ones
  return ua !== '' && !BOT.test(ua) && (!site || site === 'same-origin');
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return res.status(503).json({ error: 'counter-not-configured' });
  if (req.method !== 'GET' && req.method !== 'POST') return res.status(405).json({ error: 'method-not-allowed' });

  try {
    let count;

    if (req.method === 'POST' && looksHuman(req)) {
      const hasCookie = /(?:^|;\s*)v=1(?:;|$)/.test(req.headers.cookie || '');

      if (!hasCookie) {
        // New browser: count it, then remember it with a cookie. The cookie is
        // only set after the count went through, so a Redis error loses nothing.
        count = await redis(url, token, ['INCR', KEY]);

        const secure = req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '';
        res.setHeader('Set-Cookie', `v=1; Max-Age=31536000; Path=/; HttpOnly; SameSite=Lax${secure}`);
      }
    }

    if (count === undefined) count = await redis(url, token, ['GET', KEY]);
    return res.status(200).json({ count: Number(count) || 0 });
  } catch (e) {
    return res.status(500).json({ error: 'counter-error' });
  }
}
