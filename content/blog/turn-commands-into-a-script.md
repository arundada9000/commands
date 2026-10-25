---
title: Turn the commands you repeat into a script that asks for the blanks
desc: If you run the same four commands every week, save them once. How to write a small, safe bash or PowerShell script, and let Command Deck do the typing.
tool: pnpm
tag: RUN JOB 1
date: 2027-01-01
answer: Put the commands in a file, start it with set -euo pipefail so it stops at the first error, and use read -rp to ask for values that change.
order: 8
---
You have a routine. Fetch, rebase, test, push. Typing it is not hard, but one day you will skip the second step.

## The smallest useful script

```sh
#!/usr/bin/env bash
# Update a feature branch
set -euo pipefail

read -rp "main branch: " MAIN_BRANCH

git fetch origin
git rebase origin/"${MAIN_BRANCH}"
git push --force-with-lease
```

Save it as `update.sh`, then run `bash update.sh`.

## What set -euo pipefail does

- `-e` stops at the first command that fails. Without it, a failed rebase would be followed by a push.
- `-u` stops if you use a variable that was never set.
- `-o pipefail` counts a pipeline as failed if any part of it fails, not only the last.

It is not perfect. A command inside an `if` can fail without stopping the script, which is usually what you want.

## Why the quotes matter

`"${MAIN_BRANCH}"` keeps the value in one piece even if it contains a space. Without quotes, a folder called `My Files` turns into two arguments, and a delete command gets two wrong targets.

## The same in PowerShell

```powershell
$ErrorActionPreference = "Stop"
$main_branch = Read-Host "main branch"

git fetch origin
if ($LASTEXITCODE) { exit $LASTEXITCODE }
git rebase "origin/$main_branch"
```

`$ErrorActionPreference` covers PowerShell's own commands. Programs like git report failure through `$LASTEXITCODE`, so each one needs a check.

## Or stack the cards

The [job builder](/job) writes this for you. Press the plus on each card you need, drag them into order and choose bash or PowerShell. Gaps become questions, quotes are handled and the error checks are included. Read the result before you run it, as you would with any script.
