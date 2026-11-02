# Writing a post

Add a file to `content/blog/`. Its name becomes the address, so `free-a-port.md` is served at `/blog/free-a-port`. Do not rename a post after publishing it.

```
---
title: Port 3000 already in use? Find it and free it
desc: One or two sentences for search results, 60 to 160 characters.
tool: linux
tag: PORT 3000
date: 2027-01-01
answer: The answer in two sentences. It is shown in a box at the top.
order: 5
---
Start here.
```

- `tool` sets the card colour and the link at the end. Use a tool id from `src/site.mjs`.
- `tag` is punched on the little card. Ten characters at most, in capitals.
- `updated` is optional. Use it only when the facts changed.
- `order` sorts posts that share a date.

Supported Markdown: `##` and `###` headings, lists, tables, code blocks, bold, inline code and links. Write `\|` for a pipe inside a table.

Then run `npm run art` for the share image and `npm test`.

Before publishing, run every command in the post, and check version-specific claims in the official docs.
