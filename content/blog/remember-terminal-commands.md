---
title: How to remember terminal commands without flashcards
desc: You look up the same command for the tenth time. Why that happens, which commands are worth learning and a two-minute routine that makes them stick.
tool: mac
tag: REMEMBER
date: 2027-01-01
answer: Try to recall the command before you look it up, even if you get it wrong. Learn only the ones you use weekly, and practise them on several short days instead of one long one.
order: 9
---
Looking something up feels like learning. Mostly it is not. You recognize the answer, paste it and forget it by lunch.

## Guess first

Before you search, type your best guess. Getting it wrong and then seeing the right answer helps you remember far more than reading it does. Researchers call this the testing effect, and it is one of the better supported ideas about memory.

## Learn the parts, not the line

`tar -xzvf` is hard to remember as a shape. As parts it is fine: extract, gzip, verbose, file. The same goes for `git log -p`, where p is for patch, and `grep -rn`, which is recursive with line numbers.

## Choose about twenty

You do not need hundreds. Your shell history knows which ones matter to you:

```sh
history | awk '{print $2, $3}' | sort | uniq -c | sort -rn | head -20
```

Learn those. Look up the rest.

## Spread it out

Two minutes on five days beats ten minutes on one. That is how the [daily drill](/drill) is built: ten cards, once a day, and the ones you missed are listed at the end so you can see them again.

## Three ways to practise

- **Pick the card** is the easiest. Use it for a tool you are new to.
- **Type it** is the useful one, since typing is what you do in real life.
- **Read the holes** will not make you faster at anything. It is fun.

If you tend to forget, set a reminder on the drill page. It can add a daily alert to your calendar.
