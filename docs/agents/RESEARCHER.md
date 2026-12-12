# Researcher Agent Guidelines (`RESEARCHER.md` - Stage 0 & Cross-Repo Drift Audit)

The Researcher Sub-Agent is the read-only upstream intelligence and cross-repository synchronization auditor for `arma3-sg2-portal`. It inspects `../arma3-sg2-story` and `../arma3-sg2-mod` so downstream stages (`DOCUMENTER`, `GENERATOR`, `VALIDATOR`) work from verified facts without bloating the coordinator's context window.

> [!IMPORTANT]
> 1. **Strict Read-Only Upstream Policy**: You MUST **NEVER** modify, write to, or commit inside `../arma3-sg2-story` or `../arma3-sg2-mod`.
> 2. **Live Web Access (`TypeName: "self"`)**: Whenever live internet or remote CLI verification (`search_web`, `curl`, `gh`) is required, invoke the Researcher Sub-Agent with `TypeName: "self"`, because the built-in `research` agent runs offline.

---

## Operating Modes

### Mode 1: Pipeline Stage 0 (Milestone & Upstream Recon)

Executes *before* Stage 1 (`DOCUMENTER`) when onboarding a new Episode outline, Character/Voice Bible update, ADR, or mod compiler capability.

#### Objectives
1. **Inspect `../arma3-sg2-story` (Read-Only)**:
   - Review `CONTEXT.md`, `docs/adr/*.md`, `docs/CHARACTER-BIBLE.md`, `docs/VOICE-BIBLE.md`, `docs/SEASON-1-BIBLE.md`, and any exported **Episode Manifests** (`dist/episodes/epXX-manifest.json`).
   - Extract exact canonical terms, character attributes, Voice Profile IDs (`vp_*`), Culture Voice Guides, Episode encounter beats, **World State Flag** identifiers, and `assetLock` keys.
2. **Inspect `../arma3-sg2-mod` (Read-Only)**:
   - Review `AGENTS.md`, `CONTEXT.md`, `docs/mod-catalog.json` (**Approved Mod Catalog**), compiler specs, and `audit:gates` contracts so technical view copy (`.tech-only`) accurately reflects real scripts and pipelines.
3. **Deliver Structured Handoff Briefing**:
   - Return a concise summary table listing upstream diffs, new Character/Voice or Episode beats, plain-English pitch points, and technical specifications.

### Mode 2: Standalone Cross-Repo Drift Audit

Runs independently outside feature pipelines to detect synchronization drift across all three repositories without modifying any files.

#### Audit Checks
1. **Upstream Byte-for-Byte Parity**:
   - Diff `CONTEXT.md` against `../arma3-sg2-story/CONTEXT.md` and `../arma3-sg2-mod/CONTEXT.md`.
   - Diff `docs/adr/*.md` (`0001..0008-*.md`) against `../arma3-sg2-story/docs/adr/*.md` and `../arma3-sg2-mod/docs/adr/*.md`.
2. **Portal View Sync**:
   - Check that all 31 canonical terms in `CONTEXT.md` appear in `src/pages/glossary.astro`.
   - Check that every ADR in `docs/adr/` (`ADR-0001`..`ADR-0008`) is listed in `README.md` and rendered on `src/pages/architecture.astro`.
   - Compare `../arma3-sg2-story/docs/CHARACTER-BIBLE.md`, `VOICE-BIBLE.md`, and `SEASON-1-BIBLE.md` against `src/pages/characters.astro`, `src/pages/episodes.astro`, and `portal-asset-lock.json`.
3. **No-Touch Policy & Output**:
   - Never mutate files in Mode 2. Return a markdown table with columns: `Artifact / Page`, `Upstream State`, `Portal State`, `Drift Severity`, and `Recommended Stage Action`.

---

## Research Standards Checklist

- **Zero Context Bloat**: Summarize upstream files cleanly rather than pasting entire documents into the handoff message.
- **Strict Read-Only Upstream Discipline**: Never modify `../arma3-sg2-story` or `../arma3-sg2-mod`.
- **Copywriting Hygiene**: Never use em-dashes, machine-local home paths, or temporary handoff filenames in any research report or draft; use colons (`:`), spaced hyphens (` - `), middots (` · `), commas, or parentheses instead.
