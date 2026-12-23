#!/usr/bin/env node
/**
 * Print the audio jobs of all tests as JSON: [{ key, voice, text }], one per distinct line.
 *
 * It loads app/js/speech.js and the test files in a plain object as `window`, so the voice
 * choice, the spoken text and the file key come from the same code the browser runs.
 * tools/gen-audio.py reads this output.
 *
 * Usage: node tools/audio-jobs.mjs
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const app = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "app");
const window = {};
const context = vm.createContext({ window, TextEncoder, console });
const run = (file) => vm.runInContext(fs.readFileSync(file, "utf8"), context, { filename: file });

run(path.join(app, "js", "speech.js"));
const testDir = path.join(app, "tests");
fs.readdirSync(testDir).filter((f) => /^test\d+\.js$/.test(f)).sort().forEach((f) => run(path.join(testDir, f)));

/** Every list of { s, g, t } lines in a test is a script the app can play. */
const scripts = [];
const isScript = (a) => Array.isArray(a) && a.length > 0 && a.every((l) => l && typeof l.t === "string" && (l.g === "f" || l.g === "m"));
(function walk(o) {
  if (isScript(o)) { scripts.push(o); return; }
  if (Array.isArray(o)) o.forEach(walk);
  else if (o && typeof o === "object") Object.values(o).forEach(walk);
})(window.DTB_TESTS || []);

const jobs = new Map();
scripts.forEach((s) => window.Speech.recordingJobs(s).forEach((j) => jobs.set(j.key, j)));
process.stdout.write(JSON.stringify([...jobs.values()]));
process.stderr.write(`${scripts.length} scripts, ${jobs.size} distinct lines\n`);
