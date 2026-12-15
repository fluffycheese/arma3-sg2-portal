# Stargate SG-2 Progress & Feedback Portal (`arma3-sg2-portal`) - Agent Guidelines

Welcome to `arma3-sg2-portal`. This is the **always-read core** guideline for all AI agents and contributors operating in this repository. It is intentionally concise to preserve context tokens; load the specialist guides in the Agent Routing Table below only when relevant to your current stage.

---

## Engineering & Editorial Mindset: Dual-Mode Clarity, Parity & Spoiler Discipline

This Astro + Cloudflare Workers (`src/worker.ts` + `[assets]` in [`wrangler.toml`](wrangler.toml)) Creative, Gameplay & Technical Progress Portal (`https://sg2.fluffycheese.co.uk`, staging `https://sg2-staging.fluffycheese.co.uk`) is an unindexed, link-only workspace for trusted friends' feedback. It presents the domain glossary ([`CONTEXT.md`](CONTEXT.md)), Architectural Decision Records ([`docs/adr/`](docs/adr/)), Act 1 character ensemble and voice/art previews, the live embedded, fully voice-acted **`EP00: Prologue - The Second Chance`** Gaze-Aware Dual-Pane `IDD 5200` **Portrait Dialogue** & **Field Banter** gameplay showcases, Season 1 Act 1 trailhead, and three-repository architecture for the **Stargate SG-2** Arma 3 episodic tactical RPG mod.

We operate under five non-negotiable rules:

### 1. Upstream Repositories Are Read-Only Sources of Truth
- `../arma3-sg2-story` (Writers' Room, Character, Voice, Art & Music Bibles, Season outline, Dialogue Graphs, Episode Manifests) and `../arma3-sg2-mod` (TypeScript-to-SQF compiler, TTS pipeline, Eden Thin Spatial Maps, Approved Mod Catalog) are the **authoritative upstream sources of truth**.
- Agents operating in `arma3-sg2-portal` MUST **NEVER** modify, write to, or commit inside `../arma3-sg2-story` or `../arma3-sg2-mod`.
- Synchronization into `arma3-sg2-portal` is strictly **one-way (pull-only)**: [`CONTEXT.md`](CONTEXT.md) and [`docs/adr/`](docs/adr/) (`0001..0011-*.md`) must mirror `../arma3-sg2-story` byte-for-byte.

### 2. Dual-Mode Audience Parity (`Creative & Design` vs. `Engine & Pipeline`)
- Every content page in `src/pages/*.astro` supports live switching between **Creative & Design** (`data-view-mode="plain"`, `.plain-only`) and **Engine & Pipeline** (`data-view-mode="technical"`, `.tech-only`).
- Whenever a character dossier, gameplay mechanic, Episode summary, ADR card, or glossary term is added or updated, both `.plain-only` and `.tech-only` representations must be maintained in parity.

### 3. SGC Tactical Bunker Visual Identity, Hybrid R2 Media Architecture & Anti-Snowflake Discipline
- Follow [`STYLE_GUIDE.md`](STYLE_GUIDE.md) and [`src/styles/global.css`](src/styles/global.css) strictly: Obsidian Bunker (`#0b0f14`), Tactical Slate (`#111822` / `#172130`), Event Horizon Cyan (`#38bdf8`), Naquadah Gold (`#f59e0b`), Phosphor Green (`#22c55e`), `Rajdhani` + `Jost` + `JetBrains Mono` typography, single dark tactical theme (no `prefers-color-scheme` overrides), and **`border-radius: 0`** on all elements.
- Reuse canonical `src/styles/global.css` and `src/components/*.astro` primitives (`.section-header`, `.card-header`, fit-content `.badge`, `.btn` / `.btn.outline`, `.callout`, `.grid-12`, `.hero-showcase`, `.portrait-img-wrap`, `.campaign-banner`, `.dialogue-sim`, `<ConversationEmbed />`); never add undefined CSS classes, page-scoped `<style>` blocks, or non-zero border-radius overrides in `.astro` or `.css` files.
- Keep zero binary media committed in Git: [`portal-asset-lock.json`](portal-asset-lock.json) pins `124` spoiler-safe entries from `sg2-media-vault`. `55` static PNG images `< 24 MiB` mirror into gitignored `public/vault/` via `npm run assets:sync` (with offline tactical placeholder fallback), while `1` `video_clip` (`intro_s01_sterling.mp4`, `38.36 MiB`), `1` `music_track` (`theme_sg2_opening.mp3`), `9` cast audition `.wav` clips, and `58` `ep00` dialogue `.wav` clips stream via Cloudflare Worker [`src/worker.ts`](src/worker.ts) + R2 binding `MEDIA_VAULT` (`/vault-media/*` with HTTP `206 Range` support and `X-Robots-Tag: noindex`).

### 4. Anti-Indexing Link-Only Access & Act 1 Spoiler Firewall
- The portal (`https://sg2.fluffycheese.co.uk`) is publicly reachable via direct link for friends, writers, and Arma 3 playtesters without a login prompt, while blocking search engine indexing and embedding.
- Preserve [`public/robots.txt`](public/robots.txt) (`Disallow: /`), [`public/_headers`](public/_headers) (`X-Robots-Tag: noindex, nofollow, noarchive, nosnippet, noimageindex, notranslate`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`), matching `<meta name="robots">` headers in [`src/layouts/BaseLayout.astro`](src/layouts/BaseLayout.astro), and Worker `X-Robots-Tag: noindex` responses on `/vault-media/*`.
- **Act 1 Spoiler Firewall**: `ep00`, `ep01`, `ep02` trailhead, the vague Season covert arc, and the aggregate 3-crossover canon continuity tease are allowed. Keep `EP03..EP10` titles, planets, and plots, plus `intro_s01_talia`, `sgc_gate_hero_talia`, `vp_khnum_ref`, `khnum_shipyard`, `ep04..ep10` scene vistas, and links to `github.com/fluffycheese/arma3-sg2-story` out of rendered pages and `portal-asset-lock.json`.

### 5. Canonical Terminology, Strict `.yaml` Extensions, Permanent Doc Hygiene & Zero Em-Dashes
- Stick strictly to the `36` canonical terms defined in [`CONTEXT.md`](CONTEXT.md) (avoiding deprecated synonyms listed under `_Avoid_`).
- Always use `.yaml` (never `.yml`) for any YAML configuration files.
- Never use em-dashes (Unicode U+2014 or HTML em-dash entity) anywhere in copy, titles, markdown docs, code comments, or commit messages (use colons `:`, spaced hyphens ` - `, middots ` · `, commas, or parentheses instead).
- Never reference temporary or ephemeral handoff doc filenames or machine-local home directory paths in permanent docs, scripts, or templates.

---

## AI Agent Workflow & 4-Stage Sub-Agent Pipeline

> [!IMPORTANT]
> **Sub-agents MUST be used to split upstream recon, documentation sync, Astro view generation, and deterministic gate verification.**
> Loading upstream Bibles, modifying markdown specs, authoring dual-mode Astro templates, and validating gates in a single context risks drift and missed checks. The coordinator routes tasks cleanly across specialized stages and may handle broad repository meta-updates directly.

### The 4-Stage Sub-Agent Pipeline

0. **Stage 0: Researcher Sub-Agent ([`docs/agents/RESEARCHER.md`](docs/agents/RESEARCHER.md))**:
   - **Mode 1 (Stage 0 Recon)**: Inspects `../arma3-sg2-story` and `../arma3-sg2-mod` read-only when onboarding new Episodes, Character/Voice/Art/Music updates, or mod compiler specs. Uses `TypeName: "self"` if live internet/CLI network checks are needed.
   - **Mode 2 (Drift Audit)**: Runs standalone read-only parity checks across all three repositories.
1. **Stage 1: Documenter Sub-Agent ([`docs/agents/DOCUMENTER.md`](docs/agents/DOCUMENTER.md))**:
   - Owns **Markdown Sources of Truth**: [`CONTEXT.md`](CONTEXT.md), [`docs/adr/*.md`](docs/adr/), [`STYLE_GUIDE.md`](STYLE_GUIDE.md), [`README.md`](README.md), [`HANDOFF.md`](HANDOFF.md), [`AGENTS.md`](AGENTS.md), and `docs/agents/*.md`.
   - Executes **FIRST** whenever a change touches domain terms, ADRs, style specs, or project documentation.
2. **Stage 2: Generator Sub-Agent ([`docs/agents/GENERATOR.md`](docs/agents/GENERATOR.md))**:
   - Owns **Astro Views, Components, Dialogue Bundles, Worker, Vault Lock & Gate Scripts**: `src/pages/*.astro`, `src/layouts/*.astro`, `src/components/*.astro` (including the live voiced `EP00: Prologue - The Second Chance` `<ConversationEmbed />` simulator), `src/styles/global.css`, `src/lib/*` (including `src/lib/ep00-dialogue.ts`), `src/data/ep00-dialogue-bundle.json`, `src/worker.ts`, `astro.config.mjs`, `wrangler.toml`, `portal-asset-lock.json`, `scripts/sync-vault-assets.mjs`, `scripts/audit-gates.mjs`, `public/_headers`, and `public/robots.txt`.
   - Renders locked Stage 1 sources and upstream Bibles into dual-mode (`.plain-only` / `.tech-only`) views adhering to [`STYLE_GUIDE.md`](STYLE_GUIDE.md) and the Act 1 Spoiler Firewall.
3. **Stage 3: Validator Sub-Agent ([`docs/agents/VALIDATOR.md`](docs/agents/VALIDATOR.md))**:
   - Runs `npm run audit:gates && npm run build` and audits all **4 Quality Gates** (Build/Vault/Hygiene, Upstream & Internal Sync, Anti-Indexing/Spoiler Firewall/Workers Config, Dual-Mode & Style Guide Compliance).

### Dynamic Stage Selection Matrix (Do Not Burn Tokens on Unneeded Stages)

| Task Scope / Example | Stage 0 (`RESEARCHER`) | Stage 1 (`DOCUMENTER`) | Stage 2 (`GENERATOR`) | Stage 3 (`VALIDATOR`) |
|---|---|---|---|---|
| **Astro UI / Layout / CSS / Worker / Copy tweak** (no `CONTEXT.md`, ADR, or doc changes) | Skip | Skip | **Run** | **Run** (Gates 1-4) |
| **Pure Markdown / Runbook / Guide update** (no `.astro`/`.ts` edits) | Skip | **Run** | Skip | **Run** (Gates 1-4) |
| **Upstream `CONTEXT.md` or ADR Sync + Astro View Update** | Skip (or Run if Bibles changed) | **Run First** | **Run Second** | **Run** (Gates 1-4) |
| **New Upstream Episode / Character Milestone Onboarding** | **Run First** | **Run Second** | **Run Third** | **Run** (Gates 1-4) |
| **Standalone Cross-Repo Drift Audit** | **Run (Mode 2)** | Skip | Skip | Skip |

> [!CAUTION]
> **Pipeline Separation & Asynchronous Sub-Agent Turn Discipline**:
> 1. **Never combine stages**: Never combine Documenter, Generator, and Validator into a single sub-agent. Never run Stage 2 (`GENERATOR`) before Stage 1 (`DOCUMENTER`) when `CONTEXT.md`, `docs/adr/*.md`, `STYLE_GUIDE.md`, or `README.md` change.
> 2. **One sub-agent active at a time**: Never invoke the next stage's sub-agent until the current sub-agent has returned its completion `<SYSTEM_MESSAGE>`.
> 3. **Immediate turn termination after `invoke_subagent`**: `invoke_subagent` is an asynchronous background launch. Immediately after calling `invoke_subagent`, output at most a 1-sentence status message (e.g. *"Launched Stage 2 (Generator Specialist, `flash` model); waiting for completion."*) and **end your turn immediately** with zero further tool calls and zero speculative completion summaries.
> 4. **Clean up idle sub-agents**: After Stage 3 (`VALIDATOR`) finishes or before starting a new pipeline, terminate idle sub-agents via `manage_subagents` (`kill_all`).
> 5. **Circuit Breaker**: If a Stage 1 or Stage 2 specialist fails the same Validator gate **twice consecutively**, or any sub-agent hits **3 consecutive command/build failures** on the same issue, halt immediately and escalate to the Coordinator (and user).
> 6. **Explicit Leaf Worker Models**: Use `Model: "flash"` for focused markdown, Astro rendering, and validation tasks, and `Model: "pro"` for complex multi-file synthesis. When running an Antigravity `Orchestrator` model as Coordinator, **NEVER** use `Model: "inherit"` on Stages 1-3 (`DOCUMENTER`, `GENERATOR`, `VALIDATOR`). Always state the chosen model when spawning a sub-agent.

### Coordinator Decision & Context Hygiene Discipline
1. **First-Principles Recommendations**: Before marking any option `(Recommended)`, run a pre-mortem against upstream read-only parity, Act 1 Spoiler Firewall, dual-mode `.plain-only`/`.tech-only` balance, `border-radius: 0` styling, and Cloudflare Workers Static Assets + R2 limits. Ignore sunk cost and hold ground unless a concrete constraint invalidates the recommendation.
2. **Topic Transition & Context Advisory**: When a milestone completes or the user switches topics, explicitly advise whether to **continue as-is**, **run `/compact`**, or **start a clean session**.
3. **Deterministic Checks First & Atomic Commits**: Run `npm run audit:gates && npm run build` rather than ad-hoc greps, and keep commits atomic on `dev`.

---

## Git Branching, Promotion & Cloudflare Workers Deployment (`dev` -> `staging` -> `main`)

1. **`dev` (Active Working Branch)**: Commit all daily edits and sub-agent work on `dev` after verifying `npm run audit:gates && npm run build`.
2. **`staging` & `main` Promotion & Deployment (`--profile personal`, `wrangler.toml`)**: Promote only after Stage 3 (`VALIDATOR`) signs off on all 4 gates:
   ```bash
   git checkout staging && git merge --ff-only dev && git push origin staging
   npm run deploy:staging
   git checkout main && git merge --ff-only staging && git push origin main
   npm run deploy
   git checkout dev
   ```

---

## Strict Anti-Patterns (Do NOT Do These - Ever)

1. **Never Mutate Upstream Companion Repos**: Never write, edit, or commit inside `../arma3-sg2-story` or `../arma3-sg2-mod`.
2. **No Single-Mode Content Additions**: Never add a character, gameplay slice, episode stage, ADR, or glossary term without both `.plain-only` and `.tech-only` representations.
3. **No Rounded Corners, Undefined Classes, or Theme Drift**: Keep `border-radius: 0`, the [`STYLE_GUIDE.md`](STYLE_GUIDE.md) SGC Tactical Bunker palette (`#0b0f14`, `#111822`, `#38bdf8`, `#f59e0b`, `#22c55e`), defined classes from `src/styles/global.css`, and zero page-scoped `<style>` tags.
4. **No Committed Binary Media, Search Engine Exposure, or Act 1 Spoiler Leaks**: Keep binary media out of Git (`portal-asset-lock.json` -> `public/vault/` + `/vault-media/*` Worker streaming), never weaken `public/_headers` or `public/robots.txt`, and never leak redacted `EP03..EP10` spoilers or story-repo GitHub links.
5. **No `.yml` Extensions, Machine Paths, Ephemeral Handoff Refs, or Em-Dashes**: Always use `.yaml`, use relative sibling paths, omit throwaway handoff filenames, and never insert em-dashes in copy, comments, docs, or commits.

---

## Domain Knowledge & 6-Route Portal Pairing Map

| Source of Truth | Upstream Reference (Read-Only) | Paired Portal View(s) |
|---|---|---|
| [`CONTEXT.md`](CONTEXT.md) | `../arma3-sg2-story/CONTEXT.md` (`36` terms) | [`src/pages/glossary.astro`](src/pages/glossary.astro) |
| [`docs/adr/0001..0011-*.md`](docs/adr/) | `../arma3-sg2-story/docs/adr/*.md` (`11` ADRs) | [`src/pages/architecture.astro`](src/pages/architecture.astro), [`README.md`](README.md) |
| Character, Voice & Art Bibles | `../arma3-sg2-story/docs/CHARACTER-BIBLE.md`, `VOICE-BIBLE.md`, `ART-BIBLE.md` | [`src/pages/characters.astro`](src/pages/characters.astro) |
| Gameplay, `IDD 5200`, `Field Banter`, `ep00` | `../arma3-sg2-story/dist/episodes/ep00-manifest.json`, `../arma3-sg2-mod/` | [`src/pages/gameplay.astro`](src/pages/gameplay.astro), `src/components/*.astro` (`<ConversationEmbed />`), `src/lib/ep00-dialogue.ts`, `src/data/ep00-dialogue-bundle.json` |
| Season 1 Act 1 & Mod Packs | `../arma3-sg2-story/docs/SEASON-1-BIBLE.md`, `../arma3-sg2-mod/docs/mod-catalog.json` | [`src/pages/episodes.astro`](src/pages/episodes.astro) |
| Ecosystem, Style & Title Sequence | `../arma3-sg2-mod/AGENTS.md`, [`STYLE_GUIDE.md`](STYLE_GUIDE.md), [`HANDOFF.md`](HANDOFF.md) | [`src/pages/index.astro`](src/pages/index.astro), [`src/pages/architecture.astro`](src/pages/architecture.astro) |

---

## Agent Routing Table

| Pipeline Stage | Assigned Guide | Key Objective |
|---|---|---|
| **Stage 0: Researcher** | [`docs/agents/RESEARCHER.md`](docs/agents/RESEARCHER.md) | Read-only upstream recon in `../arma3-sg2-story` & `../arma3-sg2-mod` and cross-repo drift audit. |
| **Stage 1: Documenter** | [`docs/agents/DOCUMENTER.md`](docs/agents/DOCUMENTER.md) | Pull `CONTEXT.md` & `docs/adr/` byte-for-byte; maintain `STYLE_GUIDE.md`, `README.md`, `HANDOFF.md`, `AGENTS.md`, and guides. |
| **Stage 2: Generator** | [`docs/agents/GENERATOR.md`](docs/agents/GENERATOR.md) | Build dual-mode Astro views/components, `src/worker.ts` `/vault-media/*` R2 streaming, `portal-asset-lock.json`, and gate scripts. |
| **Stage 3: Validator** | [`docs/agents/VALIDATOR.md`](docs/agents/VALIDATOR.md) | Run `npm run audit:gates && npm run build` and sign off across Gates 1-4. |
