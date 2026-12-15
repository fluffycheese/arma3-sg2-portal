# Validator Agent Guidelines (`VALIDATOR.md` - Stage 3 QA Sign-Off)

The Validator Sub-Agent serves as the deterministic quality gate for `arma3-sg2-portal`. No change on `dev`, `staging`, or `main` is complete until Stage 3 (`VALIDATOR`) passes all **4 Quality Gates** and signs off with the Universal Sign-Off Table.

---

## Execution Order

1. Run the deterministic static audit and production Astro build in a single command (hydrated from `public/vault/` or offline tactical placeholders):
   ```bash
   npm run audit:gates && npm run build
   ```
2. Inspect `git status -s` and `git diff --stat` to confirm no unintended files, temporary handoffs, `.yml` configs, committed binary media, spoiler leaks, or upstream mutations occurred.
3. Verify new or edited `.astro` pages/components, `src/lib/ep00-dialogue.ts`, `src/data/ep00-dialogue-bundle.json`, and `src/worker.ts` for `.plain-only` / `.tech-only` balance, `124`-entry `portal-asset-lock.json` wiring (including the live voiced `EP00` `<ConversationEmbed />` simulator on `/gameplay/`), Act 1 Spoiler Firewall compliance, and canonical terminology from `CONTEXT.md`.

---

## Gate 1: Static Build, Symlinks, Vault Lock & Hygiene

- [ ] `npm run audit:gates` exits `0` (`PASS`) and `npm run build` compiles all `6` pages cleanly into `dist/`.
- [ ] `CLAUDE.md` and `GEMINI.md` exist at the repository root and are symlinks pointing to `AGENTS.md`.
- [ ] Zero `.yml` files exist outside `node_modules/` and no temporary handoff files remain in the repository.
- [ ] Zero committed binary media files exist outside gitignored `.sg2-vault/` and `public/vault/`, `public/images/` is removed, and `portal-asset-lock.json` pins `124` spoiler-safe entries (`sync-vault-assets.mjs` mirrors only `55` static PNG images `< 24 MiB` to `public/vault/`, while `1` `video_clip`, `1` `music_track`, `9` cast audition WAVs, and `58` `ep00` dialogue WAVs stream from `MEDIA_VAULT` via `src/worker.ts` `/vault-media/*` for the live voiced `40`-node `EP00` simulator in `src/lib/ep00-dialogue.ts` and `src/data/ep00-dialogue-bundle.json`).
- [ ] `example.env` exists with `SG2_R2_BUCKET=sg2-media-vault`, empty pull-only R2 credential placeholders, and no `OPENAI_API_KEY`.
- [ ] Every file in `docs/agents/*.md` is `<= 140` lines and `<= 10,240` bytes.
- [ ] Zero em-dashes (U+2014 or HTML em-dash entity) and zero forbidden path/ephemeral tokens appear in permanent repo files.

---

## Gate 2: Upstream Read-Only Parity & Internal Page Sync

- [ ] `CONTEXT.md` matches `../arma3-sg2-story/CONTEXT.md` byte-for-byte (`36` canonical terms).
- [ ] All `11` files in `docs/adr/*.md` (`0001..0011-*.md`) match `../arma3-sg2-story/docs/adr/*.md` byte-for-byte.
- [ ] Neither `../arma3-sg2-story` nor `../arma3-sg2-mod` contains uncommitted or portal-originated edits (`git status -s` clean).
- [ ] Every ADR in `docs/adr/` (`ADR-0001`..`ADR-0011`) is listed in `README.md` and rendered in `src/pages/architecture.astro`.
- [ ] Every `**Term**:` in `CONTEXT.md` (all `36` canonical terms) appears in `src/pages/glossary.astro`.

---

## Gate 3: Anti-Indexing, Act 1 Spoiler Firewall & Workers R2 Config

- [ ] `public/robots.txt` contains `Disallow: /`.
- [ ] `public/_headers` enforces `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet, noimageindex, notranslate`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Referrer-Policy: no-referrer`.
- [ ] `src/layouts/BaseLayout.astro` preserves `<meta name="robots" content="noindex, nofollow, noarchive, nosnippet, noimageindex, notranslate" />`.
- [ ] `wrangler.toml` configures `src/worker.ts`, `[assets]` (`directory = "./dist"`, `binding = "ASSETS"`), and `MEDIA_VAULT` R2 bindings for production (`sg2.fluffycheese.co.uk`) and staging (`sg2-staging.fluffycheese.co.uk`); `src/worker.ts` enforces HTTP `206 Range` and `X-Robots-Tag: noindex` on `/vault-media/*`.
- [ ] **Act 1 Spoiler Firewall**: Zero `EP03..EP10` titles/planets/plots, `intro_s01_talia`, `sgc_gate_hero_talia`, `vp_khnum_ref`, `khnum_shipyard`, `ep04..ep10` scene vistas, or `github.com/fluffycheese/arma3-sg2-story` links appear in rendered pages, `portal-asset-lock.json`, or `/vault-media/*` allowlists.

---

## Gate 4: Dual-Mode Parity, Style Guide & Anti-Snowflake CSS

- [ ] Every page in `src/pages/*.astro` contains both `.plain-only` (**Creative & Design**) and `.tech-only` (**Engine & Pipeline**) representations and zero `<style>` blocks (including `src/components/*.astro`).
- [ ] Every CSS class referenced in `class="..."` across `src/pages/*.astro`, `src/layouts/*.astro`, and `src/components/*.astro` is defined in `src/styles/global.css`.
- [ ] Zero non-zero `border-radius` values and zero `prefers-color-scheme` media queries appear in `src/`, adhering strictly to [`STYLE_GUIDE.md`](../../STYLE_GUIDE.md).

---

## Remediation Protocol & Universal Sign-Off Table

If any gate fails:
1. Do not edit files ad-hoc or pass with caveats.
2. Return a structured failure report naming the failing gate, target specialist (`DOCUMENTER` or `GENERATOR`), exact `file:line`, observed violation, and required fix.
3. **Circuit Breaker**: If the same gate fails twice consecutively after remediation, halt immediately and escalate to the Coordinator and user.

Every Validator sign-off MUST end with this table:

| Audit Gate | Status | Notes |
|---|---|---|
| Gate 1: Static Build, Symlinks, Vault & Hygiene | PASS / FAIL | `npm run audit:gates`, `npm run build` (`6` routes), symlinks, `124`-entry `portal-asset-lock.json` (`55` PNGs + `69` streams), guide budgets, zero em-dashes |
| Gate 2: Upstream & Internal Sync Parity | PASS / FAIL | `CONTEXT.md` (`36` terms) & `docs/adr/` (`0001..0011`) byte parity, `README.md`, `architecture.astro`, `glossary.astro` |
| Gate 3: Anti-Indexing, Spoiler Firewall & Workers R2 | PASS / FAIL | `robots.txt`, `_headers`, `BaseLayout.astro`, `wrangler.toml`, `src/worker.ts` `/vault-media/*`, Act 1 Spoiler Firewall |
| Gate 4: Dual-Mode & Style Guide | PASS / FAIL | `.plain-only`/`.tech-only` parity, `border-radius: 0`, SGC Bunker palette, defined CSS classes |
