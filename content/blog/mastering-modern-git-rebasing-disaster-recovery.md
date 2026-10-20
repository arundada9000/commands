---
title: Git rebase, bisect and reflog, explained with real use
desc: Tidy your commits before review, find the commit that broke the build and get back work you thought was gone. Three Git tools worth an hour of your time.
tool: git
tag: GIT REBASE
date: 2026-09-24
answer: Use git rebase -i to tidy commits nobody else has, git bisect to find which commit broke something, and git reflog to find commits that seem lost.
updated: 2027-01-01
order: 10
---
Most days you need about eight Git commands. These three are for the other days.

## Tidy up with interactive rebase

You made six commits, and three of them say "fix". Before asking for a review, squash them:

```sh
git rebase -i HEAD~6
```

An editor opens with one line per commit, oldest first. Change the first word of a line:

| Word | What it does |
| `pick` | Keep the commit |
| `reword` | Keep it, change the message |
| `squash` | Join it to the one above, keep both messages |
| `fixup` | Join it to the one above, drop its message |
| `drop` | Delete it |

Only do this to commits you have not shared. A rebase makes new commits with new hashes, and anyone who has the old ones will end up with both.

## Find the bad commit with bisect

Something worked last week and does not now. There are 200 commits in between. Bisect tests the middle one, then the middle of what is left, so 200 commits take about eight checks.

```sh
git bisect start
git bisect bad
git bisect good v2.4.0
```

Git checks out a commit. Test it, then type `git bisect good` or `git bisect bad`. If a command can test it for you, hand over the whole job:

```sh
git bisect run npm test
git bisect reset
```

The last line takes you back to where you started.

## Get work back with the reflog

```sh
git reflog
```

This lists every place your HEAD has been, including commits no branch points to. Find the one you want and give it a name:

```sh
git switch -c rescue e5f6a7b
```

The reflog is local. It will not help with a commit you never had on this computer.

## Conflicts you keep solving

If you rebase a long branch often, you solve the same conflict again and again. Tell Git to remember your answers:

```sh
git config --global rerere.enabled true
```

For single mistakes rather than big clean-ups, see [how to undo almost anything in Git](/blog/undo-almost-anything-in-git).
