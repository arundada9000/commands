---
title: How to undo almost anything in Git
desc: Wrong commit, wrong branch, bad merge, deleted branch. Find your situation in the table and copy the command that fixes it, without losing work.
tool: git
tag: GIT UNDO
date: 2027-01-01
answer: To undo your last commit and keep the changes, run git reset --soft HEAD~1. If you already pushed it, run git revert HEAD, which adds a new commit that cancels the old one.
order: 3
---
Most Git trouble comes down to one question: has anyone else seen the commit? If not, you can rewrite it. If yes, add a new commit that reverses it.

## Find your situation

| What happened | Run this |
| Last commit was too early, not pushed | `git reset --soft HEAD~1` |
| Commit message has a typo, not pushed | `git commit --amend -m "new message"` |
| Forgot a file in the last commit | `git add file` then `git commit --amend --no-edit` |
| Bad commit is already pushed | `git revert <commit>` |
| Staged a file by mistake | `git restore --staged file` |
| Want to drop edits to one file | `git restore file` |
| In the middle of a messy merge | `git merge --abort` |
| In the middle of a messy rebase | `git rebase --abort` |

`git restore file` is the one to slow down for. Edits that were never committed are not stored anywhere, so Git cannot bring them back.

## Committed to the wrong branch

You made one commit on main that belongs on a new branch, and you have not pushed.

```sh
git branch my-feature
git reset --hard HEAD~1
git switch my-feature
```

The first line puts a label on your commit. The second moves main back by one. Because the label exists, nothing is lost. Check that `git status` is clean before the hard reset, since it also throws away uncommitted edits.

## Brought back from a hard reset

Git keeps a private list of every place your branch has pointed. It is called the reflog.

```sh
git reflog
git switch -c rescue a1b2c3d
```

Find the line from before the accident, copy its hash and make a branch there. By default Git keeps entries like this for at least 30 days, and they exist only on your own computer.

## Undoing a pushed merge

```sh
git revert -m 1 <merge-commit>
```

`-m 1` tells Git to keep the side you merged into. If you later want that branch back, you have to revert the revert first, because Git thinks its commits are already in.

## Keep it within reach

There is a ready-made job for the first case: [undo the last commit, keep the work](/job#start=undo-last-commit). The full set is on the [Git commands](/git-commands) page.
