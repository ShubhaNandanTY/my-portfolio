# Portfolio

One page, no build step.

```
index.html      the whole site. Colours are the variables at the top of the style block
                (a light set and a dark set). A first visit follows the visitor's system
                setting, and the Dark/Light button in the top bar remembers the choice.
photo.jpg       the photo in the side panel
api/visits.js   visitor counter (Vercel function, stores the count in Redis)
```

## Putting it online

Vercel deploys this GitHub repo (ShubhaNandanTY/my-portfolio) by itself.

- Push a branch and Vercel builds a preview link for it.
- Merge to `main` and shubndan.vercel.app updates within a minute or so.

The repo is public, so anything you push is readable by anyone.

If `git push` over SSH fails with a publickey error, run `gh auth setup-git`
and push to `https://github.com/ShubhaNandanTY/my-portfolio.git` instead.

## Visitor counter: one-time setup

The count has to live in a database. A page alone cannot remember a total
between visitors. Until the database is connected, `/api/visits` answers
`503` and the visitors badge under the photo shows a dash instead of a number.
The same happens if you open `index.html` straight from disk, because a plain
file has no server behind it. Use a deployed preview, or `vercel dev`, to see
the real count.

1. Open the Vercel project that serves the site (the one behind
   shubndan.vercel.app). It has to be this project, because the keys belong
   to one project.
2. Storage → Create Database → Upstash for Redis (the free plan is plenty) →
   connect it to the project. Vercel adds `KV_REST_API_URL` and
   `KV_REST_API_TOKEN` by itself.
3. Redeploy.
4. Open `https://shubndan.vercel.app/api/visits`. It should show
   `{"count":0}` or a number, not a 503.

Still 503? Project → Settings → Environment Variables. You need
`KV_REST_API_URL` and `KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_URL` and
`UPSTASH_REDIS_REST_TOKEN`), enabled for **Production**. A custom prefix on the
names will not be picked up. Redeploy after any change.

A preview deploy that shares the same Redis store adds its visits to the real
count.

To start from a number other than 0, run this once in the Upstash console
(Data Browser → CLI):

```
SET portfolio:unique-visitors 123
```

## How a visit is counted

- The page sends `POST /api/visits`. The server answers with the total.
- A visit counts once per browser. Refreshing does not add to it and never
  resets it.
- It does not count: browsers that already carry the `v` cookie (1 year),
  and bots (by user agent, and because most never run the script).
- A phone and a laptop count twice, and so does the same person after
  clearing cookies. A browser set to block all cookies is counted on every
  load.
- Nothing about the visitor is stored except the total.

## Editing

Edit `index.html`, commit, push. Vercel redeploys.
