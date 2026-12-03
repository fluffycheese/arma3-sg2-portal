# Astro View, Dual-Mode & Headers Generator Guidelines (`GENERATOR.md` - Stage 2)

> **When to read this**: Whenever Stage 2 (`GENERATOR`) is invoked to build or update `.astro` pages (`src/pages/`), layouts (`src/layouts/`), global stylesheets (`src/styles/global.css`), or Cloudflare Pages static headers (`public/_headers`, `public/robots.txt`).

---

## 1. Role-Scoped Context Loading & File Ownership

1. **Load Only What You Need & Execute Directly**:
   - Read this guide (`docs/agents/GENERATOR.md`) and inspect [`src/styles/global.css`](../../src/styles/global.css) classes before adding markup.
   - Read the specific Stage 1 / upstream reference file(s) being rendered (e.g. [`CONTEXT.md`](../../CONTEXT.md) for `glossary.astro`, [`docs/adr/*.md`](../adr/) for `architecture.astro`, `../arma3-sg2-story/docs/CHARACTER-BIBLE.md` for `characters.astro`, `../arma3-sg2-story/docs/SEASON-1-BIBLE.md` for `episodes.astro`).
   - Execute directly without spawning sub-agents.
2. **Files You Own (Stage 2 Scope)**:
   - `src/pages/*.astro`, `src/layouts/BaseLayout.astro`, `src/styles/global.css`, `public/_headers`, and `public/robots.txt`.
3. **Files You Must NOT Touch**:
   - Never modify files in `../arma3-sg2-story` or `../arma3-sg2-mod`.
   - Do not modify `CONTEXT.md`, `docs/adr/*.md`, `README.md`, or `HANDOFF.md` (owned by Stage 1 `DOCUMENTER`).

---

## 2. Dual-Mode Presentation Contract (`Story & Player Pitch` vs. `Technical & Mod Architecture`)

Every page in `src/pages/*.astro` supports instant switching via `data-view-mode="plain"` and `data-view-mode="technical"` on `<html>`:

1. **Mandatory Dual-Mode Parity**:
   - Use `.plain-only` for player-facing story, character drama, RPG agency, and Episode premise explanations.
   - Use `.tech-only` for TypeScript **Dialogue Graph** compilation, SQF/HPP UI overlays, `Voice Profile` (`vp_*`) synthesis, `mission.sqm` **Thin Spatial Map** parity, and **Season Dossier** persistence.
   - Never add a card, ADR summary, encounter stage, or glossary entry in only one mode when paired dual-mode slots apply.
2. **Internal Page Pairing Rules**:
   - **`src/pages/glossary.astro`**: Render every canonical term from [`CONTEXT.md`](../../CONTEXT.md) with both `plain` and `tech` definitions.
   - **`src/pages/architecture.astro`**: Render all ADRs in [`docs/adr/`](../adr/) (`ADR-0001`..`ADR-0005`), update the badge count (`5 ADRs Synced`), and keep the 3-repo sub-agent pipeline table current.
   - **`src/pages/characters.astro`**: Render all four **SG-2** squadmates (`Mercer`, `Talia`, `Hale`, `Boone`), **Incapacitated** / **Brute-Force Fallback** rules, and **Recurring SGC Hub Personnel** (`Hammond`, `Fraiser`, `Jackson & Carter`).
   - **`src/pages/episodes.astro`**: Render the Season 1 premise (**Lord Khnum**), all 6 Episode 1 ("The Cartouche Quarry") encounter stages, and the 6-Episode Season 1 roadmap.
   - **`src/pages/index.astro`**: Render the executive overview, KPI row, core premise cards, and three-repository ecosystem cards.

---

## 3. Design System, Anti-Indexing & Copywriting Guardrails

1. **Heritage Visual Identity & Anti-Snowflake CSS**:
   - **Zero Rounded Corners**: Enforce `border-radius: 0` on every element (`0`, `0px`, `none`, or `inherit` only).
   - **Light Mode Only**: Warm Parchment (`#f6f3ec`), Warm White (`#fdfcfa`), Estate Forest Green (`#1d3b2a`), and Burnished Brass (`#9a7832`). Never add `prefers-color-scheme: dark`.
   - **Canonical Primitives Only**: Use classes already defined in [`src/styles/global.css`](../../src/styles/global.css) (`.section`, `.section-header`, `.grid-12`, `.col-4`, `.col-6`, `.col-12`, `.card`, `.card-header`, `.badge`, `.callout`, `.table-wrap`, `.btn`). Never add `<style>` blocks inside `src/pages/*.astro`.
2. **Anti-Indexing Headers & Robots**:
   - Keep `Disallow: /` in `public/robots.txt`, keep `<meta name="robots" ...>` in `BaseLayout.astro`, and preserve `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet, noimageindex, notranslate`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Referrer-Policy: no-referrer` in `public/_headers`.
3. **Canonical Terminology & Zero Em-Dashes**:
   - Follow [`CONTEXT.md`](../../CONTEXT.md) terminology strictly and never insert em-dashes (U+2014 or HTML em-dash entity) in any `.astro`, `.css`, or static file.
