# markdown-writer 🚧

> **Skeleton.** Sibling of [`html-writer`](../html-writer/) in the `radianttools` plugin. Renders a
> planned document to **Markdown**; `html-writer` renders to HTML.

## Status

Scaffolded, not finished:

- ✅ Frontmatter + triggering boundary (defers to `html-writer` for HTML; takes the format-less
  default since Markdown is the repo default).
- ✅ Plans via the shared [`../_shared/plan-a-doc.md`](../_shared/plan-a-doc.md).
- 🚧 Rendering playbook (GFM mapping, front-matter/admonition policy, mermaid fences, verify) is
  **stubbed** — see the `TODO` markers in [`SKILL.md`](SKILL.md).

## What it will do

Generate clean GitHub-flavored Markdown — READMEs, ADRs/RFCs, runbooks, release notes, repo docs —
placed where they belong (`docs/`, `docs/adr/`, repo root), with `.md` cross-links and ` ```mermaid `
fences for diagrams (no custom styling — the host renderer draws them).

## Build it out

Follow how `html-writer` was built: draft the rendering steps, write 2–3 eval prompts plus the
**negative near-miss set** (= `html-writer`'s should-trigger queries), and confirm no false-fires
before considering it done. See the repo [`CLAUDE.md`](../../CLAUDE.md) for conventions.
