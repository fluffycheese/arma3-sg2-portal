# Stargate SG-2 Showcase & Review Portal (`arma3-sg2-portal`) - Agent Guidelines

Welcome to `arma3-sg2-portal`. This is the **always-read core** guideline for all AI agents and contributors operating in this repository. It is intentionally concise to preserve context tokens; load the specialist guides in the Agent Routing Table below only when relevant to your current stage.

---

## Engineering & Editorial Mindset: Dual-Mode Clarity, Parity & Zero Drift

This static Astro and Cloudflare Workers Static Assets showcase portal (`https://sg2.fluffycheese.co.uk`, staging `https://sg2-staging.fluffycheese.co.uk`, [`wrangler.toml`](wrangler.toml)) presents the domain glossary ([`CONTEXT.md`](CONTEXT.md)), Architectural Decision Records ([`docs/adr/`](docs/adr/)), character ensemble, Season 1 Episode pitches, interactive 2D **Portrait Dialogue** preview, and three-repository architecture for the **Stargate SG-2** Arma 3 episodic tactical RPG mod.

We operate under five non-negotiable rules:

### 1. Upstream Repositories Are Read-Only Sources of Truth
- `../arma3-sg2-story` (Writers' Room, Character & Voice Bibles, Season outline, Dialogue Graphs, Episode Manifests) and `../arma3-sg2-mod` (TypeScript-to-SQF compiler, TTS pipeline, Eden Thin Spatial Maps, Approved Mod Catalog) are the **authoritative upstream sources of truth**.
- Agents operating in `arma3-sg2-portal` MUST **NEVER** modify, write to, or commit inside `../arma3-sg2-story` or `../arma3-sg2-mod`.
- Synchronization into `arma3-sg2-portal` is strictly **one-way (pull-only)**: [`CONTEXT.md`](CONTEXT.md) and [`docs/adr/`](docs/adr/) (`0001..0008-*.md`) must mirror `../arma3-sg2-story` byte-for-byte.

### 2. Dual-Mode Audience Parity (`Story & Player Pitch` vs. `Technical & Mod Architecture`)
- Every content page in `src/pages/*.astro` supports live switching between **Story & Player Pitch** (`data-view-mode="plain"`, `.plain-only`) and **Technical & Mod Architecture** (`data-view-mode="technical"`, `.tech-only`).
- Whenever an Episode summary, Character Bible entry, ADR card, or glossary term is added or updated, both `.plain-only` and `.tech-only` representations must be maintained in parity.

### 3. SGC Tactical Bunker Visual Identity, R2 Vault Media & Anti-Snowflake Discipline
- Follow [`STYLE_GUIDE.md`](STYLE_GUIDE.md) and [`src/styles/global.css`](src/styles/global.css) strictly: Obsidian Bunker (`#0b0f14`), Tactical Slate (`#111822` / `#172130`), Event Horizon Cyan (`#38bdf8`), Naquadah Gold (`#f59e0b`), Phosphor Green (`#22c55e`), `Rajdhani` + `Jost` + `JetBrains Mono` typography, single dark tactical theme (no `prefers-color-scheme` overrides), and **`border-radius: 0`** on all elements.
- Reuse canonical `src/styles/global.css` primitives (`.section-header`, `.card-header`, fit-content `.badge`, `.btn` / `.btn.outline`, `.callout`, `.grid-12`, `.hero-showcase`, `.portrait-img-wrap`, `.campaign-banner`, `.dialogue-sim`); never add undefined CSS classes, page-scoped `<style>` blocks, or non-zero border-radius overrides in `.astro` or `.css` files.
- Keep zero binary media committed in Git: all showcase images are pinned in [`portal-asset-lock.json`](portal-asset-lock.json) and hydrated into gitignored `public/vault/` via `npm run assets:sync` (with offline tactical placeholder fallback).

### 4. Anti-Indexing Link-Only Access Policy
- The portal (`https://sg2.fluffycheese.co.uk`) is publicly reachable via direct link for friends, writers, and Arma 3 playtesters without a login prompt, while blocking search engine indexing and embedding.
- Preserve [`public/robots.txt`](public/robots.txt) (`Disallow: /`), [`public/_headers`](public/_headers) (`X-Robots-Tag: noindex, nofollow, noarchive, nosnippet, noimageindex, notranslate`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`), and matching `<meta name="robots">` headers in [`src/layouts/BaseLayout.astro`](src/layouts/BaseLayout.astro).

### 5. Canonical Terminology, Strict `.yaml` Extensions, Permanent Doc Hygiene & Zero Em-Dashes
- Stick strictly to the 31 canonical terms defined in [`CONTEXT.md`](CONTEXT.md) (avoiding deprecated synonyms listed under `_Avoid_`).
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
   - **Mode 1 (Stage 0 Recon)**: Inspects `../arma3-sg2-story` and `../arma3-sg2-mod` read-only when onboarding new Episodes, Character/Voice updates, or mod compiler specs. Uses `TypeName: "self"` if live internet/CLI network checks are needed.
   - **Mode 2 (Drift Audit)**: Runs standalone read-only parity checks across all three repositories.
1. **Stage 1: Documenter Sub-Agent ([`docs/agents/DOCUMENTER.md`](docs/agents/DOCUMENTER.md))**:
   - Owns **Markdown Sources of Truth**: [`CONTEXT.md`](CONTEXT.md), [`docs/adr/*.md`](docs/adr/), [`STYLE_GUIDE.md`](STYLE_GUIDE.md), [`README.md`](README.md), [`HANDOFF.md`](HANDOFF.md), [`AGENTS.md`](AGENTS.md), and `docs/agents/*.md`.
   - Executes **FIRST** whenever a change touches domain terms, ADRs, style specs, or project documentation.
2. **Stage 2: Generator Sub-Agent ([`docs/agents/GENERATOR.md`](docs/agents/GENERATOR.md))**:
   - Owns **Astro Views, Layouts, Styles, Vault Wiring & Static Headers**: `src/pages/*.astro`, `src/layouts/BaseLayout.astro`, `src/styles/global.css`, `src/lib/*`, `public/_headers`, and `public/robots.txt`.
   - Renders locked Stage 1 sources and upstream Bibles into dual-mode (`.plain-only` / `.tech-only`) views adhering to [`STYLE_GUIDE.md`](STYLE_GUIDE.md).
3. **Stage 3: Validator Sub-Agent ([`docs/agents/VALIDATOR.md`](docs/agents/VALIDATOR.md))**:
   - Runs `npm run audit:gates && npm run build` and audits all **4 Quality Gates** (Build/Vault/Hygiene, Upstream & Internal Sync, Anti-Indexing & Workers Config, Dual-Mode & Style Guide Compliance).

### Dynamic Stage Selection Matrix (Do Not Burn Tokens on Unneeded Stages)

| Task Scope / Example | Stage 0 (`RESEARCHER`) | Stage 1 (`DOCUMENTER`) | Stage 2 (`GENERATOR`) | Stage 3 (`VALIDATOR`) |
|---|---|---|---|---|
| **Astro UI / Layout / CSS / Copy tweak** (no `CONTEXT.md`, ADR, or doc changes) | Skip | Skip | **Run** | **Run** (Gates 1-4) |
| **Pure Markdown / Runbook / Guide update** (no `.astro` edits) | Skip | **Run** | Skip | **Run** (Gates 1-4) |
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
1. **First-Principles Recommendations**: Before marking any option `(Recommended)`, run a pre-mortem against upstream read-only parity, dual-mode `.plain-only`/`.tech-only` balance, `border-radius: 0` styling, and Cloudflare Workers Static Assets limits. Ignore sunk cost and hold ground unless a concrete constraint invalidates the recommendation.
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
2. **No Single-Mode Content Additions**: Never add a character, episode stage, ADR, or glossary term without both `.plain-only` and `.tech-only` representations.
3. **No Rounded Corners, Undefined Classes, or Theme Drift**: Keep `border-radius: 0`, the [`STYLE_GUIDE.md`](STYLE_GUIDE.md) SGC Tactical Bunker palette (`#0b0f14`, `#111822`, `#38bdf8`, `#f59e0b`, `#22c55e`), defined classes from `src/styles/global.css`, and zero page-scoped `<style>` tags.
4. **No Committed Binary Media or Search Engine Exposure**: Keep binary images out of Git (`portal-asset-lock.json` -> `public/vault/`) and never weaken `public/_headers` or `public/robots.txt` anti-indexing protections.
5. **No `.yml` Extensions, Machine Paths, Ephemeral Handoff Refs, or Em-Dashes**: Always use `.yaml`, use relative sibling paths, omit throwaway handoff filenames, and never insert em-dashes in copy, comments, docs, or commits.

---

## Domain Knowledge & Internal Page Pairing Map

| Source of Truth | Upstream Reference (Read-Only) | Paired Portal View(s) |
|---|---|---|
| [`CONTEXT.md`](CONTEXT.md) | `../arma3-sg2-story/CONTEXT.md` | [`src/pages/glossary.astro`](src/pages/glossary.astro) |
| [`docs/adr/0001..0008-*.md`](docs/adr/) | `../arma3-sg2-story/docs/adr/*.md` | [`src/pages/architecture.astro`](src/pages/architecture.astro), [`README.md`](README.md) |
| Character & Voice Bibles | `../arma3-sg2-story/docs/CHARACTER-BIBLE.md`, `VOICE-BIBLE.md` | [`src/pages/characters.astro`](src/pages/characters.astro) |
| Season 1, Ep 0-10 & Mod Packs | `../arma3-sg2-story/docs/SEASON-1-BIBLE.md`, `../arma3-sg2-mod/docs/mod-catalog.json` | [`src/pages/episodes.astro`](src/pages/episodes.astro) |
| Ecosystem, Style & Showcase | `../arma3-sg2-mod/AGENTS.md`, [`STYLE_GUIDE.md`](STYLE_GUIDE.md), [`HANDOFF.md`](HANDOFF.md) | [`src/pages/index.astro`](src/pages/index.astro), [`src/pages/architecture.astro`](src/pages/architecture.astro) |

---

## Agent Routing Table

| Pipeline Stage | Assigned Guide | Key Objective |
|---|---|---|
| **Stage 0: Researcher** | [`docs/agents/RESEARCHER.md`](docs/agents/RESEARCHER.md) | Read-only upstream recon in `../arma3-sg2-story` & `../arma3-sg2-mod` and cross-repo drift audit. |
| **Stage 1: Documenter** | [`docs/agents/DOCUMENTER.md`](docs/agents/DOCUMENTER.md) | Pull `CONTEXT.md` & `docs/adr/` byte-for-byte; maintain `STYLE_GUIDE.md`, `README.md`, `HANDOFF.md`, `AGENTS.md`, and guides. |
| **Stage 2: Generator** | [`docs/agents/GENERATOR.md`](docs/agents/GENERATOR.md) | Build dual-mode Astro views, layouts, CSS, R2 vault wiring, and Workers Static Assets headers within `STYLE_GUIDE.md` guardrails. |
| **Stage 3: Validator** | [`docs/agents/VALIDATOR.md`](docs/agents/VALIDATOR.md) | Run `npm run audit:gates && npm run build` and sign off across Gates 1-4. |
