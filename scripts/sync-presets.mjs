/**
 * Clean-Room Arma 3 Launcher (.html) Preset Sync.
 * Replicates ../arma3-sg2-mod/src/compiler/workshop/preset-html.ts byte-for-byte
 * from read-only upstream Workshop channel & catalog configs into src/data/workshop-presets.json.
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const VALID_WORKSHOP_ID_RE = /^[1-9]\d*$/;
const CHANNELS_ORDER = ['playtest', 'public'];
const DEFAULT_BUNDLE_REL_PATH = path.join('src', 'data', 'workshop-presets.json');

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function generateArmaLauncherPresetHtml(options) {
  const presetName = String(options?.presetName ?? '').trim();
  if (!presetName) {
    throw new Error('Arma Launcher presetName must be a non-empty string');
  }
  const mods = options?.mods;
  if (!Array.isArray(mods) || mods.length === 0) {
    throw new Error('Arma Launcher preset must include at least one mod entry');
  }

  const rows = mods.map((mod) => {
    const id = String(mod.workshopId).trim();
    if (!VALID_WORKSHOP_ID_RE.test(id)) {
      throw new Error(
        `Invalid Steam Workshop ID "${mod.workshopId}" for preset mod "${mod.displayName}" (expected positive numeric ID)`,
      );
    }
    const url = `https://steamcommunity.com/sharedfiles/filedetails/?id=${id}`;
    return [
      '        <tr data-type="ModContainer">',
      `          <td data-type="DisplayName">${escapeHtml(mod.displayName)}</td>`,
      '          <td><span class="from-steam">Steam</span></td>',
      `          <td><a href="${url}" data-type="Link">${url}</a></td>`,
      '        </tr>',
    ].join('\n');
  });

  const escapedPresetName = escapeHtml(presetName);
  return [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<html>',
    '  <head>',
    '    <meta name="arma:Type" content="preset" />',
    `    <meta name="arma:PresetName" content="${escapedPresetName}" />`,
    '    <meta name="generator" content="arma3-sg2-mod package:workshop" />',
    `    <title>Arma 3 Preset: ${escapedPresetName}</title>`,
    '    <style>',
    '      body { font-family: sans-serif; background: #14191f; color: #e6edf3; padding: 20px; }',
    '      h1 { font-size: 20px; margin-bottom: 12px; }',
    '      table { border-collapse: collapse; width: 100%; max-width: 960px; }',
    '      th, td { border: 1px solid #303a46; padding: 8px 10px; text-align: left; }',
    '      a { color: #58a6ff; }',
    '      .from-steam { color: #7ee787; font-weight: 600; }',
    '    </style>',
    '  </head>',
    '  <body>',
    `    <h1>Arma 3 Preset: <strong>${escapedPresetName}</strong></h1>`,
    '    <div class="mod-list">',
    '      <table>',
    '        <thead>',
    '          <tr><th>Display Name</th><th>Source</th><th>Steam Workshop Link</th></tr>',
    '        </thead>',
    '        <tbody>',
    ...rows,
    '        </tbody>',
    '      </table>',
    '    </div>',
    '  </body>',
    '</html>',
    '',
  ].join('\n');
}

function formatEpisodeCode(epId) {
  return 'Ep' + String(epId).replace(/^ep/i, '').padStart(2, '0');
}

function writeFileAtomic(targetPath, data) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const suffix = `${process.pid}-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
  const tempPath = `${targetPath}.tmp-${suffix}`;
  try {
    fs.writeFileSync(tempPath, data, 'utf8');
    fs.renameSync(tempPath, targetPath);
  } catch (err) {
    if (fs.existsSync(tempPath)) {
      fs.rmSync(tempPath, { force: true });
    }
    throw err;
  }
}

export function buildWorkshopPresetsBundle(options = {}) {
  const rootDir = options.rootDir ?? process.cwd();
  const modRepoDir = options.modRepoDir
    ? path.resolve(rootDir, options.modRepoDir)
    : path.resolve(rootDir, '../arma3-sg2-mod');

  const channelsPath = path.join(modRepoDir, 'docs', 'workshop-channels.json');
  const catalogPath = path.join(modRepoDir, 'docs', 'mod-catalog.json');

  const channelsDoc = JSON.parse(fs.readFileSync(channelsPath, 'utf8'));
  const catalogDoc = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  const catalogMods = Array.isArray(catalogDoc?.mods) ? catalogDoc.mods : [];

  const verifiedSeasonCoreMods = [];
  for (const mod of catalogMods) {
    if (mod?.modpackTier === 'season_core' && mod?.status === 'verified') {
      const workshopId = String(mod.workshopId ?? '').trim();
      if (VALID_WORKSHOP_ID_RE.test(workshopId) && typeof mod.title === 'string') {
        verifiedSeasonCoreMods.push({
          displayName: mod.title,
          workshopId,
        });
      }
    }
  }

  function getVerifiedAddons(epId) {
    const addons = [];
    for (const mod of catalogMods) {
      if (
        mod?.modpackTier === 'episode_addon' &&
        mod?.status === 'verified' &&
        Array.isArray(mod.targetEpisodes) &&
        mod.targetEpisodes.includes(epId)
      ) {
        const workshopId = String(mod.workshopId ?? '').trim();
        if (VALID_WORKSHOP_ID_RE.test(workshopId) && typeof mod.title === 'string') {
          addons.push({
            displayName: mod.title,
            workshopId,
          });
        }
      }
    }
    return addons;
  }

  const rawPresets = {};

  for (const channel of CHANNELS_ORDER) {
    const channelCfg = channelsDoc?.channels?.[channel];
    const coreId = String(channelCfg?.core?.publishedId ?? '').trim();
    if (!VALID_WORKSHOP_ID_RE.test(coreId) || typeof channelCfg?.core?.displayName !== 'string') {
      continue;
    }

    const channelLabel = channel === 'playtest' ? 'Playtest' : 'Public';
    const coreDisplayName = channelCfg.core.displayName;
    const coreModEntry = { displayName: coreDisplayName, workshopId: coreId };

    for (const epId of channelCfg.core.bundledEpisodes ?? []) {
      const epCode = formatEpisodeCode(epId);
      const filename = `SG2_${epCode}_${channelLabel}.html`;
      const presetName = `Stargate SG-2 ${epCode} (${channelLabel})`;
      const verifiedAddons = getVerifiedAddons(epId);
      const mods = [coreModEntry, ...verifiedSeasonCoreMods, ...verifiedAddons];
      const html = generateArmaLauncherPresetHtml({ presetName, mods });

      rawPresets[filename] = {
        filename,
        episodeId: epId,
        channel,
        channelLabel,
        presetName,
        coreDisplayName,
        corePublishedId: coreId,
        modCount: mods.length,
        seasonCoreDepCount: verifiedSeasonCoreMods.length,
        episodeAddonCount: verifiedAddons.length,
        html,
      };
    }

    for (const [epId, epCfg] of Object.entries(channelCfg.episodes ?? {})) {
      const epPublishedId = String(epCfg?.publishedId ?? '').trim();
      if (
        !epCfg ||
        !VALID_WORKSHOP_ID_RE.test(epPublishedId) ||
        typeof epCfg.displayName !== 'string'
      ) {
        continue;
      }

      const epCode = formatEpisodeCode(epId);
      const filename = `SG2_${epCode}_${channelLabel}.html`;
      const presetName = `Stargate SG-2 ${epCode} (${channelLabel})`;
      const verifiedAddons = getVerifiedAddons(epId);
      const mods = [
        coreModEntry,
        { displayName: epCfg.displayName, workshopId: epPublishedId },
        ...verifiedSeasonCoreMods,
        ...verifiedAddons,
      ];
      const html = generateArmaLauncherPresetHtml({ presetName, mods });

      rawPresets[filename] = {
        filename,
        episodeId: epId,
        channel,
        channelLabel,
        presetName,
        coreDisplayName,
        corePublishedId: coreId,
        modCount: mods.length,
        seasonCoreDepCount: verifiedSeasonCoreMods.length,
        episodeAddonCount: verifiedAddons.length,
        html,
      };
    }
  }

  const presets = {};
  for (const key of Object.keys(rawPresets).sort((a, b) => a.localeCompare(b))) {
    presets[key] = rawPresets[key];
  }

  return {
    schemaVersion: '1.0.0',
    presets,
  };
}

export function syncWorkshopPresets(options = {}) {
  const rootDir = options.rootDir ?? process.cwd();
  const modRepoDir = options.modRepoDir
    ? path.resolve(rootDir, options.modRepoDir)
    : path.resolve(rootDir, '../arma3-sg2-mod');

  const channelsPath = path.join(modRepoDir, 'docs', 'workshop-channels.json');
  const catalogPath = path.join(modRepoDir, 'docs', 'mod-catalog.json');
  const outPath = path.join(rootDir, DEFAULT_BUNDLE_REL_PATH);

  if (fs.existsSync(channelsPath) && fs.existsSync(catalogPath)) {
    const bundle = buildWorkshopPresetsBundle({ rootDir, modRepoDir });
    const serialized = `${JSON.stringify(bundle, null, 2)}\n`;
    const count = Object.keys(bundle.presets).length;

    if (fs.existsSync(outPath) && fs.readFileSync(outPath, 'utf8') === serialized) {
      return {
        outPath,
        count,
        updated: false,
        source: 'upstream',
      };
    }

    writeFileAtomic(outPath, serialized);
    return {
      outPath,
      count,
      updated: true,
      source: 'upstream',
    };
  }

  if (fs.existsSync(outPath) && fs.statSync(outPath).isFile()) {
    const existing = JSON.parse(fs.readFileSync(outPath, 'utf8'));
    const count = Object.keys(existing?.presets ?? {}).length;
    return {
      outPath,
      count,
      updated: false,
      source: 'fallback',
    };
  }

  throw new Error(
    `Cannot sync Workshop presets: upstream files missing at "${channelsPath}" / "${catalogPath}" and committed fallback "${outPath}" does not exist.`,
  );
}

const isMainEntry =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href;

if (isMainEntry) {
  try {
    const res = syncWorkshopPresets();
    const state =
      res.source === 'fallback'
        ? 'using committed fallback'
        : res.updated
          ? 'updated'
          : 'up-to-date';
    console.log(`[presets:sync] ${res.count} preset(s) (${state}) -> src/data/workshop-presets.json`);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[presets:sync] ERROR: ${message}`);
    process.exit(1);
  }
}
