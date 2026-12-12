# Operational & Architecture Runbook: `arma3-sg2-portal` (`sg2.fluffycheese.co.uk`)

> **Status:** Permanent Operational Runbook for `arma3-sg2-portal` (updated `2026-12-12`). Styled per [`STYLE_GUIDE.md`](STYLE_GUIDE.md) (**SGC Tactical Bunker & Event Horizon**) and deployed to Cloudflare Workers + Static Assets at `https://sg2.fluffycheese.co.uk` (staging: `https://sg2-staging.fluffycheese.co.uk`, Wrangler config: [`wrangler.toml`](wrangler.toml), `--profile personal`).

---

## 1. Three-Repository Ecosystem & Ownership Boundaries

This project designs and builds an episodic tactical RPG campaign mod set in the *Stargate SG-1* universe on **Arma 3**, combining 4-person squad gunplay with *Fallout 1/2*-style 2D static **Portrait Dialogue** and *Mass Effect*-style persistent cross-episode choices.

The ecosystem spans three repositories on branch `dev` (mirrored on GitHub under `fluffycheese`, default branch `main`):

| Repository | Sibling Path | GitHub Remote | Role & Ownership Boundary |
| :--- | :--- | :--- | :--- |
| **`arma3-sg2-story`** | `../arma3-sg2-story` | `https://github.com/fluffycheese/arma3-sg2-story` | **Authoritative upstream Writers' Room.** Owns `CONTEXT.md`, `docs/adr/`, `docs/CHARACTER-BIBLE.md`, `docs/VOICE-BIBLE.md`, `docs/SEASON-1-BIBLE.md`, **Canon Timeline Ledger**, TypeScript **Dialogue Graphs**, and exported **Episode Manifests** (`dist/episodes/epXX-manifest.json`). |
| **`arma3-sg2-mod`** | `../arma3-sg2-mod` | `https://github.com/fluffycheese/arma3-sg2-mod` | **Downstream Arma 3 Compiler & Runtime.** Consumes `../arma3-sg2-story` read-only and owns the authoritative **Approved Mod Catalog** (`docs/mod-catalog.json`). Compiles **Episode Manifests** into disposable `.sqf`/`.hpp` scripts and SHA-256 cached TTS `.ogg` files against Eden Editor's **Thin Spatial Map** (`mission.sqm`). |
| **`arma3-sg2-portal`** | `../arma3-sg2-portal` | `https://github.com/fluffycheese/arma3-sg2-portal` | **Cloudflare Workers Static Assets Showcase & Review Portal (`https://sg2.fluffycheese.co.uk`).** Mirrors `CONTEXT.md` and `docs/adr/` byte-for-byte with dual-mode views (**Story & Player Pitch** vs. **Technical & Mod Architecture**), R2 **Media Asset Vault** hydration (`portal-asset-lock.json`), and interactive 2D **Portrait Dialogue** simulation. |

### Strict One-Way Upstream Firewall
- `arma3-sg2-portal` treats `../arma3-sg2-story` and `../arma3-sg2-mod` as **strictly read-only upstream sources of truth**.
- Agents operating inside `arma3-sg2-portal` MUST NEVER write, edit, or commit files in `../arma3-sg2-story` or `../arma3-sg2-mod`.
- Synchronization into `arma3-sg2-portal` is strictly **one-way (pull-only)**: `CONTEXT.md` and `docs/adr/0001..0008-*.md` mirror `../arma3-sg2-story` byte-for-byte.

---

## 2. Summary of Core `/grill-with-docs` Architectural Decisions

Every design decision below is captured across [`CONTEXT.md`](CONTEXT.md) (31 canonical terms) and [`docs/adr/0001..0008-*.md`](docs/adr/):

1. **Arma 3 Host Engine + Fallout 1/2 2D Portrait Dialogue (`ADR-0001`)**:
   - Arma 3 + `CBA_A3` handles squad gunplay, Eden Editor terrain dressing, and existing Stargate Workshop props, while custom 2D SQF/HPP **Portrait Dialogue** controls render static `.paa` portraits + branching choices without Arma 3D facial rigging or `.lip` pipelines.
2. **Parallel SG-2 Timeline Anchor & Canonical 4-Person Launch**:
   - Set immediately after Major Kawalsky's death in *Stargate SG-1* S01E03 (*The Enemy Within*) and under General Hammond's *Children of the Gods* directive forming **4-person SG teams**.
   - **SG-2** launches in **Episode 0** ("Prologue: The Second Chance") and deploys to Abydos in **Episode 1** ("The Cartouche Quarry") with four Earth members: **Major Callum "Cal" Mercer**, **Capt. Simon Hale**, **Master Chief Marcus "Mac" Boone**, and original Earth linguist **Dr. Julian "Jules" Sterling** (`vp_sterling`).
   - Like early O'Neill around Daniel Jackson, Mercer spends Act 1 teasing Jules ("In English, Doc!"), until Jules shoves **Talia** clear of a Goa'uld capture ring in the Abydos quarry cave and is abducted by **Lord Khnum**, igniting Mercer's "No Man Left Behind" rescue drive and Talia's Slot 4 replacement oath (`flag_ep1_talia_oath`).
3. **Specialist Interjections + Persistent World State Flags**:
   - Special conversation moves unlock via **Specialist Interjections** when the matching **SG-2** (or **Guest Detachment**) squadmate is conscious and nearby (swapping their portrait into the dialogue) alongside persistent **World State Flags**.
4. **Incapacitated State & Mandatory Brute-Force Fallbacks**:
   - Permanent **SG-2** members cannot permanently die during an Episode. If a specialist exhausts field revives, they enter an **Incapacitated** state until treated by Dr. Fraiser at the SGC between Episodes, losing **Specialist Interjections** for the remainder of the mission while guaranteeing a louder, costlier **Brute-Force Fallback** (such as C4 breaching + **Garrison Alert**).
5. **Embedded 3D SGC Hub & Seamless Gate Transit (`ADR-0002`)**:
   - Places an existing Stargate Workshop 3D SGC composition inside an isolated coordinates box on each Episode's terrain. Players walk the Briefing Room, Armory, Infirmary, and Gate Room, interact with base personnel via 2D **Portrait Dialogue**, walk through the event horizon for seamless coordinate **Gate Transit**, and return via DHD + **GDO** Iris authentication.
6. **Artifact-Driven SGC Research vs. Off-World Alliances**:
   - Recovering an **Alien Artifact** presents a recurring *Mass Effect*-style dilemma: return hardware to Earth for an **SGC Research Unlock** or leave it behind to earn an **Off-World Alliance** for the Season Finale.
7. **Staged Episode State & Recap Selector (`ADR-0003`)**:
   - Off-world mission choices (`ep01` to `ep10`) stage transiently in `missionNamespace` and commit to persistent `profileNamespace` (**Season Dossier**) strictly during **Episode Debrief** back in the **SGC Hub** (while the SGC-only Ep 0 Prologue flushes on outbound **Gate Transit**). Episode 1+ offers a **"Previously on SG-2..." Recap Selector** for new players or branch playtesting.
8. **TypeScript Dialogue Graph Compiler & Content-Addressed TTS Cache (`ADR-0004`)**:
   - Authors **Dialogue Graphs**, **World State Flags**, and **Voice Profiles** in TypeScript, compiling into disposable `.sqf`/`.hpp`/`CfgSounds` files and SHA-256 cached `.ogg` lines (with a zero-token text-only dev mode).
9. **Three-Repo Split, Character Bibles & 10-Episode 4-to-2 Mothership Finale (`ADR-0005`)**:
   - **SG-2 Roster** (`../arma3-sg2-story/docs/CHARACTER-BIBLE.md`): **Major Callum "Cal" Mercer** (`vp_mercer`), **Dr. Julian "Jules" Sterling** (`vp_sterling`), **Talia of Abydos** (`vp_talia`), **Captain Simon Hale** (`vp_hale`), and **Master Chief Marcus "Mac" Boone** (`vp_boone`), plus **SGC Hub** personnel (**General Hammond** `vp_hammond`, **Dr. Janet Fraiser** `vp_fraiser`, and **Daniel Jackson / Samantha Carter** `vp_jackson`, `vp_carter`).
   - **Season 1 Slate & *Within the Serpent's Grasp* Crossover** (`../arma3-sg2-story/docs/SEASON-1-BIBLE.md`): Spans **Ep 0 Teaser + 10 Full Episodes** (`ep01` to `ep10`: 4 Core Arc, 3 Original "Planet of the Week", 3 SG-1 Crossovers). **Lord Khnum** (secret ally to **Apophis**) is fueling **2 additional Ha'tak motherships** at his hidden **P9X-777** volcanic shipyard via three Pre-Ra Relay Obelisks. By hunting Khnum to rescue Jules and sabotaging those 2 vessels in **Episode 10 ("Obelisk Triad")**, **SG-2 cuts Apophis's Earth invasion force from 4 Ha'tak motherships down to 2**, reconciling SG-2's victory with SG-1 TV canon while Ep 0 to 9 choices decide whether Jules is rescued alive before implantation.
10. **Approved Mod Catalog & Disposable Episode Add-On Modpacks (`ADR-0006`)**:
    - Workshop dependencies follow a `Scouted -> Verified` hard gate backed by `../arma3-sg2-mod/docs/mod-catalog.json`. Players subscribe to one shared **Season Core Modpack** (housing `@SG2_Core` and baseline Stargate/CBA dependencies) and a disposable **Episode Add-On Modpack** per Episode (unsubscribable afterward). Under the **Hard Armory Safety Rule**, **SGC Research Unlocks** and SG-2 loadouts may depend ONLY on vanilla Arma 3 or the **Season Core Modpack**.
11. **Provider-Agnostic Voice Design & Alternate-POV Guest Detachment (`ADR-0007`)**:
    - Decouples `VoiceProfileSpec` from OpenAI-only assumptions via 3 casting tiers (`regular`, `recurring_guest`, `one_off_guest`), reusable **Culture Voice Guides** (`docs/VOICE-BIBLE.md`), likeness-safe `actorPrompt` descriptors, and optional `audioEffect` tags (`none`, `goauld_symbiote`, `radio_comms`, `sgc_intercom`) integrated into `computeTtsCacheKey`. Generalizes `protagonistUnitId` and `SpecialistId` to support at most 1 Alternate-POV **Guest Detachment** Episode per Season (Ep 6: Talia leading 3 Tier 2 female SGC specialists).
12. **External Media Asset Vault & Hybrid Voice Overrides (`ADR-0008`)**:
    - Heavy binaries live outside Git in the Cloudflare R2 **Media Asset Vault** (`sg2-media-vault`). Repositories pin required assets via SHA-256 `assetLock` entries (`portal-asset-lock.json`) and hydrate locally via `npm run assets:sync` while preserving credential-free offline build fallback. **Dialogue Graph** lines support optional `curatedAudioSha256` human/studio overrides validated against `assetLock` with zero orphan hashes, transcoded to `.ogg` alongside `audioEffect` DSP.

---

## 3. Portal Theme, Media Asset Vault, Governance & Deployment Workflow

1. **SGC Tactical Bunker Design System & R2 Media Asset Vault (`STYLE_GUIDE.md`, `portal-asset-lock.json`, `public/vault/`)**:
   - Styled in Obsidian Bunker (`#0b0f14`), Tactical Slate (`#111822` / `#172130`), Event Horizon Cyan (`#38bdf8`), Naquadah Amber (`#f59e0b`), CRT Phosphor Green (`#22c55e`), and `Rajdhani` + `Jost` + `JetBrains Mono` typography with strict `border-radius: 0`.
   - Zero binary media is committed to Git: 10 showcase assets (3 PNG backdrops + 7 JPEG portraits including **Hammond** and **Fraiser**) are pinned in `portal-asset-lock.json`, hydrated via `npm run assets:sync` into gitignored `.sg2-vault/` and `public/vault/`, and gracefully backed by offline tactical placeholders when R2 credentials are absent.
2. **4-Stage Sub-Agent Pipeline (`AGENTS.md` & `docs/agents/*.md`)**:
   - **Stage 0 (`RESEARCHER`)** -> `docs/agents/RESEARCHER.md`: Read-only upstream recon in `../arma3-sg2-story` and `../arma3-sg2-mod` plus drift audits.
   - **Stage 1 (`DOCUMENTER`)** -> `docs/agents/DOCUMENTER.md`: Pulls `CONTEXT.md` & `docs/adr/` byte-for-byte and updates `STYLE_GUIDE.md`, `README.md`, `HANDOFF.md`, `AGENTS.md`, and guides.
   - **Stage 2 (`GENERATOR`)** -> `docs/agents/GENERATOR.md`: Maintains dual-mode `.plain-only`/`.tech-only` Astro pages, `BaseLayout.astro`, `global.css` (`border-radius: 0`), vault media helpers, and `public/_headers` / `public/robots.txt`.
   - **Stage 3 (`VALIDATOR`)** -> `docs/agents/VALIDATOR.md`: Runs `npm run audit:gates && npm run build` and enforces Gates 1-4.
3. **Access & Anti-Indexing Model**:
   - Deployed at `https://sg2.fluffycheese.co.uk` (staging: `https://sg2-staging.fluffycheese.co.uk`) via Cloudflare Workers + Static Assets ([`wrangler.toml`](wrangler.toml), `--profile personal`) as an unindexed, link-only showcase without a Basic Auth prompt, guarded by `public/robots.txt`, `public/_headers` (`X-Robots-Tag: noindex, nofollow, noarchive, nosnippet, noimageindex, notranslate`), and `<meta name="robots">`.
4. **Media Hydration, Release & Deployment Commands (`dev -> staging -> main`)**:
   ```bash
   # On branch dev: hydrate R2 vault assets (strict requires R2 or local cache), verify gates & build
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
