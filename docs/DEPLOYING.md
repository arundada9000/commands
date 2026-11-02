# Deploying

The site is on Vercel. Every push to `main` is built with `npm run build` and published from `dist/`. `vercel.json` holds the build settings, security headers, caching and redirects.

Live address: https://easycommands.vercel.app

## Before you push

```bash
npm test
npm run check
npm run smoke
npm run sweep
```

## Changing the address

Change `SITE.url` in `src/site.mjs`. The canonical tags, sitemap, feed, share images and `robots.txt` follow it. The address is also in `src/script.mjs`, `README.md` and the custom search tip in two posts.

## Search engines

- The sitemap is at `/sitemap.xml` and is listed in `robots.txt`.
- After publishing new pages, resubmit the sitemap in Google Search Console and request indexing for the most important ones.
- `/llms.txt` and `/llms-full.txt` are plain summaries for AI tools.

## If something breaks

In Vercel, open Deployments, find the last good one and choose Instant Rollback. Then fix it on `main`.

The service worker keeps visitors on the version they have until they accept the update. `sw.js` is served with `no-cache`, so a fixed version is found on the next visit.
