/* Notes printed on top of the upstream cards. The JSON in commands/ is never edited;
   anything risky or out of date is flagged here instead.
   danger: can lose work or open a hole. retired: gone or being removed.
   check: not in the current official docs. The first match per level wins. */
export const NOTES = [
  ["danger", ["git"], /^git reset --hard/, "Throws away uncommitted changes. Run git stash first if you might want them."],
  ["danger", ["git"], /^git clean -(f|fd|x)/, "Deletes untracked files for good. Preview with git clean -n."],
  ["danger", ["git"], /^git push --force$/, "Overwrites the remote branch, including other people's commits. --force-with-lease is safer."],
  ["danger", ["git"], /^git push (--delete|origin :)/, "Deletes it on the remote for everyone."],
  ["danger", ["git"], /^git branch -D/, "Deletes the branch even if it was never merged."],
  ["danger", ["git"], /^git (checkout (HEAD )?-- |restore <file>)/, "Discards your unsaved edits to that file. Git keeps no copy."],
  ["danger", ["git"], /^git stash (clear|drop)/, "Dropped stashes are hard to get back."],
  ["danger", ["git"], /^git reflog (expire|delete)/, "The reflog is how you recover lost commits. This removes that safety net."],
  ["danger", ["git"], /sslVerify false/, "Turns off certificate checks for every repository. Fix the certificate instead."],
  ["danger", ["git"], /credential\.helper "store"/, "Saves your password in a plain text file."],
  ["danger", ["git"], /^git filter-repo/, "Rewrites every commit hash. Work on a fresh clone and warn your team."],
  ["danger", ["linux", "mac"], /\brm\s+-[a-z]*r/i, "Deletes the folder and everything in it. There is no trash to restore from."],
  ["danger", ["mac"], /diskutil (apfs )?(erase|partition|secureErase|delete)/i, "Erases data on that disk. Run diskutil list first."],
  ["danger", ["mac"], /(csrutil disable|spctl --master-disable|--setglobalstate off)/, "Turns off a system protection. Turn it back on when you are done."],
  ["danger", ["linux"], /^(sudo )?(userdel|deluser)/, "Removes the account. Back up the home folder first."],
  ["danger", ["linux", "mac"], /kill(all)? -9/, "Stops it with no chance to save. Try a plain kill first."],
  ["danger", ["linux", "mac"], /^(sudo )?(shutdown|reboot|poweroff|halt|init [06])\b/, "Affects every user on the machine. Save your work first."],
  ["danger", ["mac"], /(dscl \. -delete|-deleteUser)/, "Removes the account. Back up the home folder first."],
  ["danger", ["mac"], /^(sudo )?tmutil (delete|disable)/, "Affects your Time Machine backups."],
  ["danger", ["mac"], /^defaults delete <domain>$/, "Resets every setting in that domain. Save a copy with defaults export first."],
  ["danger", ["linux", "mac"], /(^rm <|xargs rm)/, "Skips the trash. List the same files first."],
  ["danger", ["linux"], /^crontab -r/, "Deletes all your scheduled jobs without asking. crontab -l > backup.txt first."],
  ["danger", ["linux"], /rsync .*--delete/, "Deletes files at the destination that are missing at the source. Add --dry-run first."],
  ["danger", ["windows"], /^format /, "Erases the whole drive."],
  ["danger", ["windows"], /^diskpart/, "One wrong selection inside diskpart can wipe a disk."],
  ["danger", ["windows"], /^(del|rmdir) /, "Skips the Recycle Bin."],
  ["danger", ["windows"], /allprofiles state off/, "Turns the firewall off on every network. Turn it back on when you are done."],
  ["danger", ["windows"], /^shutdown \/[sr]/, "Closes everything. Save your work first. shutdown /a cancels a timed one."],
  ["danger", ["windows"], /^(sc delete|net user <username> \/delete|net share <sharename> \/delete|wevtutil cl)/, "This cannot be undone."],
  ["danger", ["windows"], /^regedit/, "A wrong edit can stop Windows starting. Export the key first."],
  ["danger", ["windows"], /key=clear/, "Shows the Wi-Fi password in plain text."],
  ["danger", ["windows"], /^(taskkill .*\/f|wmic product where)/, "No chance to save open work, and no undo."],
  ["danger", ["nextjs"], /^rm -rf \.next/, "Safe for build output, but read the path before you press Enter."],

  ["retired", ["windows"], /\bwmic\b/, "WMIC is deprecated and missing from recent Windows 11 releases. Use Get-CimInstance in PowerShell."],
  ["retired", ["windows"], /Get-WmiObject/, "Only works in Windows PowerShell 5.1. PowerShell 7 uses Get-CimInstance."],
  ["retired", ["windows"], /^net print/, "Removed from current Windows. Use Get-PrintJob in PowerShell."],
  ["retired", ["windows"], /hostednetwork/, "Most current Wi-Fi drivers dropped this. Use Mobile hotspot in Settings."],
  ["retired", ["git"], /^git stash save/, "Deprecated. Use git stash push -m \"message\"."],
  ["retired", ["git"], /^git whatchanged/, "Deprecated. git log --raw shows the same thing."],
  ["retired", ["git"], /^git filter-branch/, "Git itself recommends git filter-repo instead."],
  ["retired", ["nextjs"], /run export/, "next export was removed in Next.js 14. Set output: 'export' and run a normal build."],
  ["retired", ["nextjs"], /run lint/, "next lint was removed in Next.js 16. Run npx eslint . instead."],
  ["retired", ["nextjs"], /@next\/font/, "Built in since Next.js 13.2. Import from next/font."],
  ["retired", ["nextjs"], /swc-minify/, "SWC minification has been the only option since Next.js 15."],
  ["retired", ["nextjs"], /experimental-app-only/, "Was an experiment in Next.js 13."],
  ["retired", ["nextjs"], /next@13\.4\.0/, "An old version that misses later security fixes. Use next@latest."],
  ["retired", ["nextjs"], /^touch middleware/, "Renamed to proxy in Next.js 16. The old name still works for now."],
  ["retired", ["nextjs"], /^docker-compose/, "The current spelling is docker compose, with a space."],
  ["retired", ["linux"], /^(sudo )?(ifconfig|netstat|arp|route)\b/, "From the old net-tools package. Use ip or ss."],
  ["retired", ["pnpm"], /(server st|store-server|beta-cli)/, "The store server was deprecated and dropped."],
  ["retired", ["pnpm"], /^pnpm (m|multi) /, "Use pnpm -r instead."],
  ["retired", ["pnpm"], /set-script/, "Use npm pkg set scripts.name=\"command\"."],

  ["check", ["pnpm"], /^pnpm (cache (clean|dir|verify)|store usages|fund)/, "Not in the current pnpm docs. To free space, use pnpm store prune."],
  ["check", ["pnpm"], /--(workspace-packages|timing|modules-dir|test-pattern|symlink|node-linker pnpm)/, "Check pnpm help for your version. The current docs describe this differently."],
  ["check", ["nextjs"], /-- --(strict|verbose|config|analyze)/, "Not a flag in the Next.js docs we checked. Try npx next --help."],
  ["check", ["nextjs"], /^vercel --preview/, "A plain vercel already makes a preview."],
  ["check", ["windows"], /^(wevtutil al|netsh wlan scan)/, "Not listed in Microsoft's documentation for this tool."],
  ["check", ["windows"], /uniq -d/, "uniq is a Unix tool. It works only if Git Bash or similar is on your PATH."],
  ["check", ["windows"], /^tracelog/, "Comes with the Windows Driver Kit, not with Windows."],
  ["check", ["mac"], /^brightness /, "Needs brew install brightness first."],
];

export function notesFor(item) {
  const out = [];
  for (const [level, tools, re, text] of NOTES)
    if (tools.includes(item.tool) && re.test(item.command) && !out.some((n) => n[0] === level)) out.push([level, text]);
  return out;
}
