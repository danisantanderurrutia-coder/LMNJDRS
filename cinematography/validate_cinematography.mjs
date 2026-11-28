#!/usr/bin/env node
/**
 * Validador del Módulo Director de Fotografía & Maquetador v2.0.
 * Usa cinematographySolver.mjs (misma lógica que corre en el navegador).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as S from './cinematographySolver.mjs';
import * as HF from './higgsfieldAdapter.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const P = {
  catalog: path.join(__dirname, 'cinematography-catalog.json'),
  mockups: path.join(__dirname, 'sample-scene-mockups.json'),
  blueprint: process.env.BLUEPRINT ||
    '/Users/danielsantander/Documents/VirtualStudio3DEngine/blueprints/alina-sanctuary.blueprint.json'
};
const load = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const errors = [];
const warnings = [];
const assert = (c, m) => { if (!c) errors.push(m); };

const catalog = load(P.catalog);
const mockups = load(P.mockups);
const blueprint = load(P.blueprint);
const ix = S.indexCatalog(catalog);
const building = blueprint.building;

const spots = new Map();
for (const f of blueprint.floors) for (const s of f.spots) spots.set(s.id, s);
const anims = new Set(blueprint.character.animations);

// 1. Conteos y paridad 12/12
assert(catalog.directorStyles.length === 8, 'se esperaban 8 directores');
assert(catalog.shotTypes.length === 30, `se esperaban 30 tipos de toma (hay ${catalog.shotTypes.length})`);
assert(catalog.cameraMoves.length === 15, `se esperaban 15 movimientos (hay ${catalog.cameraMoves.length})`);
assert(catalog.lightingSchemes.length === 8, 'se esperaban 8 esquemas de luz');
assert(spots.size === 12, `blueprint con ${spots.size} spots (esperados 12)`);
assert(Object.keys(catalog.spotCinematographyMap).length === 12, 'mapa de spots != 12');

for (const [id, sp] of spots) {
  const m = catalog.spotCinematographyMap[id];
  assert(m, `falta spot ${id}`);
  if (!m) continue;
  assert(m.floor === sp.floor, `piso desajustado en ${id}`);
  m.recommendedDirectors.forEach((d) => assert(ix.directors.has(d), `${id}: director ${d} desconocido`));
  const a = m.defaultARollPreset;
  assert(ix.directors.has(a.directorStyleId) && ix.shotTypes.has(a.shotTypeId) &&
    ix.moves.has(a.cameraMoveId) && ix.lights.has(a.lightingSchemeId), `${id}: preset A-Roll con ids inválidos`);
  const li = ix.lights.get(a.lightingSchemeId);
  assert(li?.compatibleBaseModes.includes(m.recommendedBaseMode), `${id}: luz ${a.lightingSchemeId} incompatible con ${m.recommendedBaseMode}`);
  assert(m.defaultBRollPresets.length >= 2, `${id}: requiere 2 B-Roll`);
  m.defaultBRollPresets.forEach((b) => assert(ix.shotTypes.has(b.shotTypeId) && ix.moves.has(b.cameraMoveId), `${id}: B-Roll inválido`));
}
catalog.characterReference.allowedAnimations.forEach((a) => assert(anims.has(a), `animación ${a} ausente en blueprint`));
for (const d of catalog.directorStyles) {
  assert(ix.lights.has(d.defaultLightingSchemeId), `${d.id}: luz por defecto inválida`);
  d.preferredShotTypes.forEach((s) => assert(ix.shotTypes.has(s), `${d.id}: toma ${s} inválida`));
  d.preferredMoves.forEach((m) => assert(ix.moves.has(m), `${d.id}: movimiento ${m} inválido`));
}
catalog.cameraMoves.forEach((m) => {
  assert(m.arcDegrees <= 25, `${m.id}: arco ${m.arcDegrees}° > 25°`);
  assert(m.maxDurationSec <= 4, `${m.id}: > 4s`);
  assert(m.recommendedMotionStrength <= 3.5, `${m.id}: motion > 3.5`);
});

// 2. Escenas de ejemplo: auditoría + solver
const rows = [];
for (const scene of mockups.storyboard) {
  const aud = S.auditScene(scene, catalog);
  aud.issues.forEach((i) => errors.push(`${scene.sceneId}: ${i}`));
  let sample = null;
  for (const shot of scene.shots) {
    const spot = spots.get(shot.spotId);
    assert(spot, `${shot.shotId}: spot desconocido`);
    assert(anims.has(shot.animation), `${shot.shotId}: animación inválida`);
    if (!spot) continue;
    const r = S.solveShot({ shot, spot, catalog, building, aspectRatio: scene.aspectRatio, baseMode: scene.baseLightingMode });
    assert(r.boundsOk, `${shot.shotId}: fuera del volumen ${JSON.stringify(r.camera.startPos)} -> ${JSON.stringify(r.camera.endPos)}`);
    r.warnings.filter((w) => !/Wall Guard/.test(w)).forEach((w) => warnings.push(`${shot.shotId}: ${w}`));
    sample ||= r;
  }
  rows.push({ scene, aud, sample });
}

// 3. Regresión: los 12 spots con su preset A-Roll y B-Roll por defecto
let autoOk = 0;
for (const [id, spot] of spots) {
  const meta = catalog.spotCinematographyMap[id];
  const shots = [
    S.defaultShotFor(id, 'A-Roll', 0, catalog),
    S.defaultShotFor(id, 'B-Roll', 0, catalog),
    S.defaultShotFor(id, 'B-Roll', 1, catalog)
  ];
  for (const sh of shots) {
    const r = S.solveShot({ shot: sh, spot, catalog, building, baseMode: meta.recommendedBaseMode });
    const label = `${id}/${sh.shotRole}${sh.brollIndex ?? ''}`;
    assert(r.boundsOk, `auto ${label}: fuera del volumen`);
    assert(r.zeroWaste.ok, `auto ${label}: Zero-Waste ${r.zeroWaste.issues.join('; ')}`);
    assert(r.camera.verticalFovDeg > 5 && r.camera.verticalFovDeg < 110, `auto ${label}: FOV absurdo`);
    assert(r.dof.startFocusDistM > 0.2 && r.dof.endFocusDistM > 0.2, `auto ${label}: foco absurdo`);
    assert(r.prompts.flux.includes('--ar 9:16') && !/50mm.*85mm.*50mm/.test(r.prompts.flux), `auto ${label}: prompt inconsistente`);
    const hf = HF.buildHiggsfieldManifest({ shot: sh, spot, payload: r, catalog, sceneId: 'test_auto' });
    assert(!hf.structuredPrompt.compiled.includes('--motion') && !hf.structuredPrompt.compiled.includes('--ar'),
      `auto ${label}: Higgsfield structuredPrompt contiene flags basura`);
    assert(Boolean(hf.higgsfieldCinemaStudio.cameraProfile && hf.higgsfieldCinemaStudio.lensProfile),
      `auto ${label}: falta mapeo de cámara/lente Higgsfield`);
    if (sh.mirrorShot || sh.focusMode === 'rack_prop_to_iris') {
      assert(hf.keyframeStrategy.mode === 'START_END', `auto ${label}: caso crítico debe usar START_END`);
      assert(hf.higgsfieldCinemaStudio.antiDuplicationLock === true, `auto ${label}: falta antiDuplicationLock`);
    }
    if (sh.cameraMoveId === 'handheld_walking_lubezki') {
      assert(hf.keyframeStrategy.mode === 'START_ONLY' && hf.keyframeStrategy.overscanHandheldPost?.enabled,
        `auto ${label}: handheld walking debe usar START_ONLY + overscan 1.7Hz`);
    }
    autoOk++;
  }
}

// 4. Regresión del espejo: cámara a espaldas de Alina y espejo dentro del encuadre
{
  const vanity = spots.get('vanity');
  const sh = mockups.storyboard[1].shots[0];
  const r = S.solveShot({ shot: sh, spot: vanity, catalog, building, baseMode: 'night' });
  const mc = catalog.spotCinematographyMap.vanity.specialFlags.mirrorCenter;
  const mirror = { x: mc.x, y: vanity.floor * building.floorHeight + mc.yOffset, z: mc.z };
  const alina = vanity.alinaPos;
  const cam = r.camera.startPos;
  const toMirror = S.norm({ x: mirror.x - alina.x, y: 0, z: mirror.z - alina.z });
  const camSide = S.norm({ x: cam.x - alina.x, y: 0, z: cam.z - alina.z });
  assert(S.dot ? true : (toMirror.x * camSide.x + toMirror.z * camSide.z) < -0.5, 'OTS espejo: la cámara no está a espaldas de Alina');
  const fwd = S.norm(S.sub(r.camera.startTarget, cam));
  const toM = S.norm(S.sub(mirror, cam));
  const dotv = fwd.x * toM.x + fwd.y * toM.y + fwd.z * toM.z;
  const angle = Math.acos(Math.min(1, Math.max(-1, dotv))) / S.DEG;
  assert(angle < r.camera.verticalFovDeg / 2, `OTS espejo: espejo fuera de cuadro (${angle.toFixed(1)}° > ${(r.camera.verticalFovDeg / 2).toFixed(1)}°)`);
  console.log(`[espejo] cámara=(${cam.x},${cam.y},${cam.z}) | ángulo espejo/eje=${angle.toFixed(1)}° < semiFOV ${(r.camera.verticalFovDeg / 2).toFixed(1)}° | alinaRotY→espejo=${r.alinaRotY}`);
}

// Salida
console.log('=== VALIDACIÓN MÓDULO DIRECTOR v2.2 ===');
console.log(`directores ${catalog.directorStyles.length}/8 · tomas ${catalog.shotTypes.length}/30 · movimientos ${catalog.cameraMoves.length}/15 · luces ${catalog.lightingSchemes.length}/8 · spots ${spots.size}/12`);
for (const { scene, aud, sample } of rows) {
  const s = sample;
  console.log(`${aud.ok ? '[PASS]' : '[FAIL]'} ${scene.sceneId} | ${scene.shots.length} planos (${aud.aRoll}A:${aud.bRoll}B, ${aud.totalSec}s) | ${s.shotId}: vFOV=${s.camera.verticalFovDeg}° start=(${s.camera.startPos.x},${s.camera.startPos.y},${s.camera.startPos.z}) foco=${s.dof.startFocusDistM}→${s.dof.endFocusDistM}m`);
}
console.log(`presets por defecto resueltos: ${autoOk}/36 (12 spots × [A, B0, B1])`);
warnings.forEach((w) => console.log(`  ⚠ ${w}`));
if (errors.length) {
  console.error('\nERRORES:'); errors.forEach((e) => console.error('  ✖ ' + e)); process.exit(1);
}
console.log('✅ 0 errores');
