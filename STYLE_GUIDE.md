# Stargate SG-2 Mod Portal Visual Style Guide (`STYLE_GUIDE.md`)

This document is the authoritative visual specification for `arma3-sg2-portal` (`https://sg2.fluffycheese.co.uk`). It establishes a bespoke **SGC Tactical Bunker & Event Horizon Sci-Fi** design system inspired by *Arma 3 Contact / SOG Prairie Fire* tactical briefings, Cheyenne Mountain Level 28 CRT terminals, and *Fallout 1/2* 2D **Portrait Dialogue** monitors.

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
- **Body & Dossier Copy:** `'Jost', system-ui, sans-serif` (clean, legible long-form **Creative & Design** reading).
- **Technical Identifiers & Telemetry:** `'JetBrains Mono', ui-monospace, monospace` (Voice Profiles `vp_*`, Visual Profiles `vis_*`, World State Flags `flag_*`, SQF/HPP `IDD`/`IDC` tokens, SHA-256 cache formulas).
- **Opening Credits Broadcast Overlay (`<OpeningCreditsPlayer />` Only):** `'Cinzel', Georgia, 'Times New Roman', serif` (weights `500`, `600`, `700`), reserved strictly for the frameless 1997 television opening-credits film overlay inside `<OpeningCreditsPlayer />`, while `Rajdhani`, `Jost`, and `JetBrains Mono` govern all portal UI components.

---

## 4. Layout Geometry, Anti-Snowflake CSS & Dual-Mode Primitives

1. **Zero Rounded Corners (`border-radius: 0`):** Every card, button, badge, portrait frame, toggle, media player, input, and table cell strictly enforces `border-radius: 0`.
2. **Canonical CSS Primitives & Shared Components Only:** All classes used in `src/pages/*.astro`, `src/layouts/BaseLayout.astro`, and `src/components/*.astro` must be defined in `src/styles/global.css` (`.hero-showcase`, `.mod-telemetry-bar`, `.kpi-row`, `.grid-12`, `.card`, `.portrait-img-wrap`, `.campaign-banner`, `.dialogue-sim`, `.badge`, `.callout`, `.table-wrap`, `.btn`, plus shared components such as `<ConversationEmbed />`). Page-scoped and component-scoped `<style>` blocks are forbidden.
3. **Dual-Mode Audience Parity (`Creative & Design` vs. `Engine & Pipeline`):** Every page maintains balanced **Creative & Design** (`.plain-only`) and **Engine & Pipeline** (`.tech-only`) views controlled by `html[data-view-mode]`.
4. **Showcase Visual & Media Primitives (`ADR-0009`..`ADR-0011`, `B-012`, `IDD 5200`):**
   - **`16:9` Opening Credits Player & Toggleable `B-012` HTML/CSS Overlay:** Renders the clean textless `intro_s01_sterling.mp4` sequence in a `16:9` bunker bezel with a toggleable, frameless 1997 television broadcast overlay (floating carved serif capitals `#f8fafc` beneath muted metallic-gold small-caps role overlines `#e5c88f` with optical film shadows and zero boxed UI cards or borders) without baking text into video binaries:
     - **Pre-bust ring-gate glyph sweeps (`01.40s - 36.10s`, `S01_INTRO_01..06`):** Solo `Starring` character cards (`Mercer`, `Hale`, `Boone`, `Sterling`, `With Dr. Janet Fraiser`, `And Maj. Gen. George S. Hammond`) -> `Season Core Modpack` (`@SG2_Core` + all `14` `season_core` Workshop mods stacked 3 rows per card) -> `Guest Starring` (`Talia of Abydos`, `Elder Kasuf`, `First Prime Bak'en`), finishing cleanly before the `36.75s` bust dissolve.
     - **Pharaoh bust collar climb (`37.45s - 42.95s`, `S01_INTRO_07`):** `Guest Modpack` (`Episode 1` add-on mods stacked in the lower-left black void margin), finishing strictly before the `43.15s` head zoom-out transition, leaving the face reveal, `51.25s` solar-disc ignition, and `53.05s` blitz unobstructed.
     - **Gate Room hero finale (`55.85s - 59.50s`, `S01_INTRO_14`):** Frameless centered `STARGATE SG-2` + Episode title over the lower embarkation ramp fading smoothly with the master video.
   - **2-Layer Neutral-Lit `1:1` Cutouts + Flippable Zone Backdrops (`backdropFlip`):** Composites neutral-lit transparent `1:1` PNG character cutouts (`portraits/portrait_*.png`) over swappable `1:1` zone backdrops (`backdrops/portrait/*.png`) with optional CSS horizontal mirroring (`backdropFlip`) on the backdrop layer only (never flipping asymmetrical character uniforms).
   - **`2:3` Full-Body Standing Sheets + Wardrobe Kit Chips:** Presents `2:3` transparent standing reference sheets (`character_refs/fullbody_*.png`) paired with interactive wardrobe kit selector chips reflecting the **7 Armory Kits** (`On-Base Blue`, `Temperate Dark Flat Green`, etc.).
   - **`.wav` Audition Player:** Compact tactical bunker audio transport streaming locked R2 `voice_audio` and `music_track` previews via `/vault-media/*` with timecode readouts and zero rounded controls.
   - **Gaze-Aware Dual-Pane `IDD 5200` `<ConversationEmbed />` Frame (`/gameplay/`):** Embeds the live, fully voice-acted **`EP00: Prologue - The Second Chance`** **Portrait Dialogue** simulator (`40` nodes, `58` studio `.wav` lines) mirroring Arma 3 `SG2_PortraitDialogue` (`IDD 5200`) with `IDC 5201` (Left `1:1` Portrait) and `IDC 5205` (Right `1:1` Portrait) framed side-by-side over the scene plate (`IDC 5208`), `IDC 5206` / `IDC 5207` active-speaker gaze dimmers, single-line `IDC 5203` sequential stepping, `IDC 5210..5215` branching choices (`sardonic`, `diplomatic`, `pragmatic`, `inquiry_hub`), Web Audio stereo + real-time `sgc_intercom` DSP filter chain, cross-zone 3D SGC Hub walk cards, and `IDC 5208` Event Horizon zoom + whiteout into `intro_s01_sterling.mp4`.
5. **Zero Em-Dashes:** Never use Unicode U+2014 or HTML em-dash entities anywhere in copy, titles, CSS comments, or code.

---

## 5. Hybrid R2 Media Asset Vault Tiers (`portal-asset-lock.json`)

Zero binary media files are committed to Git (per [`ADR-0008`](docs/adr/0008-external-media-asset-vault-and-hybrid-voice-overrides.md)). [`portal-asset-lock.json`](portal-asset-lock.json) pins **`124` spoiler-safe assets** from the Cloudflare R2 **Media Asset Vault** (`sg2-media-vault`) under the Act 1 Spoiler Firewall (excluding `intro_s01_talia`, `sgc_gate_hero_talia`, `vp_khnum_ref`, `khnum_shipyard`, and `ep04..ep10` scene vistas), split across two delivery tiers:

| Tier & R2 Prefix | Entry Count & Format | Delivery Path | Portal Placement |
| :--- | :--- | :--- | :--- |
| **Static Images `< 24 MiB`** (`portraits/`, `character_refs/`, `backdrops/portrait/`, `backdrops/scenes/`, `backdrops/intro/`) | `55` PNGs (`1:1` cutouts, `2:3` full-body, `1:1` SGC zone backdrops, `16:9` Act 1 scene & intro stills) | Hydrated via `npm run assets:sync` into gitignored `public/vault/*` (with offline tactical placeholders when `.env` is absent) | Hero stills (`/`), 2-layer character dossiers & `2:3` kit previews (`/characters/`), `<ConversationEmbed />` panes (`/gameplay/`), Act 1 trailhead banners (`/episodes/`) |
| **Worker-Streamed Media** (`video/`, `music/`, `voice/ep00/`, `voice/auditions/`) | `69` streams: `1` `video_clip` (`intro_s01_sterling.mp4`, `38.36 MiB`), `1` `music_track` (`theme_sg2_opening.mp3`), `9` cast audition WAVs, `58` `ep00` dialogue WAVs | Served from R2 binding `MEDIA_VAULT` by [`src/worker.ts`](src/worker.ts) at `/vault-media/*` with HTTP `206 Range` seeking & `X-Robots-Tag: noindex` | `16:9` Opening Credits player + `B-012` overlay (`/`), `.wav` audition player (`/characters/`), live voiced `ep00` **Portrait Dialogue** & **Field Banter** demos (`/gameplay/`) |
