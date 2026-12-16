/**
 * Runs the Lighthouse CI audit against the built site.
 *
 * Two things happen here instead of in the `lhci` command line:
 *
 * 1. `dist/` is mounted at `/rest-countries/` inside `.lighthouse/site`, so the
 *    audited URLs keep the production base path and the hashed assets resolve.
 *    A symlink keeps the audited bytes identical to the build output without
 *    copying 3.8 MB on every run.
 *
 * 2. Under WSL, chrome-launcher reports the platform as `wsl`, falls through to
 *    the Windows branch and builds its profile directory from `TEMP`. With no
 *    POSIX temp path that becomes a *relative* directory literally named
 *    `C:\Users\...\lighthouse.XXXX` inside the repository. Pointing `TEMP` at
 *    the real temp directory keeps that profile out of the working tree.
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, readdirSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const documentRoot = join(root, ".lighthouse", "site");
const mountPoint = join(documentRoot, "rest-countries");

mkdirSync(documentRoot, { recursive: true });
rmSync(mountPoint, { force: true, recursive: true });
symlinkSync(join(root, "dist"), mountPoint, "dir");

// chrome-launcher treats WSL as Windows and builds its profile directory from
// a Windows temp path. That path is not absolute on Linux, so it lands in the
// working tree as a directory literally named "C:\Users\...". The bug happens
// after this script's environment is read, so the only reliable cleanup is to
// remove whatever the run created.
const isWslJunk = (entry) => /^C:.*lighthouse\./.test(entry);
const junkBefore = new Set(readdirSync(root).filter(isWslJunk));

const result = spawnSync("lhci", ["autorun"], {
  cwd: root,
  env: { ...process.env, TEMP: tmpdir(), TMP: tmpdir() },
  stdio: "inherit",
});

for (const entry of readdirSync(root).filter(isWslJunk)) {
  if (!junkBefore.has(entry)) {
    rmSync(join(root, entry), { force: true, recursive: true });
  }
}

process.exit(result.status ?? 1);
