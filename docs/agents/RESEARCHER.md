# Researcher Agent Guidelines (`RESEARCHER.md` - Stage 0 & Cross-Repo Drift Audit)

The Researcher Sub-Agent is the read-only upstream intelligence and cross-repository synchronization auditor for `arma3-sg2-portal`. It inspects `../arma3-sg2-story` and `../arma3-sg2-mod` so downstream stages (`DOCUMENTER`, `GENERATOR`, `VALIDATOR`) work from verified facts without bloating the coordinator's context window.

> [!IMPORTANT]
> 1. **Strict Read-Only Upstream Policy**: You MUST **NEVER** modify, write to, or commit inside `../arma3-sg2-story` or `../arma3-sg2-mod`.
> 2. **Live Web Access (`TypeName: "self"`)**: Whenever live internet or remote CLI verification (`search_web`, `curl`, `gh`) is required, invoke the Researcher Sub-Agent with `TypeName: "self"`, because the built-in `research` agent runs offline.

---

## Operating Modes

### Mode 1: Pipeline Stage 0 (Milestone & Upstream Recon)

Executes *before* Stage 1 (`DOCUMENTER`) when onboarding a new Episode outline, Character/Voice/Art/Music Bible update, ADR, or mod compiler capability.

#### Objectives
1. **Inspect `../arma3-sg2-story` (Read-Only)**:
   - Review `CONTEXT.md`, `docs/adr/*.md`, `docs/CHARACTER-BIBLE.md`, `docs/VOICE-BIBLE.md`, `docs/ART-BIBLE.md`, `docs/MUSIC-BIBLE.md`, `docs/SEASON-1-BIBLE.md`, and exported **Episode Manifests** (`dist/episodes/epXX-manifest.json`).
   - Extract exact canonical terms, character attributes, Voice Profile IDs (`vp_*`), Visual Profiles (`vis_*`) / Armory Kits, Culture Voice/Visual/Music Guides, Episode encounter beats, **World State Flag** identifiers, and `assetLock` keys while flagging any post-Act-1 spoilers against the **Act 1 Spoiler Firewall**.
2. **Inspect `../arma3-sg2-mod` (Read-Only)**:
   - Review `AGENTS.md`, `CONTEXT.md`, `docs/mod-catalog.json` (**Approved Mod Catalog**), `docs/episodes/ep00-wiring.md`, Dual-Pane `IDD 5200` UI specs, compiler contracts, and `audit:gates` rules so `Engine & Pipeline` copy (`.tech-only`) accurately reflects real scripts and pipelines.
3. **Deliver Structured Handoff Briefing**:
   - Return a concise summary table listing upstream diffs, spoiler-safe Act 1 vs. redacted Act 2/3 classifications, `Creative & Design` pitch points, and `Engine & Pipeline` specifications.

### Mode 2: Standalone Cross-Repo Drift Audit

Runs independently outside feature pipelines to detect synchronization drift across all three repositories without modifying any files.

#### Audit Checks
1. **Upstream Byte-for-Byte Parity**:
   - Diff `CONTEXT.md` against `../arma3-sg2-story/CONTEXT.md` and `../arma3-sg2-mod/CONTEXT.md`.
   - Diff `docs/adr/*.md` (`0001..0011-*.md`) against `../arma3-sg2-story/docs/adr/*.md` and `../arma3-sg2-mod/docs/adr/*.md`.
2. **6-Route Portal View & Vault Sync**:
   - Check that all `36` canonical terms in `CONTEXT.md` appear in `src/pages/glossary.astro`.
   - Check that all `11` ADRs in `docs/adr/` (`ADR-0001`..`ADR-0011`) are listed in `README.md` and rendered on `src/pages/architecture.astro`.
   - Compare `../arma3-sg2-story` Bibles and `ep00-manifest.json` against `src/pages/index.astro`, `src/pages/characters.astro`, `src/pages/gameplay.astro`, `src/pages/episodes.astro`, `src/components/*.astro`, and `portal-asset-lock.json` (`61` spoiler-safe entries, respecting the Act 1 Spoiler Firewall).
3. **No-Touch Policy & Output**:
   - Never mutate files in Mode 2. Return a markdown table with columns: `Artifact / Page`, `Upstream State`, `Portal State`, `Drift Severity`, and `Recommended Stage Action`.

---

## Research Standards Checklist

- **Zero Context Bloat**: Summarize upstream files cleanly rather than pasting entire documents into the handoff message.
- **Strict Read-Only Upstream Discipline**: Never modify `../arma3-sg2-story` or `../arma3-sg2-mod`.
- **Copywriting & Spoiler Hygiene**: Never leak Act 2/3 `EP03..EP10` spoilers or story-repo GitHub links, and never use em-dashes, machine-local home paths, or temporary handoff filenames in any research report or draft.
