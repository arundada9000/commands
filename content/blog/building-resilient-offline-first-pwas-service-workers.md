---
title: How Command Deck works with no internet
desc: One visit and the whole site is on your device. How its service worker stores pages, how updates arrive without breaking things and what to copy for yours.
tool: npm
tag: OFFLINE OK
date: 2026-09-24
answer: A service worker saves the pages, styles, fonts and data on your first visit. After that it answers requests from that copy when the network is slow or missing.
updated: 2027-01-01
order: 18
---
People look up commands when something is broken, and sometimes the broken thing is the network. So the deck has to work without one.

## What gets saved

On your first visit a service worker saves the main pages, the styles and scripts, the fonts and the whole deck. That is the basic move:

```js
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open("deck-1").then((c) => c.addAll(FILES)));
});
```

`addAll` fails as a whole if one file fails, which is what you want here. A half-saved site is worse than none. Blog posts are saved when you open them.

## Which copy you get

- **Styles, scripts and data** have a version in their address, so the saved copy is always right and is used first.
- **Pages** are fetched first, with the saved copy as the backup. If the network takes more than three seconds, you get the saved one.

That second rule matters more than full offline support. Weak hotel Wi-Fi is more common than no signal, and it is worse, because requests hang instead of failing.

## Updating without a surprise

The classic mistake is to switch to the new version while someone is using the old one. Here the new version waits, and a small ticket says a newer deck is ready. It changes over when you press it.

```js
self.addEventListener("message", (event) => {
  if (event.data === "skip") self.skipWaiting();
});
```

## Two mistakes to avoid

**Saving error pages.** Check `response.ok` before you store anything, or a five-minute outage can stick around for weeks.

**Saving the service worker file itself.** Serve `sw.js` with `no-cache`, so browsers can always find the next version.

## Try it

Open the site, turn on airplane mode and search for something. Then [install it](/help#offline) and it gets its own icon too.
