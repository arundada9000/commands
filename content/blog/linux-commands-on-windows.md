---
title: Linux commands and what to type on Windows instead
desc: You know ls, grep and kill, and now you are at a Windows prompt. The equivalents that matter in PowerShell and Command Prompt, and the traps in each.
tool: windows
tag: LS = DIR
date: 2027-01-01
answer: In PowerShell, ls, cat, cp, mv, rm, pwd and kill already work as aliases, but Linux options such as -la do not. Use Get-ChildItem -Force for ls -la, Select-String for grep and Get-Command for which.
order: 4
---
PowerShell looks friendly to Linux users at first. `ls` works. Then `ls -la` fails, and that sets the tone.

## Why the names work but the options do not

In PowerShell, `ls` is another name for `Get-ChildItem`. It never was the Linux program, so it has its own options.

| Linux | PowerShell | Command Prompt |
| `ls -la` | `Get-ChildItem -Force` | `dir /a` |
| `grep -rn "text" .` | `Get-ChildItem -Recurse -File \| Select-String "text"` | `findstr /s /n "text" *` |
| `which node` | `(Get-Command node).Source` | `where node` |
| `tail -f app.log` | `Get-Content app.log -Wait -Tail 10` | none |
| `touch notes.txt` | `New-Item notes.txt` | `type nul > notes.txt` |
| `export A=1` | `$env:A = '1'` | `set A=1` |

## Three traps

**where is not where.** In PowerShell, `where` means `Where-Object`, which filters lists. To get the program, type `where.exe`.

**curl may not be curl.** In the older Windows PowerShell 5.1, `curl` is an alias for `Invoke-WebRequest`. Type `curl.exe` to get the real one. PowerShell 7 removed the alias.

**rm asks no questions.** `Remove-Item folder -Recurse` skips the Recycle Bin. Add `-WhatIf` first and it lists what it would delete without touching anything.

## Or bring Linux with you

On Windows 10 and 11, `wsl --install` sets up a real Linux system beside Windows. Use it when a project expects Linux tools. For looking at files and stopping processes, the built-in commands are quicker than switching.

The [translate page](/translate) has the full set for four shells, and you can search it from either side.
