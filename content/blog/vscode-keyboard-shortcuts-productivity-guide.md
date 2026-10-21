---
title: The VS Code shortcuts that are worth the effort
desc: You will not learn 259 shortcuts. These few save the most time: multiple cursors, moving between files, editing lines and stepping through code.
tool: vscode
tag: CTRL+D
date: 2026-09-24
answer: Start with Ctrl+P to open files, Ctrl+D to select the next match, Alt+Up and Down to move a line, and Ctrl+Shift+P for everything else. On a Mac use Cmd in place of Ctrl.
updated: 2027-01-01
order: 15
---
Pick three from this page, use them for a week, then come back. On a Mac, read Ctrl as Cmd and Alt as Option unless the table says otherwise.

## Get to the right place

| Keys | What it does |
| `Ctrl+P` | Open a file by typing part of its name |
| `Ctrl+Shift+O` | Jump to a function or heading in this file |
| `Ctrl+T` | Jump to a symbol anywhere in the project |
| `Ctrl+G` | Go to a line. On a Mac this stays Ctrl+G |
| `F12` | Go to where something is defined |
| `Alt+Left` | Go back. On a Mac it is Ctrl and hyphen |

Going back is the underrated one. Jump to a definition, read it, return.

## Change many things at once

Put the cursor on a word and press `Ctrl+D`. It selects the next place the word appears, and every press adds another. Type, and they all change. If you grab one too many, `Ctrl+U` takes the last one back.

`Ctrl+Shift+L` selects every match in the file in one go. To rename a variable properly, press `F2` instead, since that understands the code.

## Work with whole lines

- `Alt+Up` and `Alt+Down` move the line
- `Shift+Alt+Down` copies it. On Linux it is `Ctrl+Shift+Alt+Down`
- `Ctrl+Shift+K` deletes it
- `Ctrl+/` turns it into a comment

## Debug without the toolbar

`F9` sets a breakpoint, `F5` starts, `F10` steps over and `F11` steps in. On laptops you may need to hold Fn as well.

## If nothing happens

Another program or extension may own those keys. Press `Ctrl+K` then `Ctrl+S`, search for the action, and change it there.

The [full list](/vscode-shortcuts) has 259 cards, and the [drill](/drill) can quiz you on them.
