import lockFile from "../portal-asset-lock.json";
import presetBundle from "./data/workshop-presets.json";

interface LockEntry {
  sha256: string;
  kind: string;
  r2Key: string;
  mimeType: string;
}

interface PresetEntry {
  filename: string;
  episodeId: string;
  channel: string;
  channelLabel: string;
  presetName: string;
  coreDisplayName: string;
  corePublishedId: string;
  modCount: number;
  seasonCoreDepCount: number;
  episodeAddonCount: number;
  html: string;
}

interface WorkerR2Range {
  offset: number;
  length: number;
}

interface WorkerR2Object {
  size: number;
  httpEtag: string;
}

interface WorkerR2ObjectBody extends WorkerR2Object {
  body: ReadableStream<Uint8Array>;
}

interface WorkerR2Bucket {
  head(key: string): Promise<WorkerR2Object | null>;
  get(key: string, options?: { range?: WorkerR2Range }): Promise<WorkerR2ObjectBody | null>;
}

interface WorkerAssetsFetcher {
  fetch(request: Request): Promise<Response>;
}

export interface Env {
  ASSETS: WorkerAssetsFetcher;
  MEDIA_VAULT: WorkerR2Bucket;
}

const VAULT_MEDIA_PREFIX = "/vault-media/";
const PRESETS_PREFIX = "/presets/";

const SECURITY_HEADERS: Record<string, string> = {
  "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet, noimageindex, notranslate",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "Cross-Origin-Resource-Policy": "same-origin",
};

const ALLOWLIST = new Map<string, LockEntry>();
const rawAssetLock = (lockFile as { assetLock?: Record<string, LockEntry> })?.assetLock ?? {};
for (const entry of Object.values(rawAssetLock)) {
  if (entry && typeof entry.r2Key === "string" && typeof entry.mimeType === "string") {
    ALLOWLIST.set(entry.r2Key, entry);
  }
}

const PRESET_ALLOWLIST = new Map<string, PresetEntry>();
const rawPresets = (presetBundle as { presets?: Record<string, PresetEntry> })?.presets ?? {};
for (const entry of Object.values(rawPresets)) {
  if (entry && typeof entry.filename === "string" && typeof entry.html === "string") {
    PRESET_ALLOWLIST.set(entry.filename, entry);
  }
}

function isSafeRelativeKey(r2Key: string): boolean {
  if (!r2Key || r2Key.startsWith("/") || r2Key.includes("\\") || r2Key.includes("\0")) {
    return false;
  }
  const segments = r2Key.split("/");
  return !segments.some((seg) => seg.length === 0 || seg === "." || seg === "..");
}

function parseByteRange(rangeHeader: string, totalSize: number): { start: number; end: number } | null {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
  if (!match) return null;
  const [, rawStart, rawEnd] = match;
  if (rawStart === "" && rawEnd === "") return null;

  let start: number;
  let end: number;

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

function handlePresetRequest(request: Request, url: URL): Response {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method Not Allowed", {
      status: 405,
      headers: {
        ...SECURITY_HEADERS,
        Allow: "GET, HEAD",
      },
    });
  }

  let filename = "";
  try {
    filename = decodeURIComponent(url.pathname.slice(PRESETS_PREFIX.length));
  } catch {
    return new Response("Bad Request", {
      status: 400,
      headers: SECURITY_HEADERS,
    });
  }

  if (!/^[A-Za-z0-9_.-]+\.html$/.test(filename) || filename.includes("..")) {
    return new Response("Not Found", {
      status: 404,
      headers: SECURITY_HEADERS,
    });
  }

  const preset = PRESET_ALLOWLIST.get(filename);
  if (!preset) {
    return new Response("Not Found", {
      status: 404,
      headers: SECURITY_HEADERS,
    });
  }

  const byteLength = new TextEncoder().encode(preset.html).byteLength;
  return new Response(request.method === "HEAD" ? null : preset.html, {
    status: 200,
    headers: {
      ...SECURITY_HEADERS,
      "Content-Type": "text/html; charset=utf-8",
      "Content-Disposition": `attachment; filename="${preset.filename}"`,
      "Content-Length": String(byteLength),
      "Cache-Control": "no-cache",
    },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith(PRESETS_PREFIX)) {
      return handlePresetRequest(request, url);
    }
    if (!url.pathname.startsWith(VAULT_MEDIA_PREFIX)) {
      return env.ASSETS.fetch(request);
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", {
        status: 405,
        headers: {
          ...SECURITY_HEADERS,
          Allow: "GET, HEAD",
        },
      });
    }

    let r2Key = "";
    try {
      r2Key = decodeURIComponent(url.pathname.slice(VAULT_MEDIA_PREFIX.length));
    } catch {
      return new Response("Bad Request", {
        status: 400,
        headers: SECURITY_HEADERS,
      });
    }

    if (!isSafeRelativeKey(r2Key)) {
      return new Response("Not Found", {
        status: 404,
        headers: SECURITY_HEADERS,
      });
    }

    const entry = ALLOWLIST.get(r2Key);
    if (!entry) {
      return new Response("Not Found", {
        status: 404,
        headers: SECURITY_HEADERS,
      });
    }

    if (request.method === "HEAD") {
      const headObj = await env.MEDIA_VAULT.head(entry.r2Key);
      if (!headObj) {
        return new Response("Not Found", {
          status: 404,
          headers: SECURITY_HEADERS,
        });
      }
      return new Response(null, {
        status: 200,
        headers: {
          ...SECURITY_HEADERS,
          "Content-Type": entry.mimeType,
          "Content-Length": String(headObj.size),
          "Accept-Ranges": "bytes",
          ETag: headObj.httpEtag,
          "Cache-Control": "public, max-age=86400",
        },
      });
    }

    const rangeHeader = request.headers.get("Range");
    if (rangeHeader) {
      const headObj = await env.MEDIA_VAULT.head(entry.r2Key);
      if (!headObj) {
        return new Response("Not Found", {
          status: 404,
          headers: SECURITY_HEADERS,
        });
      }

      const parsed = parseByteRange(rangeHeader, headObj.size);
      if (!parsed) {
        return new Response(null, {
          status: 416,
          headers: {
            ...SECURITY_HEADERS,
            "Content-Range": `bytes */${headObj.size}`,
          },
        });
      }

      const { start, end } = parsed;
      const length = end - start + 1;
      const rangedObj = await env.MEDIA_VAULT.get(entry.r2Key, {
        range: { offset: start, length },
      });

      if (!rangedObj || !rangedObj.body) {
        return new Response("Not Found", {
          status: 404,
          headers: SECURITY_HEADERS,
        });
      }

      return new Response(rangedObj.body, {
        status: 206,
        headers: {
          ...SECURITY_HEADERS,
          "Content-Type": entry.mimeType,
          "Content-Length": String(length),
          "Content-Range": `bytes ${start}-${end}/${headObj.size}`,
          "Accept-Ranges": "bytes",
          ETag: rangedObj.httpEtag,
          "Cache-Control": "public, max-age=86400",
        },
      });
    }

    const fullObj = await env.MEDIA_VAULT.get(entry.r2Key);
    if (!fullObj || !fullObj.body) {
      return new Response("Not Found", {
        status: 404,
        headers: SECURITY_HEADERS,
      });
    }

    return new Response(fullObj.body, {
      status: 200,
      headers: {
        ...SECURITY_HEADERS,
        "Content-Type": entry.mimeType,
        "Content-Length": String(fullObj.size),
        "Accept-Ranges": "bytes",
        ETag: fullObj.httpEtag,
        "Cache-Control": "public, max-age=86400",
      },
    });
  },
};
