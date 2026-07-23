# Shubhanandan T Y — Portfolio

Static frontend + tiny serverless backend for the visitor counter.

```
portfolio/
├── index.html       # the whole site (frontend)
├── photo.jpg        # profile photo
└── api/
    └── visits.js    # backend: /api/visits (visitor counter)
```

## Deploy (Vercel)

1. Push this folder to a GitHub repo (or `vercel deploy` from this folder).
2. Import the repo in Vercel — no build settings needed, it just works.

The site is fully functional immediately. The counter uses a public
fallback service until you set up the backend (step below), so nothing
breaks either way.

## Enable your own counter backend (recommended, ~2 minutes)

1. In your Vercel project: **Storage → Create Database → Upstash for Redis**
   (free tier is far more than enough).
2. Connect it to the project. Vercel injects `KV_REST_API_URL` and
   `KV_REST_API_TOKEN` automatically.
3. Redeploy. `/api/visits` now serves the count from your own Redis.

### Carry over your existing count

Set the starting number once, in the Upstash console (Data Browser → CLI):

```
SET portfolio:unique-visitors 123
```

(replace `123` with your current count shown on the old site).

## How counting works

- New visitor loads the page → frontend calls `/api/visits?hit=1` → count +1.
- Same browser again → frontend calls `/api/visits` (read-only, no +1),
  using a localStorage flag. So it counts unique browsers, and the total
  only ever grows.
- If `/api/visits` is unavailable (backend not set up yet), the frontend
  automatically falls back to the old CounterAPI counter, then to a badge
  image. The visitor never sees an error.

## Updating content

Everything lives in `index.html` — sections are plainly marked
(`<section id="news">`, `<section id="projects">`, …). Edit, commit, push;
Vercel redeploys automatically.

After deploying, update the `og:image` meta tag in `index.html` to the
absolute URL (e.g. `https://your-domain.vercel.app/photo.jpg`) so the
photo appears in LinkedIn link previews.
