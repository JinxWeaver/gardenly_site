# Gardenly — web sample

A sample of Gardenly that runs in the browser. It opens on a made-up garden
kept in memory: you can explore and change things, but nothing is saved, and
everything resets when the page is reloaded.

This folder is a ready-built static site. There's no server side, so any
static host can serve it as it is (GitHub Pages, Netlify, Cloudflare Pages,
or any web server). After the first visit it also opens offline.

## Try it locally

It has to be served over http; opening `index.html` directly won't work.

```
python -m http.server 8000
```

Run that inside this folder, then open http://localhost:8000.

## Hosting

The site expects to be served from the root of its address (for example
`https://gardenly.example.com/`). Serving it from a sub-path such as
`https://<user>.github.io/<repo>/` needs a build made for that path.
