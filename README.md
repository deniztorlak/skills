# radianttools

> A Claude Code plugin of **documentation skills**: hand it a subject and it produces a polished
> document in the output format you want. **One skill per format.**

## Skills

| Skill | Output | Status | What it does |
| ----- | ------ | ------ | ------------ |
| [`html-writer`](skills/html-writer/) | HTML | ✅ ready | Polished HTML pages, doc sites, or single-file artifacts using a fixed Anthropic-style design system, with Mermaid **and** hand-authored SVG diagrams. Bootstraps shared `docs/wwwroot/` assets and wires each page by depth; an artifact mode emits one self-contained file. |
| [`markdown-writer`](skills/markdown-writer/) | Markdown | 🚧 skeleton | Clean, GitHub-flavored Markdown docs (READMEs, ADRs/RFCs, runbooks, notes) placed where they belong in a repo. Scaffolded — rendering playbook is a stub. |

Both share one **doc-planning** core: [`skills/_shared/plan-a-doc.md`](skills/_shared/plan-a-doc.md).

## Design in one paragraph

A document = a **format-agnostic front half** (figure out audience, structure, what to include,
what's diagram-worthy) + a **format-specific back half** (render it). The front half is written
once in `_shared/plan-a-doc.md`; the back half is a separate skill per format because those
procedures genuinely differ. **Content types** (tutorial, ADR, runbook…) are a different axis —
they're templates the writers pull in, not a combinatorial explosion of skills. PDF, when needed,
is best added as an *export of `html-writer`* (HTML + print stylesheet → render), not a peer skill.

## Layout

```
radianttools/
├── .claude-plugin/plugin.json    plugin manifest
├── CLAUDE.md                     architecture + conventions (read this before contributing)
├── README.md                     this file
└── skills/
    ├── _shared/plan-a-doc.md     shared, format-agnostic doc-planning reference
    ├── html-writer/              SKILL.md + assets/ (wwwroot, templates) + scripts/ + evals/
    └── markdown-writer/          SKILL.md (skeleton) + scripts/
```

## Using it

In Claude Code, install the plugin from this repo (via your marketplace / `claude plugin`
workflow); the skills then trigger automatically:

- "make me a **styled HTML page** explaining X, with a diagram, for our /docs" → `html-writer`
- "summarize Q3 as a **self-contained HTML artifact** I can share" → `html-writer`
- "write a **README / ADR in markdown** for the repo" → `markdown-writer`
- "**document** X" with no format named → defaults to `markdown-writer`

To force a format, say "as HTML" / "as a markdown doc".

## Status & roadmap

- ✅ `html-writer` — built and reviewed (HTML docs + artifacts, Mermaid + SVG, LR-orientation fix).
- 🚧 `markdown-writer` — skeleton: frontmatter, sibling boundary, and the rendering steps are stubbed.
- ⏭️ Possible next: `adr-writer` / `tutorial-writer` (content-type skills that delegate to a writer);
  PDF export inside `html-writer`.

## License

Personal project — Deniz Torlak.
