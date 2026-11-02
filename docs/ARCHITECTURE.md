# Architecture

Command Deck is a static site. `scripts/build.mjs` reads the data and writes finished HTML into `dist/`. There is no server code.

```
commands/*.json ─┐
content/blog/*.md├─> scripts/build.mjs ─> dist/ ─> Vercel
src/             ┘
```

## Folders

| Path | What is in it |
| --- | --- |
| `commands/` | The nine source files. Nothing in the build changes them |
| `content/blog/` | Posts in Markdown |
| `src/site.mjs` | Site name, author, and the title, intro and questions for each tool |
| `src/pages.mjs`, `src/blog.mjs` | Page bodies |
| `src/templates.mjs` | The shell around every page: head, header, footer |
| `src/card.mjs` | One command card. Used by the build and by the browser, so both match |
| `src/hollerith.mjs`, `src/art.mjs`, `src/scenes.mjs` | Punch card code, icons and illustrations |
| `src/notes.mjs` | The rules that mark a card as Careful, Retired or Check first |
| `src/translate.mjs`, `src/jobs.mjs`, `src/script.mjs` | Translate table, starter jobs, script writer |
| `src/js/` | What runs in the browser |
| `src/css/` | Four files, joined into one |
| `src/sw.js` | The service worker |
| `public/` | Files copied as they are |

## In the browser

`boot.js` runs in the head and sets the theme before anything is drawn. `core.js` is on every page: navigation, search palette, settings, sheets, sounds, cursor and the service worker. Then each page type loads one more file: `deck`, `job`, `drill` or `extra`.

The full deck is one packed file, `deck-data.js`. Deck pages load it at once. Other pages fetch it the first time you search. It is a script and not JSON so that a built copy also works when opened from disk.

## Ids

A card's id comes from its tool and command, such as `git-stash-pop`. Ids are used for stars and links, so they must stay the same. Version 1 stored stars by position, and `core.js` converts those once.

## Search

`src/js/search.js` scores each card. A word counts most when it is the command itself or the first word of the description, then title, tags and text. Synonyms are in the `GROUPS` list at the top. The tests list searches that must keep working. Add one when you fix a bad result.

## Stored on the device

Everything is in `localStorage` under `cd.`: `set`, `stars`, `recent`, `job`, `jobs`, `drill`, `intro` and the background photo.

## Offline

Assets carry a version in their address, taken from their contents, so the saved copy is always used first. Pages use the network first and fall back to the saved copy after three seconds. A new version waits until the visitor presses Update.
