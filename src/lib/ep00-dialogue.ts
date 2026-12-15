import fs from "node:fs";
import path from "node:path";
import staticBundleJson from "../data/ep00-dialogue-bundle.json";
import { buildOfflineSvgDataUri, loadMergedAssetLock, resolveVaultAsset } from "./vault";

export type PortraitGaze = "left" | "right";

export interface ZoneBackdropSpec {
  backdropId: string;
  backdropFlip: boolean;
}

export interface VoiceProfileSpec {
  id: string;
  characterName: string;
  unitId: string;
  role: string;
  castingTier?: string;
  cultureVoiceId?: string;
  ageRange?: string;
  gender?: string;
  timbre?: string;
  accent?: string;
  cadence?: string;
  deliveryTraits?: string[];
  persona?: string;
  defaultTone?: string;
}

export interface DialogueLineSpec {
  id: string;
  voiceProfile: string;
  speakerName: string;
  text: string;
  toneInstruction: string;
  ttsCacheKey: string;
  audioEffect?: string;
  pacingMode?: string;
  backdropId?: string;
  backdropFlip?: boolean;
  curatedAudioSha256?: string;
}

export interface DialogueChoiceSpec {
  id: string;
  label: string;
  lane?: string;
  nextNodeId: string;
}

export interface DialogueNodeSpec {
  id: string;
  sceneId: string;
  zoneId: string;
  triggerId?: string;
  kind: string;
  speaker: string;
  portraitId: string;
  backdropId?: string;
  backdropFlip?: boolean;
  isTerminal?: boolean;
  commitsSeasonDossier?: boolean;
  lines: DialogueLineSpec[];
  choices: DialogueChoiceSpec[];
}

export interface Ep00DialogueManifest {
  schemaVersion: string;
  episodeId: string;
  title: string;
  canonAnchor: string;
  destination: string;
  protagonistUnitId: string;
  modVerificationStatus: string;
  workshopDependencies: {
    seasonCore: string[];
    episodeAddon: string[];
  };
  commitTrigger: string;
  voiceProfiles: Record<string, VoiceProfileSpec>;
  spatialEntities: {
    units: string[];
    zones: string[];
    triggers: string[];
  };
  worldStateFlags: Record<string, unknown>;
  recapSelector: {
    episodeId: string;
    title: string;
    summary: string;
    questions: unknown[];
  };
  dialogueGraph: {
    entryNodeId: string;
    nodes: Record<string, DialogueNodeSpec>;
  };
}

export interface Ep00DialogueBundle {
  episodeId: string;
  manifest: Ep00DialogueManifest;
  gazeMap: Record<string, PortraitGaze>;
  defaultListenerBackdrops: Record<
    string,
    {
      portraitId: string;
      backdropId: string;
      backdropFlip: boolean;
    }
  >;
  soundFiles: Record<string, string | null>;
  soundHydrated: Record<string, boolean>;
  lineDurations: Record<string, number>;
  vaultUrls: Record<string, string>;
}

export const RIGHT_GAZING_PORTRAITS: ReadonlySet<string> = new Set([
  "portrait_hammond",
  "portrait_boone",
  "portrait_hale",
  "portrait_fraiser",
  "portrait_baken",
  "portrait_kasuf",
]);

export const LEFT_GAZING_PORTRAITS: ReadonlySet<string> = new Set([
  "portrait_mercer",
  "portrait_sterling",
  "portrait_talia",
]);

export const CANONICAL_EP00_PORTRAITS: readonly string[] = [
  "portrait_mercer",
  "portrait_sterling",
  "portrait_hale",
  "portrait_boone",
  "portrait_talia",
  "portrait_hammond",
  "portrait_fraiser",
];

export const DEFAULT_PROTAGONIST_ZONE_BACKDROPS: Record<string, ZoneBackdropSpec> = {
  zone_sgc_elevator: {
    backdropId: "backdrop_portrait_sgc_briefing_stairs",
    backdropFlip: false,
  },
  zone_sgc_armory: {
    backdropId: "backdrop_portrait_sgc_armory_a",
    backdropFlip: true,
  },
  zone_sgc_controlroom: {
    backdropId: "backdrop_portrait_sgc_controlroom_idle",
    backdropFlip: false,
  },
  zone_sgc_malpbay: {
    backdropId: "backdrop_portrait_sgc_malpbay",
    backdropFlip: true,
  },
  zone_sgc_infirmary: {
    backdropId: "backdrop_portrait_sgc_infirmary_a",
    backdropFlip: true,
  },
  zone_sgc_briefing: {
    backdropId: "backdrop_portrait_sgc_briefing_window",
    backdropFlip: false,
  },
};

/**
 * Resolves the natural eye-line direction of a portrait cutout.
 * Right-gazing portraits belong on the Left Pane; left-gazing portraits belong on the Right Pane.
 */
export function resolvePortraitGaze(portraitId: string): PortraitGaze {
  if (RIGHT_GAZING_PORTRAITS.has(portraitId) || portraitId.endsWith("_right")) {
    return "right";
  }
  if (LEFT_GAZING_PORTRAITS.has(portraitId) || portraitId.endsWith("_left")) {
    return "left";
  }
  return "left";
}

/**
 * Pure-Node RIFF/WAVE PCM duration probe in seconds (rounded to 2 decimal places).
 * Returns 0 for invalid buffers or missing fmt/data chunks.
 */
export function probeWavDurationSec(buf: Buffer): number {
  if (
    !Buffer.isBuffer(buf) ||
    buf.length < 44 ||
    buf.subarray(0, 4).toString("ascii") !== "RIFF" ||
    buf.subarray(8, 12).toString("ascii") !== "WAVE"
  ) {
    return 0;
  }

  let byteRate = 0;
  let dataSize = 0;
  let offset = 12;

  while (offset + 8 <= buf.length) {
    const chunkId = buf.subarray(offset, offset + 4).toString("ascii");
    const chunkSize = buf.readUInt32LE(offset + 4);
    if (chunkId === "fmt " && offset + 24 <= buf.length) {
      byteRate = buf.readUInt32LE(offset + 16);
    } else if (chunkId === "data") {
      dataSize = chunkSize === 0xffffffff ? Math.max(0, buf.length - (offset + 8)) : chunkSize;
      break;
    }
    if (chunkSize === 0xffffffff) {
      break;
    }
    offset += 8 + chunkSize + (chunkSize % 2);
  }

  if (byteRate <= 0 || dataSize <= 0) {
    return 0;
  }
  return Math.round((dataSize / byteRate) * 100) / 100;
}

function stripManifestAssetLock(raw: Record<string, unknown>): Ep00DialogueManifest {
  const { assetLock: _ignored, ...rest } = raw;
  return rest as unknown as Ep00DialogueManifest;
}

function resolveProtagonistPortraitId(manifest: Ep00DialogueManifest): string {
  const protagonistUnitId = manifest.protagonistUnitId ?? "sg2_mercer";
  const protagonistVp = Object.values(manifest.voiceProfiles).find(
    (vp) => vp.unitId === protagonistUnitId,
  );
  if (protagonistVp) {
    for (const node of Object.values(manifest.dialogueGraph.nodes)) {
      if (node.speaker === protagonistVp.id && node.portraitId) {
        return node.portraitId;
      }
    }
  }
  const suffix = protagonistUnitId.includes("_")
    ? (protagonistUnitId.split("_").pop() ?? protagonistUnitId)
    : protagonistUnitId;
  return `portrait_${suffix}`;
}

function findVaultWavBuffer(rootDir: string, r2Key: string): Buffer | null {
  const candidateDirs = [
    path.resolve(rootDir, ".sg2-vault"),
    path.resolve(rootDir, "../arma3-sg2-story/.sg2-vault"),
  ];
  for (const baseDir of candidateDirs) {
    const absTarget = path.resolve(baseDir, r2Key);
    const rel = path.relative(baseDir, absTarget);
    if (!rel || rel.startsWith("..") || path.isAbsolute(rel)) continue;
    if (fs.existsSync(absTarget) && fs.statSync(absTarget).isFile()) {
      return fs.readFileSync(absTarget);
    }
  }
  return null;
}

function loadSpoilerCleanManifest(rootDir: string): Ep00DialogueManifest {
  const upstreamPath = path.resolve(
    rootDir,
    "../arma3-sg2-story/dist/episodes/ep00-manifest.json",
  );
  if (fs.existsSync(upstreamPath) && fs.statSync(upstreamPath).isFile()) {
    const raw = JSON.parse(fs.readFileSync(upstreamPath, "utf8")) as Record<string, unknown>;
    return stripManifestAssetLock(raw);
  }
  const fallback = staticBundleJson as unknown as Ep00DialogueBundle;
  return stripManifestAssetLock(fallback.manifest as unknown as Record<string, unknown>);
}

/**
 * Builds the spoiler-clean ep00 dialogue bundle for ConversationEmbed.astro.
 * Uses ../arma3-sg2-story when available and falls back cleanly to static bundle data.
 */
export function getEp00DialogueBundle(rootDir = process.cwd()): Ep00DialogueBundle {
  const manifest = loadSpoilerCleanManifest(rootDir);
  const fallback = staticBundleJson as unknown as Ep00DialogueBundle;
  const lockMap = loadMergedAssetLock(rootDir);

  const portraitIds = new Set<string>(CANONICAL_EP00_PORTRAITS);
  const backdropIds = new Set<string>();

  for (const node of Object.values(manifest.dialogueGraph.nodes)) {
    if (node.portraitId) portraitIds.add(node.portraitId);
    if (node.backdropId) backdropIds.add(node.backdropId);
    for (const line of node.lines) {
      if (line.backdropId) backdropIds.add(line.backdropId);
    }
  }

  const protagonistPortraitId = resolveProtagonistPortraitId(manifest);
  portraitIds.add(protagonistPortraitId);

  const defaultListenerBackdrops: Ep00DialogueBundle["defaultListenerBackdrops"] = {};
  for (const zoneId of manifest.spatialEntities.zones) {
    const spec = DEFAULT_PROTAGONIST_ZONE_BACKDROPS[zoneId];
    if (spec?.backdropId) {
      backdropIds.add(spec.backdropId);
    }
    defaultListenerBackdrops[zoneId] = {
      portraitId: protagonistPortraitId,
      backdropId: spec?.backdropId ?? "",
      backdropFlip: spec?.backdropFlip ?? false,
    };
  }

  const gazeMap: Record<string, PortraitGaze> = {};
  for (const portraitId of [...portraitIds].sort()) {
    gazeMap[portraitId] = resolvePortraitGaze(portraitId);
  }

  const vaultUrls: Record<string, string> = {};
  const mediaKeysToResolve = [
    ...[...portraitIds].sort(),
    ...[...backdropIds].sort(),
    "intro_s01_sterling",
  ];

  for (const assetKey of mediaKeysToResolve) {
    const resolved = resolveVaultAsset(assetKey);
    if (resolved.hydrated) {
      vaultUrls[assetKey] = resolved.src;
    } else if (resolved.kind === "video_clip" && resolved.src) {
      vaultUrls[assetKey] = resolved.src;
    } else {
      vaultUrls[assetKey] = buildOfflineSvgDataUri(assetKey, "R2 VAULT OFFLINE");
    }
  }

  const shaToVoiceEntry = new Map<string, { assetKey: string; r2Key: string }>();
  for (const [assetKey, entry] of Object.entries(lockMap).sort(([a], [b]) => a.localeCompare(b))) {
    if (entry.kind === "voice_audio" && entry.sha256) {
      shaToVoiceEntry.set(entry.sha256, { assetKey, r2Key: entry.r2Key });
    }
  }

  const soundFiles: Record<string, string | null> = {};
  const soundHydrated: Record<string, boolean> = {};
  const lineDurations: Record<string, number> = {};

  for (const node of Object.values(manifest.dialogueGraph.nodes)) {
    for (const line of node.lines) {
      const matched = line.curatedAudioSha256
        ? shaToVoiceEntry.get(line.curatedAudioSha256)
        : undefined;

      if (matched) {
        const resolved = resolveVaultAsset(matched.assetKey);
        soundFiles[line.id] = `/vault-media/${matched.r2Key}`;
        soundHydrated[line.id] = resolved.hydrated;

        const wavBuf = findVaultWavBuffer(rootDir, matched.r2Key);
        const probedDur = wavBuf ? probeWavDurationSec(wavBuf) : 0;
        lineDurations[line.id] =
          probedDur > 0 ? probedDur : (fallback.lineDurations?.[line.id] ?? 0);
      } else {
        soundFiles[line.id] = null;
        soundHydrated[line.id] = false;
        lineDurations[line.id] = fallback.lineDurations?.[line.id] ?? 0;
      }
    }
  }

  return {
    episodeId: manifest.episodeId,
    manifest,
    gazeMap,
    defaultListenerBackdrops,
    soundFiles,
    soundHydrated,
    lineDurations,
    vaultUrls,
  };
}
