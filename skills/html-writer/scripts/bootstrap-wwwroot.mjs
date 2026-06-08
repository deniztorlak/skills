#!/usr/bin/env node
/*
 * html-writer · bootstrap-wwwroot
 *
 * Ensures a project has the shared docs assets at `docs/wwwroot/`:
 *   docs/wwwroot/styles.css   (Anthropic-style palette + design-system components)
 *   docs/wwwroot/diagrams.js  (mermaid init + svg-pan-zoom + toolbar)
 *   docs/wwwroot/README.md    (the authoritative style guide)
 *
 * Copies each bundled asset into the target ONLY if it is missing, so a project
 * that has already customised these files is never clobbered. Pass --force to
 * overwrite (use sparingly — you lose local edits).
 *
 * Usage:
 *   node bootstrap-wwwroot.mjs [--root <project-root>] [--force] [--quiet]
 *
 *   --root   project root that should contain docs/  (default: current dir)
 *   --force  overwrite existing assets instead of keeping them
 *   --quiet  print only the final JSON summary
 *
 * Cross-platform (macOS/Linux/Windows) — uses only Node's fs/path, no shell.
 * Exit code 0 on success, 1 on error.
 */

import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";
import { existsSync, mkdirSync, copyFileSync, statSync, readFileSync, writeFileSync } from "node:fs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SRC_WWWROOT = resolve(__dirname, "..", "assets", "wwwroot");
const ASSETS = ["styles.css", "diagrams.js", "README.md"];

function parseArgs(argv) {
  const opts = { root: process.cwd(), force: false, quiet: false, cssUpgrade: true };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--root") opts.root = resolve(argv[++i] ?? ".");
    else if (a === "--force") opts.force = true;
    else if (a === "--quiet") opts.quiet = true;
    else if (a === "--no-css-upgrade") opts.cssUpgrade = false;
    else if (a === "-h" || a === "--help") opts.help = true;
  }
  return opts;
}

// Extract the sentinel-guarded SVG-support block from the bundled stylesheet, so it can
// be appended to an existing project stylesheet that predates it. Single source of truth.
const SVG_SENTINEL = "html-writer-svg:start";
function svgSupportBlock() {
  const src = readFileSync(join(SRC_WWWROOT, "styles.css"), "utf8");
  const start = src.indexOf("/* html-writer-svg:start");
  const endMarker = "html-writer-svg:end v1 */";
  const end = src.indexOf(endMarker);
  if (start === -1 || end === -1) return null;
  return src.slice(start, end + endMarker.length);
}

function log(quiet, ...args) {
  if (!quiet) console.log(...args);
}

function main() {
  const opts = parseArgs(process.argv.slice(2));

  if (opts.help) {
    console.log(
      "Usage: node bootstrap-wwwroot.mjs [--root <project-root>] [--force] [--quiet]"
    );
    return 0;
  }

  if (!existsSync(SRC_WWWROOT) || !statSync(SRC_WWWROOT).isDirectory()) {
    console.error(`[bootstrap] bundled assets not found at ${SRC_WWWROOT}`);
    return 1;
  }

  const docsDir = join(opts.root, "docs");
  const wwwrootDir = join(docsDir, "wwwroot");

  const summary = { root: opts.root, docsDir, wwwrootDir, assets: {} };

  if (!existsSync(docsDir)) {
    mkdirSync(docsDir, { recursive: true });
    summary.docsCreated = true;
    log(opts.quiet, `created  ${docsDir}`);
  } else {
    summary.docsCreated = false;
  }

  if (!existsSync(wwwrootDir)) {
    mkdirSync(wwwrootDir, { recursive: true });
    summary.wwwrootCreated = true;
    log(opts.quiet, `created  ${wwwrootDir}`);
  } else {
    summary.wwwrootCreated = false;
  }

  for (const name of ASSETS) {
    const src = join(SRC_WWWROOT, name);
    const dest = join(wwwrootDir, name);
    if (existsSync(dest) && !opts.force) {
      summary.assets[name] = "kept (already exists)";
      log(opts.quiet, `kept     docs/wwwroot/${name} (already exists — not overwritten)`);
    } else {
      copyFileSync(src, dest);
      summary.assets[name] = opts.force && existsSync(dest) ? "overwritten" : "copied";
      log(opts.quiet, `copied   docs/wwwroot/${name}`);
    }
  }

  // If an EXISTING stylesheet predates the SVG-diagram classes, append them (additive,
  // idempotent, never modifies existing rules). Fresh copies already include the block.
  const stylesDest = join(wwwrootDir, "styles.css");
  if (opts.cssUpgrade && existsSync(stylesDest)) {
    const current = readFileSync(stylesDest, "utf8");
    if (!current.includes(SVG_SENTINEL)) {
      const block = svgSupportBlock();
      if (block) {
        writeFileSync(stylesDest, current.replace(/\s*$/, "") + "\n\n" + block + "\n");
        summary.cssUpgrade = "appended SVG-diagram support to existing styles.css";
        log(opts.quiet, "upgraded docs/wwwroot/styles.css (appended SVG-diagram classes — additive)");
      }
    } else {
      summary.cssUpgrade = "already present";
    }
  } else if (!opts.cssUpgrade) {
    summary.cssUpgrade = "skipped (--no-css-upgrade)";
  }

  // The asset prefix a doc must use is derived from its depth below docs/:
  // prefix = ("../" × number-of-dirs-between-the-file-and-docs/) + "wwwroot/".
  // We surface the standard depths so the caller can pick + verify the right one.
  summary.prefixHint = {
    "docs/<file>.html": "wwwroot/",
    "docs/<section>/<file>.html": "../wwwroot/",
    "docs/<section>/html/<file>.html": "../../wwwroot/",
  };

  log(opts.quiet, "");
  console.log(JSON.stringify(summary, null, 2));
  return 0;
}

process.exit(main());
