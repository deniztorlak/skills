# radianttools — Claude briefing

This repo is a **Claude Code plugin** of documentation skills. You hand it a subject (a
prompt, notes, a markdown file, an analysis) and it produces a polished document **in a
chosen output format**. The organizing principle is **one skill per output format**.

> **Plugin name is `radianttools`** (set in `.claude-plugin/plugin.json` and
> `.claude-plugin/marketplace.json`). Nothing in the skills depends on the literal name, so it
> can be renamed — but keep both manifests and the install instructions in sync if you do.

## Layout

```
skills/                         (skill root — Claude Code scans skills/<name>/SKILL.md)
├── _shared/
│   └── plan-a-doc.md           format-agnostic "plan the doc" reference (the shared front half)
├── html-writer/                → renders to HTML (design system, Mermaid + SVG, artifact mode)
└── markdown-writer/            → renders to Markdown (SKELETON — see its SKILL.md)
.claude-plugin/plugin.json      plugin manifest
```

## Architecture — read before adding or changing skills

A document has two halves:

- **Front half (shared):** understand the subject → audience, structure, sectioning, what to
  include, what's diagram-worthy. This is format-agnostic and lives **once** in
  [`skills/_shared/plan-a-doc.md`](skills/_shared/plan-a-doc.md). Every writer references it
  rather than re-deriving it.
- **Back half (per format):** how it's rendered. This is genuinely different per format
  (HTML carries a whole design system + asset pipeline; Markdown is lean; PDF is its own
  toolchain), so **each format is its own skill** — not a `format:` parameter on one mega-skill.

Why split rather than one skill with a mode:
1. The back halves are divergent procedures, not "details" (the test for splitting vs a single
   skill with variant reference files).
2. The SKILL.md `description` is hard-capped at **1024 chars**; you cannot describe the trigger
   surface + negative boundaries for html + md + pdf in one and keep it crisp.
3. Triggered skills lazy-load only their own machinery; skills evolve independently.

**Content types are NOT formats.** Tutorials, ADRs/RFCs, runbooks, code-docs, help-docs are a
*different axis* (what's in the doc, not how it's rendered). Do **not** create an
`N content-types × M formats` matrix of skills. Handle content types as **templates / reference
packs** the writers pull in, or — at most — as higher-level skills that delegate rendering to a
writer. Keep the format-skill count tiny.

**PDF is usually downstream of HTML** (HTML + print stylesheet → headless render). Prefer adding
PDF as an *export option of `html-writer`* over a standalone `pdf-writer`, unless you build a
non-HTML PDF pipeline (Typst/LaTeX).

## Sibling disambiguation (the rule that keeps writers from fighting)

Every writer's `description` must do three things so the model picks the right one:

1. **Name the sibling and defer.** e.g. html-writer: "…not HTML: a Markdown doc (the
   `markdown-writer` skill handles those)…"; markdown-writer mirrors it for HTML.
2. **Claim positive trigger words.** HTML: *page, site, artifact, styled, polished, preview,
   share, render, diagrams that render.* Markdown: *markdown, .md, README, ADR/RFC, repo docs,
   "in the docs folder", "commit it", "for GitHub".*
3. **Agree on the default for a format-less request.** The default is **Markdown** (lower-commitment,
   in-repo, diff-able). HTML is the deliberate "make it presentable" choice. Both descriptions
   state this so they never both fire.

If a structured doc type later gets its own skill (e.g. `adr-writer`), it is *more specific* and
should win; the format writers defer up that specificity ladder.

## Authoring conventions

- **SKILL.md frontmatter:** `name` (kebab-case, ≤64 chars), `description` (≤**1024 chars**, **no
  `<`/`>`**). Allowed keys only: name, description, license, allowed-tools, metadata, compatibility.
- **Descriptions lean "pushy"** (Claude under-triggers skills) but stay inside the 1024-char cap.
- **Progressive disclosure:** keep SKILL.md focused; push long detail into `references/` / `assets/`
  and point to it. Bundle deterministic, repeated work as `scripts/`.
- **Shared planning:** a writer references the shared reference at `../_shared/plan-a-doc.md`
  (relative to its own dir). This resolves when the **whole plugin** is installed/shipped.
  ⚠️ It does **not** travel if you package a single writer standalone as a `.skill` — package the
  plugin, or inline the planning steps, if you need a lone writer.

## Packaging & validation (learned the hard way)

A `.skill` file is just a **zip rooted at `<skill-name>/`**. The official `package_skill.py`
(in the skill-creator plugin) excludes `__pycache__`, `node_modules`, `*.pyc`, `.DS_Store`, and the
top-level **`evals/`** dir, and it validates: kebab `name`, `description` present, **no angle
brackets**, **≤1024 chars**. It needs PyYAML — if your Python is externally-managed, either install
PyYAML in a venv or replicate the zip with stdlib (same exclusions + checks).

## Testing triggering (don't trust the auto-loop here)

The skill-creator's trigger-optimization loop (`run_loop.py`) gave **no usable signal** in this
environment: in headless `claude -p` the model tends to just do the task instead of invoking the
skill proxy, so every should-trigger query reads as a miss and the score is invariant to the
description. **The reliable check is the negative near-miss set:** make each writer's
*should-NOT-trigger* queries literally the *should-trigger* set of its sibling, and confirm each
stays silent on the other's positives. That half of the metric did work (0 false-fires).

## Working rules

- Don't break a validated skill to make a cosmetic change. Add, don't disturb.
- New UI/output strings that the html-writer emits already follow the bundled style guide
  (`skills/html-writer/assets/wwwroot/README.md`) — match it, don't reinvent.
- After editing any `description`, re-check it's ≤1024 chars and angle-bracket-free before packaging.
