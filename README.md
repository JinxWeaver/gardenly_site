# Gardenly — web sample

A sample of Gardenly that runs in the browser. It opens on a made-up garden
kept in memory: you can explore and change things, but nothing is saved, and
everything resets when the page is reloaded.

This folder is a ready-built static site. There's no server side, so any
static host can serve it as it is (GitHub Pages, Netlify, Cloudflare Pages,
or any web server). After the first visit it also opens offline.

## Hosting

This build is made for GitHub Pages at
https://jinxweaver.github.io/gardenly_site/ (Settings → Pages → deploy from
branch `main`, folder `/ (root)`). It expects to be served from the
`/gardenly_site/` path; another address needs a build made for that path.

`.nojekyll` tells GitHub Pages to serve the files as they are.
