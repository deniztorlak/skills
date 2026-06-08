---
name: html-writer
description: >-
  Generate polished, standalone HTML pages, documentation sites, or single-file HTML artifacts
  for any subject, using a fixed Anthropic-style design system (ivory/clay palette, serif+mono
  type, status pills, cards, TOC) with Mermaid and/or hand-authored SVG diagrams. Bootstraps the
  shared docs/wwwroot/ assets, lays pages out under docs/, and can emit one self-contained file
  to preview or share. Output format is HTML. Use it whenever the user wants to create, generate,
  build, or render an HTML page or doc, a documentation page or site, a styled write-up or report,
  or an "HTML artifact" — or to turn notes, a markdown file, or an analysis INTO a rendered HTML
  document — even if they don't name a design system or this skill. Do NOT use it for app UI
  (React/Vue/Next.js components, routes, restyling a running app), or when the wanted OUTPUT is
  not HTML: a Markdown doc/README/ADR (a sibling skill does Markdown), a PDF, slides, or an HTML
  email.
---

# html-writer

Turn a subject (a prompt, some notes, a markdown file, an analysis) into one or more
beautiful, self-styled HTML pages. Every page uses one shared, fixed design system so a
whole set looks like it came from the same hand.

There are two output shapes; pick the right one up front:

| Mode | When | Where it lives | Assets |
| ---- | ---- | -------------- | ------ |
| **doc** (default) | Docs that belong to a project — read over `file://` or served from the repo | `docs/<...>/*.html` | Linked from the shared `docs/wwwroot/` |
| **artifact** | A one-off page to preview as a Claude artifact, paste into a message, or hand off standalone | wherever the user wants (or `docs/`) | Inlined / CDN — the file stands alone |

If the user says "artifact", "as an artifact", "something I can preview", or "a single file
I can share", use **artifact** mode. Otherwise use **doc** mode.

**Plan before you render.** This skill is part of the `radianttools` plugin; like its siblings it
first does the format-agnostic planning in [`../_shared/plan-a-doc.md`](../_shared/plan-a-doc.md)
— audience, structure, what to include, what's diagram-worthy — then renders to HTML with the
steps below.

---

## Step 1 — Bootstrap the shared assets (doc mode)

Doc-mode pages link to three shared files that live at exactly one place, `docs/wwwroot/`:
`styles.css` (the design system), `diagrams.js` (mermaid + pan/zoom), and `README.md` (the
full style spec). The bundled script creates them if the project doesn't have them yet, and
**leaves any existing copies untouched** (a project may have customised them — don't clobber):

```bash
node "<skill-dir>/scripts/bootstrap-wwwroot.mjs" --root "<project-root>"
```

`<project-root>` is the repo root that should own `docs/` (usually the current working
directory). The script prints what it created/kept plus a `prefixHint` you'll use in Step 3.
Skip this step in artifact mode — artifacts don't reference `docs/wwwroot/`.

## Step 2 — Choose the output location and folder name

- **One page** → write it directly in `docs/` (e.g. `docs/<name>.html`), unless the subject
  clearly belongs in its own area.
- **Several related pages** → create a folder named after the subject, **lower-case and
  kebab-case** (`docs/api-reference/`, `docs/q3-launch-review/`), and (matching the existing
  repo convention) put the HTML in an `html/` subfolder: `docs/<context>/html/*.html`. The
  kebab folder is what keeps a multi-page set tidy and self-contained.
- Derive the kebab name from the subject, not from filler — `health-data-retention`, not
  `documents` or `new-folder`.

Name individual files in kebab-case too. If the set has a natural order, prefix with
`01-`, `02-`, … so they sort.

## Step 3 — Derive the asset prefix from the page's depth (doc mode)

This is the single most common way these pages break, so get it right and then verify it.
The pages link to `docs/wwwroot/`, so the relative prefix depends on how deep the page sits
below `docs/`:

```
prefix = ("../" repeated once per directory between the file and docs/) + "wwwroot/"
```

| Page path | Prefix |
| --------- | ------ |
| `docs/<file>.html` | `wwwroot/` |
| `docs/<context>/<file>.html` | `../wwwroot/` |
| `docs/<context>/html/<file>.html` | `../../wwwroot/` |

The prefix appears **twice** in each page — the `<link rel="stylesheet" href="…wwwroot/styles.css">`
and the `<script src="…wwwroot/diagrams.js">`. Both must use the same, correct prefix.

**Verify, don't assume.** After writing a page, from its own folder confirm the asset
actually resolves — e.g. `ls ../../wwwroot/styles.css` (using the page's real prefix) must
succeed. A stale prefix silently renders the whole page unstyled.

## Step 4 — Generate the HTML

Start from a bundled template, then fill it with the real content:

- **doc mode** → copy `assets/templates/doc-page.html`, fix the asset prefix to match Step 3.
- **artifact mode** → copy `assets/templates/artifact-page.html` (CSS + diagram JS already
  inlined; nothing external-local to resolve).

**Read the full style spec before writing real content:** `assets/wwwroot/README.md` (also
the file the bootstrap drops into `docs/wwwroot/`). It is the authoritative guide — document
skeleton, the verbatim `<head>` Tailwind palette config, masthead, per-section layout,
tables, status pills, decision/failure cards, "read next" rows, code blocks, blockquotes,
and the footer. Follow it; it's what makes every page look consistent.

Core rules worth holding in your head while you work:

- **Render the full subject.** Preserve every point, table row, and reference. Don't
  summarise away content the user gave you, and don't invent facts to fill the template.
- **The palette is fixed** — only the colours/fonts in the template's Tailwind config. No
  new colours beyond the documented legend dots.
- **One `<section>` per top-level heading**, in order, each with its `sec-idx` number and a
  matching TOC pill in the masthead.
- **Tables** always use the `overflow-x-auto` wrapper so wide tables scroll, never clip.
- **Adapt the project-specific text.** The style guide's example eyebrow/footer say
  "MedGuide takeover audit · doc NN of 16" and it links "16 known doc names" — those are
  examples. Use the current project's name, today's real facts, and link only the sibling
  pages that actually exist in this set.

## Step 5 — Diagrams (only when the content has one)

You have two diagram engines. **Not every diagram should be Mermaid** — reach for the one
that will actually look good for the shape you're drawing:

- **Mermaid** — fast, auto-laid-out graphs: flowcharts, sequence diagrams, state machines,
  ER/class diagrams. Best when the value is the *structure* and a standard layout is fine.
- **Hand-authored SVG** — a bespoke, composed picture: a labelled architecture, a layered
  stack, an annotated layout, a clean "this → this → this" with custom spacing. Reach for
  this when you want the diagram to be genuinely *attractive and explanatory*, not just
  correct. A well-made SVG almost always reads better than a trivial Mermaid flowchart.

Both sit in the same `.diagram`/figure containers so they match the page, and both go
**outside** the `ml-[50px] max-w-prose prose-doc` wrapper so they span the full width (close
the prose wrapper before the diagram, reopen a new one after).

### 5a — Mermaid

```html
<div class="diagram">
<div class="mermaid">           <!-- add `is-tall` for dense diagrams (>20 nodes, long sequences) -->
flowchart LR
    A["Upload"] --> B["Scan"] --> C["Store"]
</div>
</div>
```

- **Choose the orientation so the diagram fills the window — this is the #1 thing that makes
  a Mermaid diagram look bad.** A simple linear pipeline as `flowchart TB` (top-to-bottom)
  renders as a thin vertical strip floating in a wide empty box. Use **`LR` (left-to-right)
  for linear or shallow flows**; reserve **`TB` for genuinely hierarchical/branching** graphs
  (deep trees, many subgraphs) where vertical depth is the point. Sequence diagrams set their
  own shape — leave them. If a Mermaid flow would still look sparse, that's a signal an SVG
  would serve the content better.
- `diagrams.js` adds the zoom/pan/fullscreen toolbar automatically — no extra markup.
- **Quote any label with special characters** (`<` `>` `&` `&&` `||`, a literal `\n`, a comma
  inside a `{…}` diamond, brackets/parens with other specials). HTML-encode angle brackets and
  replace literal `\n` with `<br/>`. This is Mermaid 10's #1 break — see §8.3 of the guide.

### 5b — Hand-authored SVG

Read **`assets/templates/svg-diagram-snippet.html`** — it has copy-and-adapt examples (a
horizontal flow and a layered stack) plus the rules that keep an SVG on-brand. In short:

- Wrap a static illustration in `<figure class="svg-figure"> … <figcaption>…</figcaption></figure>`.
  For a large/dense SVG that benefits from zoom, drop the `<svg>` into
  `<div class="diagram"><div class="diagram-svg"> … </div></div>` instead and `diagrams.js`
  gives it the same toolbar as Mermaid.
- **Use only the palette** via the helper classes the stylesheet ships (`.svg-node`,
  `.svg-node-accent`, `.svg-label`, `.svg-sub`, `.svg-edge`, `.svg-edge-accent`). The bootstrap
  step guarantees these classes exist even in a project whose stylesheet predates them.
- Always set a `viewBox` and no fixed `width`/`height`; round corners (`rx≈12`); stay flat
  (no shadows/gradients). Sans for titles, mono for small captions.

### Scripts

Keep the three classic scripts at the bottom of `<body>` in order (mermaid → svg-pan-zoom →
diagrams.js). They no-op cleanly on pages with no Mermaid, and they're what powers pan/zoom
for both Mermaid diagrams and pan/zoom SVGs, so leave them in.

## Step 6 — CSS and libraries

- The **base stylesheet is `styles.css`** (the design system) unless the user specified a
  different style. You may add page-specific CSS when a layout genuinely needs it — append it
  rather than fighting the design system. In doc mode, shared additions belong in
  `docs/wwwroot/styles.css`; one-page tweaks can go in a `<style>` block on the page.
- **In artifact mode you may pull in extra libraries** — Tailwind plugins, a chart library,
  whatever the page needs to stand alone and look good — since the artifact isn't bound to
  the shared `wwwroot/` assets.

## Step 7 — Verify and report

Before you call it done:

1. The asset prefix resolves (Step 3 check) — doc mode.
2. Every `<section>` has a matching TOC pill and the numbers line up.
3. If there are diagrams, labels with special characters are quoted.
4. Open the file (or tell the user the exact path) and confirm it isn't obviously unstyled.

Then tell the user where each page is and how to open it (e.g. "open
`docs/<context>/html/01-overview.html` in a browser"). For artifacts, mention it's a single
self-contained file they can preview directly.

---

## Bundled resources

- `scripts/bootstrap-wwwroot.mjs` — creates `docs/wwwroot/` and copies the shared assets if
  missing (idempotent, never overwrites; `--force` to refresh, `--root` to target a project).
- `assets/wwwroot/{styles.css,diagrams.js,README.md}` — the canonical shared assets and the
  full style spec. The script copies these; read `README.md` for the complete template.
- `assets/templates/doc-page.html` — doc-mode skeleton (links `../../wwwroot/`).
- `assets/templates/artifact-page.html` — self-contained artifact skeleton (CSS + JS inlined).
- `assets/templates/svg-diagram-snippet.html` — copy-and-adapt hand-authored SVG diagram
  examples (static figure + pan/zoom), palette-correct, for when SVG beats Mermaid.
