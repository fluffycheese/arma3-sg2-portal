# Validator Agent Guidelines (`VALIDATOR.md` - Stage 3 QA Sign-Off)

The Validator Sub-Agent serves as the deterministic quality gate for `arma3-sg2-portal`. No change on `dev`, `staging`, or `main` is complete until Stage 3 (`VALIDATOR`) passes all **4 Quality Gates** and signs off with the Universal Sign-Off Table.

---

## Execution Order

1. Run the deterministic static audit and production Astro build in a single command (hydrated from `public/vault/` or offline tactical placeholders):
   ```bash
   npm run audit:gates && npm run build
   ```
2. Inspect `git status -s` and `git diff --stat` to confirm no unintended files, temporary handoffs, `.yml` configs, committed binary media, or upstream mutations occurred.
3. Verify any new or edited `.astro` pages visually/structurally for `.plain-only` / `.tech-only` balance, vault asset lock wiring (`portal-asset-lock.json` -> `public/vault/`), and canonical terminology from `CONTEXT.md`.

---

## Gate 1: Static Build, Symlinks, Vault Lock & Hygiene

- [ ] `npm run audit:gates` exits `0` (`PASS`) and `npm run build` compiles all 5 pages cleanly into `dist/`.
- [ ] `CLAUDE.md` and `GEMINI.md` exist at the repository root and are symlinks pointing to `AGENTS.md`.
- [ ] Zero `.yml` files exist outside `node_modules/` and no temporary handoff files remain in the repository.
- [ ] Zero committed binary media files exist outside gitignored `.sg2-vault/` and `public/vault/`, `public/images/` is removed, and `portal-asset-lock.json` pins all 10 required showcase assets (`3` backdrops + `7` portraits).
- [ ] `example.env` exists with `SG2_R2_BUCKET=sg2-media-vault`, empty pull-only R2 credential placeholders, and no `OPENAI_API_KEY`.
- [ ] Every file in `docs/agents/*.md` is `<= 140` lines and `<= 10,240` bytes.
- [ ] Zero em-dashes (U+2014 or HTML em-dash entity) and zero forbidden path/ephemeral tokens appear in permanent repo files.

---

## Gate 2: Upstream Read-Only Parity & Internal Page Sync

- [ ] `CONTEXT.md` matches `../arma3-sg2-story/CONTEXT.md` byte-for-byte.
- [ ] All files in `docs/adr/*.md` (`0001..0008-*.md`) match `../arma3-sg2-story/docs/adr/*.md` byte-for-byte.
- [ ] Neither `../arma3-sg2-story` nor `../arma3-sg2-mod` contains uncommitted or portal-originated edits (`git status -s` clean).
- [ ] Every ADR in `docs/adr/` (`ADR-0001`..`ADR-0008`) is listed in `README.md` and rendered in `src/pages/architecture.astro`.
- [ ] Every `**Term**:` in `CONTEXT.md` (all 31 canonical terms) appears in `src/pages/glossary.astro`.

---

## Gate 3: Anti-Indexing, Security Headers & Workers Static Assets Config

- [ ] `public/robots.txt` contains `Disallow: /`.
- [ ] `public/_headers` enforces `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet, noimageindex, notranslate`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Referrer-Policy: no-referrer`.
- [ ] `src/layouts/BaseLayout.astro` preserves `<meta name="robots" content="noindex, nofollow, noarchive, nosnippet, noimageindex, notranslate" />`.
- [ ] `wrangler.toml` configures Workers Static Assets (`[assets]` with `directory = "./dist"`, production `sg2.fluffycheese.co.uk`, staging `sg2-staging.fluffycheese.co.uk`).

---

## Gate 4: Dual-Mode Parity, Style Guide & Anti-Snowflake CSS

- [ ] Every page in `src/pages/*.astro` contains both `.plain-only` and `.tech-only` representations and zero `<style>` blocks.
- [ ] Every CSS class referenced in `class="..."` across `src/pages/*.astro` and `src/layouts/*.astro` is defined in `src/styles/global.css`.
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
| Gate 1: Static Build, Symlinks, Vault & Hygiene | PASS / FAIL | `npm run audit:gates`, `npm run build`, symlinks, `portal-asset-lock.json` (zero binaries), guide budgets, zero em-dashes |
| Gate 2: Upstream & Internal Sync Parity | PASS / FAIL | `CONTEXT.md` & `docs/adr/` (`0001..0008`) byte parity, `README.md`, `architecture.astro`, `glossary.astro` (31 terms) |
| Gate 3: Anti-Indexing & Workers Config | PASS / FAIL | `public/robots.txt`, `public/_headers`, `BaseLayout.astro` robots meta, `wrangler.toml` `[assets]` |
| Gate 4: Dual-Mode & Style Guide | PASS / FAIL | `.plain-only`/`.tech-only` parity, `border-radius: 0`, SGC Bunker palette, defined CSS classes |
