# plan-a-doc — the shared front half

Every `radianttools` writer (html-writer, markdown-writer, …) does the same thing *before* it renders:
it plans the document. That planning is **format-agnostic** and lives here so each writer
references it instead of re-deriving it. A writer points at this file as `../_shared/plan-a-doc.md`
(relative to its own skill directory) and then follows its own format-specific playbook.

Do this planning first; render second. Don't skip to markup.

## 1. Audience & intent

- **Who reads this, and what do they do after?** A takeover engineer, a customer, a teammate
  deciding an architecture call — each wants a different depth and tone. Name the reader in one
  sentence before writing.
- **What's the doc's job?** Explain, decide, onboard, reference, persuade. The job sets the shape
  (a decision doc leads with the decision; a reference leads with the table).

## 2. Gather and verify the source — don't invent

- Work from what the user gave you (a prompt, notes, a markdown file, code, an analysis). If a fact
  isn't in the source and you can't verify it, don't assert it.
- **Render the full source faithfully** unless the user asked for a summary. Preserve specifics —
  numbers, table rows, `file:line` references, names, edge cases. Dropping detail to "tidy up" is
  the most common way these docs lose their value.
- Note what you're unsure of; it's better to flag a gap than to paper over it.

## 3. Structure

- Break the subject into **sections, in the order a reader needs them** — usually overview →
  detail → edge cases / failure modes → where to go next. One idea per section.
- **Lead with the punchline** for decision/status docs (the answer, then the why).
- **Long doc → give it a table of contents / nav.** Short doc → don't bother.
- **Single doc vs a set:** if the subject is genuinely several topics (e.g. "the billing module:
  overview, webhooks, seat limits"), plan a **multi-doc set** that cross-links, not one giant page.
- Decide section titles up front; they become anchors/links and the TOC in either format.

## 4. What deserves a diagram

A diagram earns its place when the content is a **flow, an architecture, a sequence, a state
machine, or a layered structure** — something a reader grasps faster as a picture than as prose.
Plain lists, definitions, and short explanations do not need one.

- Decide *that* a diagram is warranted and *what it shows* here. **How** it's drawn is the writer's
  job and differs by format (e.g. HTML can render Mermaid with pan/zoom or a bespoke SVG; Markdown
  uses a ` ```mermaid ` fence the host renderer turns into an image).
- Prefer one clear diagram over several busy ones. If a flow is simple and linear, say so — the
  writer will lay it out left-to-right rather than as a tall strip.

## 5. Naming & placement

- File and folder names are **lower-case kebab-case**, derived from the subject
  (`health-data-retention`, not `doc1` or `new-folder`).
- A **multi-doc set** gets its own context folder named after the subject; order the files with
  `01-`, `02-`, … when sequence matters.
- Exact directory and asset conventions are format-specific — defer to the writer (e.g. html-writer
  places pages under `docs/` and wires shared `docs/wwwroot/` assets by depth).

## 6. Voice

- Clear, concrete, specific. Short sentences. Concrete nouns over vague ones.
- No filler and no AI tells (avoid "Furthermore / Moreover / In today's fast-paced…"). Don't pad to
  look thorough; say the thing.
- Match the project's existing terminology when there is some.

---

## Hand-off to the writer

After planning, the writer takes over with its format-specific playbook:

- **html-writer** → its style guide + templates (design system, Mermaid/SVG, artifact mode).
- **markdown-writer** → GitHub-flavored Markdown rendering + repo placement.

Keep the planning here; keep rendering in the writers. If you find planning guidance leaking into a
single writer, lift it back into this file so every format benefits.
