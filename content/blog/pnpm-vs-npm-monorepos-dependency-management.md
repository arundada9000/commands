---
title: pnpm or npm: what actually differs
desc: pnpm saves disk space and stops you importing packages you never declared. How that works, how workspaces compare and when npm is the better choice.
tool: pnpm
tag: PNPM ADD
date: 2026-09-24
answer: pnpm keeps one copy of each package file on your disk and links it into projects. It also blocks imports of packages missing from your package.json. npm copies files and lets those imports through.
updated: 2027-01-01
order: 14
---
Both install the same packages from the same registry. The difference is what ends up in `node_modules`.

## One copy on disk

npm copies every package into every project. pnpm keeps each file once in a shared store and links to it. Ten projects that use the same React share one copy.

```sh
pnpm store path
pnpm store prune
```

Prune removes packages no project uses. It is safe, and the next install may be slower because it has to download them again.

## No borrowed packages

Say you install `express`, which depends on `debug`. With npm, `debug` sits at the top of `node_modules`, so `import debug from "debug"` works even though you never asked for it. Then Express drops it one day and your app breaks.

pnpm puts only your own dependencies at the top. That import fails straight away, which is the better time to find out.

## Workspaces

npm has workspaces too. pnpm's filters are where it pulls ahead:

```sh
pnpm --filter web dev
pnpm --filter "...[origin/main]" test
```

The second line tests the packages that changed since main, along with everything that depends on them.

## When to stay with npm

- It is already there with Node.
- A tool in your project expects a flat `node_modules`. React Native was the usual example for years. pnpm can copy that layout with `node-linker=hoisted`, but then you lose the strictness.
- The project is small and everyone knows npm.

## Moving over

```sh
pnpm import
pnpm install
```

`pnpm import` reads your existing lockfile, so versions stay put. Delete `package-lock.json` after checking that the app runs. Errors about missing modules are the borrowed packages from above: add each one with `pnpm add`.

All 198 cards are on the [pnpm commands](/pnpm-commands) page.
