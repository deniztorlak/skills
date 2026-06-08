# HANDOFF — continue the `radianttools` documentation-skills plugin

**How to use this file:** open a new Claude Code session **in this repo**
(`/Users/deniztorlak/Source/Repos/DenizTorlak/skills/`) and paste everything below the line as
your first message.

---

You are continuing work on **`radianttools`**, a Claude Code *plugin* of documentation skills. The
guiding idea: hand a skill a subject (a prompt, notes, a file, an analysis) and it produces a
polished document **in a chosen output format — one skill per format**. You develop it by editing
files in this repo directly (the plugin doesn't need to be installed to build it).

## First, read these — they are authoritative, don't skip
1. `CLAUDE.md` — architecture, conventions, and the hard-won rules. **Read fully before changing anything.**
2. `README.md` — overview + status table.
3. `skills/_shared/plan-a-doc.md` — the shared, format-agnostic "plan the doc" front half both writers use.
4. `skills/html-writer/SKILL.md` (+ its `assets/`, `scripts/`) — the **finished reference skill**; match its quality and structure.
5. `skills/markdown-writer/SKILL.md` — the **skeleton** with `🚧 STUB` / `TODO` markers (your main work).

## Where things stand
- ✅ **html-writer** — complete and reviewed in prior sessions: HTML docs + self-contained artifacts, fixed Anthropic-style design system, Mermaid (with LR/TB orientation guidance) **and** hand-authored SVG diagrams, `docs/wwwroot/` bootstrap script, depth-derived asset paths. Description is 949 chars, validated.
- ✅ **plugin scaffold** — `.claude-plugin/plugin.json` + `.claude-plugin/marketplace.json` (plugin name `radianttools`), `CLAUDE.md`, `README.md`.
- ✅ **`skills/_shared/plan-a-doc.md`** — shared planning; both writers reference it as `../_shared/plan-a-doc.md`.
- 🚧 **markdown-writer** — skeleton only: frontmatter + sibling boundary + planning hand-off are done; **rendering Steps 3–5 are stubbed**, no evals yet.

## Architecture (summary — full version in CLAUDE.md)
- A doc = **format-agnostic front half** (audience, structure, what to include, what's diagram-worthy → `_shared/plan-a-doc.md`) + **format-specific back half** (the rendering, one skill per format).
- **Content types** (tutorial, ADR, runbook, code-docs) are a *different axis* — handle as templates the writers pull in, **not** an `N×M` skill explosion.
- **PDF** is best added as an *export of html-writer* (HTML + print stylesheet → render), not a peer skill.
- **Sibling disambiguation:** each writer's description names the other and defers, claims its own trigger words, and they **agree the format-less default is Markdown** (so markdown-writer takes ambiguous "document X" requests; html-writer needs an explicit HTML/styled/artifact/share signal).

## Your default next objective: finish `markdown-writer`
1. Flesh out **Steps 3–5** in `skills/markdown-writer/SKILL.md` (GFM mapping; decide front-matter + admonition policy; ` ```mermaid ` fences for diagrams; verify/link-check). Keep planning in `_shared`, rendering in the skill.
2. Add `skills/markdown-writer/evals/evals.json` — 2–3 realistic prompts (a README, an ADR in `docs/adr/`, a multi-file repo-docs set).
3. **Critical triggering test:** make markdown-writer's *should-NOT-trigger* set **exactly html-writer's should-trigger queries** (in `skills/html-writer/evals/evals.json`) and confirm markdown-writer stays silent on all of them (and vice-versa). This is the reliable disambiguation check.
4. If every run would otherwise redo the same helper, bundle it under `skills/markdown-writer/scripts/`.
5. When it's solid, offer to package it (see below) and to update the README status.

## Method & tools
- Use the **skill-creator** skill for the build → eval → iterate loop. Its scripts live at:
  `/Users/deniztorlak/.claude/plugins/cache/claude-plugins-official/skill-creator/unknown/skills/skill-creator/`
- ⚠️ **The auto trigger-optimization loop (`run_loop.py`) gave NO usable signal in this environment** — in headless `claude -p` the model just does the task, so every should-trigger query reads as a miss and the score is invariant to the description. **Don't trust it.** Use the negative near-miss method (step 3 above) instead; that half is reliable (0 false-fires held across iterations).
- To **review HTML output visually:** Playwright MCP blocks `file://`, so serve over a local HTTP server (`python3 -m http.server 8799 --bind 127.0.0.1` from a common ancestor), navigate to the page, screenshot. **Move screenshots out of any production repo afterward** (they were landing in the MedGuide repo last time).
- To evaluate a skill: spawn with-skill vs baseline subagents pointed at the skill's `SKILL.md`, each writing into its own `outputs/` dir treated as the project root.

## Packaging a `.skill` (validated rules)
A `.skill` is a **zip rooted at `<skill-name>/`**. Exclude `__pycache__`, `node_modules`, `*.pyc`, `.DS_Store`, and the top-level **`evals/`** dir. Validate: `name` kebab-case ≤64; `description` present, **≤1024 chars**, **no `<`/`>`**.
- `package_skill.py` needs **PyYAML**; this machine's Python is externally-managed (PEP 668), so either install PyYAML in a venv or replicate the zip + validation with stdlib (a working stdlib version was used last session — same exclusions/checks).
- ⚠️ **Shared-ref caveat:** `../_shared/plan-a-doc.md` ships when the **whole plugin** is installed, but a *single-skill* `.skill` zip won't include it (it's outside the skill dir). Package the plugin, or inline the planning, if you need a lone writer.

## Locked decisions / gotchas
- 1024-char description cap + no angle brackets — re-check after any description edit.
- Don't break the validated **html-writer** for cosmetic changes; add, don't disturb.
- Plugin name is `radianttools` (declared in both `.claude-plugin/plugin.json` and `marketplace.json` — keep them in sync if renamed).

## Cleanup pending (optional, confirm with user first)
- This repo's root has a stray directory literally named `' '` (a single space) — **not** created by us; remove if it's junk.
- `Sandbox/deniz-skills/` left behind a now-stale `dist/html-writer.skill` (built before the move) and `dt-html-artifact-workspace/` (eval scratch + iteration screenshots — useful reference for how html-writer was evaluated).

## Git
This repo is on **`main`** with the initial commit pushed to `origin` (`github.com/deniztorlak/skills`). It is published as a Claude Code **marketplace** (`.claude-plugin/marketplace.json`) so the `radianttools` plugin installs from the git address. Per the user's rule, **commit only when they ask**.

## Definition of done for markdown-writer
- [ ] Steps 3–5 fully specified (no `TODO`/`STUB` left), planning still delegated to `_shared`.
- [ ] `evals/evals.json` with 2–3 prompts + the negative near-miss set = html-writer's positives.
- [ ] Negative near-miss test passes both ways (neither sibling fires on the other's positives).
- [ ] Description ≤1024 chars, no angle brackets, names html-writer as the HTML sibling.
- [ ] README status row flipped from 🚧 to ✅; offer to package.
