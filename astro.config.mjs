import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "astro/config";

const VAULT_MEDIA_PREFIX = "/vault-media/";
const PRESETS_PREFIX = "/presets/";

const SECURITY_HEADERS = {
  "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet, noimageindex, notranslate",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "Cross-Origin-Resource-Policy": "same-origin",
};

function loadAllowlistByR2Key(rootDir) {
  const lockPath = path.join(rootDir, "portal-asset-lock.json");
  const byKey = new Map();
  if (!fs.existsSync(lockPath)) return byKey;
  const parsed = JSON.parse(fs.readFileSync(lockPath, "utf8"));
  for (const entry of Object.values(parsed?.assetLock ?? {})) {
    if (entry && typeof entry.r2Key === "string" && typeof entry.mimeType === "string") {
      byKey.set(entry.r2Key, entry);
    }
  }
  return byKey;
}

function isSafeR2Key(r2Key) {
  if (!r2Key || r2Key.startsWith("/") || r2Key.includes("\\") || r2Key.includes("\0")) {
    return false;
  }
  const segs = r2Key.split("/");
  return !segs.some((seg) => seg.length === 0 || seg === "." || seg === "..");
}

function resolveLocalMediaFile(rootDir, r2Key) {
  const candidateDirs = [
    path.resolve(rootDir, ".sg2-vault"),
    path.resolve(rootDir, "../arma3-sg2-story/.sg2-vault"),
  ];
  for (const baseDir of candidateDirs) {
    const absTarget = path.resolve(baseDir, r2Key);
    const rel = path.relative(baseDir, absTarget);
    if (!rel || rel.startsWith("..") || path.isAbsolute(rel)) continue;
    if (fs.existsSync(absTarget) && fs.statSync(absTarget).isFile()) {
      return absTarget;
    }
  }
  return null;
}

function parseByteRange(rangeHeader, totalSize) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
  if (!match) return null;
  const [, rawStart, rawEnd] = match;
  if (rawStart === "" && rawEnd === "") return null;

  let start;
  let end;
  if (rawStart !== "" && rawEnd !== "") {
    start = Number.parseInt(rawStart, 10);
    end = Math.min(Number.parseInt(rawEnd, 10), totalSize - 1);
  } else if (rawStart !== "") {
    start = Number.parseInt(rawStart, 10);
    end = totalSize - 1;
  } else {
    const suffix = Number.parseInt(rawEnd, 10);
    if (!Number.isFinite(suffix) || suffix <= 0) return null;
    start = Math.max(0, totalSize - suffix);
    end = totalSize - 1;
  }

  if (
    !Number.isSafeInteger(start) ||
    !Number.isSafeInteger(end) ||
    totalSize === 0 ||
    start < 0 ||
    start > end ||
    start >= totalSize
  ) {
    return null;
  }
  return { start, end };
}

function createVaultMediaMiddleware() {
  const rootDir = process.cwd();
  return (req, res, next) => {
    const rawUrl = req.url ?? "";
    let pathname = "";
    try {
      pathname = new URL(rawUrl, "http://localhost").pathname;
    } catch {
      res.writeHead(400, SECURITY_HEADERS);
      res.end("Bad Request");
      return;
    }

    if (!pathname.startsWith(VAULT_MEDIA_PREFIX)) {
      next();
      return;
    }

    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, {
        ...SECURITY_HEADERS,
        Allow: "GET, HEAD",
      });
      res.end("Method Not Allowed");
      return;
    }

    let r2Key = "";
    try {
      r2Key = decodeURIComponent(pathname.slice(VAULT_MEDIA_PREFIX.length));
    } catch {
      res.writeHead(400, SECURITY_HEADERS);
      res.end("Malformed path encoding");
      return;
    }

    if (!isSafeR2Key(r2Key)) {
      res.writeHead(404, SECURITY_HEADERS);
      res.end("Not Found");
      return;
    }

    const allowlist = loadAllowlistByR2Key(rootDir);
    const entry = allowlist.get(r2Key);
    if (!entry) {
      res.writeHead(404, SECURITY_HEADERS);
      res.end("Not Found");
      return;
    }

    const filePath = resolveLocalMediaFile(rootDir, r2Key);
    if (!filePath) {
      res.writeHead(404, SECURITY_HEADERS);
      res.end("Media file not hydrated locally");
      return;
    }

    const stat = fs.statSync(filePath);
    const totalSize = stat.size;
    const rangeHeader = req.headers.range;
    const isHead = req.method === "HEAD";

    if (rangeHeader && typeof rangeHeader === "string") {
      const parsed = parseByteRange(rangeHeader, totalSize);
      if (!parsed) {
        res.writeHead(416, {
          ...SECURITY_HEADERS,
          "Content-Range": `bytes */${totalSize}`,
        });
        res.end();
        return;
      }

      const { start, end } = parsed;
      const chunkLength = end - start + 1;
      res.writeHead(206, {
        ...SECURITY_HEADERS,
        "Content-Type": entry.mimeType,
        "Content-Length": String(chunkLength),
        "Content-Range": `bytes ${start}-${end}/${totalSize}`,
        "Accept-Ranges": "bytes",
        "Cache-Control": "public, max-age=86400",
      });
      if (isHead) {
        res.end();
        return;
      }
      fs.createReadStream(filePath, { start, end }).pipe(res);
      return;
    }

    res.writeHead(200, {
      ...SECURITY_HEADERS,
      "Content-Type": entry.mimeType,
      "Content-Length": String(totalSize),
      "Accept-Ranges": "bytes",
      "Cache-Control": "public, max-age=86400",
    });
    if (isHead) {
      res.end();
      return;
    }
    fs.createReadStream(filePath).pipe(res);
  };
}

function loadPresetsAllowlist(rootDir) {
  const presetsPath = path.join(rootDir, "src/data/workshop-presets.json");
  const byFilename = new Map();
  if (!fs.existsSync(presetsPath)) return byFilename;
  const parsed = JSON.parse(fs.readFileSync(presetsPath, "utf8"));
  for (const entry of Object.values(parsed?.presets ?? {})) {
    if (entry && typeof entry.filename === "string" && typeof entry.html === "string") {
      byFilename.set(entry.filename, entry);
    }
  }
  return byFilename;
}

function createPresetsMiddleware() {
  const rootDir = process.cwd();
  return (req, res, next) => {
    const rawUrl = req.url ?? "";
    let pathname = "";
    try {
      pathname = new URL(rawUrl, "http://localhost").pathname;
    } catch {
      res.writeHead(400, SECURITY_HEADERS);
      res.end("Bad Request");
      return;
    }

    if (!pathname.startsWith(PRESETS_PREFIX)) {
      next();
      return;
    }

    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, {
        ...SECURITY_HEADERS,
        Allow: "GET, HEAD",
      });
      res.end("Method Not Allowed");
      return;
    }

    let filename = "";
    try {
      filename = decodeURIComponent(pathname.slice(PRESETS_PREFIX.length));
    } catch {
      res.writeHead(400, SECURITY_HEADERS);
      res.end("Malformed path encoding");
      return;
    }

    if (!/^[A-Za-z0-9_.-]+\.html$/.test(filename) || filename.includes("..")) {
      res.writeHead(404, SECURITY_HEADERS);
      res.end("Not Found");
      return;
    }

    const allowlist = loadPresetsAllowlist(rootDir);
    const preset = allowlist.get(filename);
    if (!preset) {
      res.writeHead(404, SECURITY_HEADERS);
      res.end("Not Found");
      return;
    }

    const bodyBuf = Buffer.from(preset.html, "utf8");
    res.writeHead(200, {
      ...SECURITY_HEADERS,
      "Content-Type": "text/html; charset=utf-8",
      "Content-Disposition": `attachment; filename="${preset.filename}"`,
      "Content-Length": String(bodyBuf.byteLength),
      "Cache-Control": "no-cache",
    });
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    res.end(bodyBuf);
  };
}

function sg2VaultMediaPlugin() {
  return {
    name: "sg2-vault-media-dev-stream",
    configureServer(server) {
      server.middlewares.use(createVaultMediaMiddleware());
      server.middlewares.use(createPresetsMiddleware());
    },
    configurePreviewServer(server) {
      server.middlewares.use(createVaultMediaMiddleware());
      server.middlewares.use(createPresetsMiddleware());
    },
  };
}

export default defineConfig({
  site: "https://sg2.fluffycheese.co.uk",
  output: "static",
  trailingSlash: "always",
  vite: {
    plugins: [sg2VaultMediaPlugin()],
  },
});
