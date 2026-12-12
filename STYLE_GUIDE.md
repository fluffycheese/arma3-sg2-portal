# Stargate SG-2 Mod Portal Visual Style Guide (`STYLE_GUIDE.md`)

This document is the authoritative visual specification for `arma3-sg2-portal` (`https://sg2.fluffycheese.co.uk`). It establishes a bespoke **SGC Tactical Bunker & Event Horizon Sci-Fi** design system inspired by *Arma 3 Contact / SOG Prairie Fire* tactical briefings, Cheyenne Mountain Level 28 CRT terminals, and *Fallout 1/2* 2D Portrait Dialogue monitors.

---

## 1. Aesthetic Persona & Visual Principles

- **Cheyenne Mountain Tactical Dossier:** Deep obsidian concrete bunker surfaces, hairline gunmetal borders, high-contrast telemetry tags, and crisp zero-radius geometry (`border-radius: 0`).
- **Event Horizon & Naquadah Accents:** Active Stargate wormhole cyan (`#38bdf8`) paired with Goa'uld / Naquadah amber-gold (`#f59e0b`), Fallout CRT phosphor green (`#22c55e`), and Cheyenne klaxon crimson (`#ef4444`).
- **Single Authoritative Theme:** Dark tactical bunker surfaces by default across all pages (`prefers-color-scheme` overrides are forbidden so contrast and CRT framing stay consistent).

---

## 2. Color Tokens (`src/styles/global.css`)

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--bunker-bg` | `#0b0f14` | Primary Obsidian Bunker background (`html`, `body`) |
| `--slate-panel` | `#111822` | Cards, tables, nav header, dossier containers |
| `--slate-elevated` | `#172130` | Elevated sub-panels, hover states, table headers, simulator frame |
| `--crt-screen` | `#07110c` | Fallout 1/2 CRT monitor terminal backdrop for dialogue simulation |
| `--horizon-cyan` | `#38bdf8` | Primary interactive links, Stargate accents, active buttons & nav |
| `--horizon-deep` | `#0284c7` | Cyan border highlights and active hover depth |
| `--naquadah-gold` | `#f59e0b` | Eyebrows, brass/gold top borders, artifact & Goa'uld accents |
| `--naquadah-dim` | `#b45309` | Amber badge borders and secondary warning highlights |
| `--phosphor-green` | `#22c55e` | Validated status badges, CRT dialogue prompts, conscious status |
| `--klaxon-red` | `#ef4444` | Incapacitated states, Brute-Force Fallbacks, abduction twists |
| `--ink-primary` | `#e2e8f0` | Primary body and heading text |
| `--ink-muted` | `#94a3b8` | Secondary narrative paragraphs and table cells |
| `--ink-dim` | `#64748b` | Subtle metadata captions and inactive toggle labels |
| `--grid-border` | `#243244` | 1px structural tactical borders |
| `--grid-border-strong` | `#334155` | Emphasized dividers and card headers |

---

## 3. Typography

- **Headings & Tactical HUD Labels:** `'Rajdhani', system-ui, sans-serif` (weights `500`, `600`, `700`; uppercase tracking on eyebrows, KPI labels, and telemetry bars).
- **Body & Dossier Copy:** `'Jost', system-ui, sans-serif` (clean, legible long-form pitch and Character Bible reading).
- **Technical Identifiers & Telemetry:** `'JetBrains Mono', ui-monospace, monospace` (Voice Profiles `vp_*`, World State Flags `flag_*`, SQF/HPP tokens, SHA-256 cache formulas).

---

## 4. Layout Geometry, Anti-Snowflake CSS & Dual-Mode Rules

1. **Zero Rounded Corners (`border-radius: 0`):** Every card, button, badge, portrait frame, toggle, input, and table cell strictly enforces `border-radius: 0`.
2. **Canonical CSS Primitives Only:** All classes used in `src/pages/*.astro` and `src/layouts/BaseLayout.astro` must be defined in `src/styles/global.css` (`.hero-showcase`, `.mod-telemetry-bar`, `.kpi-row`, `.grid-12`, `.card`, `.portrait-img-wrap`, `.campaign-banner`, `.dialogue-sim`, `.badge`, `.callout`, `.table-wrap`, `.btn`). Page-scoped `<style>` blocks inside `src/pages/*.astro` are forbidden.
3. **Dual-Mode Audience Parity:** Every page maintains balanced **Story & Player Pitch** (`.plain-only`) and **Technical & Mod Architecture** (`.tech-only`) views controlled by `html[data-view-mode]`.
4. **Zero Em-Dashes:** Never use Unicode U+2014 or HTML em-dash entities anywhere in copy, titles, CSS comments, or code.

---

## 5. R2 Media Asset Vault Showcase Pack (`portal-asset-lock.json` -> `public/vault/`)

Zero binary images are committed to Git (per [`ADR-0008`](docs/adr/0008-external-media-asset-vault-and-hybrid-voice-overrides.md)). All 10 showcase assets are SHA-256 pinned in [`portal-asset-lock.json`](portal-asset-lock.json), hydrated on demand from the Cloudflare R2 **Media Asset Vault** (`sg2-media-vault`) via `npm run assets:sync` into gitignored `public/vault/{backdrops,portraits}/*`, and backed by an offline tactical placeholder fallback when building without R2 credentials:

| Lock Key / R2 Key (`public/vault/...`) | Aspect | Placement |
| :--- | :--- | :--- |
| `backdrops/hero_gate_room.png` | 16:9 | Primary SGC Gate Room hero showcase on `/` (`src/pages/index.astro`) |
| `backdrops/ep01_abydos_quarry.png` | 16:9 | Episode 1 "The Cartouche Quarry" walkthrough banner (`/episodes/`) |
| `backdrops/khnum_shipyard.png` | 16:9 | Lord Khnum & P9X-777 4-to-2 Mothership Finale banner (`/episodes/`) |
| `portraits/portrait_mercer.jpg` | 1:1 | Cal Mercer Character Dossier (`/characters/`) & Dialogue Simulator (`/`) |
| `portraits/portrait_sterling.jpg` | 1:1 | Dr. Julian "Jules" Sterling Character Dossier (`/characters/`) |
| `portraits/portrait_talia.jpg` | 1:1 | Talia of Abydos Character Dossier (`/characters/`) & Dialogue Simulator (`/`) |
| `portraits/portrait_hale.jpg` | 1:1 | Capt. Simon Hale Character Dossier (`/characters/`) & Dialogue Simulator (`/`) |
| `portraits/portrait_boone.jpg` | 1:1 | Master Chief Mac Boone Character Dossier (`/characters/`) & Dialogue Simulator (`/`) |
| `portraits/portrait_hammond.jpg` | 1:1 | Maj. Gen. George S. Hammond SGC Hub Dossier (`/characters/`) |
| `portraits/portrait_fraiser.jpg` | 1:1 | Dr. Janet Fraiser SGC Hub Dossier (`/characters/`) |
