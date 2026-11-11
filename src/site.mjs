/* Everything that names the product, its owner and its tools lives here. */
export const SITE = {
  name: "Command Deck",
  url: "https://easycommands.vercel.app",
  repo: "https://github.com/arundada9000/commands",
  tagline: "Find the command. Copy it. Get back to work.",
  launched: "2026-08-15",
  google: "y_iQncnrIS7Nycs-SFAgvF9aPPyozMkTeJhrDnmS2R0", // proves ownership in Google Search Console, keep it
};

export const AUTHOR = {
  name: "Arun Neupane",
  handle: "arundada9000",
  role: "Frontend developer and UI/UX designer",
  url: "https://arundada9000.vercel.app",
  email: "arunneupane0000@gmail.com",
  place: "Kirtipur, Kathmandu, Nepal",
  links: [
    ["Portfolio", "https://arundada9000.vercel.app"],
    ["GitHub", "https://github.com/arundada9000"],
    ["LinkedIn", "https://www.linkedin.com/in/arundada9000"],
    ["X", "https://x.com/arundada9000"],
    ["YouTube", "https://www.youtube.com/@arundada9000"],
    ["Instagram", "https://www.instagram.com/arundada9000"],
  ],
};

/* kind: "shell" goes into scripts as is, "keys" is a keyboard shortcut. */
export const TOOLS = [
  { id: "windows", label: "Windows", page: "windows-commands", kind: "shell", noun: "commands",
    h1: "Windows commands", title: "Windows CMD commands list: 257 to copy",
    blurb: "Files, networking, services, disks, event logs and repair tools for Command Prompt and Windows Terminal.",
    faq: [
      ["Why does wmic say it is not recognized?", "Microsoft deprecated WMIC and recent Windows 11 releases no longer include it by default. Use PowerShell instead, for example Get-CimInstance Win32_Processor in place of wmic cpu. Cards that use wmic carry a Retired note here."],
      ["How do I find what is using a port on Windows?", "Run netstat -ano | findstr :3000 with your port number. The last column is the process ID. Stop it with taskkill /pid and that number, adding /f if it refuses."],
      ["Do these work in PowerShell?", "Most do, because PowerShell runs the same programs. Words such as del, copy and dir are aliases in PowerShell, so their slash options behave differently. Run those through cmd /c."],
    ] },
  { id: "mac", label: "macOS", page: "macos-commands", kind: "shell", noun: "commands",
    h1: "macOS Terminal commands", title: "macOS Terminal commands: 324 to copy",
    blurb: "Spotlight, disks, audio, networking, launchd, security and the defaults settings Apple does not show you.",
    faq: [
      ["How do I flush the DNS cache on a Mac?", "Run sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder and enter your password. Nothing is printed when it works."],
      ["Are defaults write commands safe?", "They change one preference at a time and you can undo them with defaults delete and the same domain and key. Note the old value first with defaults read."],
      ["Do Linux commands work on a Mac?", "Many share a name but macOS ships the BSD versions, so options differ. The classic trap is sed -i, which needs an empty pair of quotes after it on a Mac."],
    ] },
  { id: "linux", label: "Linux", page: "linux-commands", kind: "shell", noun: "commands",
    h1: "Linux commands", title: "Linux commands list: 290 to copy",
    blurb: "Moving around, permissions, processes, networking, archives and text processing in a Linux shell.",
    faq: [
      ["How do I find a file by name in Linux?", "Run find . -name \"notes.txt\" to search the current folder and everything inside it. Use -iname to ignore upper and lower case."],
      ["What replaced ifconfig and netstat?", "ip addr replaced ifconfig and ss replaced netstat. Many current distributions no longer install the older pair."],
      ["How do I undo rm?", "You cannot. rm skips the trash, so list the same pattern with ls first and use rm -i when you are unsure."],
    ] },
  { id: "git", label: "Git", page: "git-commands", kind: "shell", noun: "commands",
    h1: "Git commands", title: "Git commands list: 280 to copy",
    blurb: "From the first commit to rebasing, bisecting, worktrees and getting lost work back.",
    faq: [
      ["How do I undo my last commit but keep the changes?", "Run git reset --soft HEAD~1. The commit disappears and its changes stay staged. If you have already pushed it, use git revert HEAD instead."],
      ["How do I get back a commit I deleted?", "Run git reflog, find the commit in the list, then run git switch -c rescue followed by its hash. Git normally keeps unreachable commits for at least 30 days."],
      ["What is the difference between git fetch and git pull?", "git fetch downloads new commits and changes nothing in your files. git pull does the same and then merges or rebases your branch on top."],
    ] },
  { id: "npm", label: "npm", page: "npm-packages", kind: "shell", noun: "installs",
    h1: "npm packages worth knowing", title: "66 useful npm packages with install commands",
    blurb: "Testing, servers, databases, build tools and utilities, each with the install line ready to copy.",
    faq: [
      ["When should I use --save-dev?", "Use it for packages your app does not need while running, such as test runners, linters and build tools. They are left out when you install with npm install --omit=dev."],
      ["Is every package here still maintained?", "Not all of them. Check the publish date with npm view and the package name before adding one to a new project."],
    ] },
  { id: "pnpm", label: "pnpm", page: "pnpm-commands", kind: "shell", noun: "commands",
    h1: "pnpm commands", title: "pnpm commands list: 198 to copy",
    blurb: "Installing, workspaces, filters, the shared store, publishing and debugging with pnpm.",
    faq: [
      ["How do I run a script in one workspace package?", "Use pnpm --filter followed by the package name and the script, for example pnpm --filter web dev."],
      ["What is the pnpm version of npx?", "pnpm dlx downloads and runs a package once. pnpm exec runs one that is already installed."],
      ["How do I clear the pnpm cache?", "Run pnpm store prune. It removes packages that no project on your computer uses."],
    ] },
  { id: "vscode", label: "VS Code", page: "vscode-shortcuts", kind: "keys", noun: "shortcuts",
    h1: "VS Code shortcuts", title: "VS Code shortcuts list: 259 keys to learn",
    blurb: "Editing, multiple cursors, search, debugging, the terminal and source control without the mouse.",
    faq: [
      ["Are these for Mac too?", "They are written for Windows and Linux. On a Mac, swap Ctrl for Cmd in most of them. Where a shortcut differs, open the Keyboard Shortcuts editor and search for its name."],
      ["How do I change a shortcut?", "Press Ctrl+K then Ctrl+S to open Keyboard Shortcuts, find the action and double-click it. An extension or a keymap can also override a default."],
    ] },
  { id: "nextjs", label: "Next.js", page: "nextjs-commands", kind: "shell", noun: "commands",
    h1: "Next.js commands", title: "Next.js commands list: 125 to copy",
    blurb: "Creating, running, building, debugging and deploying a Next.js app, plus the files you make by hand.",
    faq: [
      ["Why does next export fail?", "The command was removed in Next.js 14. Set output to 'export' in next.config.js and run a normal build, which writes the site to the out folder."],
      ["What happened to next lint?", "It was removed in Next.js 16. Run ESLint directly with npx eslint ."],
    ] },
  { id: "davinci", label: "DaVinci Resolve", page: "davinci-resolve-shortcuts", kind: "keys", noun: "shortcuts",
    h1: "DaVinci Resolve shortcuts", title: "DaVinci Resolve shortcuts: 147 editing keys",
    blurb: "Playback, trimming, markers, colour and audio keys for editors who would rather not reach for the mouse.",
    faq: [
      ["Why does a shortcut do something different for me?", "Resolve has several keyboard presets, and each page can use its own keys. Check yours under DaVinci Resolve, Keyboard Customization."],
      ["Why do two cards show the same keys?", "The same keys can do different jobs on the Edit, Color and Fairlight pages. The title says which job each card means."],
    ] },
];

export const toolById = Object.fromEntries(TOOLS.map((t) => [t.id, t]));
