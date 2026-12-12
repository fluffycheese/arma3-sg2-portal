# Stargate SG-2 Showcase & Review Portal (`arma3-sg2-portal`)

Static Astro + Cloudflare Workers Static Assets showcase and early-review portal for the **Stargate SG-2** episodic tactical RPG campaign mod on **Arma 3**, themed in the **SGC Tactical Bunker & Event Horizon** aesthetic ([`STYLE_GUIDE.md`](STYLE_GUIDE.md)).

- **Live Review Portal:** `https://sg2.fluffycheese.co.uk` (staging: `https://sg2-staging.fluffycheese.co.uk`, deployed via Cloudflare Workers + Static Assets in [`wrangler.toml`](wrangler.toml) using `--profile personal`, with unindexed link-only access enforced via `X-Robots-Tag: noindex` and `Disallow: /`)
- **Dual-Mode Switcher:** Every page switches live between **Story & Player Pitch** (`.plain-only`) and **Technical & Mod Architecture** (`.tech-only`).

---

## Three-Repository Ecosystem

| Repository | Sibling Path | Role |
| :--- | :--- | :--- |
| **`arma3-sg2-story`** | `../arma3-sg2-story` | Upstream Writers' Room (read-only): `CONTEXT.md`, ADRs, `CHARACTER-BIBLE.md`, `VOICE-BIBLE.md`, `SEASON-1-BIBLE.md`, Dialogue Graphs, and `epXX-manifest.json` exports. |
| **`arma3-sg2-mod`** | `../arma3-sg2-mod` | Technical Arma 3 Compiler (read-only): compiles Episode Manifests to disposable `.sqf`/`.hpp` scripts and SHA-256 cached TTS `.ogg` lines against Thin Spatial Maps (`mission.sqm`), and owns the Approved Mod Catalog. |
| **`arma3-sg2-portal`** | `../arma3-sg2-portal` | This Astro showcase site: mirrors `CONTEXT.md` and `docs/adr/` byte-for-byte with dual-mode views, zero committed binary media via the R2 **Media Asset Vault** (`portal-asset-lock.json` -> `npm run assets:sync` -> gitignored `public/vault/`), and an interactive 2D **Portrait Dialogue** demo. |

---

## Portal Routes

- `/` ([`src/pages/index.astro`](src/pages/index.astro)): SGC Gate Room hero showcase, interactive Fallout 1/2-style 2D **Portrait Dialogue** simulator, KPI summary, and three-repository architecture overview.
- `/characters/` ([`src/pages/characters.astro`](src/pages/characters.astro)): Visual character dossiers with custom CRT portraits for **Cal Mercer**, **Jules Sterling**, **Talia of Abydos**, **Simon Hale**, and **Mac Boone**, plus **Incapacitated** / **Brute-Force Fallback** rules, recurring **SGC Hub** personnel (with **Hammond** & **Fraiser** portraits), and **Voice Bible** 3-tier casting & **Culture Voice Guides**.
- `/episodes/` ([`src/pages/episodes.astro`](src/pages/episodes.astro)): Lord Khnum's P9X-777 volcanic shipyard & **4-to-2 Ha'tak Mothership** Season 1 Finale tie-in, Episode 0 Teaser Prologue + 10-Episode Season 1 slate (`ep01` to `ep10`), Episode 1 ("The Cartouche Quarry") walkthrough, and **Approved Mod Catalog** (`Scouted -> Verified`) / **Season Core Modpack** vs. **Episode Add-On Modpack** split.
- `/architecture/` ([`src/pages/architecture.astro`](src/pages/architecture.astro)): Core ADRs (`ADR-0001` to `ADR-0008`) and cross-repository sub-agent guardrails.
- `/glossary/` ([`src/pages/glossary.astro`](src/pages/glossary.astro)): All 31 canonical domain terms synced with `CONTEXT.md`.

---

## Key Documents

- [`STYLE_GUIDE.md`](STYLE_GUIDE.md): SGC Tactical Bunker & Event Horizon visual specification (colors, `Rajdhani`/`Jost`/`JetBrains Mono` typography, `border-radius: 0`, and R2 Media Asset Vault media).
- [`CONTEXT.md`](CONTEXT.md): Canonical 31-term ubiquitous language glossary (byte-for-byte parity with `../arma3-sg2-story/CONTEXT.md`).
- [`AGENTS.md`](AGENTS.md): Core repository rules, 4-stage sub-agent pipeline, and deployment discipline (`CLAUDE.md` and `GEMINI.md` symlink here).
- [`HANDOFF.md`](HANDOFF.md): Permanent operational runbook summarizing the three-repository ecosystem and core `/grill-with-docs` decisions.
- [`portal-asset-lock.json`](portal-asset-lock.json): SHA-256 lockfile pinning the 10 portal showcase assets in the Cloudflare R2 **Media Asset Vault** (`sg2-media-vault`).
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

---

## Local Development, Validation & Deployment

```bash
# Install dependencies on a clean clone
npm install

# Hydrate locked Media Asset Vault images from R2 (optional offline fallback if .env absent)
npm run assets:sync
# Or fail if any locked R2 asset is unavailable locally
npm run assets:sync:strict

# Run local Astro dev server
npm run dev

# Run deterministic static gates (Gates 1-4) and production build
npm run audit:gates && npm run build

# Deploy staging or production (Cloudflare Workers + Static Assets via wrangler.toml, --profile personal)
npm run deploy:staging
npm run deploy
```
