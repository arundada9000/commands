---
title: Commands worth reading twice before you press Enter
desc: rm -rf, git reset --hard, format, curl piped to a shell. What each one really does, why it bites and the safer habit to use instead.
tool: npm
tag: CAREFUL!
date: 2027-01-01
answer: Before any command that deletes, run the harmless version first: ls before rm, git clean -n before git clean -f, and -WhatIf on PowerShell's Remove-Item.
order: 6
---
Terminals do what you say, straight away. That is the appeal, and now and then the problem. These are the ones that catch people who know what they are doing.

## rm -rf with a variable

```sh
rm -rf "$BUILD_DIR/"
```

If `BUILD_DIR` is empty, this becomes `rm -rf /`. Modern Linux refuses that exact path, but `"$BUILD_DIR/"*` has no such guard. Writing `"${BUILD_DIR:?}"` makes the shell stop with an error when the variable is empty.

## git reset --hard

It removes commits from your branch, and those can be recovered. It also wipes uncommitted edits, and those cannot. Run `git stash` first. It costs a second.

## git push --force

If a teammate pushed since you last fetched, their work disappears from the branch. `git push --force-with-lease` does the same job but refuses in that case.

## Redirecting into the file you are reading

```sh
sort names.txt > names.txt
```

The shell empties the file before `sort` opens it. You get an empty file. Use `sort -o names.txt names.txt`.

## curl piped to a shell

`curl https://example.com/install.sh | sh` runs whatever that address returns today. Plenty of good tools install this way. Save the file, read it, then run it.

## chmod -R 777

It makes an error go away by letting every user change every file. The usual fix is ownership: `sudo chown -R "$USER" folder`.

## The habit

Before a command that changes many files, run one that only lists them. Same pattern, harmless verb.

| Before | Run first |
| `rm *.log` | `ls *.log` |
| `git clean -fd` | `git clean -nd` |
| `rsync --delete` | `rsync --delete --dry-run` |
| `Remove-Item` | `Remove-Item -WhatIf` |

Cards here that fall into this group say Careful and give the reason. You can list them all: open [the deck](/), choose Filter, then Careful.
