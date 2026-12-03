/**
 * Deterministic Static Guardrails Audit (Gates 1-4)
 * Enforces repository hygiene, 8-image asset integrity, upstream read-only parity,
 * anti-indexing headers, dual-mode parity, and STYLE_GUIDE.md compliance.
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = process.cwd();
const UPSTREAM_STORY_DIR = '/home/stevej/git/arma3-sg2-story';
const IGNORED_DIRS = new Set(['node_modules', '.git', '.astro', 'dist', '.wrangler']);
const EM_DASH = '\u2014';
const EM_DASH_ENTITY = '&' + 'mdash;';

const violations = [];

function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(fullPath, out);
    } else if (entry.isFile()) {
      out.push(fullPath);
    }
  }
  return out;
}

function rel(filePath) {
  return path.relative(ROOT_DIR, filePath);
}

const allRepoFiles = walkFiles(ROOT_DIR);

// ============================================================================
// Gate 1: Symlinks, .yaml extensions, zero em-dashes, agent guide size budgets
// ============================================================================
for (const linkName of ['CLAUDE.md', 'GEMINI.md']) {
  const linkPath = path.join(ROOT_DIR, linkName);
  if (!fs.existsSync(linkPath) || !fs.lstatSync(linkPath).isSymbolicLink()) {
    violations.push({
      gate: 'Gate 1',
      rule: 'Root Agent Symlinks',
      file: linkName,
      detail: `${linkName} must be a symlink pointing to AGENTS.md`,
    });
  } else if (fs.readlinkSync(linkPath) !== 'AGENTS.md') {
    violations.push({
      gate: 'Gate 1',
      rule: 'Root Agent Symlinks',
      file: linkName,
      detail: `${linkName} points to "${fs.readlinkSync(linkPath)}" instead of "AGENTS.md"`,
    });
  }
}

for (const file of allRepoFiles) {
  const r = rel(file);
  if (r.endsWith('.yml')) {
    violations.push({
      gate: 'Gate 1',
      rule: 'Strict .yaml extension',
      file: r,
      detail: 'Found .yml file; rename to .yaml',
    });
  }

  const isTextTarget =
    (r.startsWith('src/') ||
      r.startsWith('docs/') ||
      r.startsWith('public/') ||
      r.startsWith('scripts/') ||
      ['AGENTS.md', 'CONTEXT.md', 'README.md', 'HANDOFF.md', 'STYLE_GUIDE.md', 'package.json', 'wrangler.toml'].includes(r)) &&
    (/\.(ts|astro|css|md|yaml|json|js|mjs|toml|txt)$/.test(r) || path.basename(r) === '_headers');

  if (isTextTarget) {
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    lines.forEach((lineText, idx) => {
      if (lineText.includes(EM_DASH) || lineText.includes(EM_DASH_ENTITY)) {
        violations.push({
          gate: 'Gate 1',
          rule: 'Zero em-dashes',
          file: r,
          line: idx + 1,
          detail: 'Line contains an em-dash character or HTML em-dash entity',
        });
      }
    });
  }
}

if (fs.existsSync(path.join(ROOT_DIR, 'TEMP-HANDOFF.md'))) {
  violations.push({
    gate: 'Gate 1',
    rule: 'Temporary Handoff Cleanup',
    file: 'TEMP-HANDOFF.md',
    detail: 'Remove TEMP-HANDOFF.md after syncing changes into HANDOFF.md',
  });
}

if (!fs.existsSync(path.join(ROOT_DIR, 'STYLE_GUIDE.md'))) {
  violations.push({
    gate: 'Gate 1',
    rule: 'Style Guide Existence',
    file: 'STYLE_GUIDE.md',
    detail: 'Missing STYLE_GUIDE.md at repository root',
  });
}

const REQUIRED_SHOWCASE_IMAGES = [
  'hero-gate-room.png',
  'portrait-mercer.png',
  'portrait-sterling.png',
  'portrait-talia.png',
  'portrait-hale.png',
  'portrait-boone.png',
  'episode1-abydos-quarry.png',
  'antagonist-khnum-shipyard.png',
];

for (const imgName of REQUIRED_SHOWCASE_IMAGES) {
  const imgPath = path.join(ROOT_DIR, 'public/images', imgName);
  const r = rel(imgPath);
  if (!fs.existsSync(imgPath)) {
    violations.push({
      gate: 'Gate 1',
      rule: 'Mod Showcase Art Pack',
      file: r,
      detail: `Missing required showcase image public/images/${imgName}`,
    });
  } else if (fs.statSync(imgPath).size === 0) {
    violations.push({
      gate: 'Gate 1',
      rule: 'Mod Showcase Art Pack',
      file: r,
      detail: `Showcase image public/images/${imgName} is empty (0 bytes)`,
    });
  }
}

const REQUIRED_AGENT_GUIDES = ['RESEARCHER.md', 'DOCUMENTER.md', 'GENERATOR.md', 'VALIDATOR.md'];
const MAX_AGENT_DOC_LINES = 140;
const MAX_AGENT_DOC_BYTES = 10240;

for (const guideName of REQUIRED_AGENT_GUIDES) {
  const guidePath = path.join(ROOT_DIR, 'docs/agents', guideName);
  const r = rel(guidePath);
  if (!fs.existsSync(guidePath)) {
    violations.push({
      gate: 'Gate 1',
      rule: 'Required Agent Guides',
      file: r,
      detail: `Missing required agent guide docs/agents/${guideName}`,
    });
    continue;
  }
  const content = fs.readFileSync(guidePath, 'utf8');
  const lineCount = content.split('\n').length;
  const byteSize = Buffer.byteLength(content, 'utf8');
  if (lineCount > MAX_AGENT_DOC_LINES || byteSize > MAX_AGENT_DOC_BYTES) {
    violations.push({
      gate: 'Gate 1',
      rule: 'Agent Guide Size Budget',
      file: r,
      detail: `Exceeds ceiling (${lineCount} lines / ${byteSize} bytes; max ${MAX_AGENT_DOC_LINES} lines / ${MAX_AGENT_DOC_BYTES} bytes)`,
    });
  }
}

// ============================================================================
// Gate 2: Upstream Read-Only Parity & Internal Page Sync
// ============================================================================
const localContext = fs.readFileSync(path.join(ROOT_DIR, 'CONTEXT.md'), 'utf8');
const upstreamContextPath = path.join(UPSTREAM_STORY_DIR, 'CONTEXT.md');
if (fs.existsSync(upstreamContextPath)) {
  const upstreamContext = fs.readFileSync(upstreamContextPath, 'utf8');
  if (localContext !== upstreamContext) {
    violations.push({
      gate: 'Gate 2',
      rule: 'Upstream CONTEXT.md Parity',
      file: 'CONTEXT.md',
      detail: 'CONTEXT.md differs from ../arma3-sg2-story/CONTEXT.md',
    });
  }
}

const localAdrDir = path.join(ROOT_DIR, 'docs/adr');
const upstreamAdrDir = path.join(UPSTREAM_STORY_DIR, 'docs/adr');
const localAdrs = fs.readdirSync(localAdrDir).filter((f) => f.endsWith('.md')).sort();
if (fs.existsSync(upstreamAdrDir)) {
  const upstreamAdrs = fs.readdirSync(upstreamAdrDir).filter((f) => f.endsWith('.md')).sort();
  if (JSON.stringify(localAdrs) !== JSON.stringify(upstreamAdrs)) {
    violations.push({
      gate: 'Gate 2',
      rule: 'Upstream ADR File Parity',
      file: 'docs/adr/',
      detail: `ADR list mismatch: local=[${localAdrs.join(', ')}] vs upstream=[${upstreamAdrs.join(', ')}]`,
    });
  } else {
    for (const adr of localAdrs) {
      const a = fs.readFileSync(path.join(localAdrDir, adr), 'utf8');
      const b = fs.readFileSync(path.join(upstreamAdrDir, adr), 'utf8');
      if (a !== b) {
        violations.push({
          gate: 'Gate 2',
          rule: 'Upstream ADR Content Parity',
          file: `docs/adr/${adr}`,
          detail: `docs/adr/${adr} differs from ../arma3-sg2-story/docs/adr/${adr}`,
        });
      }
    }
  }
}

const readmePath = path.join(ROOT_DIR, 'README.md');
if (!fs.existsSync(readmePath)) {
  violations.push({
    gate: 'Gate 2',
    rule: 'README Existence',
    file: 'README.md',
    detail: 'Missing README.md at repository root',
  });
} else {
  const readmeContent = fs.readFileSync(readmePath, 'utf8');
  const archContent = fs.readFileSync(path.join(ROOT_DIR, 'src/pages/architecture.astro'), 'utf8');
  for (const adr of localAdrs) {
    if (!readmeContent.includes(adr)) {
      violations.push({
        gate: 'Gate 2',
        rule: 'README ADR Index Parity',
        file: 'README.md',
        detail: `Missing ADR entry in README.md: ${adr}`,
      });
    }
    const adrNum = adr.slice(0, 4);
    if (!archContent.includes(`ADR-${adrNum}`) && !archContent.includes(adr)) {
      violations.push({
        gate: 'Gate 2',
        rule: 'Architecture ADR Parity',
        file: 'src/pages/architecture.astro',
        detail: `Missing ADR-${adrNum} in src/pages/architecture.astro`,
      });
    }
  }
}

const glossaryContent = fs.readFileSync(path.join(ROOT_DIR, 'src/pages/glossary.astro'), 'utf8');
const contextTerms = [...localContext.matchAll(/^\*\*([^*]+)\*\*:/gm)].map((m) => m[1].trim());
for (const term of contextTerms) {
  if (!glossaryContent.includes(`term: "${term}"`)) {
    violations.push({
      gate: 'Gate 2',
      rule: 'Glossary Parity',
      file: 'src/pages/glossary.astro',
      detail: `Missing CONTEXT.md term "${term}" in src/pages/glossary.astro`,
    });
  }
}

// ============================================================================
// Gate 3: Anti-Indexing & Security Headers
// ============================================================================
const robotsPath = path.join(ROOT_DIR, 'public/robots.txt');
if (!fs.existsSync(robotsPath)) {
  violations.push({
    gate: 'Gate 3',
    rule: 'Anti-Indexing robots.txt',
    file: 'public/robots.txt',
    detail: 'Missing public/robots.txt',
  });
} else {
  const robotsContent = fs.readFileSync(robotsPath, 'utf8');
  if (!/Disallow:\s*\/\s*$/m.test(robotsContent)) {
    violations.push({
      gate: 'Gate 3',
      rule: 'Anti-Indexing robots.txt',
      file: 'public/robots.txt',
      detail: 'public/robots.txt must contain "Disallow: /"',
    });
  }
}

const headersPath = path.join(ROOT_DIR, 'public/_headers');
if (!fs.existsSync(headersPath)) {
  violations.push({
    gate: 'Gate 3',
    rule: 'Cloudflare Pages Security Headers',
    file: 'public/_headers',
    detail: 'Missing public/_headers',
  });
} else {
  const headersContent = fs.readFileSync(headersPath, 'utf8');
  for (const requiredHeader of [
    'X-Robots-Tag: noindex, nofollow, noarchive, nosnippet, noimageindex, notranslate',
    'X-Content-Type-Options: nosniff',
    'X-Frame-Options: DENY',
    'Referrer-Policy: no-referrer',
  ]) {
    if (!headersContent.includes(requiredHeader)) {
      violations.push({
        gate: 'Gate 3',
        rule: 'Cloudflare Pages Security Headers',
        file: 'public/_headers',
        detail: `Missing required header "${requiredHeader}" in public/_headers`,
      });
    }
  }
}

const layoutContent = fs.readFileSync(path.join(ROOT_DIR, 'src/layouts/BaseLayout.astro'), 'utf8');
if (!layoutContent.includes('name="robots"') || !layoutContent.includes('noindex, nofollow')) {
  violations.push({
    gate: 'Gate 3',
    rule: 'BaseLayout Anti-Indexing Meta',
    file: 'src/layouts/BaseLayout.astro',
    detail: 'BaseLayout.astro must include <meta name="robots" content="noindex, nofollow..." />',
  });
}

// ============================================================================
// Gate 4: Dual-Mode Parity, Heritage Style & Anti-Snowflake CSS
// ============================================================================
const globalCss = fs.readFileSync(path.join(ROOT_DIR, 'src/styles/global.css'), 'utf8');
const definedClasses = new Set([...globalCss.matchAll(/\.([a-zA-Z0-9_-]+)/g)].map((m) => m[1]));

for (const file of walkFiles(path.join(ROOT_DIR, 'src'))) {
  const r = rel(file);
  const content = fs.readFileSync(file, 'utf8');

  if (r.startsWith('src/pages/') && r.endsWith('.astro')) {
    if (!content.includes('plain-only') || !content.includes('tech-only')) {
      violations.push({
        gate: 'Gate 4',
        rule: 'Dual-Mode Parity',
        file: r,
        detail: 'Page missing .plain-only or .tech-only dual-mode content',
      });
    }

    if (/<style\b/i.test(content)) {
      violations.push({
        gate: 'Gate 4',
        rule: 'No Page-Scoped <style> Blocks',
        file: r,
        detail: 'Page contains <style> block; place shared primitives in src/styles/global.css only',
      });
    }
  }

  if ((r.startsWith('src/pages/') || r.startsWith('src/layouts/')) && r.endsWith('.astro')) {
    const lines = content.split('\n');
    lines.forEach((lineText, idx) => {
      const lineNum = idx + 1;
      for (const match of lineText.matchAll(/\bclass="([^"]+)"/g)) {
        for (const cls of match[1].split(/\s+/).filter(Boolean)) {
          if (!definedClasses.has(cls)) {
            violations.push({
              gate: 'Gate 4',
              rule: 'Anti-Snowflake CSS Class',
              file: r,
              line: lineNum,
              detail: `Undefined CSS class "${cls}" not found in src/styles/global.css`,
            });
          }
        }
      }
    });
  }

  if (r.endsWith('.astro') || r.endsWith('.css')) {
    content.split('\n').forEach((lineText, idx) => {
      const trimmed = lineText.trim();
      if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*') || trimmed.startsWith('<!--')) {
        return;
      }
      const brMatch = lineText.match(/border-radius\s*:\s*([^;!}"<\n]+)/i);
      if (brMatch) {
        const val = brMatch[1].trim().toLowerCase();
        if (val !== '0' && val !== '0px' && val !== 'none' && val !== 'inherit') {
          violations.push({
            gate: 'Gate 4',
            rule: 'Design System border-radius: 0',
            file: r,
            line: idx + 1,
            detail: `Non-zero border-radius "${val}" found`,
          });
        }
      }
      if (/prefers-color-scheme\s*:/i.test(lineText)) {
        violations.push({
          gate: 'Gate 4',
          rule: 'Single Authoritative Theme',
          file: r,
          line: idx + 1,
          detail: 'Forbidden prefers-color-scheme media query; follow STYLE_GUIDE.md',
        });
      }
    });
  }
}

if (violations.length > 0) {
  console.error(`\n[audit:gates] FAILED with ${violations.length} violation(s):\n`);
  for (const v of violations) {
    const loc = v.line ? `${v.file}:${v.line}` : v.file;
    console.error(`  - [${v.gate} | ${v.rule}] ${loc} -> ${v.detail}`);
  }
  process.exit(1);
}

console.log('[audit:gates] PASS: All Gates (1-4) static hygiene, upstream parity, anti-indexing headers, and dual-mode style checks passed.');
