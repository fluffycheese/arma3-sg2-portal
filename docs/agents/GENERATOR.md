# Astro View, Dual-Mode & Visual Showcase Generator (`GENERATOR.md` - Stage 2)

> **When to read this**: Whenever Stage 2 (`GENERATOR`) is invoked to build or update `.astro` pages (`src/pages/`), layouts (`src/layouts/`), components (`src/components/`), global CSS (`src/styles/global.css`), Worker/R2 media helpers and dialogue bundles (`src/worker.ts`, `src/lib/*`, `src/data/*`), `portal-asset-lock.json`, `wrangler.toml`, `astro.config.mjs`, `scripts/*`, or static headers (`public/_headers`, `public/robots.txt`).

---

## 1. Role-Scoped Context Loading & File Ownership

1. **Load Only What You Need & Execute Directly**:
   - Read this guide (`docs/agents/GENERATOR.md`) and [`STYLE_GUIDE.md`](../../STYLE_GUIDE.md), and inspect [`src/styles/global.css`](../../src/styles/global.css) classes before adding markup.
   - Read the specific Stage 1 / upstream reference file(s) being rendered (e.g. [`CONTEXT.md`](../../CONTEXT.md) for `glossary.astro`, [`docs/adr/*.md`](../adr/) for `architecture.astro`, `../arma3-sg2-story/docs/CHARACTER-BIBLE.md`, `VOICE-BIBLE.md`, `ART-BIBLE.md`, `ep00-manifest.json`, and `../arma3-sg2-story/docs/SEASON-1-BIBLE.md` for `index.astro`, `characters.astro`, `gameplay.astro`, and `episodes.astro`).
   - Execute directly without spawning sub-agents.
2. **Files You Own (Stage 2 Scope)**:
   - `src/pages/*.astro`, `src/layouts/*.astro`, `src/components/*.astro`, `src/styles/global.css`, `src/lib/*` (including `src/lib/ep00-dialogue.ts`), `src/data/ep00-dialogue-bundle.json`, `src/worker.ts`, `astro.config.mjs`, `wrangler.toml`, `portal-asset-lock.json`, `scripts/sync-vault-assets.mjs`, `scripts/audit-gates.mjs`, `public/_headers`, and `public/robots.txt`.
3. **Files You Must NOT Touch**:
   - Never modify files in `../arma3-sg2-story` or `../arma3-sg2-mod`.
   - Never commit binary media into Git or re-create `public/images/`. `55` static PNG images `< 24 MiB` mirror from [`portal-asset-lock.json`](../../portal-asset-lock.json) (`124` spoiler-safe entries) into gitignored `public/vault/*` (with offline placeholder fallback), while `1` `video_clip`, `1` `music_track`, `9` cast audition WAVs, and `58` `ep00` dialogue WAVs stream via [`src/worker.ts`](../../src/worker.ts) (`MEDIA_VAULT` R2 binding at `/vault-media/*` with HTTP `206 Range` and `X-Robots-Tag: noindex`).
   - Do not modify `CONTEXT.md`, `docs/adr/*.md`, `STYLE_GUIDE.md`, `README.md`, or `HANDOFF.md` (owned by Stage 1 `DOCUMENTER`).

---

## 2. Dual-Mode Contract (`Creative & Design` vs. `Engine & Pipeline`) & 6-Route Pairing

Every page in `src/pages/*.astro` supports instant switching via `data-view-mode="plain"` and `data-view-mode="technical"` on `<html>`:

1. **Mandatory Dual-Mode Parity**:
   - Use `.plain-only` (**Creative & Design**) for creative direction, story hooks, character drama, visual/audio craft, and gameplay feel.
   - Use `.tech-only` (**Engine & Pipeline**) for TypeScript **Dialogue Graph** compilation, Dual-Pane `IDD 5200` SQF/HPP controls, `Voice Profile` (`vp_*`) / `Visual Profile` (`vis_*`) specs, `mission.sqm` **Thin Spatial Map** parity, **Approved Mod Catalog** wiring, hybrid R2 **Media Asset Vault** + Worker `/vault-media/*` streaming, and **Season Dossier** persistence.
   - Never add a card, ADR summary, gameplay beat, or glossary entry in only one mode when paired dual-mode slots apply.
2. **Internal 6-Route Pairing & Act 1 Spoiler Firewall**:
   - **`/` (`src/pages/index.astro`)**: SGC Gate Room hero + `16:9` Opening Credits player (`intro_s01_sterling.mp4`) with toggleable `B-012` HTML/CSS overlay, telemetry bar, Dual-Pane `IDD 5200` preview, and 3-repo ecosystem cards.
   - **`/characters/` (`src/pages/characters.astro`)**: Roster dossiers (**Mercer**, **Sterling**, **Talia**, **Hale**, **Boone**, **Hammond**, **Fraiser**, **Bak'en**), 2-layer neutral-lit `1:1` cutouts over flippable zone backdrops (`backdropFlip`), `2:3` standing sheets + wardrobe kit chips, `.wav` auditions, and **Voice/Art Bible** rules.
   - **`/gameplay/` (`src/pages/gameplay.astro`)**: Live embedded, fully voice-acted **`EP00: Prologue - The Second Chance`** Gaze-Aware Dual-Pane `IDD 5200` `<ConversationEmbed />` simulator (`40` nodes, `58` studio lines backed by `src/lib/ep00-dialogue.ts` + `src/data/ep00-dialogue-bundle.json`, `IDC 5201` + `5205`, `5206/5207` dimmers, `5210..5215` choices, Web Audio stereo + real-time `sgc_intercom` filter chain, cross-zone 3D SGC Hub walk cards, and `IDC 5208` Event Horizon zoom into `intro_s01_sterling.mp4`), **Field Banter**, **Engagement Posture**, **Incapacitated** / **Brute-Force Fallback**, and `ep00` Prologue walkthrough.
   - **`/episodes/` (`src/pages/episodes.astro`)**: Act 1 trailhead (`ep00`, `ep01`, `ep02` trailhead), vague Season covert arc + aggregate 3-crossover continuity tease, and **Approved Mod Catalog** / **Season Core Modpack** vs. **Episode Add-On Modpack**.
   - **`/architecture/` (`src/pages/architecture.astro`)**: All `11` ADRs (`ADR-0001`..`ADR-0011`), hybrid R2 Worker architecture, and cross-repo pipeline.
   - **`/glossary/` (`src/pages/glossary.astro`)**: All `36` canonical terms from [`CONTEXT.md`](../../CONTEXT.md) with both `plain` and `tech` definitions.
   - **Act 1 Spoiler Firewall**: Keep `EP03..EP10` titles/planets/plots, `intro_s01_talia`, `sgc_gate_hero_talia`, `vp_khnum_ref`, `khnum_shipyard`, `ep04..ep10` scene vistas, and `github.com/fluffycheese/arma3-sg2-story` links out of rendered pages, Worker allowlists, and `portal-asset-lock.json`.

---

## 3. Design System, Anti-Indexing & Copywriting Guardrails

1. **SGC Tactical Bunker Identity & Anti-Snowflake CSS (`STYLE_GUIDE.md`)**:
   - **Zero Rounded Corners**: Enforce `border-radius: 0` on every element (`0`, `0px`, `none`, or `inherit` only).
   - **Palette & Typography**: Obsidian Bunker (`#0b0f14`), Tactical Slate (`#111822` / `#172130`), Event Horizon Cyan (`#38bdf8`), Naquadah Gold (`#f59e0b`), Phosphor Green (`#22c55e`); no `prefers-color-scheme` queries; `Rajdhani`, `Jost`, `JetBrains Mono`.
   - **Canonical Primitives Only**: Use classes defined in [`src/styles/global.css`](../../src/styles/global.css); zero `<style>` blocks inside `src/pages/*.astro` or `src/components/*.astro`.
2. **Anti-Indexing Headers, Robots & Hygiene**:
   - Keep `Disallow: /` in `public/robots.txt`, `<meta name="robots" ...>` in `BaseLayout.astro`, `public/_headers` security headers, and Worker `X-Robots-Tag: noindex` on `/vault-media/*`.
   - Follow [`CONTEXT.md`](../../CONTEXT.md) terminology strictly; zero em-dashes, machine-local home paths, `.yml` files, or ephemeral handoff filenames.
