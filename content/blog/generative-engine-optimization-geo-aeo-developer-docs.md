---
title: Writing docs that people, Google and AI assistants can all use
desc: Put the answer first, give each topic its own address and say only what is true. What we changed on this site so that search engines and AI tools can read it.
tool: vscode
tag: ANSWER 1ST
date: 2026-09-24
answer: Answer the question in the first two sentences, give every topic its own page with a real address, and make sure the full text is in the HTML before any JavaScript runs.
updated: 2027-01-01
order: 19
---
The first version of this site had ten articles, and search engines could see none of them. Each one lived behind a `#` in the address, and search engines ignore that part. To Google the whole site was a single page.

## Give each topic an address

`/#article/git` became `/blog/git`. If you do one thing from this page, check this one. Ask for a page with JavaScript off and see what comes back:

```sh
curl -s https://easycommands.vercel.app/git-commands | grep -c "<article"
```

If the text is not there, many crawlers will not see it either. Several AI crawlers do not run JavaScript at all.

## Answer first

Every post here begins with a short answer box. A person in a hurry can stop there. A search engine or an assistant can quote it without guessing which paragraph matters. Write the two sentences you would say out loud, then explain.

## Label what things are

Structured data tells machines what a page is: an article, a question list, a person. It must match what readers can see. Google stopped showing question-and-answer results for most sites in 2023, so add it for clarity and do not expect a bigger search result.

## Leave a map

- `sitemap.xml` lists every page with the date it really changed
- `llms.txt` is a plain summary for AI tools. It is a proposal and not a standard, and support varies, but it costs nothing
- `feed.xml` lets people follow along without an algorithm

## Say only what you know

The early articles here contained a made-up speed claim and a few shortcuts that did not exist. They read well. They were wrong. Fixing them did more for this site than any tag could.

If you would rather use the data than read about it, it is [here as JSON](/api).
