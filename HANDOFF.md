# Operational & Architecture Runbook: `arma3-sg2-portal` (`sg-2-4go.pages.dev`)

> **Status:** Permanent Operational Runbook for `arma3-sg2-portal` (updated `2026-12-03`). Styled per [`STYLE_GUIDE.md`](STYLE_GUIDE.md) (**SGC Tactical Bunker & Event Horizon**) and deployed to Cloudflare Pages at `https://sg-2-4go.pages.dev` (project name: `sg-2`).

---

## 1. Three-Repository Ecosystem & Ownership Boundaries

This project designs and builds an episodic tactical RPG campaign mod set in the *Stargate SG-1* universe on **Arma 3**, combining 4-person squad gunplay with *Fallout 1/2*-style 2D static **Portrait Dialogue** and *Mass Effect*-style persistent cross-episode choices.

The ecosystem spans three repositories on branch `dev` (mirrored on GitHub under `fluffycheese`, default branch `main`):

| Repository | Local Path | GitHub Remote | Role & Ownership Boundary |
| :--- | :--- | :--- | :--- |
| **`arma3-sg2-story`** | `/home/stevej/git/arma3-sg2-story` | `https://github.com/fluffycheese/arma3-sg2-story` | **Authoritative upstream Writers' Room.** Owns `CONTEXT.md`, `docs/adr/`, `docs/CHARACTER-BIBLE.md`, `docs/SEASON-1-BIBLE.md`, **Canon Timeline Ledger**, TypeScript **Dialogue Graphs**, and exported **Episode Manifests** (`dist/episodes/epXX-manifest.json`). |
| **`arma3-sg2-mod`** | `/home/stevej/git/arma3-sg2-mod` | `https://github.com/fluffycheese/arma3-sg2-mod` | **Downstream Arma 3 Compiler & Runtime.** Consumes `../arma3-sg2-story` read-only. Compiles **Episode Manifests** into disposable `.sqf`/`.hpp` scripts and SHA-256 cached OpenAI TTS `.ogg` files, enforcing entity ID parity against Eden Editor's **Thin Spatial Map** (`mission.sqm`). |
| **`arma3-sg2-portal`** | `/home/stevej/git/arma3-sg2-portal` | `https://github.com/fluffycheese/arma3-sg2-portal` | **Cloudflare Pages Showcase & Review Portal (`https://sg-2-4go.pages.dev`).** Mirrors `CONTEXT.md`, `docs/adr/`, Character Bibles, and Episode pitches in dual-mode views (**Story & Player Pitch** vs. **Technical & Mod Architecture**) with SGC Tactical Bunker styling and interactive 2D **Portrait Dialogue** simulation. |

### Strict One-Way Upstream Firewall
- `arma3-sg2-portal` treats `../arma3-sg2-story` and `../arma3-sg2-mod` as **strictly read-only upstream sources of truth**.
- Agents operating inside `arma3-sg2-portal` MUST NEVER write, edit, or commit files in `../arma3-sg2-story` or `../arma3-sg2-mod`.
- Synchronization into `arma3-sg2-portal` is strictly **one-way (pull-only)**: `CONTEXT.md` and `docs/adr/0001..0005-*.md` mirror `../arma3-sg2-story` byte-for-byte.

---

## 2. Summary of Core `/grill-with-docs` Architectural Decisions

Every design decision below is captured across [`CONTEXT.md`](CONTEXT.md) (25 canonical terms) and [`docs/adr/0001..0005-*.md`](docs/adr/):

1. **Arma 3 Host Engine + Fallout 1/2 2D Portrait Dialogue (`ADR-0001`)**:
   - Arma 3 + `CBA_A3` handles squad gunplay, Eden Editor terrain dressing, and existing Stargate Workshop props, while custom 2D SQF/HPP **Portrait Dialogue** controls render static `.paa` portraits + branching choices without Arma 3D facial rigging or `.lip` pipelines.
2. **Parallel SG-2 Timeline Anchor & Canonical 4-Person Launch**:
   - Set immediately after Major Kawalsky's death in *Stargate SG-1* S01E03 (*The Enemy Within*) and under General Hammond's *Children of the Gods* directive forming **4-person SG teams**.
   - **SG-2** deploys to Abydos in Episode 1 with four Earth members: **Major Callum "Cal" Mercer**, **Capt. Simon Hale**, **Master Chief Marcus "Mac" Boone**, and original Earth linguist **Dr. Julian "Jules" Sterling** (`vp_sterling`).
   - Like early O'Neill around Daniel Jackson, Mercer spends Act 1 teasing Jules ("In English, Doc!"), until Jules shoves **Talia** clear of a Goa'uld capture ring in the Abydos quarry cave and is abducted by **Lord Khnum**, igniting Mercer's "No Man Left Behind" rescue drive and Talia's Slot 4 replacement oath (`flag_ep1_talia_oath`).
3. **Specialist Interjections + Persistent World State Flags**:
   - Special conversation moves unlock via **Specialist Interjections** when the matching **SG-2** squadmate is conscious and nearby (swapping their portrait into the dialogue) alongside persistent **World State Flags**.
4. **Incapacitated State & Mandatory Brute-Force Fallbacks**:
   - Permanent **SG-2** members cannot permanently die during an Episode. If a specialist exhausts field revives, they enter an **Incapacitated** state until treated by Dr. Fraiser at the SGC between Episodes, losing **Specialist Interjections** for the remainder of the mission while guaranteeing a louder, costlier **Brute-Force Fallback** (such as C4 breaching + **Garrison Alert**).
5. **Embedded 3D SGC Hub & Seamless Gate Transit (`ADR-0002`)**:
   - Places an existing Stargate Workshop 3D SGC composition inside an isolated coordinates box on each Episode's terrain. Players walk the Briefing Room, Armory, Infirmary, and Gate Room, interact with base personnel via 2D **Portrait Dialogue**, walk through the event horizon for seamless coordinate **Gate Transit**, and return via DHD + **GDO** Iris authentication.
6. **Artifact-Driven SGC Research vs. Off-World Alliances**:
   - Recovering an **Alien Artifact** presents a recurring *Mass Effect*-style dilemma: return hardware to Earth for an **SGC Research Unlock** or leave it behind to earn an **Off-World Alliance** for the Season Finale.
7. **Staged Episode State & Recap Selector (`ADR-0003`)**:
   - Mission choices stage transiently in `missionNamespace` and commit to persistent `profileNamespace` (**Season Dossier**) strictly during **Episode Debrief** back in the **SGC Hub**. Episode 2+ offers a **"Previously on SG-2..." Recap Selector** for new players or branch playtesting.
8. **Off-World Engagement Posture & Yielded State**:
   - Uses Arma's native side model (`Civilian`, `Independent` with dynamic `setFriend`, `OPFOR` + `setCaptive`) for `First Contact`, `Covert`, and `Hostile` zones. Breaking stealth triggers a **Garrison Alert**; breaking an enemy escort can place named officers into a **Yielded State** for mid-combat **Portrait Dialogue**.
9. **TypeScript Dialogue Graph Compiler & SHA-256 OpenAI TTS Cache (`ADR-0004`)**:
   - Authors **Dialogue Graphs**, **World State Flags**, and **Voice Profiles** in TypeScript, compiling into disposable `.sqf`/`.hpp`/`CfgSounds` files and SHA-256 cached OpenAI TTS `.ogg` lines keyed by `(voiceProfile + lineText + toneInstruction)` (with a zero-token text-only dev mode).
10. **Three-Repo Split, Character Bibles & 4-to-2 Mothership Finale (`ADR-0005`)**:
    - **SG-2 Roster** (`../arma3-sg2-story/docs/CHARACTER-BIBLE.md`): **Major Callum "Cal" Mercer** (`vp_mercer`), **Dr. Julian "Jules" Sterling** (`vp_sterling`, civilian tweed-wearing philologist abducted in Episode 1 who embeds USAF warning ciphers in Ep 2-5 Obelisks), **Talia of Abydos** (`vp_talia`, Slot 4 replacement via `flag_ep1_talia_oath`), **Captain Simon Hale** (`vp_hale`), and **Master Chief Marcus "Mac" Boone** (`vp_boone`), plus **SGC Hub** personnel (**General Hammond** `vp_hammond`, **Dr. Janet Fraiser** `vp_fraiser`, and **Daniel Jackson / Samantha Carter** `vp_jackson`, `vp_carter`).
    - **Season 1 Antagonist & *Within the Serpent's Grasp* Crossover** (`../arma3-sg2-story/docs/SEASON-1-BIBLE.md`): **Lord Khnum** (secret ally to **Apophis**) is fueling **2 additional Ha'tak motherships** at his hidden **P9X-777** volcanic shipyard via three Pre-Ra Relay Obelisks. By hunting Khnum to rescue Jules and sabotaging those 2 vessels in Episode 6 ("Obelisk Triad"), **SG-2 cuts Apophis's Earth invasion force from 4 Ha'tak motherships down to 2**, reconciling SG-2's victory with SG-1 TV canon while Ep 1-5 choices decide whether Jules is rescued alive before implantation.

---

## 3. Portal Theme, Visual Assets, Governance & Deployment Workflow

1. **SGC Tactical Bunker Design System & Art Pack (`STYLE_GUIDE.md` & `public/images/*.png`)**:
   - Styled in Obsidian Bunker (`#0b0f14`), Tactical Slate (`#111822` / `#172130`), Event Horizon Cyan (`#38bdf8`), Naquadah Amber (`#f59e0b`), CRT Phosphor Green (`#22c55e`), and `Rajdhani` + `Jost` + `JetBrains Mono` typography with strict `border-radius: 0`.
   - Includes 8 showcase PNGs (`hero-gate-room.png`, 5 character portraits, `episode1-abydos-quarry.png`, `antagonist-khnum-shipyard.png`) and an interactive Fallout 1/2 2D **Portrait Dialogue** simulator on `/`.
2. **4-Stage Sub-Agent Pipeline (`AGENTS.md` & `docs/agents/*.md`)**:
   - **Stage 0 (`RESEARCHER`)** -> `docs/agents/RESEARCHER.md`: Read-only upstream recon in `../arma3-sg2-story` and `../arma3-sg2-mod` plus drift audits.
   - **Stage 1 (`DOCUMENTER`)** -> `docs/agents/DOCUMENTER.md`: Pulls `CONTEXT.md` & `docs/adr/` byte-for-byte and updates `STYLE_GUIDE.md`, `README.md`, `HANDOFF.md`, and guides.
   - **Stage 2 (`GENERATOR`)** -> `docs/agents/GENERATOR.md`: Maintains dual-mode `.plain-only`/`.tech-only` Astro pages, `BaseLayout.astro`, `global.css` (`border-radius: 0`), `public/images/*`, and `public/_headers` / `public/robots.txt`.
   - **Stage 3 (`VALIDATOR`)** -> `docs/agents/VALIDATOR.md`: Runs `npm run audit:gates && npm run build` and enforces Gates 1-4.
3. **Access & Anti-Indexing Model**:
   - Deployed at `https://sg-2-4go.pages.dev` (Cloudflare Pages project `sg-2`) as an unindexed, link-only showcase without a Basic Auth prompt so friends and playtesters can review freely, guarded by `public/robots.txt`, `public/_headers` (`X-Robots-Tag: noindex, nofollow, noarchive, nosnippet, noimageindex, notranslate`), and `<meta name="robots">`.
4. **Release & Deployment Commands**:
   ```bash
   # On branch dev:
   npm run audit:gates && npm run build
   git checkout staging && git merge --ff-only dev && git push origin staging
   npm run deploy:staging
   git checkout main && git merge --ff-only staging && git push origin main
   npm run deploy
   git checkout dev
   ```
