import fs from "node:fs";
import path from "node:path";

export type VaultAssetKind = "portrait" | "backdrop" | "character_ref";

export interface AssetLockEntry {
  sha256: string;
  kind: VaultAssetKind;
  r2Key: string;
  mimeType: string;
}

export interface ResolvedVaultAsset {
  key: string;
  hydrated: boolean;
  src: string;
  r2Key: string;
  sha256: string;
  mimeType: string;
}

const PORTAL_MEDIA_KINDS = new Set<string>(["portrait", "backdrop", "character_ref"]);

function isSafeRelativeR2Key(r2Key: unknown): r2Key is string {
  if (typeof r2Key !== "string" || r2Key.trim().length === 0) return false;
  if (r2Key !== r2Key.trim()) return false;
  if (r2Key.startsWith("/") || r2Key.includes("\\") || r2Key.includes("\0")) return false;
  const segments = r2Key.split("/");
  return !segments.some((seg) => seg.length === 0 || seg === "." || seg === "..");
}

function isPortalEntry(entry: unknown): entry is AssetLockEntry {
  if (!entry || typeof entry !== "object") return false;
  const candidate = entry as Record<string, unknown>;
  return (
    typeof candidate.kind === "string" &&
    PORTAL_MEDIA_KINDS.has(candidate.kind) &&
    isSafeRelativeR2Key(candidate.r2Key) &&
    typeof candidate.sha256 === "string" &&
    typeof candidate.mimeType === "string"
  );
}

/**
 * Loads portal-asset-lock.json and merges any portrait/backdrop/character_ref
 * entries from ../arma3-sg2-story/dist/episodes/ep*-manifest.json (upstream wins).
 */
export function loadMergedAssetLock(rootDir = process.cwd()): Record<string, AssetLockEntry> {
  const merged: Record<string, AssetLockEntry> = {};

  const localLockPath = path.join(rootDir, "portal-asset-lock.json");
  if (fs.existsSync(localLockPath) && fs.statSync(localLockPath).isFile()) {
    const parsed = JSON.parse(fs.readFileSync(localLockPath, "utf8")) as {
      assetLock?: Record<string, unknown>;
    };
    for (const [assetKey, entry] of Object.entries(parsed?.assetLock ?? {})) {
      if (isPortalEntry(entry)) {
        merged[assetKey] = entry;
      }
    }
  }

  const upstreamEpisodesDir = path.resolve(rootDir, "../arma3-sg2-story/dist/episodes");
  if (fs.existsSync(upstreamEpisodesDir) && fs.statSync(upstreamEpisodesDir).isDirectory()) {
    const manifestFiles = fs
      .readdirSync(upstreamEpisodesDir)
      .filter((name) => /^ep.*-manifest\.json$/.test(name))
      .sort();

    for (const fileName of manifestFiles) {
      const fullPath = path.join(upstreamEpisodesDir, fileName);
      if (!fs.statSync(fullPath).isFile()) continue;
      const manifest = JSON.parse(fs.readFileSync(fullPath, "utf8")) as {
        assetLock?: Record<string, unknown>;
      };
      for (const [assetKey, entry] of Object.entries(manifest?.assetLock ?? {})) {
        if (isPortalEntry(entry)) {
          merged[assetKey] = entry;
        }
      }
    }
  }

  return merged;
}

/**
 * Resolves a pinned vault asset key against gitignored public/vault/<r2Key>.
 */
export function resolveVaultAsset(key: string): ResolvedVaultAsset {
  const rootDir = process.cwd();
  const assetLock = loadMergedAssetLock(rootDir);
  const entry = assetLock[key];

  if (!entry) {
    return {
      key,
      hydrated: false,
      src: "",
      r2Key: "",
      sha256: "",
      mimeType: "",
    };
  }

  const publicVaultRoot = path.resolve(rootDir, "public", "vault");
  const diskPath = path.resolve(publicVaultRoot, entry.r2Key);
  const withinVault =
    diskPath.startsWith(publicVaultRoot + path.sep) && !path.relative(publicVaultRoot, diskPath).startsWith("..");

  let hydrated = false;
  if (withinVault && fs.existsSync(diskPath)) {
    const stat = fs.statSync(diskPath);
    hydrated = stat.isFile() && stat.size > 0;
  }

  const normalizedKey = entry.r2Key.split(path.sep).join("/");
  return {
    key,
    hydrated,
    src: `/vault/${normalizedKey}`,
    r2Key: normalizedKey,
    sha256: entry.sha256,
    mimeType: entry.mimeType,
  };
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Builds a zero-radius tactical CRT placeholder SVG data URI for offline builds.
 */
export function buildOfflineSvgDataUri(label: string, sublabel: string): string {
  const safeLabel = escapeXml(label.trim().toUpperCase());
  const safeSublabel = escapeXml(sublabel.trim().toUpperCase());

  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">',
    '<rect x="0" y="0" width="400" height="400" fill="#07110c"/>',
    '<rect x="6" y="6" width="388" height="388" fill="none" stroke="#22c55e" stroke-width="2"/>',
    '<rect x="14" y="14" width="372" height="372" fill="none" stroke="#38bdf8" stroke-width="1" stroke-opacity="0.45"/>',
    '<line x1="200" y1="22" x2="200" y2="156" stroke="#38bdf8" stroke-width="1" stroke-opacity="0.3"/>',
    '<line x1="200" y1="244" x2="200" y2="378" stroke="#38bdf8" stroke-width="1" stroke-opacity="0.3"/>',
    '<line x1="22" y1="200" x2="120" y2="200" stroke="#38bdf8" stroke-width="1" stroke-opacity="0.3"/>',
    '<line x1="280" y1="200" x2="378" y2="200" stroke="#38bdf8" stroke-width="1" stroke-opacity="0.3"/>',
    '<rect x="28" y="28" width="344" height="28" fill="#080c11" stroke="#38bdf8" stroke-width="1" stroke-opacity="0.5"/>',
    '<text x="200" y="46" text-anchor="middle" fill="#38bdf8" font-family="JetBrains Mono, ui-monospace, monospace" font-size="11" font-weight="600" letter-spacing="2">SGC CRT // R2 VAULT OFFLINE</text>',
    '<rect x="28" y="158" width="344" height="84" fill="#080c11" stroke="#22c55e" stroke-width="1" stroke-opacity="0.7"/>',
    `<text x="200" y="195" text-anchor="middle" fill="#22c55e" font-family="JetBrains Mono, ui-monospace, monospace" font-size="17" font-weight="700" letter-spacing="1.5">${safeLabel}</text>`,
    `<text x="200" y="222" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono, ui-monospace, monospace" font-size="11" letter-spacing="1">${safeSublabel}</text>`,
    '<text x="200" y="366" text-anchor="middle" fill="#64748b" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" letter-spacing="1.2">RUN NPM RUN ASSETS:SYNC TO HYDRATE</text>',
    '</svg>',
  ].join("");

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
