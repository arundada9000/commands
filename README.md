# Command Deck

1,946 developer commands and keyboard shortcuts, one to a card. Search in plain words, fill in the blanks, copy, and get back to work.

**[Open Command Deck](https://easycommands.vercel.app)**

![Searching for git status. The query is punched into a large card above the results.](public/screens/wide-home.png)

Before screens, a program was a stack of punched cards with one instruction on each. People called it a deck. Here every command is a card too, and the holes really do spell it, in the code IBM card machines used.

## What it does

- **Search by what you want to do.** "undo commit" finds `git reset --soft`. Narrow with `@git` or `#network`.
- **Fill in the blanks.** Type the branch name straight on the card and copy the finished line.
- **Translate.** 36 everyday tasks side by side for Linux, macOS, Command Prompt and PowerShell.
- **Build jobs.** Stack cards, put them in order and save a bash or PowerShell script that asks for the blanks.
- **Practise.** A two-minute drill with three modes and a new set every day.
- **Know the risk.** Cards that can lose work, or no longer work, say so.
- **Use it anywhere.** It installs as an app, works offline, and has swipe, press and hold, right click and full keyboard control.

There are no accounts, no analytics and no cookies. Stars, jobs and scores stay in your browser.

| Build a script | Night shift |
| --- | --- |
| ![Three Git cards on the left and the PowerShell script they make on the right](public/screens/wide-job.png) | ![The Git deck in the dark theme](public/screens/wide-night.png) |

| Phone | Drill | Blog |
| --- | --- | --- |
| ![Search results on a phone](public/screens/phone-home.png) | ![A drill question on a phone](public/screens/phone-drill.png) | ![A blog post laid out like a printout](public/screens/phone-blog.png) |

## The decks

| Deck | Cards | Deck | Cards |
| --- | --- | --- | --- |
| [Windows](https://easycommands.vercel.app/windows-commands) | 257 | [pnpm](https://easycommands.vercel.app/pnpm-commands) | 198 |
| [macOS](https://easycommands.vercel.app/macos-commands) | 324 | [VS Code](https://easycommands.vercel.app/vscode-shortcuts) | 259 |
| [Linux](https://easycommands.vercel.app/linux-commands) | 290 | [Next.js](https://easycommands.vercel.app/nextjs-commands) | 125 |
| [Git](https://easycommands.vercel.app/git-commands) | 280 | [DaVinci Resolve](https://easycommands.vercel.app/davinci-resolve-shortcuts) | 147 |
| [npm](https://easycommands.vercel.app/npm-packages) | 66 | | |

## Run it yourself

You need Node 20 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:4173. The site rebuilds when you save a file. Reload the page to see the change.

| Command | What it does |
| --- | --- |
| `npm run build` | Writes the whole site to `dist/` |
| `npm test` | Builds, then checks the data, search, scripts and every page |
| `npm run check` | Follows every internal link and anchor. Add `-- --web` for outside links |
| `npm run smoke` | Uses the site in Chrome the way a person would, offline included |
| `npm run sweep` | Looks for accessibility problems and sideways scrolling in 119 views |
| `npm run art` | Redraws the icons and share images |

The last three need Chrome or Edge. Set `CHROME_PATH` if yours is somewhere unusual.

## How it is built

Plain HTML, CSS and JavaScript, with no framework. One script turns the nine files in `commands/` and the posts in `content/blog/` into 44 static pages.

- [Architecture](docs/ARCHITECTURE.md): how the pieces fit
- [Design](docs/DESIGN.md): the card idea, colours, type, motion and wording
- [Writing posts](docs/WRITING.md): how to add a blog post
- [Deploying](docs/DEPLOYING.md): hosting, headers and search engines
- [Changelog](CHANGELOG.md)

## Found a mistake?

[Open an issue](https://github.com/arundada9000/commands/issues/new/choose). Wrong or outdated commands are the most useful reports. [Contributing](CONTRIBUTING.md) explains what helps.

## About the developer

Designed and built by **Arun Neupane**, a frontend developer and UI/UX designer in Kathmandu, Nepal. He is a co-founder of Grooma and YourSarathi.

[Portfolio](https://arundada9000.vercel.app) · [GitHub](https://github.com/arundada9000) · [LinkedIn](https://www.linkedin.com/in/arundada9000) · [Email](mailto:arunneupane0000@gmail.com) · [More about him](https://easycommands.vercel.app/developer)

## License

Copyright 2026 Arun Neupane. All rights reserved. The code is public so you can read it, but you need written permission to use it. See [LICENSE](LICENSE). The fonts have their own open license, listed in [public/fonts](public/fonts/README.md).
