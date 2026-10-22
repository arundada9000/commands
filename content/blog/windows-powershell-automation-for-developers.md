---
title: PowerShell for people who think in bash
desc: PowerShell passes objects, not text. Once that clicks the rest makes sense. Pipelines, a useful profile, winget and WSL, for developers new to it.
tool: windows
tag: GET-HELP
date: 2026-09-24
answer: PowerShell commands pass objects with named properties along the pipe, so you filter with Where-Object and pick fields with Select-Object instead of cutting up text with grep and awk.
updated: 2027-01-01
order: 16
---
If you try to use PowerShell like bash, it feels wordy and odd. It is solving a different problem.

## Objects, not text

In bash you would run `ps aux`, then cut out the columns you need. In PowerShell the columns already have names:

```powershell
Get-Process | Where-Object WorkingSet -gt 500MB | Sort-Object WorkingSet -Descending | Select-Object Name, Id
```

To see what an object offers, pipe it to `Get-Member`:

```powershell
Get-Process | Get-Member
```

It answers most "how do I get the..." questions on its own.

## Names you can guess

Commands are a verb, a hyphen and a noun. `Get-Service`, `Stop-Service`, `Restart-Service`. If you know the noun, `Get-Command -Noun Service` lists the rest.

## A profile that helps

`$PROFILE` is the PowerShell version of `.bashrc`. The file may not exist yet:

```powershell
if (!(Test-Path $PROFILE)) { New-Item $PROFILE -Force }
notepad $PROFILE
```

Add a few familiar names:

```powershell
function which ($name) { (Get-Command $name).Source }
function touch ($file) { if (Test-Path $file) { (Get-Item $file).LastWriteTime = Get-Date } else { New-Item $file } }
```

If Windows refuses to run scripts, this allows your own while still blocking unsigned ones from the internet:

```powershell
Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
```

## Install tools with winget

```powershell
winget install --id Git.Git -e
winget upgrade --all
```

## Two versions

Windows comes with Windows PowerShell 5.1. PowerShell 7 is a separate install, starts with `pwsh` and gets the new features. `$PSVersionTable.PSVersion` tells you which one you are in.

Coming from Linux or a Mac? The [translate page](/translate) puts the commands side by side.
