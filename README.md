# Stargate SG-2 Showcase & Review Portal (`arma3-sg2-portal`)

Static Astro + Cloudflare Pages showcase and early-review portal for the **Stargate SG-2** episodic tactical RPG campaign mod on **Arma 3**, themed in the **SGC Tactical Bunker & Event Horizon** aesthetic ([`STYLE_GUIDE.md`](STYLE_GUIDE.md)).

- **Live Review Portal:** `https://sg-2-4go.pages.dev` (Cloudflare Pages project: `sg-2`, unindexed link-only access via `X-Robots-Tag: noindex` and `Disallow: /`)
- **Dual-Mode Switcher:** Every page switches live between **Story & Player Pitch** (`.plain-only`) and **Technical & Mod Architecture** (`.tech-only`).

---

## Three-Repository Ecosystem

| Repository | Local Path | Role |
| :--- | :--- | :--- |
| **`arma3-sg2-story`** | `/home/stevej/git/arma3-sg2-story` | Upstream Writers' Room (read-only): `CONTEXT.md`, ADRs, `CHARACTER-BIBLE.md`, `SEASON-1-BIBLE.md`, Dialogue Graphs, and `epXX-manifest.json` exports. |
| **`arma3-sg2-mod`** | `/home/stevej/git/arma3-sg2-mod` | Technical Arma 3 Compiler (read-only): compiles Episode Manifests to disposable `.sqf`/`.hpp` scripts and SHA-256 cached OpenAI TTS `.ogg` lines against Thin Spatial Maps (`mission.sqm`). |
| **`arma3-sg2-portal`** | `/home/stevej/git/arma3-sg2-portal` | This Astro showcase site: mirrors `CONTEXT.md` and `docs/adr/` byte-for-byte with dual-mode views, 8 custom art assets (`public/images/*.png`), and an interactive 2D **Portrait Dialogue** demo. |

---

## Portal Routes

- `/` ([`src/pages/index.astro`](src/pages/index.astro)): SGC Gate Room hero showcase, interactive Fallout 1/2-style 2D **Portrait Dialogue** simulator, KPI summary, and three-repository architecture overview.
- `/characters/` ([`src/pages/characters.astro`](src/pages/characters.astro)): Visual character dossiers with custom CRT portraits for **Cal Mercer**, **Jules Sterling**, **Talia of Abydos**, **Simon Hale**, and **Mac Boone**, plus **Incapacitated** / **Brute-Force Fallback** rules and recurring **SGC Hub** personnel.
- `/episodes/` ([`src/pages/episodes.astro`](src/pages/episodes.astro)): Lord Khnum's P9X-777 volcanic shipyard & **4-to-2 Ha'tak Mothership** Season 1 Finale tie-in, 6-encounter Episode 1 ("The Cartouche Quarry") walkthrough, and 6-Episode Season 1 roadmap.
- `/architecture/` ([`src/pages/architecture.astro`](src/pages/architecture.astro)): Core ADRs (`ADR-0001` to `ADR-0005`) and cross-repository sub-agent guardrails.
- `/glossary/` ([`src/pages/glossary.astro`](src/pages/glossary.astro)): All 25 canonical domain terms synced with `CONTEXT.md`.

---

## Key Documents

- [`STYLE_GUIDE.md`](STYLE_GUIDE.md): SGC Tactical Bunker & Event Horizon visual specification (colors, `Rajdhani`/`Jost`/`JetBrains Mono` typography, `border-radius: 0`, and art assets).
- [`CONTEXT.md`](CONTEXT.md): Canonical 25-term ubiquitous language glossary (byte-for-byte parity with `../arma3-sg2-story/CONTEXT.md`).
- [`AGENTS.md`](AGENTS.md): Core repository rules, 4-stage sub-agent pipeline, and deployment discipline (`CLAUDE.md` and `GEMINI.md` symlink here).
- [`HANDOFF.md`](HANDOFF.md): Permanent operational runbook summarizing the three-repository ecosystem and core `/grill-with-docs` decisions.
- [`docs/agents/RESEARCHER.md`](docs/agents/RESEARCHER.md), [`docs/agents/DOCUMENTER.md`](docs/agents/DOCUMENTER.md), [`docs/agents/GENERATOR.md`](docs/agents/GENERATOR.md), [`docs/agents/VALIDATOR.md`](docs/agents/VALIDATOR.md): Bounded stage guides (`<= 140` lines, `<= 10,240` bytes).
- Architectural Decision Records ([`docs/adr/`](docs/adr/)):
  - [`0001-arma-3-engine-with-2d-portrait-dialogue.md`](docs/adr/0001-arma-3-engine-with-2d-portrait-dialogue.md)
  - [`0002-embedded-3d-sgc-via-workshop-dependency.md`](docs/adr/0002-embedded-3d-sgc-via-workshop-dependency.md)
  - [`0003-staged-episode-state-and-debrief-commit.md`](docs/adr/0003-staged-episode-state-and-debrief-commit.md)
  - [`0004-typescript-dialogue-compiler-and-cached-openai-tts.md`](docs/adr/0004-typescript-dialogue-compiler-and-cached-openai-tts.md)
  - [`0005-three-repo-architecture-story-mod-and-portal.md`](docs/adr/0005-three-repo-architecture-story-mod-and-portal.md)

---

## Local Development, Validation & Deployment

```bash
# Install dependencies on a clean clone
npm install

# Run local Astro dev server
npm run dev

# Run deterministic static gates (Gates 1-4) and production build
npm run audit:gates && npm run build

# Deploy staging or production (Cloudflare Pages project: sg-2)
npm run deploy:staging
npm run deploy
```
