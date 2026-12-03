# arma3-sg2-portal - Showcase & Review Portal Agent Guidelines

Welcome to `arma3-sg2-portal`. This repository builds the static Astro + Cloudflare Pages showcase portal (modeled on `hc-dr`) where friends, playtesters, and prospective contributors can review the SG-2 project scope, character arcs, Episode pitches, ADRs, and architecture.

---

## 1. Non-Negotiable Rules

1. **Upstream Repositories Are Read-Only:** Never edit, write to, or commit inside `../arma3-sg2-story` or `../arma3-sg2-mod` from this repository. [`CONTEXT.md`](CONTEXT.md) and [`docs/adr/`](docs/adr/) must match `../arma3-sg2-story` byte-for-byte.
2. **Dual-Mode Audience Parity (`Story & Player Pitch` vs. `Technical & Mod Architecture`):** Every content page in `src/pages/*.astro` supports instant switching between **Story & Player Pitch** (`.plain-only`) and **Technical & Mod Architecture** (`.tech-only`). Never add a feature, ADR, character section, or glossary entry in one mode without maintaining its paired representation.
3. **Heritage Editorial Visual Identity (`border-radius: 0`):** Follow [`src/styles/global.css`](src/styles/global.css) strictly: warm parchment surfaces (`#f6f3ec` / `#fdfcfa`), Estate Forest Green (`#1d3b2a`), Burnished Brass (`#9a7832`), and zero rounded corners (`border-radius: 0`).
4. **Canonical Terminology & No Em-Dashes:** Stick strictly to the terms defined in [`CONTEXT.md`](CONTEXT.md) and never use em-dashes anywhere in copy, titles, comments, or documentation.

---

## 2. Sub-Agent Pipeline (`RESEARCHER` -> `DOCUMENTER` -> `GENERATOR` -> `VALIDATOR`)

- **Stage 0 (`RESEARCHER`)**: Pulls verified read-only snapshots of Character Bibles, Season outlines, ADRs, and Episode status from `../arma3-sg2-story` and `../arma3-sg2-mod`.
- **Stage 1 (`DOCUMENTER`)**: Syncs [`CONTEXT.md`](CONTEXT.md) and [`docs/adr/`](docs/adr/) and maintains portal content specifications before views are generated.
- **Stage 2 (`GENERATOR`)**: Builds and updates Astro pages (`src/pages/*.astro`) and [`src/layouts/BaseLayout.astro`](src/layouts/BaseLayout.astro) while preserving dual-mode parity and `global.css` styling primitives.
- **Stage 3 (`VALIDATOR`)**: Runs `npm run build` (verifying static Astro compilation to `dist/`), verifies `diff -q` parity on `CONTEXT.md` and `docs/adr/`, audits dual-mode `.plain-only`/`.tech-only` balance, and ensures zero em-dashes.

---

## 3. Git & Cloudflare Pages Deployment (`dev` -> `staging` -> `main`)

1. Commit all daily work on `dev`.
2. Promote to `staging` / `main` only after `npm run build` and validation pass.
3. Deploy static output (`dist/`) to Cloudflare Pages (`wrangler pages deploy dist --project-name arma3-sg2-portal`).
