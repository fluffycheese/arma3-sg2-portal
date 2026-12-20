# Operational & Architecture Runbook: `arma3-sg2-portal` (`sg2.fluffycheese.co.uk`)

> **Status:** Permanent Operational Runbook for `arma3-sg2-portal` (updated `2026-12-15`). Styled per [`STYLE_GUIDE.md`](STYLE_GUIDE.md) (**SGC Tactical Bunker & Event Horizon**) and deployed to Cloudflare Workers (`src/worker.ts` + `[assets]` + `MEDIA_VAULT` R2 binding in [`wrangler.toml`](wrangler.toml)) at `https://sg2.fluffycheese.co.uk` (staging: `https://sg2-staging.fluffycheese.co.uk`, `--profile personal`).

---

## 1. Three-Repository Ecosystem, Repositioned Portal & Act 1 Spoiler Firewall

This project designs and builds an episodic tactical RPG campaign mod set in the *Stargate SG-1* universe on **Arma 3**, combining 4-person squad gunplay with *Fallout 1/2*-style Gaze-Aware Dual-Pane 2D **Portrait Dialogue**, non-blocking **Field Banter**, and *Mass Effect*-style persistent cross-episode choices.

`arma3-sg2-portal` serves as an unindexed, link-only **Creative, Gameplay & Technical Progress Portal** for trusted friends, writers, and playtesters across **6 routes** (`/` `index.astro`, `/characters/`, `/gameplay/`, `/episodes/`, `/architecture/`, `/glossary/`) with live switching between **Creative & Design** (`.plain-only`) and **Engine & Pipeline** (`.tech-only`).

| Repository | Sibling Path | Role & Ownership Boundary |
| :--- | :--- | :--- |
| **`arma3-sg2-story`** | `../arma3-sg2-story` | **Authoritative upstream Writers' Room (read-only).** Owns `CONTEXT.md`, `docs/adr/`, `docs/CHARACTER-BIBLE.md`, `docs/VOICE-BIBLE.md`, `docs/ART-BIBLE.md`, `docs/MUSIC-BIBLE.md`, `docs/SEASON-1-BIBLE.md`, **Canon Timeline Ledger**, TypeScript **Dialogue Graphs**, and exported **Episode Manifests** (`dist/episodes/epXX-manifest.json`). |
| **`arma3-sg2-mod`** | `../arma3-sg2-mod` | **Downstream Arma 3 Compiler & Runtime (read-only).** Consumes `../arma3-sg2-story` read-only and owns the authoritative **Approved Mod Catalog** (`docs/mod-catalog.json`). Compiles **Episode Manifests** into disposable `.sqf`/`.hpp` scripts (Dual-Pane `IDD 5200` / `IDD 5300`) and SHA-256 cached TTS `.ogg` files against Eden Editor's **Thin Spatial Map** (`mission.sqm`). |
| **`arma3-sg2-portal`** | `../arma3-sg2-portal` | **Cloudflare Workers + R2 Showcase & Feedback Portal (`https://sg2.fluffycheese.co.uk`).** Mirrors `CONTEXT.md` (`36` terms) and `docs/adr/` (`0001..0011`) byte-for-byte with dual-mode views, hybrid R2 **Media Asset Vault** delivery (`124` entries in `portal-asset-lock.json`), and live voiced `EP00: Prologue - The Second Chance` `IDD 5200` (`src/lib/ep00-dialogue.ts`, `src/data/ep00-dialogue-bundle.json`) / `B-012` showcases. |

### Strict One-Way Upstream & Act 1 Spoiler Firewall
- **Upstream Read-Only Boundary:** Agents operating inside `arma3-sg2-portal` MUST NEVER write, edit, or commit files in `../arma3-sg2-story` or `../arma3-sg2-mod`. Synchronization into `arma3-sg2-portal` is strictly pull-only (`CONTEXT.md` and `docs/adr/0001..0011-*.md`).
- **Act 1 Spoiler Firewall:** Because the portal is publicly reachable by direct link, `ep00`, `ep01`, `ep02` trailhead, the vague Season covert arc, and the aggregate 3-crossover plot-hole continuity hook are public-by-link, while `EP03..EP10` titles, planets, and late-Season twists (documented exclusively inside `../arma3-sg2-story/docs/SEASON-1-BIBLE.md`), plus `intro_s01_talia`, `sgc_gate_hero_talia`, `vp_khnum_ref`, `khnum_shipyard`, `ep04..ep10` scene vistas, and links to `github.com/fluffycheese/arma3-sg2-story`, are redacted at build and Worker time.

---

## 2. Summary of Core Architectural Decisions (`ADR-0001`..`ADR-0011`)

Every design decision below is captured across [`CONTEXT.md`](CONTEXT.md) (`36` canonical terms) and [`docs/adr/0001..0011-*.md`](docs/adr/):

1. **Arma 3 Host Engine + Gaze-Aware Dual-Pane 2D Portrait Dialogue (`ADR-0001`, `IDD 5200`)**:
   - Arma 3 + `CBA_A3` handles squad gunplay, Eden Editor terrain dressing, and Stargate Workshop props, while custom 2D SQF/HPP **Portrait Dialogue** (`IDD 5200`: Left `IDC 5201` + Right `IDC 5205` `1:1` portraits over `IDC 5208` scene plates with `IDC 5206`/`5207` active-speaker gaze dimmers and `IDC 5210..5215` choices) delivers branching RPG conversations without 3D facial rigging or `.lip` pipelines.
2. **Parallel SG-2 Timeline Anchor & Canonical 4-Person Launch**:
   - Set two to three weeks after Major Kawalsky's death in *Stargate SG-1* S01E03 (*The Enemy Within*) under General Hammond's *Children of the Gods* directive forming **4-person SG teams**.
   - **SG-2** launches in **Episode 0** ("Prologue: The Second Chance") and deploys to Abydos in **Episode 1** ("The Cartouche Quarry") with four Earth members: **Major Callum "Cal" Mercer**, **Capt. Simon Hale**, **Master Chief Marcus "Mac" Boone**, and original Earth linguist **Dr. Julian "Jules" Sterling** (`vp_sterling`), before **First Prime Bak'en** abducts Sterling in `ep01` and **Talia of Abydos** steps into Slot 4 to help track the **Episode 2** trailhead (`../arma3-sg2-story/docs/SEASON-1-BIBLE.md`).
3. **Embedded 3D SGC Hub & Seamless Gate Transit (`ADR-0002`)**:
   - Places a 3D **SGC Hub** composition inside an isolated coordinates box on each Episode's terrain so players walk the Briefing Room, Armory, Infirmary, Control Room, MALP Bay, and Gate Room, transit through the event horizon via coordinate **Gate Transit**, and return via DHD + **GDO** Iris authentication.
4. **Staged Episode State & Recap Selector (`ADR-0003`, `IDD 5300`)**:
   - Off-world mission choices (`ep01`+) stage transiently in `missionNamespace` and commit to persistent `profileNamespace` (**Season Dossier**) strictly during **Episode Debrief** in the **SGC Hub** (while `ep00` serves as a consequence-free `0`-flag Prologue). Episode 2+ activates the **"Previously on SG-2..." Recap Selector** (`IDD 5300`).
5. **TypeScript Dialogue Graph Compiler & Content-Addressed TTS Cache (`ADR-0004`)**:
   - Authors **Dialogue Graphs**, **World State Flags**, and **Voice Profiles** in TypeScript, compiling into disposable `.sqf`/`.hpp`/`CfgSounds` files and SHA-256 cached `.ogg` lines (with a zero-token `--text-only` dev mode).
6. **Three-Repo Split & Season 1 Roadmap (`ADR-0005`)**:
   - Separates narrative specs (`arma3-sg2-story`), Arma 3 compilation (`arma3-sg2-mod`), and progress showcase (`arma3-sg2-portal`). Season 1 (`Ep 0` + `10` Episodes in `../arma3-sg2-story/docs/SEASON-1-BIBLE.md`) weaves a covert Season rescue arc, original "Planet of the Week" deployments, and 3 *Stargate SG-1* canon crossovers that resolve an unexplained Season 1 continuity gap without contradicting TV canon.
7. **Approved Mod Catalog & Disposable Episode Add-On Modpacks (`ADR-0006`)**:
   - Workshop dependencies follow a `Scouted -> Verified` gate in `../arma3-sg2-mod/docs/mod-catalog.json`, splitting a persistent **Season Core Modpack** (`@SG2_Core`) from disposable **Episode Add-On Modpacks** under the **Hard Armory Safety Rule**.
8. **Provider-Agnostic Voice Design & Alternate-POV Guest Detachment (`ADR-0007`)**:
   - Decouples `VoiceProfileSpec` across 3 casting tiers (`regular`, `recurring_guest`, `one_off_guest`), reusable **Culture Voice Guides** (`docs/VOICE-BIBLE.md`), 5-axis `actorPrompt` directives, and optional `audioEffect` tags (`none`, `goauld_symbiote`, `radio_comms`, `sgc_intercom`), while supporting at most one Alternate-POV **Guest Detachment** Episode per Season.
9. **External Media Asset Vault & Hybrid Voice Overrides (`ADR-0008`)**:
   - Heavy binaries live outside Git in the Cloudflare R2 **Media Asset Vault** (`sg2-media-vault`). Repositories pin required assets via SHA-256 `assetLock` entries and support optional `curatedAudioSha256` studio/voice overrides validated with zero orphan hashes.
10. **Provider-Agnostic Visual Direction & Art Bible (`ADR-0009`)**:
    - Separates `docs/ART-BIBLE.md` (**Visual Profiles** `vis_*`, **Culture Visual Guides**, **7 Armory Kits**, `1:1` neutral-lit transparent cutouts + `flippable` `1:1` zone backdrops under the 180-Degree Eyeline rule, `2:3` full-body sheets, `16:9` scene plates, and `video_clip` timelines) from downstream rendering.
11. **Provider-Agnostic Musical Direction & Music Bible (`ADR-0010`)**:
    - Separates `docs/MUSIC-BIBLE.md` (House 1997 Acoustic Palette, **Culture Music Guides**, Season Leitmotifs, **Score Cues**, zero-copyright/zero-mimicry guardrails) from `music_track` MP3/WAV masters pinned in R2 (`theme_sg2_opening.mp3`).
12. **Field Banter & 1.5-Hour Episodic POI Pacing (`ADR-0011`)**:
    - Pairs strictly interactive **Portrait Dialogue** (zero passive cutscenes, supporting looping `inquiry_hub` lore hubs, 3-lane roleplay reactivity, sequential multi-line playback, and `zoneId` walk boundaries) with non-blocking **Field Banter** across a `~75-90` minute 3-Major / 3-Optional POI template, Five Tactical Pillars, and Five Rotating Structural Archetypes.

---

## 3. Portal Theme, Hybrid R2 Media Architecture & Deployment Workflow

1. **SGC Tactical Bunker Design System (`STYLE_GUIDE.md`)**:
   - Styled in Obsidian Bunker (`#0b0f14`), Tactical Slate (`#111822` / `#172130`), Event Horizon Cyan (`#38bdf8`), Naquadah Gold (`#f59e0b`), Phosphor Green (`#22c55e`), and `Rajdhani` + `Jost` + `JetBrains Mono` typography with strict `border-radius: 0` and zero page/component `<style>` blocks.
2. **Hybrid R2 Media Asset Vault Delivery (`portal-asset-lock.json` -> `public/vault/` + `src/worker.ts` `/vault-media/*`)**:
   - [`portal-asset-lock.json`](portal-asset-lock.json) pins **`124` spoiler-safe assets** from `sg2-media-vault`:
     - **Static Images (`< 24 MiB`, `55` PNGs):** `portraits/*.png`, `character_refs/*.png`, `backdrops/portrait/*.png`, `backdrops/scenes/*.png`, and `backdrops/intro/*.png` are synced via `npm run assets:sync` into gitignored `.sg2-vault/` and `public/vault/` for Workers Static Assets (`ASSETS`), with offline tactical placeholder fallback when R2 credentials are absent.
     - **Worker Range-Streamed Audio & Video (`/vault-media/*`, `69` entries):** `1` `video_clip` (`intro_s01_sterling.mp4`, `38.36 MiB`), `1` `music_track` (`theme_sg2_opening.mp3`), `9` cast audition `.wav` clips, and `58` `ep00` dialogue `.wav` clips are NOT mirrored into `public/vault/` (avoiding the Cloudflare Workers Static Assets `25 MiB` file limit); instead, [`src/worker.ts`](src/worker.ts) streams allowlisted keys directly from R2 binding `MEDIA_VAULT` (`sg2-media-vault`) at `/vault-media/*` with full HTTP `206 Range` support (`Accept-Ranges: bytes`, `Content-Range`) and `X-Robots-Tag: noindex`.
   - **Live Embedded `EP00` Simulator (`/gameplay/`, `<ConversationEmbed />`):** Runs the fully voice-acted **`EP00: Prologue - The Second Chance`** Gaze-Aware Dual-Pane `IDD 5200` **Portrait Dialogue** slice (`40` nodes, `58` studio `.wav` lines backed by `src/lib/ep00-dialogue.ts` and `src/data/ep00-dialogue-bundle.json`), featuring Web Audio stereo + real-time `sgc_intercom` filter chain, cross-zone 3D SGC Hub walk cards, and `IDC 5208` Event Horizon zoom + whiteout into `intro_s01_sterling.mp4`.
3. **Clean-Room Arma 3 Launcher Preset Delivery (`/presets/*` & `npm run presets:sync`)**:
   - **One-Way Modpack Sync (`npm run presets:sync`):** Pulls read-only from `../arma3-sg2-mod/docs/workshop-channels.json` and `../arma3-sg2-mod/docs/mod-catalog.json` (**Approved Mod Catalog** splitting the **Season Core Modpack** and **Episode Add-On Modpack**) into `src/data/workshop-presets.json`, generating clean-room Bohemia `data-type="ModContainer"` `.html` presets (including `/presets/SG2_Ep00_Playtest.html` and future `SG2_Ep00_Public.html` / `ep01+`).
   - **Worker Attachment Route (`/presets/*`):** [`wrangler.toml`](wrangler.toml) configures `run_worker_first = ["/vault-media/*", "/presets/*"]` so [`src/worker.ts`](src/worker.ts) intercepts preset requests before `[assets]` `html_handling = "force-trailing-slash"` can redirect `.html` paths, serving allowlisted presets from `src/data/workshop-presets.json` with `Content-Disposition: attachment` and `X-Robots-Tag: noindex`.
4. **4-Stage Sub-Agent Pipeline (`AGENTS.md` & `docs/agents/*.md`)**:
   - **Stage 0 (`RESEARCHER`)** -> `docs/agents/RESEARCHER.md`: Read-only upstream recon in `../arma3-sg2-story` and `../arma3-sg2-mod` plus drift audits.
   - **Stage 1 (`DOCUMENTER`)** -> `docs/agents/DOCUMENTER.md`: Pulls `CONTEXT.md` (`36` terms) & `docs/adr/` (`0001..0011`) byte-for-byte and maintains `STYLE_GUIDE.md`, `README.md`, `HANDOFF.md`, `AGENTS.md`, and guides (`<= 140` lines, `<= 10,240` bytes).
   - **Stage 2 (`GENERATOR`)** -> `docs/agents/GENERATOR.md`: Owns `src/pages/*.astro` (`6` routes), `src/layouts/*.astro`, `src/components/*.astro`, `src/styles/global.css`, `src/lib/*` (including `src/lib/ep00-dialogue.ts`), `src/data/ep00-dialogue-bundle.json`, `src/data/workshop-presets.json`, `src/worker.ts`, `astro.config.mjs`, `wrangler.toml`, `portal-asset-lock.json`, `scripts/*`, `public/_headers`, and `public/robots.txt`.
   - **Stage 3 (`VALIDATOR`)** -> `docs/agents/VALIDATOR.md`: Runs `npm run audit:gates && npm run build` and enforces Gates 1-4.
5. **Access, Anti-Indexing & Deployment Commands (`dev -> staging -> main`)**:
   - Guarded by `public/robots.txt` (`Disallow: /`), `public/_headers` (`X-Robots-Tag: noindex, nofollow, noarchive, nosnippet, noimageindex, notranslate`), `<meta name="robots">` in `BaseLayout.astro`, and Worker `X-Robots-Tag: noindex` on `/vault-media/*`.
   ```bash
   # On branch dev: hydrate static R2 vault images (< 24 MiB), verify gates & build
   npm run assets:sync
   npm run audit:gates && npm run build

   # Promote to staging & deploy (runs assets:sync:strict + audit:gates + astro build + wrangler deploy --env staging --profile personal)
   git checkout staging && git merge --ff-only dev && git push origin staging
   npm run deploy:staging

   # Promote to main & deploy production (wrangler deploy --profile personal)
   git checkout main && git merge --ff-only staging && git push origin main
   npm run deploy
   git checkout dev
   ```
