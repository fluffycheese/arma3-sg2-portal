/**
 * Pull-Only Zero-Dependency Cloudflare R2 Media Asset Vault Sync (ADR-0008).
 * Hydrates pinned SHA-256 assets strictly from portal-asset-lock.json into
 * .sg2-vault/<r2Key> (checking read-only ../arma3-sg2-story/.sg2-vault first)
 * and mirrors static images (< 24 MiB) into public/vault/<r2Key>.
 */

import { createHash, createHmac } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const DEFAULT_VAULT_DIR = '.sg2-vault';
export const DEFAULT_PUBLIC_VAULT_DIR = path.join('public', 'vault');
export const DEFAULT_R2_BUCKET = 'sg2-media-vault';
export const PORTAL_LOCK_FILE = 'portal-asset-lock.json';
export const MAX_STATIC_MIRROR_BYTES = 24 * 1024 * 1024;

const PORTAL_MEDIA_KINDS = new Set([
  'portrait',
  'backdrop',
  'character_ref',
  'music_track',
  'voice_audio',
  'video_clip',
]);
const STATIC_MIRROR_KINDS = new Set(['portrait', 'backdrop', 'character_ref']);
const ACCOUNT_ID_RE = /^[a-z0-9-]+$/i;
const ENV_KEY_RE = /^[A-Za-z_][A-Za-z0-9_]*$/;
const SHA256_RE = /^[a-f0-9]{64}$/;

export function computeSha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

/**
 * Parses repo-local <rootDir>/.env if present (ignoring blank lines and # comments).
 * Never reads global Wrangler OAuth stores.
 */
export function loadRepoEnv(rootDir = process.cwd()) {
  const envPath = path.join(rootDir, '.env');
  if (!fs.existsSync(envPath) || !fs.statSync(envPath).isFile()) {
    return {};
  }

  const result = {};
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (trimmed.length === 0 || trimmed.startsWith('#')) {
      continue;
    }

    const eqIndex = trimmed.indexOf('=');
    if (eqIndex <= 0) {
      continue;
    }

    let key = trimmed.slice(0, eqIndex).trim();
    if (key.startsWith('export ')) {
      key = key.slice(7).trim();
    }
    if (!ENV_KEY_RE.test(key)) {
      continue;
    }

    let value = trimmed.slice(eqIndex + 1).trim();
    if (
      value.length >= 2 &&
      ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'")))
    ) {
      value = value.slice(1, -1);
    }

    result[key] = value;
  }

  return result;
}

/**
 * Resolves Cloudflare R2 S3-compatible credentials from repo-local .env and process/explicit env.
 * Returns null when credentials are absent so offline/CI builds stay 100% credential-free.
 */
export function resolveR2Config(options = {}) {
  const rootDir = options.rootDir ?? process.cwd();
  const repoEnv = loadRepoEnv(rootDir);
  const runtimeEnv = options.env ?? process.env;

  const merged = { ...repoEnv };
  for (const [k, v] of Object.entries(runtimeEnv)) {
    if (v !== undefined) {
      merged[k] = v;
    }
  }

  const rawAccountId = merged.CLOUDFLARE_ACCOUNT_ID ?? '';
  const accountId = rawAccountId.trim();
  if (accountId.length > 0 && !ACCOUNT_ID_RE.test(rawAccountId)) {
    throw new Error(
      `Invalid CLOUDFLARE_ACCOUNT_ID "${rawAccountId}": must match ${ACCOUNT_ID_RE.source} without slashes or whitespace`,
    );
  }

  const accessKeyId = (merged.R2_ACCESS_KEY_ID ?? '').trim();
  const secretAccessKey = (merged.R2_SECRET_ACCESS_KEY ?? '').trim();
  if (!accountId || !accessKeyId || !secretAccessKey) {
    return null;
  }

  const bucket = (merged.SG2_R2_BUCKET ?? '').trim() || DEFAULT_R2_BUCKET;
  if (
    bucket.includes('/') ||
    bucket.includes('\\') ||
    /\s/.test(bucket) ||
    bucket === '.' ||
    bucket === '..'
  ) {
    throw new Error(`Invalid SG2_R2_BUCKET "${bucket}": bucket name contains unsafe characters`);
  }

  return {
    accountId,
    accessKeyId,
    secretAccessKey,
    bucket,
  };
}

export function assertSafeRelativeR2Key(r2Key) {
  if (typeof r2Key !== 'string' || r2Key.trim().length === 0) {
    throw new Error('Unsafe r2Key: key must be a non-empty relative path');
  }
  if (r2Key !== r2Key.trim()) {
    throw new Error(`Unsafe r2Key "${r2Key}": leading or trailing whitespace is not allowed`);
  }
  if (r2Key.startsWith('/')) {
    throw new Error(`Unsafe r2Key "${r2Key}": leading "/" is not allowed`);
  }
  if (r2Key.includes('\\')) {
    throw new Error(`Unsafe r2Key "${r2Key}": backslashes are not allowed`);
  }
  if (r2Key.includes('\0')) {
    throw new Error(`Unsafe r2Key "${r2Key}": null bytes are not allowed`);
  }
  const segments = r2Key.split('/');
  if (segments.some((seg) => seg.length === 0)) {
    throw new Error(`Unsafe r2Key "${r2Key}": empty path segments are not allowed`);
  }
  if (segments.some((seg) => seg === '.' || seg === '..')) {
    throw new Error(`Unsafe r2Key "${r2Key}": "." and ".." traversal segments are not allowed`);
  }
}

export function resolveVaultPath(vaultDir, r2Key) {
  assertSafeRelativeR2Key(r2Key);
  const absVaultDir = path.resolve(vaultDir);
  const absTarget = path.resolve(absVaultDir, r2Key);
  const rel = path.relative(absVaultDir, absTarget);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error(`Unsafe r2Key "${r2Key}": resolves outside vault directory "${absVaultDir}"`);
  }
  return absTarget;
}

function encodeRfc3986(value) {
  return encodeURIComponent(value).replace(
    /[!'()*]/g,
    (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

function hmacSha256(key, data) {
  return createHmac('sha256', key).update(data, 'utf8').digest();
}

export function signR2GetRequest({ config, r2Key, now }) {
  assertSafeRelativeR2Key(r2Key);
  if (!ACCOUNT_ID_RE.test(config.accountId)) {
    throw new Error(
      `Invalid R2Config accountId "${config.accountId}": must match ${ACCOUNT_ID_RE.source}`,
    );
  }

  const host = `${config.accountId}.r2.cloudflarestorage.com`;
  const encodedBucket = encodeRfc3986(config.bucket);
  const encodedKey = r2Key.split('/').map(encodeRfc3986).join('/');
  const canonicalUri = `/${encodedBucket}/${encodedKey}`;
  const url = `https://${host}${canonicalUri}`;

  const timestamp = now ?? new Date();
  const amzDate = timestamp.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const region = 'auto';
  const service = 's3';
  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;

  const payloadHash = computeSha256(Buffer.alloc(0));
  const canonicalHeaderMap = {
    host,
    'x-amz-content-sha256': payloadHash,
    'x-amz-date': amzDate,
  };

  const signedHeaderNames = Object.keys(canonicalHeaderMap).sort();
  const canonicalHeaders = signedHeaderNames
    .map((name) => `${name}:${canonicalHeaderMap[name]}\n`)
    .join('');
  const signedHeaders = signedHeaderNames.join(';');

  const canonicalRequest = [
    'GET',
    canonicalUri,
    '',
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n');

  const hashedCanonicalRequest = createHash('sha256')
    .update(canonicalRequest, 'utf8')
    .digest('hex');

  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    hashedCanonicalRequest,
  ].join('\n');

  const kDate = hmacSha256(`AWS4${config.secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, service);
  const kSigning = hmacSha256(kService, 'aws4_request');
  const signature = createHmac('sha256', kSigning)
    .update(stringToSign, 'utf8')
    .digest('hex');

  const authorization =
    `AWS4-HMAC-SHA256 Credential=${config.accessKeyId}/${credentialScope}, ` +
    `SignedHeaders=${signedHeaders}, Signature=${signature}`;

  return {
    url,
    headers: {
      host,
      'x-amz-date': amzDate,
      'x-amz-content-sha256': payloadHash,
      authorization,
    },
  };
}

function writeFileAtomic(targetPath, data) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const suffix = `${process.pid}-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
  const tempPath = `${targetPath}.tmp-${suffix}`;
  try {
    fs.writeFileSync(tempPath, data);
    fs.renameSync(tempPath, targetPath);
  } catch (err) {
    if (fs.existsSync(tempPath)) {
      fs.rmSync(tempPath, { force: true });
    }
    throw err;
  }
}

function validateLockEntry(assetKey, entry, sourceLabel) {
  if (!entry || typeof entry !== 'object') {
    throw new Error(`Invalid assetLock entry "${assetKey}" in ${sourceLabel}`);
  }
  if (!SHA256_RE.test(entry.sha256 ?? '')) {
    throw new Error(
      `Invalid sha256 for "${assetKey}" in ${sourceLabel}: expected 64 lowercase hex characters`,
    );
  }
  if (typeof entry.kind !== 'string' || !entry.kind) {
    throw new Error(`Missing kind for "${assetKey}" in ${sourceLabel}`);
  }
  assertSafeRelativeR2Key(entry.r2Key);
}

/**
 * Loads pinned spoiler-safe assetLock entries strictly from portal-asset-lock.json.
 * Never auto-merges upstream ep*-manifest.json files so Act 1 Firewall locks stay intact.
 */
export function loadMergedAssetLock(rootDir = process.cwd()) {
  const merged = {};
  const lockPath = path.join(rootDir, PORTAL_LOCK_FILE);

  if (fs.existsSync(lockPath)) {
    const parsed = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
    const portalLock = parsed?.assetLock ?? {};
    for (const [assetKey, entry] of Object.entries(portalLock)) {
      validateLockEntry(assetKey, entry, PORTAL_LOCK_FILE);
      if (PORTAL_MEDIA_KINDS.has(entry.kind)) {
        merged[assetKey] = entry;
      }
    }
  }

  return merged;
}

function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(fullPath, out);
    } else if (entry.isFile()) {
      out.push(fullPath);
    }
  }
  return out;
}

function pruneEmptyDirs(dir) {
  if (!fs.existsSync(dir)) return false;
  let hasEntries = false;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const childEmpty = pruneEmptyDirs(fullPath);
      if (childEmpty) {
        fs.rmdirSync(fullPath);
      } else {
        hasEntries = true;
      }
    } else {
      hasEntries = true;
    }
  }
  return !hasEntries;
}

function pruneStalePublicMirror(publicVaultDir, activePublicPaths) {
  if (!fs.existsSync(publicVaultDir)) return;
  for (const existingFile of walkFiles(publicVaultDir)) {
    const resolved = path.resolve(existingFile);
    if (!activePublicPaths.has(resolved)) {
      fs.rmSync(resolved, { force: true });
    }
  }
  pruneEmptyDirs(publicVaultDir);
}

export async function syncPortalVaultAssets(options = {}) {
  const rootDir = options.rootDir ?? process.cwd();
  const vaultDir = options.vaultDir
    ? path.resolve(rootDir, options.vaultDir)
    : path.join(rootDir, DEFAULT_VAULT_DIR);
  const publicVaultDir = options.publicVaultDir
    ? path.resolve(rootDir, options.publicVaultDir)
    : path.join(rootDir, DEFAULT_PUBLIC_VAULT_DIR);
  const upstreamStoryVaultDir = path.resolve(rootDir, '../arma3-sg2-story/.sg2-vault');
  const offline = Boolean(options.offline);
  const strict = Boolean(options.strict);
  const fetchImpl = options.fetchImpl ?? fetch;

  const r2Config = offline ? null : resolveR2Config({ rootDir, env: options.env });
  const assetLock = loadMergedAssetLock(rootDir);
  const assetEntries = Object.entries(assetLock).sort(([a], [b]) => a.localeCompare(b));

  let localHits = 0;
  let r2Downloaded = 0;
  let mirroredToPublic = 0;
  const missingOffline = [];
  const activePublicPaths = new Set();

  for (const [assetKey, entry] of assetEntries) {
    const localPath = resolveVaultPath(vaultDir, entry.r2Key);
    const publicPath = resolveVaultPath(publicVaultDir, entry.r2Key);
    const siblingPath = resolveVaultPath(upstreamStoryVaultDir, entry.r2Key);

    let verifiedBuffer = null;

    if (fs.existsSync(localPath) && fs.statSync(localPath).isFile()) {
      const existingBuf = fs.readFileSync(localPath);
      const existingSha = computeSha256(existingBuf);
      if (existingSha === entry.sha256) {
        verifiedBuffer = existingBuf;
        localHits += 1;
      } else if (offline || !r2Config) {
        throw new Error(
          `Vault asset "${assetKey}" at "${localPath}" failed SHA-256 integrity check ` +
            `(expected ${entry.sha256}, got ${existingSha}) and cannot refresh in offline/credential-free mode`,
        );
      }
    }

    if (
      !verifiedBuffer &&
      fs.existsSync(siblingPath) &&
      fs.statSync(siblingPath).isFile()
    ) {
      const siblingBuf = fs.readFileSync(siblingPath);
      const siblingSha = computeSha256(siblingBuf);
      if (siblingSha === entry.sha256) {
        writeFileAtomic(localPath, siblingBuf);
        verifiedBuffer = siblingBuf;
        localHits += 1;
      }
    }

    if (!verifiedBuffer && !offline && r2Config) {
      const signed = signR2GetRequest({
        config: r2Config,
        r2Key: entry.r2Key,
      });
      const response = await fetchImpl(signed.url, {
        method: 'GET',
        headers: signed.headers,
      });
      if (!response.ok) {
        const errBody = await response.text().catch(() => '');
        const snippet = errBody.trim().slice(0, 200);
        throw new Error(
          `Failed downloading R2 vault asset "${assetKey}" (${entry.r2Key}): ` +
            `HTTP ${response.status}${snippet ? ` - ${snippet}` : ''}`,
        );
      }

      const downloaded = Buffer.from(await response.arrayBuffer());
      const downloadedSha = computeSha256(downloaded);
      if (downloadedSha !== entry.sha256) {
        throw new Error(
          `Downloaded R2 asset "${assetKey}" (${entry.r2Key}) failed SHA-256 verification: ` +
            `expected ${entry.sha256}, got ${downloadedSha}`,
        );
      }

      writeFileAtomic(localPath, downloaded);
      verifiedBuffer = downloaded;
      r2Downloaded += 1;
    }

    if (verifiedBuffer) {
      if (STATIC_MIRROR_KINDS.has(entry.kind)) {
        if (verifiedBuffer.length > MAX_STATIC_MIRROR_BYTES) {
          throw new Error(
            `Static mirror asset "${assetKey}" (${entry.r2Key}) is ${verifiedBuffer.length} bytes, ` +
              `exceeding the ${MAX_STATIC_MIRROR_BYTES} byte Workers Static Assets ceiling`,
          );
        }
        activePublicPaths.add(path.resolve(publicPath));
        let needsMirror = true;
        if (fs.existsSync(publicPath) && fs.statSync(publicPath).isFile()) {
          const currentPublicSha = computeSha256(fs.readFileSync(publicPath));
          if (currentPublicSha === entry.sha256) {
            needsMirror = false;
          }
        }
        if (needsMirror) {
          writeFileAtomic(publicPath, verifiedBuffer);
          mirroredToPublic += 1;
        }
      }
    } else {
      missingOffline.push(assetKey);
    }
  }

  pruneStalePublicMirror(publicVaultDir, activePublicPaths);

  if (strict && missingOffline.length > 0) {
    throw new Error(
      `Strict vault sync failed: ${missingOffline.length} asset(s) unavailable locally ` +
        `[${missingOffline.join(', ')}]. Copy example.env to .env and configure ` +
        `CLOUDFLARE_ACCOUNT_ID, R2_ACCESS_KEY_ID, and R2_SECRET_ACCESS_KEY to hydrate from R2.`,
    );
  }

  return {
    vaultDir,
    publicVaultDir,
    totalAssets: assetEntries.length,
    localHits,
    r2Downloaded,
    mirroredToPublic,
    missingOffline,
  };
}

function parseCliArgs(argv) {
  let offline = false;
  let strict = false;
  let vaultDir;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--offline') {
      offline = true;
    } else if (arg === '--strict') {
      strict = true;
    } else if (arg === '--vault') {
      if (i + 1 >= argv.length || argv[i + 1].startsWith('--')) {
        throw new Error('Missing value for CLI flag "--vault"');
      }
      vaultDir = argv[i + 1];
      i += 1;
    } else {
      throw new Error(`Unknown argument "${arg}"`);
    }
  }

  return { offline, strict, vaultDir };
}

const isMainEntry =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href;

if (isMainEntry) {
  (async () => {
    const parsed = parseCliArgs(process.argv.slice(2));
    const res = await syncPortalVaultAssets({
      offline: parsed.offline,
      strict: parsed.strict,
      vaultDir: parsed.vaultDir,
    });
    console.log(
      `[assets:sync] ${res.totalAssets} pinned ` +
        `(${res.localHits} local, ${res.r2Downloaded} r2, ${res.mirroredToPublic} mirrored, ${res.missingOffline.length} offline-missing)`,
    );
  })().catch((err) => {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[assets:sync] ERROR: ${message}`);
    process.exit(1);
  });
}
