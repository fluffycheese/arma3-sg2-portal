# Stargate SG-2 Progress & Feedback Portal (`arma3-sg2-portal`)

Astro + Cloudflare Workers (`src/worker.ts` + Static Assets) creative, gameplay, and technical progress portal for the **Stargate SG-2** episodic tactical RPG campaign mod on **Arma 3**, themed in the **SGC Tactical Bunker & Event Horizon** aesthetic ([`STYLE_GUIDE.md`](STYLE_GUIDE.md)).

- **Unindexed Link-Only Feedback Portal:** `https://sg2.fluffycheese.co.uk` (staging: `https://sg2-staging.fluffycheese.co.uk`, deployed via Cloudflare Workers + R2 `MEDIA_VAULT` in [`wrangler.toml`](wrangler.toml) using `--profile personal`, guarded by `X-Robots-Tag: noindex` and `Disallow: /` under the **Act 1 Spoiler Firewall**).
- **Dual-Mode Switcher:** Every page switches live between **Creative & Design** (`.plain-only`) and **Engine & Pipeline** (`.tech-only`).

---

## Three-Repository Ecosystem

| Repository | Sibling Path | Role |
| :--- | :--- | :--- |
| **`arma3-sg2-story`** | `../arma3-sg2-story` | Upstream Writers' Room (read-only): `CONTEXT.md`, ADRs, `CHARACTER-BIBLE.md`, `VOICE-BIBLE.md`, `ART-BIBLE.md`, `MUSIC-BIBLE.md`, `SEASON-1-BIBLE.md`, Dialogue Graphs, and `epXX-manifest.json` exports. |
| **`arma3-sg2-mod`** | `../arma3-sg2-mod` | Technical Arma 3 Compiler (read-only): compiles Episode Manifests into disposable `.sqf`/`.hpp` scripts (including Dual-Pane `IDD 5200` UI) and SHA-256 cached TTS `.ogg` lines against Thin Spatial Maps (`mission.sqm`), and owns the Approved Mod Catalog. |
| **`arma3-sg2-portal`** | `../arma3-sg2-portal` | This Astro + Worker showcase site: mirrors `CONTEXT.md` (`36` terms) and `docs/adr/` (`0001..0011`) byte-for-byte with dual-mode views, `124` spoiler-safe **Media Asset Vault** entries (`55` static PNG images `< 24 MiB` in gitignored `public/vault/`, plus Worker `/vault-media/*` HTTP `206 Range` streaming for `1` `video_clip`, `1` `music_track`, `9` cast audition WAVs, and `58` `ep00` dialogue WAVs), and the live voiced `EP00: Prologue - The Second Chance` `IDD 5200` **Portrait Dialogue** simulator. |

---

## Portal Routes (`6` Pages)

- `/` ([`src/pages/index.astro`](src/pages/index.astro)): SGC Gate Room hero showcase, `16:9` Opening Credits player (`intro_s01_sterling.mp4`) with toggleable `B-012` HTML/CSS credits overlay, KPI summary, and three-repository architecture overview.
- `/characters/` ([`src/pages/characters.astro`](src/pages/characters.astro)): Visual character dossiers with 2-layer neutral-lit `1:1` transparent cutouts over flippable zone backdrops (`backdropFlip`), `2:3` standing sheets + Armory wardrobe kit chips, `.wav` voice auditions, **Voice/Art Bible** rules, and **SG-2** / **SGC Hub** / Act 1 antagonist profiles.
- `/gameplay/` ([`src/pages/gameplay.astro`](src/pages/gameplay.astro)): Live embedded, fully voice-acted **`EP00: Prologue - The Second Chance`** Gaze-Aware Dual-Pane `IDD 5200` `<ConversationEmbed />` simulator (`40` nodes, `58` studio lines, Web Audio stereo + real-time `sgc_intercom` filter chain, cross-zone 3D SGC Hub walk cards, and `IDC 5208` Event Horizon zoom into `intro_s01_sterling.mp4`), non-blocking **Field Banter**, **Engagement Posture**, **Incapacitated** / **Brute-Force Fallback** mechanics, and the `ep00` Prologue route walkthrough.
- `/episodes/` ([`src/pages/episodes.astro`](src/pages/episodes.astro)): Spoiler-guarded Act 1 trailhead (`ep00` Prologue, `ep01` "The Cartouche Quarry", `ep02` trailhead), vague Season covert arc + aggregate 3-crossover canon continuity tease (with Act 2/3 `EP03..EP10` spoilers held inside `../arma3-sg2-story/docs/SEASON-1-BIBLE.md`), **Approved Mod Catalog** (`Scouted -> Verified`) / **Season Core Modpack** vs. **Episode Add-On Modpack** split, and clean-room Arma 3 Launcher `.html` preset downloads (`/presets/SG2_Ep00_Playtest.html`, and future `SG2_Ep00_Public.html` / `ep01+`) generated from read-only `../arma3-sg2-mod`.
- `/architecture/` ([`src/pages/architecture.astro`](src/pages/architecture.astro)): All `11` ADRs (`ADR-0001` to `ADR-0011`), hybrid R2 Worker media delivery, and cross-repository sub-agent guardrails.
- `/glossary/` ([`src/pages/glossary.astro`](src/pages/glossary.astro)): All `36` canonical domain terms synced byte-for-byte with `CONTEXT.md`.

---

## Key Documents

- [`STYLE_GUIDE.md`](STYLE_GUIDE.md): SGC Tactical Bunker & Event Horizon visual specification (`Creative & Design` vs. `Engine & Pipeline`, `Rajdhani`/`Jost`/`JetBrains Mono` typography, `border-radius: 0`, `B-012` credits overlay, 2-layer portraits, `IDD 5200` `<ConversationEmbed />`, and hybrid R2 **Media Asset Vault** tiers).
- [`CONTEXT.md`](CONTEXT.md): Canonical `36`-term ubiquitous language glossary (byte-for-byte parity with `../arma3-sg2-story/CONTEXT.md`).
- [`AGENTS.md`](AGENTS.md): Core repository rules, Act 1 Spoiler Firewall, 4-stage sub-agent pipeline, and deployment discipline (`CLAUDE.md` and `GEMINI.md` symlink here).
- [`HANDOFF.md`](HANDOFF.md): Permanent operational runbook summarizing the three-repository ecosystem, `ADR-0001..0011`, Act 1 Spoiler Firewall, and Cloudflare Worker + R2 deployment.
- [`portal-asset-lock.json`](portal-asset-lock.json): SHA-256 lockfile pinning the `124` spoiler-safe portal assets (`55` static PNGs + `69` Worker-streamed audio/video assets) in `sg2-media-vault`.
- [`example.env`](example.env): Pull-only R2 environment template (`CLOUDFLARE_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `SG2_R2_BUCKET=sg2-media-vault`).
- [`docs/agents/RESEARCHER.md`](docs/agents/RESEARCHER.md), [`docs/agents/DOCUMENTER.md`](docs/agents/DOCUMENTER.md), [`docs/agents/GENERATOR.md`](docs/agents/GENERATOR.md), [`docs/agents/VALIDATOR.md`](docs/agents/VALIDATOR.md): Bounded stage guides (`<= 140` lines, `<= 10,240` bytes).
- Architectural Decision Records ([`docs/adr/`](docs/adr/)):
  - [`0001-arma-3-engine-with-2d-portrait-dialogue.md`](docs/adr/0001-arma-3-engine-with-2d-portrait-dialogue.md)
  - [`0002-embedded-3d-sgc-via-workshop-dependency.md`](docs/adr/0002-embedded-3d-sgc-via-workshop-dependency.md)
  - [`0003-staged-episode-state-and-debrief-commit.md`](docs/adr/0003-staged-episode-state-and-debrief-commit.md)
  - [`0004-typescript-dialogue-compiler-and-cached-openai-tts.md`](docs/adr/0004-typescript-dialogue-compiler-and-cached-openai-tts.md)
  - [`0005-three-repo-architecture-story-mod-and-portal.md`](docs/adr/0005-three-repo-architecture-story-mod-and-portal.md)
  - [`0006-approved-mod-catalog-and-episode-addon-modpacks.md`](docs/adr/0006-approved-mod-catalog-and-episode-addon-modpacks.md)
  - [`0007-provider-agnostic-voice-design-and-alternate-pov-manifest.md`](docs/adr/0007-provider-agnostic-voice-design-and-alternate-pov-manifest.md)
  - [`0008-external-media-asset-vault-and-hybrid-voice-overrides.md`](docs/adr/0008-external-media-asset-vault-and-hybrid-voice-overrides.md)
  - [`0009-provider-agnostic-visual-direction-and-art-bible.md`](docs/adr/0009-provider-agnostic-visual-direction-and-art-bible.md)
  - [`0010-provider-agnostic-musical-direction-and-music-bible.md`](docs/adr/0010-provider-agnostic-musical-direction-and-music-bible.md)
  - [`0011-field-banter-and-episodic-poi-pacing.md`](docs/adr/0011-field-banter-and-episodic-poi-pacing.md)

---

## Local Development, Validation & Deployment

```bash
# Install dependencies on a clean clone
npm install

# Hydrate locked static Media Asset Vault images (< 24 MiB) from R2 (optional offline fallback if .env absent)
npm run assets:sync
# Or fail if any locked static R2 asset is unavailable locally
npm run assets:sync:strict

# Sync clean-room Arma 3 Launcher .html presets from read-only ../arma3-sg2-mod into src/data/workshop-presets.json
npm run presets:sync

# Run local Astro dev server
npm run dev

# Run deterministic static gates (Gates 1-4) and production build
npm run audit:gates && npm run build

# Deploy staging or production (Cloudflare Worker + Static Assets + R2 MEDIA_VAULT via wrangler.toml, --profile personal)
npm run deploy:staging
npm run deploy
```

---

## License & Legal Notice

Copyright (c) 2026 Fluffy Cheese. This repository uses a dual license (see [`LICENSE`](LICENSE) for exact directory scopes):

- **Portal Application Code (`src/`, `scripts/`, config):** [`MIT`](LICENSE-MIT)
- **Creative Content, Mirrored Docs & Media:** [`CC BY-NC-SA 4.0`](LICENSE-CC-BY-NC-SA-4.0)
- **Unofficial Fan Project, Trademark, Dependency & Font Notices:** [`NOTICE`](NOTICE)
