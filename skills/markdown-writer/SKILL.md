---
name: markdown-writer
description: >-
  Generate clean, well-structured Markdown documents for any subject — READMEs, ADRs and RFCs,
  runbooks, release notes, technical notes, repo docs — and place them where they belong (docs/,
  docs/adr/, repo root). It plans the doc first (audience, structure, what to include), then writes
  GitHub-flavored Markdown: headings, tables, task lists, fenced code, and mermaid code fences for
  diagrams (no custom styling; the host renderer draws them). Output format is Markdown (.md), and
  when the user names no format, prefer Markdown — it is the default for repo docs. Use it whenever
  someone wants a Markdown doc, a README, an ADR or RFC, release notes, or to write up or convert
  notes or an analysis as Markdown. Do NOT use it when the wanted output is HTML — a rendered or
  styled HTML page, site, or artifact (the html-writer skill handles those) — or for PDFs, slide
  decks, or app code. If a structured doc type has its own dedicated skill, prefer that skill.
---

# markdown-writer

> **🚧 SKELETON.** The structure, triggering boundary, and planning hand-off are in place. The
> Markdown **rendering playbook** (Steps 3–5) is stubbed — flesh it out in a future iteration with
> test cases, the way html-writer was built.

Turn a subject (a prompt, notes, a file, an analysis) into a clean Markdown document that reads
well in GitHub, VS Code, and other GitHub-flavored Markdown (GFM) renderers.

## Step 1 — Plan the doc (shared)

Before writing any Markdown, do the format-agnostic planning in
[`../_shared/plan-a-doc.md`](../_shared/plan-a-doc.md): audience & intent, gather/verify the source
(don't invent; render the full source faithfully), structure into ordered sections, decide what's
diagram-worthy, and choose names/placement (kebab-case; a context folder for a multi-doc set).

## Step 2 — Decide location and naming

- Default output is a `.md` file placed where repo docs live: `docs/`, `docs/adr/` for ADRs, or the
  repo root for a top-level `README.md`. Honor any path the user names.
- Lower-case kebab-case filenames; `01-`, `02-` prefixes for an ordered set; cross-link siblings by
  relative `.md` path.

## Step 3 — Render GitHub-flavored Markdown  ·  🚧 STUB

Planned mapping (to be finalized + tested):

- Headings `#`/`##`/`###` follow the planned section order; one H1 (the title) per doc.
- Tables (GFM pipe tables), task lists (`- [ ]`), fenced code blocks with language hints.
- Admonitions/callouts: use GitHub alert blockquotes (`> [!NOTE]`, `> [!WARNING]`) — **TODO:**
  confirm target renderer support; fall back to bold-label blockquotes if unsupported.
- Front matter: **TODO** decide policy (none by default; YAML front matter only when the target
  — e.g. a static-site generator — needs it).
- Cross-doc links: relative `.md` links (never `.html` — that's html-writer's domain).

## Step 4 — Diagrams  ·  🚧 STUB

Render diagrams as a fenced ` ```mermaid ` block — GitHub and many renderers turn it into an image;
there is **no** custom styling, pan/zoom, or hand-authored SVG here (that is html-writer's job).
Follow the orientation guidance from the shared planner (LR for simple/linear flows, TB for deep
hierarchies). **TODO:** note renderers that don't support mermaid and a text-fallback policy.

## Step 5 — Verify  ·  🚧 STUB

- All relative links resolve; heading anchors are consistent; an ordered set cross-links correctly.
- It renders cleanly on the intended target (GitHub / VS Code preview). **TODO:** optional markdown
  lint pass and a link-check script in `scripts/`.

## Boundary

This skill produces **Markdown only**. If the user wants HTML (a rendered/styled page, site, or
artifact), defer to **html-writer**. If they want a PDF, slides, or app code, this isn't the skill.
When no output format is stated, Markdown is the default — so this skill takes the ambiguous case.

## TODO before this leaves skeleton state

- Decide front-matter and admonition policies; finalize the Step 3 mapping.
- Add 2–3 eval prompts (README, ADR, multi-file repo-docs set) + the negative near-miss set
  (which must be exactly html-writer's should-trigger queries) and verify no false-fires.
- Consider a `scripts/` link-check / lint helper if every run would otherwise redo it.
