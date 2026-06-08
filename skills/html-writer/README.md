# html-writer

> A Claude Code skill that turns any subject — a prompt, notes, a markdown file, an
> analysis — into polished, self-styled HTML pages using one fixed Anthropic-style design
> system, with optional pan/zoom Mermaid diagrams.

## Summary

Ask for an HTML page (or a set of them) on some topic and this skill produces clean,
consistent documents that all look like they came from the same hand: an ivory/clay palette,
serif display headings with mono accents, status pills, decision and failure-mode cards, a
table-of-contents masthead, and Mermaid diagrams with a zoom/pan/fullscreen toolbar.

It works in two shapes:

- **doc mode** (default) — project documentation. Pages live under `docs/` and link to a
  single shared asset folder, `docs/wwwroot/` (`styles.css` + `diagrams.js`). The skill
  bootstraps that folder if the project doesn't have it yet.
- **artifact mode** — a single self-contained HTML file (CSS and diagram JS inlined, other
  libraries from CDN) that you can preview as a Claude artifact, paste into a message, or
  open anywhere without the shared folder.

## Details

### What it creates

```
<project>/
└── docs/
    ├── wwwroot/                     ← shared assets (bootstrapped once, never clobbered)
    │   ├── styles.css               ← Anthropic-style palette + design-system components
    │   ├── diagrams.js              ← Mermaid init + svg-pan-zoom + toolbar (classic script)
    │   └── README.md                ← the authoritative style guide
    └── <context-kebab>/             ← created only when several pages are produced
        └── html/
            ├── 01-overview.html
            └── 02-details.html
```

- **`docs/` is created at the project root** if it isn't already there.
- **A lower-case, kebab-case folder** named after the subject is created when many pages will
  be produced (`docs/api-reference/`, `docs/q3-launch-review/`). A single page can sit
  directly in `docs/`.
- **All CSS/JS live only in `docs/wwwroot/`** and every page references them — assets are
  never copied per-section.

### The asset-path rule (the thing that usually breaks)

Pages link to `docs/wwwroot/`, so the relative prefix is **derived from the page's depth**:

| Page path | Prefix |
| --------- | ------ |
| `docs/<file>.html` | `wwwroot/` |
| `docs/<context>/<file>.html` | `../wwwroot/` |
| `docs/<context>/html/<file>.html` | `../../wwwroot/` |

The skill computes this from the actual depth and then verifies the path resolves before
declaring success — a stale prefix silently renders a page unstyled.

### The design system

Defined once in `styles.css` and the style guide (`docs/wwwroot/README.md`): fixed palette
(ivory/paper/ink/clay + muted neutrals), serif display + sans body + mono accents, and
ready-made components — `eyebrow`, `sec-idx`, `stat-badge`, `toc-pill`, status pills
(`pill-ok/warn/fail/open`), `decision-card`, `fm-card`, `read-next-item`, and the pan/zoom
`diagram` window. Pages compose these with Tailwind (Play CDN) + DaisyUI. The palette is
fixed; page-specific CSS can be added when a layout needs it, and artifact mode can pull in
extra libraries.

### Diagrams — Mermaid *or* hand-authored SVG

Two engines, chosen to fit the shape being drawn:

- **Mermaid** for auto-laid-out graphs (flowcharts, sequence, state). The skill picks the
  orientation so the diagram fills the window — **`LR` for linear/shallow flows**, `TB` only
  for deep/branching graphs (a linear `TB` flow renders as a thin strip, which is the main
  way a Mermaid diagram looks bad). Labels with special characters are quoted/encoded
  (Mermaid 10 is strict); dense diagrams get the taller `is-tall` host.
- **Hand-authored SVG** when a diagram should be genuinely attractive and explanatory (a
  composed architecture, a layered stack, an annotated layout). Presented either as a framed
  static `.svg-figure` or, for large diagrams, inside the pan/zoom `.diagram` window — styled
  entirely from the palette via shipped helper classes (`.svg-node`, `.svg-label`, `.svg-edge`,
  …). A bundled example (`assets/templates/svg-diagram-snippet.html`) keeps them consistent.

The mermaid + svg-pan-zoom + `diagrams.js` scripts are classic (non-module) so pages open over
`file://` without a web server, and they power pan/zoom for both Mermaid and SVG diagrams.

## Instructions

### Use it

Just describe what you want — the skill triggers on requests to create/generate/build an
HTML page, doc, documentation site, styled write-up, report page, or "HTML artifact", or to
convert markdown/notes into HTML. Examples:

- "Generate an HTML doc explaining our auth flow, with a sequence diagram."
- "Turn `docs/notes/retention.md` into a styled HTML page."
- "Make me a single-file HTML artifact summarising the Q3 results that I can preview."
- "Create a small docs set for the billing module — overview, webhooks, and seat limits."

To force a shape, say "as an artifact" (self-contained) or "as project docs" (doc mode).

### Behind the scenes

1. Picks doc vs artifact mode from your wording.
2. (doc mode) Runs `scripts/bootstrap-wwwroot.mjs` to ensure `docs/wwwroot/` exists.
3. Chooses the output location and a kebab-case folder name when producing several pages.
4. Derives the correct asset prefix from each page's depth and verifies it resolves.
5. Generates the HTML from the bundled template, following the style guide, rendering your
   full content (never summarising it away).
6. Reports the exact paths and how to open them.

### Bootstrap script (standalone)

You can run the asset bootstrap yourself:

```bash
node .claude/skills/html-writer/scripts/bootstrap-wwwroot.mjs --root . [--force] [--quiet]
```

`--force` overwrites existing assets (you lose local edits); default keeps them.

## Layout

```
html-writer/
├── SKILL.md                         ← model-facing workflow
├── README.md                        ← this file
├── scripts/
│   └── bootstrap-wwwroot.mjs        ← create docs/wwwroot/ + copy assets if missing
└── assets/
    ├── wwwroot/                     ← canonical shared assets the script copies
    │   ├── styles.css
    │   ├── diagrams.js
    │   └── README.md                ← full authoritative style guide
    └── templates/
        ├── doc-page.html            ← doc-mode skeleton (links ../../wwwroot/)
        ├── artifact-page.html       ← self-contained artifact skeleton
        └── svg-diagram-snippet.html ← copy-and-adapt hand-authored SVG examples
```

## Credits

The design system and style guide originate from the MedGuide docs site. The palette,
components, Mermaid rules, and depth-derived asset convention are project-agnostic; only the
example masthead/footer text is MedGuide-specific and gets adapted per project.
