---
title: Port 3000 already in use? Find it and free it
desc: EADDRINUSE means another program has your port. The exact commands to see which one and stop it on Windows, Mac and Linux.
tool: linux
tag: PORT 3000
date: 2027-01-01
answer: On Mac or Linux, run lsof -i :3000 to see the program and kill its PID. On Windows, run netstat -ano | findstr :3000, then taskkill /pid followed by the number in the last column.
order: 5
---
You start your dev server and it says `EADDRINUSE`, or "port 3000 is already in use". Usually it is an earlier copy of the same server that did not close.

## Mac

```sh
lsof -i :3000
kill 12345
```

The number you need is in the PID column. If the program ignores you after a few seconds, `kill -9 12345` forces it, with no chance to save.

## Linux

```sh
ss -ltnp | grep :3000
kill 12345
```

`ss` comes with nearly every distribution. You may need `sudo` to see programs owned by another user.

## Windows

```bat
netstat -ano | findstr :3000
taskkill /pid 12345 /f
```

The process ID is the last number on the line. Look for the line that says `LISTENING`. In PowerShell you can do it in one go:

```powershell
Get-NetTCPConnection -LocalPort 3000 -State Listen | ForEach-Object { Stop-Process -Id $_.OwningProcess }
```

## Check before you stop it

Look at the program name first. On a Mac, port 5000 is often AirPlay Receiver, which you turn off in System Settings rather than kill. Port 5432 is probably your PostgreSQL database.

## Or just move

Most dev servers take another port. With Next.js:

```sh
npm run dev -- -p 3001
```

Mac users can keep [the two-step job](/job#start=free-a-port) handy.
