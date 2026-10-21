---
title: Next.js caching after version 15: what is cached and what is not
desc: Next.js 15 stopped caching fetch by default and version 16 went further. What that means for your pages, with the few lines you need to control it.
tool: nextjs
tag: USE CACHE
date: 2026-09-24
answer: Since Next.js 15, fetch is not cached unless you ask. Use cache: 'force-cache' or next: { revalidate: 3600 } on the request, or the use cache directive with Cache Components in Next.js 16.
updated: 2027-01-01
order: 13
---
In Next.js 14 a `fetch` on the server was cached unless you said otherwise. People kept seeing old data and could not tell why. Version 15 turned the default around.

## The default now

```js
// Runs on every request
await fetch(url);

// Kept until you clear it
await fetch(url, { cache: "force-cache" });

// Kept for an hour
await fetch(url, { next: { revalidate: 3600 } });
```

One catch: a page with no dynamic parts is still built ahead of time. An uncached `fetch` on such a page runs once, during the build. If the page must be fresh, call `await connection()` or read cookies or headers, which makes it render on each request.

## Clearing it

Give the request a tag, then clear the tag after a change:

```js
await fetch(url, { next: { tags: ["posts"] } });
```

`revalidatePath("/blog")` clears a route. `revalidateTag` clears everything with that tag. In Next.js 16, `revalidateTag` takes a second argument such as `"max"`, and there is `updateTag` for server actions where the user must see their own change at once.

## Next.js 16 and use cache

Version 16 added Cache Components. You turn them on with `cacheComponents: true` in the config, and then mark what to cache:

```js
async function getPosts() {
  "use cache";
  return db.posts.findMany();
}
```

It works for any function, not only `fetch`. The older experimental partial prerendering flag was removed in favour of this.

## Check what you got

Run a build and read the list of routes it prints:

```sh
npm run build
```

Each route has a symbol for static or dynamic. If one surprises you, something on that page reads the request.

These details move between releases, so check the [Next.js docs](https://nextjs.org/docs) for your version. Commands that were removed along the way are marked on the [Next.js page](/nextjs-commands).
