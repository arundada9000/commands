/* Ready-made jobs: short scripts people really run. Blanks use <name>. */
export const JOBS = [
  { id: "undo-last-commit", name: "Undo the last commit, keep the work", tool: "git", why: "You committed too early or to the wrong branch, and have not pushed yet.",
    steps: [["git status", "See where you are"], ["git reset --soft HEAD~1", "Remove the commit, keep its changes staged"], ["git switch -c <right_branch>", "Move them to the branch you meant"], ["git commit -m \"<message>\"", "Commit again"]] },
  { id: "rescue-lost-commit", name: "Rescue a lost commit", tool: "git", why: "A hard reset or a deleted branch took a commit with it.",
    steps: [["git reflog -n 30", "Find the commit in the list and copy its hash"], ["git switch -c rescue <commit_hash>", "Put a branch on it so Git keeps it"], ["git log --oneline -n 10", "Check the work is back"]] },
  { id: "update-feature-branch", name: "Update a feature branch before review", tool: "git", why: "Main moved on while you were working.",
    steps: [["git fetch origin", "Get the latest commits"], ["git rebase origin/<main_branch>", "Replay your work on top"], ["git push --force-with-lease", "Update your branch without overwriting anyone else"]] },
  { id: "free-a-port", name: "Free a busy port on a Mac", tool: "mac", why: "Your dev server says the address is already in use.",
    steps: [["lsof -i :<port>", "See which program has it"], ["lsof -ti :<port> | xargs kill", "Ask that program to stop"]] },
  { id: "new-next-app", name: "Start a Next.js app the tidy way", tool: "nextjs", why: "A clean start with TypeScript and a build you know passes.",
    steps: [["npx create-next-app@latest <app_name> --typescript --eslint --app", "Create the project"], ["cd <app_name>", "Go inside"], ["npm run build", "Check it builds"], ["git add -A", "Stage anything new"], ["git commit --allow-empty -m \"chore: first build passes\"", "Mark the starting point"]] },
  { id: "linux-health", name: "Quick Linux health check", tool: "linux", why: "A server feels slow and you want the facts first.",
    steps: [["uptime", "Load averages"], ["free -h", "Memory"], ["df -h", "Disk space"], ["ps aux --sort=-%cpu | head", "Busiest processes"], ["journalctl -b -p err --no-pager | tail -n 20", "Latest errors since boot"]] },
];
