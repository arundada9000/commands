/* Finds a Chrome or Edge that is already installed and opens it with puppeteer-core. */
import puppeteer from "puppeteer-core";
import { existsSync } from "node:fs";
import { spawn } from "node:child_process";
import { join } from "node:path";

const PLACES = [process.env.CHROME_PATH, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"];
export const open = (o = {}) => {
  const executablePath = PLACES.find((p) => p && existsSync(p));
  if (!executablePath) throw new Error("No Chrome found. Set CHROME_PATH to its location.");
  return puppeteer.launch({ executablePath, headless: true, args: ["--no-first-run", "--hide-scrollbars", "--no-sandbox"], ...o });
};
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/* Starts the local server on its own port and resolves once it answers. */
export const serve = (port) => new Promise((ok, no) => {
  const s = spawn(process.execPath, [join(import.meta.dirname, "serve.mjs"), "--port", port], { stdio: ["ignore", "pipe", "inherit"] });
  s.stdout.once("data", () => ok(s)); s.once("exit", () => no(new Error(`The server on port ${port} stopped`)));
});
/* A hard stop, so a stuck browser can never hang the run. */
export const limit = (sec) => setTimeout(() => { console.error(`Stopped after ${sec} seconds`); process.exit(1); }, sec * 1000).unref();
