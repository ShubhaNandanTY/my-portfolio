# Portfolio

One page, no build step, no backend.

```
index.html      the whole site. Colours are the variables at the top of the style block
                (a light set and a dark set). A first visit follows the visitor's system
                setting, and the Dark/Light button in the top bar remembers the choice.
photo.jpg       the photo in the sidebar
```

## Putting it online

Vercel deploys this GitHub repo (ShubhaNandanTY/my-portfolio) by itself.

- Push a branch and Vercel builds a preview link for it. Previews are behind
  Vercel login.
- Merge to `main` and shubndan.vercel.app updates within a minute or so.

The repo is public, so anything you push is readable by anyone.

Two Vercel projects are connected to this repo. `my-portfolio-1erk` serves
shubndan.vercel.app. `my-portfolio` has failed on every push since July and
does not affect the live site.

If `git push` over SSH fails with a publickey error, run `gh auth setup-git`
and push to `https://github.com/ShubhaNandanTY/my-portfolio.git` instead.

## Editing

Edit `index.html`, commit, push. Vercel redeploys.

## Visitor counter

There isn't one. An earlier version had a cookie-based counter that stored its
total in Upstash Redis. It was removed before it ever counted a visit, because
the database was never connected. It is in git history (`api/visits.js` in
commit b7f7ea2) if you want it back.
