#!/usr/bin/env node
/**
 * CLI de exportación determinista de Manifiestos Higgsfield Cinema Studio 4.0 + Render-to-Real ComfyUI
 * Uso:
 *   node export_higgsfield_cli.mjs                    # Exporta manifiestos de sample-scene-mockups.json
 *   node export_higgsfield_cli.mjs --spot vanity      # Imprime el manifiesto completo del spot indicado
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as S from './cinematographySolver.mjs';
import * as HF from './higgsfieldAdapter.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const catalog = JSON.parse(fs.readFileSync(path.join(__dirname, 'cinematography-catalog.json'), 'utf8'));
const mockups = JSON.parse(fs.readFileSync(path.join(__dirname, 'sample-scene-mockups.json'), 'utf8'));
const blueprintPath = process.env.BLUEPRINT || '/Users/danielsantander/Documents/VirtualStudio3DEngine/blueprints/alina-sanctuary.blueprint.json';
const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf8'));

const spots = new Map();
for (const f of blueprint.floors) for (const s of f.spots) spots.set(s.id, s);

const args = process.argv.slice(2);
const spotIdx = args.indexOf('--spot');

if (spotIdx >= 0 && args[spotIdx + 1]) {
  const spotId = args[spotIdx + 1];
  const spot = spots.get(spotId);
  if (!spot) {
    console.error(`Spot desconocido: ${spotId}`);
    process.exit(1);
  }
  const meta = catalog.spotCinematographyMap[spotId];
  const shot = S.defaultShotFor(spotId, 'A-Roll', 0, catalog);
  const payload = S.solveShot({
    shot,
    spot,
    catalog,
    building: blueprint.building,
    aspectRatio: '9:16',
    baseMode: meta.recommendedBaseMode
  });
  const manifest = HF.buildHiggsfieldManifest({ shot, spot, payload, catalog, sceneId: `cli_${spotId}` });
  console.log(JSON.stringify(manifest, null, 2));
  process.exit(0);
}

for (const scene of mockups.storyboard) {
  console.log(`\n=== ${scene.sceneId}: ${scene.title} ===`);
  for (const shot of scene.shots) {
    const spot = spots.get(shot.spotId);
    const payload = S.solveShot({
      shot,
      spot,
      catalog,
      building: blueprint.building,
      aspectRatio: scene.aspectRatio,
      baseMode: scene.baseLightingMode
    });
    const mf = HF.buildHiggsfieldManifest({ shot, spot, payload, catalog, sceneId: scene.sceneId });
    const hf = mf.higgsfieldCinemaStudio;
    console.log(
      `  • [${shot.shotRole}] ${shot.shotId} | ${mf.keyframeStrategy.mode} | ${hf.cameraLabel} + ${hf.lensLabel} (${hf.focalLength} ${hf.aperture}) | Move: ${hf.uiPresetLabel}`
    );
  }
}
