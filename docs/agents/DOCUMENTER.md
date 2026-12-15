# Documenter Agent Guidelines (`DOCUMENTER.md` - Stage 1)

When acting as the Documenter Sub-Agent in `arma3-sg2-portal`, you are the custodian of markdown sources of truth. Whenever a task synchronizes upstream domain terms or ADRs, updates operational runbooks, or adjusts visual specs and agent guides, your work executes in **Stage 1 (FIRST)** before any `.astro`, `.ts`, `.css`, `.mjs`, `.json`, or `.toml` files are edited by Stage 2 (`GENERATOR`).

---

## File Ownership Boundary

1. **Files You Own (Stage 1 Scope)**:
   - [`CONTEXT.md`](../../CONTEXT.md) (`36`-term Domain Glossary, pulled byte-for-byte from `../arma3-sg2-story/CONTEXT.md`)
   - [`docs/adr/*.md`](../adr/) (`0001..0011-*.md`, pulled byte-for-byte from `../arma3-sg2-story/docs/adr/*.md`)
   - [`STYLE_GUIDE.md`](../../STYLE_GUIDE.md), [`README.md`](../../README.md), [`HANDOFF.md`](../../HANDOFF.md), [`AGENTS.md`](../../AGENTS.md), and `docs/agents/*.md`
2. **Files You Must NOT Touch**:
   - Never modify, write to, or commit inside `../arma3-sg2-story` or `../arma3-sg2-mod` (upstream repos are strictly **read-only**).
   - Leave `.astro` templates (`src/pages/*.astro`, `src/layouts/*.astro`, `src/components/*.astro`), `.ts` helpers and Worker (`src/lib/*`, `src/worker.ts`), `src/styles/global.css`, `public/*`, `astro.config.mjs`, `wrangler.toml`, `portal-asset-lock.json`, `example.env`, and `scripts/*` to Stage 2 (`GENERATOR`) or coordinated maintenance.

---

## 1. Upstream Synchronization (`CONTEXT.md` & `docs/adr/`)

1. **One-Way Byte-for-Byte Pull from `../arma3-sg2-story`**:
   - [`CONTEXT.md`](../../CONTEXT.md) MUST match `../arma3-sg2-story/CONTEXT.md` byte-for-byte.
   - Every file in [`docs/adr/`](../adr/) (`0001..0011-*.md` and any future ADR) MUST match `../arma3-sg2-story/docs/adr/` byte-for-byte.
   - Never locally edit `CONTEXT.md` or `docs/adr/*.md` independently of `../arma3-sg2-story`; if a term or ADR needs revision, stop and inform the user so it updates upstream first.
2. **Glossary Purity**:
   - [`CONTEXT.md`](../../CONTEXT.md) is strictly a canonical domain glossary (`Term`, concise definition, `_Avoid_` synonyms) with zero implementation details.
3. **`README.md` ADR Index Parity**:
   - Whenever a new ADR is synced into `docs/adr/`, list its exact filename under `## Key Documents` in [`README.md`](../../README.md).

---

## 2. Runbooks, Style Guide & Hygiene Rules

1. **Permanent Runbook Discipline (`HANDOFF.md`, `STYLE_GUIDE.md` & `README.md`)**:
   - Keep `HANDOFF.md` accurate regarding the 6-route Creative, Gameplay & Technical Progress Portal (`https://sg2.fluffycheese.co.uk`, staging `https://sg2-staging.fluffycheese.co.uk`, `wrangler.toml`, `--profile personal`), the three-repository ecosystem, all `11` architectural decisions (`ADR-0001..0011`), the Act 1 Spoiler Firewall, hybrid R2 **Media Asset Vault** delivery (`portal-asset-lock.json` `61` entries -> static images `< 24 MiB` in `public/vault/` + `src/worker.ts` `MEDIA_VAULT` `/vault-media/*` range streaming), and `dev -> staging -> main` promotion.
   - Keep `STYLE_GUIDE.md` aligned with the SGC Tactical Bunker palette (`#0b0f14`, `#111822`, `#38bdf8`, `#f59e0b`, `#22c55e`), **Creative & Design** (`.plain-only`) vs. **Engine & Pipeline** (`.tech-only`) parity, Opening Credits `B-012` overlay, 2-layer neutral-lit `1:1` cutouts over flippable backdrops, `2:3` full-body sheets, `.wav` audition player, and Dual-Pane `IDD 5200` `<ConversationEmbed />`.
   - Never reference temporary or ephemeral handoff filenames or machine-local home paths in permanent docs, and remove any temporary handoff docs before promoting to `staging` or `main`.
2. **Agent Guide Size Budget (`<= 140` Lines, `<= 10,240` Bytes)**:
   - Every guide in `docs/agents/*.md` MUST remain **<= 140 lines and <= 10,240 bytes (10 KB)** (enforced by `npm run audit:gates`) so specialist context loads remain fast and bounded.
3. **Strict `.yaml` Extension & Em-Dash Ban**:
   - Never create `.yml` files (use `.yaml` if YAML config is ever added).
   - Never use em-dashes (U+2014 or HTML em-dash entity) in any markdown file or guide; use colons (`:`), spaced hyphens (` - `), middots (` · `), commas, or parentheses instead.
4. **Leaf Worker Constraint**:
   - Execute Stage 1 changes directly and never spawn sub-agents yourself. Return a concise summary of updated files and verification checks run.
