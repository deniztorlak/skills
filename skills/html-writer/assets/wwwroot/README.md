# /docs/wwwroot — shared docs assets

Common CSS / JS used by every `.html` doc generated from the analysis markdown.
Planned to move to a separate repository once we extract the docs site.

> **Where the HTML docs live (and how they reach this folder):** the shared assets
> exist at **exactly one location, `docs/wwwroot/`** — never copied per section. Every
> HTML doc must point its `<link>`/`<script>` hrefs at that one folder, so the prefix
> is **derived from the doc's own depth**, not memorised:
>
> | Doc set | Location | Depth below `docs/` | Asset prefix |
> | ------- | -------- | ------------------- | ------------ |
> | analysis docs | `docs/analysis/html/*.html` | 2 | `../../wwwroot/` |
> | pipeline-migration docs | `docs/migration-plan-proper-pipeline/html/*.html` | 2 | `../../wwwroot/` |
>
> Both current sets sit **two levels deep** (`docs/<section>/html/`), so both use
> **`../../wwwroot/`** (up out of `html/`, up out of `<section>/`, into `wwwroot/`).
>
> **⚠️ The #1 way these docs break:** moving a doc to a new depth without re-deriving
> the prefix. (This is exactly what happened when the analysis HTML moved from
> `docs/html/` → `docs/analysis/html/`: the stale `../wwwroot/` then resolved to a
> non-existent `docs/analysis/wwwroot/`, so every page rendered unstyled.) **After
> generating or moving any doc, verify the asset path actually resolves to a real
> file** — e.g. from the doc's folder, `ls <prefix>wwwroot/styles.css` must succeed.
> If you add a doc set at a different depth, compute its prefix from that depth; the
> only invariant is that the path resolves to `docs/wwwroot/`.

## Layout

| File         | Purpose                                                                                  |
| ------------ | ---------------------------------------------------------------------------------------- |
| `styles.css` | Anthropic-style palette + body baseline + design-system components (eyebrow, pills, diagram window, TOC pills, decision/fm cards, read-next rows). |
| `diagrams.js`| Mermaid initialisation + svg-pan-zoom + floating toolbar + fullscreen, wired onto every `.diagram` on the page. **Classic (non-module) script** so docs open over `file://` without a local web server — Chrome/Edge/Firefox block ES-module loading from `file://` origins. Expects `window.mermaid` and `window.svgPanZoom` to already be on the page (host HTML loads them from CDN). |

---

# Style guide

This is the **authoritative spec** for converting a `docs/analysis/NN-*.md` source
into its HTML twin. Follow it exactly so every doc is visually and structurally
identical. The canonical reference implementation is
`docs/analysis/html/01-system-architecture.html` — when in doubt, match it.

## 0. Golden rules

1. **Render the full source.** Preserve every claim, table row, mermaid edge,
   `file:line` reference, footnote, and emoji that exists in the markdown. Never
   summarise, shorten, or invent content. The only markdown dropped is the literal
   horizontal rule `---` (section spacing replaces it).
2. **Cross-doc references always point to `.html`,** never `.md`. See §11.
3. **The palette is fixed.** Only the colours / fonts in the Tailwind config below.
   No new colours, no inline hex except the documented legend dots.
4. **Tables scroll, never clip.** Always `overflow-x-auto` (§6).
5. **Mermaid labels with special characters must be quoted** (§8.3) — this is the
   #1 source of broken diagrams.
6. **Scripts are classic, not modules** (§16) — docs must open via `file://`.

## 1. Document skeleton (order is fixed)

```
<!doctype html>
<html lang="en">
<head> … §2 … </head>
<body class="bg-ivory text-ink">
  <div class="max-w-doc mx-auto px-8 pb-36">
    <header> … §3 masthead … </header>
    <section> … §4 … </section>   ← one per H2 in the source, in source order
    …
    <footer> … §15 … </footer>
  </div>
  … §16 scripts …
</body>
</html>
```

## 2. `<head>` block (verbatim — only the `<title>` changes)

```html
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>NN — <Doc Title> · MedGuide</title>

<!-- DaisyUI base (BEFORE Tailwind so utility classes win on conflict) -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/daisyui@4.12.10/dist/full.min.css">

<!-- Tailwind Play CDN + palette extension -->
<script src="https://cdn.tailwindcss.com"></script>
<script>
  tailwind.config = {
    theme: {
      extend: {
        colors: {
          ivory: '#FAF9F5', paper: '#FFFFFF',
          ink:   '#141413',
          clay:  { DEFAULT: '#D97757', dark: '#B85C3E' },
          oat:   '#E3DACC', olive: '#788C5D', moss: '#5C7048',
          mute:  { 100:'#F0EEE6', 200:'#E6E3DA', 300:'#D1CFC5', 500:'#87867F', 700:'#3D3D3A' }
        },
        fontFamily: {
          display: ['ui-serif','Georgia','"Times New Roman"','Times','serif'],
          sans:    ['system-ui','-apple-system','"Segoe UI"','Roboto','sans-serif'],
          mono:    ['ui-monospace','"SF Mono"','Menlo','Monaco','Consolas','monospace']
        },
        maxWidth: { doc: '1120px', prose: '820px' }
      }
    }
  }
</script>

<link rel="stylesheet" href="../../wwwroot/styles.css">
</head>
```

## 3. Masthead

```html
<header class="pt-20 pb-12 border-b border-mute-300 mb-3">
  <div class="eyebrow mb-5">MedGuide takeover audit · doc NN of 16</div>

  <h1 class="font-display font-medium text-[clamp(34px,4.6vw,54px)] leading-[1.08] tracking-tight m-0 max-w-[22ch]">
    <Doc Title with one thematic word in> <em class="text-clay">accent</em>
  </h1>

  <!-- date + commit pulled from the source's leading blockquote -->
  <p class="font-mono text-xs text-mute-500 mt-6 flex flex-wrap gap-x-5 gap-y-2">
    <span>First sweep <strong class="text-mute-700 font-semibold">2026-05-08</strong></span>
    <span>HEAD on <code>main</code> at audit time <code>4110fe0</code></span>
  </p>

  <!-- 4–6 key numbers/facts from the doc; omit the row only if nothing numeric exists -->
  <div class="flex flex-wrap gap-2 mt-5">
    <span class="stat-badge"><strong>96</strong> API routes</span>
    <span class="stat-badge">Stripe <strong>LIVE</strong></span>
    …
  </div>

  <!-- one pill per H2 section, numbered 01..NN in section order -->
  <nav class="flex flex-wrap gap-2 pt-7">
    <a href="#anchorId" class="toc-pill">Section title <span class="toc-num">01</span></a>
    …
  </nav>
</header>
```

- Italicise exactly **one** thematic word of the title inside `<em class="text-clay">`.
- The `<em>` keeps roman style; the class adds the clay colour (the global `<em>`
  italic is intentional — `font-display` italic on the H1 reads as the accent).

## 4. Sections

One `<section>` per source H2, in source order:

```html
<section id="anchorId" class="mt-[72px] scroll-mt-7">
  <div class="flex items-baseline gap-4 mb-3">
    <span class="sec-idx">01</span>
    <h2 class="font-display font-medium text-3xl tracking-tight m-0">Section title</h2>
  </div>

  <div class="ml-[50px] max-w-prose prose-doc">
    … prose, lists, tables, cards … (§5–§14)
  </div>
</section>
```

- `id` = short camelCase or kebab-case from the title; must match the TOC pill href.
- Section index numbers (`01`…) match the TOC numbering and the source order.
- **Prose body is indented `ml-[50px]`** (aligns under the title, past the index)
  **and capped at `max-w-prose`.** Diagrams are the exception — see §8.
- Source **H3** sub-headings → `<h3 class="font-display text-xl mt-6 mb-3 text-ink">`.

## 5. Prose, lists, inline marks

Everything inside a `.prose-doc` wrapper gets its typography back (Tailwind preflight
strips it). Just write semantic HTML:

| Source markdown        | HTML                                  |
| ---------------------- | ------------------------------------- |
| paragraph              | `<p>…</p>`                             |
| `- ` / `* ` bullets    | `<ul><li>…</li></ul>`                  |
| `1. ` ordered          | `<ol><li>…</li></ol>` (clay markers)   |
| `**bold**`             | `<strong>…</strong>`                  |
| `*italic*`             | `<em>…</em>`                          |
| `` `code` ``           | `<code>…</code>`                      |

Nested lists → nest `<ul>`/`<ol>` inside `<li>`.

## 6. Tables

```html
<div class="overflow-x-auto border border-mute-300 rounded-xl bg-paper my-2">
  <table class="table m-0 w-full text-sm text-mute-700">
    <thead class="bg-mute-100">
      <tr>
        <th class="font-mono text-[11px] uppercase tracking-wider text-mute-500 font-semibold">Col</th>
        …
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="text-ink font-medium">first cell — emphasised</td>
        <td>…</td>
      </tr>
    </tbody>
  </table>
</div>
```

- **Always `overflow-x-auto`** on the wrapper (never `overflow-hidden`) so wide
  tables scroll instead of clipping.
- Every `<th>` carries the mono-uppercase header class.
- The **first `<td>` of every body row** is `class="text-ink font-medium"`.
- Header-less key/value tables (source has no header row): omit `<thead>` entirely.

## 7. Status pills

Replace status glyphs in cells (and inline) with a tinted DaisyUI badge. Normalise
the symbol to the clean glyph shown:

| Source     | Glyph | Class                                            |
| ---------- | ----- | ------------------------------------------------ |
| ✅ / done  | `✓`   | `badge badge-outline pill-ok pill-mono`          |
| ❓ / open  | `?`   | `badge badge-outline pill-open pill-mono`        |
| ⚠️ / risk  | `⚠`   | `badge badge-outline pill-warn pill-mono`        |
| ❌ / gap   | `✗`   | `badge badge-outline pill-fail pill-mono`        |

```html
<span class="badge badge-outline pill-ok pill-mono">✓ verified</span>
```

## 8. Mermaid diagrams

### 8.1 Markup

```html
<div class="diagram">
<div class="mermaid">           <!-- add `is-tall` for dense diagrams -->
flowchart TB
    A --> B
</div>
</div>
```

- **Place diagrams OUTSIDE the `ml-[50px] max-w-prose prose-doc` wrapper** so they
  span the full content width. (Open the prose wrapper, close it before the diagram,
  reopen a new prose wrapper after — see template sections 02/04/05.)
- `diagrams.js` injects the toolbar (zoom/reset/fullscreen) and pan/zoom after render.
  No extra HTML.
- **Pick the orientation so the diagram fills the window.** A simple linear flow as
  `flowchart TB` renders as a thin vertical strip in a wide empty box. Use **`LR` for
  linear/shallow flows**; reserve **`TB` for deep, branching, multi-subgraph** graphs.
  If a Mermaid flow still looks sparse, an SVG (§8.5) will usually serve it better.

### 8.2 `is-tall`

Add `is-tall` (680px host vs default 560px) when the diagram is dense: **>20 nodes,
>5 subgraphs, or a sequence diagram with many participants/messages.**

### 8.3 Label quoting (critical — Mermaid 10 is strict)

Wrap a node/diamond/edge label in **double quotes** and HTML-encode angle brackets
whenever it contains any of: `<` `>` `&` `&&` `||` literal `\n` `≠` a comma inside a
`{…}` diamond, parentheses combined with other specials, or brackets inside the label.

```
✗  H[App renders<br/>messages/<locale>.json]
✓  H["App renders<br/>messages/&lt;locale&gt;.json"]

✗  C{prod? &&\nhost ≠ www?}
✓  C{"prod? &amp;&amp;<br/>host ≠ www?"}
```

Additional rules:

- **Replace literal `\n` with `<br/>`** inside labels (Mermaid renders `\n` as text).
- **`<br/>` is allowed** in flowchart labels and sequence *message* text and notes.
- **`<br/>` is NOT allowed** in a sequence `participant X as …` alias or in a
  `stateDiagram-v2` transition label — replace with a space.
- Edge labels containing commas/specials → use pipe form: `A -->|"label, here"| B`.
- A node id may be defined **once**. If the source reuses an id with two labels,
  give the second a new id.
- `≠` and other Unicode survive inside quoted labels — keep them.

### 8.4 Legend (only if the source diagram has one)

```html
<div class="flex flex-wrap justify-center gap-x-5 gap-y-2 mt-3.5 font-mono text-[11.5px] text-mute-500">
  <span><span class="legend-dot text-[#B8901C]"></span>external service</span>
  <span><span class="legend-dot text-mute-500"></span>MedGuide-owned</span>
  <span><span class="legend-dot text-clay"></span>⚠ known weakness</span>
</div>
```

The `legend-dot` border colour is `currentColor`, so set the colour with a Tailwind
text utility (`text-clay`, `text-mute-500`, or an arbitrary `text-[#hex]`).

### 8.5 Hand-authored SVG diagrams (alternative to Mermaid)

Not every diagram should be Mermaid. When you want a diagram that is genuinely
*attractive and explanatory* — a composed architecture picture, a layered stack, an
annotated layout — hand-author an SVG instead. A bespoke SVG usually reads better than
a trivial flowchart, and it stays on-brand because it uses the same palette.

**Static figure (default):**

```html
<figure class="svg-figure">
  <svg viewBox="0 0 960 150" role="img" aria-label="...">
    <rect class="svg-node" x="8" y="40" width="200" height="70" rx="12"></rect>
    <text class="svg-label" x="108" y="72" text-anchor="middle">Browser</text>
    <text class="svg-sub"   x="108" y="92" text-anchor="middle">client cache</text>
    <line class="svg-edge-accent" x1="208" y1="75" x2="252" y2="75" marker-end="url(#arrow-clay)"></line>
    <!-- … -->
  </svg>
  <figcaption>One-line caption (mono, muted).</figcaption>
</figure>
```

**Pan/zoom variant** (large/dense SVG) — drop the `<svg>` into the diagram window and
`diagrams.js` wires the same toolbar it gives Mermaid:

```html
<div class="diagram"><div class="diagram-svg"><svg viewBox="…">…</svg></div></div>
```

Helper classes (palette-correct, shipped in `styles.css`): `.svg-node` /
`.svg-node-accent` (boxes), `.svg-label` (sans titles), `.svg-sub` (mono captions),
`.svg-edge` / `.svg-edge-accent` (connectors). Rules: always set a `viewBox` and no fixed
`width`/`height`; round corners (`rx≈12`); stay flat (no shadows/gradients); palette only.

## 9. Decision cards

For a source section that enumerates "decisions / choices / principles":

```html
<div class="grid gap-3.5 mb-4">
  <div class="decision-card">
    <div class="n">01</div>
    <div>
      <div class="t">Decision title</div>
      <div class="d">Body text. <em>(See <a href="11-security-architecture.html">11-security-architecture.html</a>.)</em></div>
    </div>
  </div>
  …
</div>
```

## 10. Failure-mode cards

For a source list of "failure modes / gaps / issues":

```html
<div class="grid gap-3 mb-5">
  <div class="fm-card">
    <div class="t">Failure mode title</div>
    <div class="d">What goes wrong, with <code>file:line</code> refs.</div>
  </div>
  …
</div>
```

## 11. Cross-doc links (always `.html`)

Any reference to another audit doc — whether the source wrote it as
`` `07-data-model-and-rls.md` ``, `**07-…md**`, or bare text — becomes a real anchor
to the `.html` twin, keeping the original wrapping element:

```html
<a href="07-data-model-and-rls.html"><strong>07-data-model-and-rls.html</strong></a>
<a href="12-third-party-services.html"><code>12-third-party-services.html</code></a>
<a href="04-authentication-flows.html">04-authentication-flows.html</a>
```

- Only link the **16 known doc names** (`01-…` … `16-…`). Leave other `.md` mentions
  (`CLAUDE.md`, `BACKLOG.md`, `*.md`, etc.) as plain `<code>` — those are real repo
  files, not doc twins.
- Links between sibling docs are filename-only (same folder), no path prefix.

## 12. "Where to read next" rows

When the source ends with a cross-reference list:

```html
<ul class="list-none p-0 m-0 space-y-2">
  <li><a class="read-next-item" href="03-middleware-and-request-lifecycle.html">
    <span class="flex-1">If you're trying to <strong>understand the request flow first</strong></span>
    <span class="target">03-middleware-and-request-lifecycle.html</span>
    <span class="arrow">→</span>
  </a></li>
  …
</ul>
```

The whole row is the `<a>` (class `read-next-item`); the `<ul>` lives in a plain
`<div class="ml-[50px] max-w-prose">` (no `prose-doc`, to avoid list-marker styling).

## 13. Code blocks

The stylesheet has no dedicated `<pre>` rule, so style inline:

```html
<pre class="bg-mute-100 p-3 rounded-md text-[13px] overflow-x-auto"><code>…verbatim…</code></pre>
```

Use this for shell snippets, directory trees, TS/JSON blocks, and ASCII-art math
that isn't real prose.

## 14. Blockquotes / callouts

The leading metadata blockquote of the source becomes the masthead meta line (§3).
Any other mid-doc blockquote:

```html
<blockquote class="my-4 px-4 py-3 bg-paper border border-mute-300 border-l-[3px] border-l-clay rounded-md text-mute-700 text-[14.5px]">
  …content…
</blockquote>
```

## 15. Footer (verbatim — only `NN`, date, SHA change)

```html
<footer class="mt-28 pt-9 border-t border-mute-300 flex flex-wrap justify-between items-baseline gap-5 text-[13px] text-mute-500">
  <span class="font-display italic text-mute-700 text-[15px]">MedGuide takeover audit · doc NN of 16</span>
  <span>First sweep 2026-05-08 · HEAD <code>4110fe0</code></span>
</footer>
```

## 16. Scripts (verbatim, bottom of `<body>`, in this order)

```html
<!-- classic scripts so the doc opens over file:// — mermaid + svg-pan-zoom MUST precede diagrams.js -->
<script src="https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/svg-pan-zoom@3.6.1/dist/svg-pan-zoom.min.js"></script>
<script src="../../wwwroot/diagrams.js"></script>
```

`diagrams.js` no-ops cleanly if the page has no `.mermaid` element, so docs without
diagrams still include all three tags unchanged.

---

## Design-system class cheat sheet

| Class                        | What it gives you                                                                  |
| ---------------------------- | ----------------------------------------------------------------------------------- |
| `eyebrow`                    | Mono caps label with a clay bar prefix (uses `::before`).                          |
| `sec-idx`                    | Mono "01"-style numbered marker for section headings.                              |
| `stat-badge`                 | Compact stat chip for the hero row (`<strong>N</strong> things`).                   |
| `toc-pill`, `.toc-num`       | Rounded pill nav for in-page TOC.                                                  |
| `badge pill-ok` (+ `pill-warn`, `pill-fail`, `pill-open`) | DaisyUI badge tinted to the status palette. |
| `badge pill-mono`            | Mono variant of DaisyUI badge.                                                     |
| `prose-doc`                  | Wrapper that restores `<p>`/`<ul>`/`<ol>` typography after Tailwind preflight.     |
| `decision-card`              | Numbered grid card for architectural decisions.                                    |
| `fm-card`                    | Clay-left-border callout for failure modes.                                        |
| `read-next-item`             | Hover-lifting link row for "where to read next" sections (use on an `<a>`).        |
| `legend-dot` (+ colour utilities) | Decorative outlined square for diagram legends.                              |
| `diagram` / `mermaid` / `is-tall` | Pan-zoom diagram window. JS handles the toolbar.                              |
| `svg-figure` (+ `figcaption`)     | Framed static container for a hand-authored SVG illustration (§8.5).         |
| `diagram-svg`                     | Host for a hand-authored SVG inside the pan/zoom `.diagram` window.          |
| `svg-node` / `svg-node-accent` / `svg-label` / `svg-sub` / `svg-edge` / `svg-edge-accent` | Palette-correct helpers for SVG content (boxes, labels, connectors). |

## Palette reference

| Token            | Hex       | Use                                              |
| ---------------- | --------- | ------------------------------------------------ |
| `ivory`          | `#FAF9F5` | Page background                                  |
| `paper`          | `#FFFFFF` | Cards, tables, diagram canvas                    |
| `ink`            | `#141413` | Primary text, emphasised cells                   |
| `clay`           | `#D97757` | Accent — section index, links, em, left-borders  |
| `clay.dark`      | `#B85C3E` | Hover accent, fail/warn pill text                |
| `oat`            | `#E3DACC` | Link underline, active button tint               |
| `olive` / `moss` | `#788C5D` / `#5C7048` | OK-pill tint / text                  |
| `mute.100`       | `#F0EEE6` | Header rows, code bg, hover                      |
| `mute.200`       | `#E6E3DA` | Hairlines, diagram dot grid                      |
| `mute.300`       | `#D1CFC5` | Borders                                          |
| `mute.500`       | `#87867F` | Secondary / meta text, mermaid lines             |
| `mute.700`       | `#3D3D3A` | Body text                                        |

Fonts: `font-display` (serif) for H1/H2/H3 + card titles; `font-sans` for body;
`font-mono` for eyebrow, section index, stat/TOC/status chips, meta line, code.

---

> **Note for `html-writer`:** this style guide came from MedGuide. The design
> system (palette, fonts, components, mermaid rules, the depth-derived asset prefix)
> is project-agnostic and should be followed exactly. The *project-specific text* —
> the eyebrow line and footer (`MedGuide takeover audit · doc NN of 16`), the
> "16 known doc names" cross-link rule, and the audit date/commit — are examples;
> adapt them to the current project (its name, its real sibling docs, today's facts).
