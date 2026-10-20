---
title: Setting up the macOS Terminal: Homebrew, zsh and launchd
desc: A practical macOS Terminal setup. Install tools from one file, find out why zsh starts slowly, run background jobs and change settings Apple hides.
tool: mac
tag: BREW & ZSH
date: 2026-09-24
answer: Install Homebrew, list your tools in a Brewfile with brew bundle dump, and run brew bundle on the next Mac to get the same setup back.
updated: 2027-01-01
order: 11
---
A new Mac takes an afternoon to set up by hand. Most of it can live in two files.

## Put your tools in a Brewfile

```sh
brew bundle dump --describe
brew bundle --file=./Brewfile
```

The first command writes down everything you have installed. The second installs it all on another Mac. Keep the file in Git.

`brew bundle cleanup` lists programs that are not in the file. Add `--force` only after reading the list, because then it removes them.

On Apple silicon, Homebrew lives in `/opt/homebrew`. If the shell cannot find `brew`, add this to `~/.zprofile`:

```sh
eval "$(/opt/homebrew/bin/brew shellenv)"
```

## Find out why zsh is slow

Put this on the first line of `~/.zshrc`:

```sh
zmodload zsh/zprof
```

And `zprof` on the last. Open a new window and you get a table of what took the time. Version managers and big plugin sets are the usual suspects. Remove both lines afterwards.

## Run something in the background

macOS uses launchd where Linux uses systemd. Your own jobs are small files in `~/Library/LaunchAgents`.

```sh
launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.me.sync.plist
launchctl bootout gui/$(id -u)/com.me.sync
```

Agents run as you, while you are logged in. Daemons live in `/Library/LaunchDaemons` and run as root from startup.

## Settings with no switch

```sh
defaults write com.apple.finder AppleShowAllFiles -bool true
killall Finder
```

Replace `write` with `read` first to see the current value, and use `defaults delete` to go back to normal. In Finder, Cmd Shift and the full stop key also shows hidden files for a moment.

All 324 cards are on the [macOS commands](/macos-commands) page.
