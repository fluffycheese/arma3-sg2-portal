# Astro View, Dual-Mode & Visual Showcase Generator (`GENERATOR.md` - Stage 2)

> **When to read this**: Whenever Stage 2 (`GENERATOR`) is invoked to build or update `.astro` pages (`src/pages/`), layouts (`src/layouts/`), global stylesheets (`src/styles/global.css`), R2 vault media helpers (`src/lib/`), or Cloudflare Workers Static Assets headers (`public/_headers`, `public/robots.txt`).

---

## 1. Role-Scoped Context Loading & File Ownership

1. **Load Only What You Need & Execute Directly**:
   - Read this guide (`docs/agents/GENERATOR.md`) and [`STYLE_GUIDE.md`](../../STYLE_GUIDE.md), and inspect [`src/styles/global.css`](../../src/styles/global.css) classes before adding markup.
   - Read the specific Stage 1 / upstream reference file(s) being rendered (e.g. [`CONTEXT.md`](../../CONTEXT.md) for `glossary.astro`, [`docs/adr/*.md`](../adr/) for `architecture.astro`, `../arma3-sg2-story/docs/CHARACTER-BIBLE.md` & `VOICE-BIBLE.md` for `characters.astro`, `../arma3-sg2-story/docs/SEASON-1-BIBLE.md` for `episodes.astro`).
   - Execute directly without spawning sub-agents.
2. **Files You Own (Stage 2 Scope)**:
   - `src/pages/*.astro`, `src/layouts/BaseLayout.astro`, `src/styles/global.css`, `src/lib/*`, `public/_headers`, and `public/robots.txt`.
3. **Files You Must NOT Touch**:
   - Never modify files in `../arma3-sg2-story` or `../arma3-sg2-mod`.
   - Never commit binary media into Git or re-create `public/images/`; all showcase media resolves from [`portal-asset-lock.json`](../../portal-asset-lock.json) -> gitignored `public/vault/{backdrops,portraits}/*` with offline tactical placeholder fallback.
   - Do not modify `CONTEXT.md`, `docs/adr/*.md`, `STYLE_GUIDE.md`, `README.md`, or `HANDOFF.md` (owned by Stage 1 `DOCUMENTER`).

---

## 2. Dual-Mode Presentation Contract (`Story & Player Pitch` vs. `Technical & Mod Architecture`)

Every page in `src/pages/*.astro` supports instant switching via `data-view-mode="plain"` and `data-view-mode="technical"` on `<html>`:

1. **Mandatory Dual-Mode Parity**:
   - Use `.plain-only` for player-facing story, character drama, RPG agency, and Episode premise explanations.
   - Use `.tech-only` for TypeScript **Dialogue Graph** compilation, SQF/HPP UI overlays, `Voice Profile` (`vp_*`) synthesis, `mission.sqm` **Thin Spatial Map** parity, **Approved Mod Catalog** wiring, R2 **Media Asset Vault** lock resolution, and **Season Dossier** persistence.
   - Never add a card, ADR summary, encounter stage, or glossary entry in only one mode when paired dual-mode slots apply.
2. **Internal Page Pairing Rules**:
   - **`src/pages/glossary.astro`**: Render all 31 canonical terms from [`CONTEXT.md`](../../CONTEXT.md) with both `plain` and `tech` definitions.
   - **`src/pages/architecture.astro`**: Render all 8 ADRs in [`docs/adr/`](../adr/) (`ADR-0001`..`ADR-0008`), keep the ADR count badge synced, and keep the 3-repo sub-agent pipeline table current.
   - **`src/pages/characters.astro`**: Render all five **SG-2** characters (`Mercer`, `Sterling`, `Talia`, `Hale`, `Boone`) plus **SGC Hub** personnel (**Hammond** & **Fraiser** portraits included) using vault portrait assets (`/vault/portraits/portrait_*.jpg`), **Incapacitated** / **Brute-Force Fallback** rules, and **Voice Bible** 3-tier casting & **Culture Voice Guides**.
   - **`src/pages/episodes.astro`**: Render the Season 1 **4-to-2 Ha'tak Mothership** premise with `/vault/backdrops/khnum_shipyard.png`, Episode 1 ("The Cartouche Quarry") with `/vault/backdrops/ep01_abydos_quarry.png`, the Ep 0 Teaser + 10-Episode Season 1 slate (`ep01`..`ep10`), and **Approved Mod Catalog** / **Season Core Modpack** vs. **Episode Add-On Modpack** rules.
   - **`src/pages/index.astro`**: Render the SGC Gate Room hero showcase (`/vault/backdrops/hero_gate_room.png`), telemetry bar, interactive Fallout 1/2 2D **Portrait Dialogue** simulator, KPI row, core premise cards, and three-repository cards.

---

## 3. Design System, Anti-Indexing & Copywriting Guardrails

1. **SGC Tactical Bunker Identity & Anti-Snowflake CSS (`STYLE_GUIDE.md`)**:
   - **Zero Rounded Corners**: Enforce `border-radius: 0` on every element (`0`, `0px`, `none`, or `inherit` only).
   - **SGC Bunker Palette**: Obsidian Bunker (`#0b0f14`), Tactical Slate (`#111822` / `#172130`), Event Horizon Cyan (`#38bdf8`), Naquadah Gold (`#f59e0b`), and Phosphor Green (`#22c55e`). Never add `prefers-color-scheme` media queries.
   - **Typography**: `Rajdhani` headings/HUD, `Jost` body, `JetBrains Mono` telemetry.
   - **Canonical Primitives Only**: Use classes defined in [`src/styles/global.css`](../../src/styles/global.css). Never add `<style>` blocks inside `src/pages/*.astro`.
2. **Anti-Indexing Headers & Robots**:
   - Keep `Disallow: /` in `public/robots.txt`, keep `<meta name="robots" ...>` in `BaseLayout.astro`, and preserve `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet, noimageindex, notranslate`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Referrer-Policy: no-referrer` in `public/_headers`.
3. **Canonical Terminology & Zero Em-Dashes**:
   - Follow [`CONTEXT.md`](../../CONTEXT.md) terminology strictly and never insert em-dashes (U+2014 or HTML em-dash entity), machine-local home paths, or ephemeral handoff filenames in any `.astro`, `.ts`, `.css`, or static file.
