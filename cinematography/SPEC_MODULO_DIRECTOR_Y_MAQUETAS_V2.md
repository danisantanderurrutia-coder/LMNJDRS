# Especificación Técnica v2.0: Módulo Director de Fotografía & Maquetador de Escenas 3D-to-AI
**Proyecto:** Manejadores (`LMNJDRS / INCEL`) × `VirtualStudio3DEngine` (`Alina Studio OS`)  
**Versión de Contrato:** `2.0.0` (retrocompatible con Blueprint `1.0.0`)  
**Artefactos Asociados:**
- Schema v2.0: [`studio-blueprint-v2.schema.json`](./studio-blueprint-v2.schema.json)
- Catálogo Modular: [`cinematography-catalog.json`](./cinematography-catalog.json)
- Escenas Storyboard Ejemplo: [`sample-scene-mockups.json`](./sample-scene-mockups.json)
- Validador Automático: [`validate_cinematography.mjs`](./validate_cinematography.mjs)

---

## 1. Arquitectura Unificada de 4 Capas

El sistema conecta el espacio métrico 1:1 de **Alina OS - Espacio** (`VirtualStudio3DEngine`, 5 niveles de `4.90 m`, Motor A Three.js + Motor B Unity 6 URP WebGL) con el pipeline industrial de generación **3D-to-AI** de `LMNJDRS` sin duplicar coordenadas ni romper los lightmaps horneados.

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ CAPA 1 · ESPACIO & REALISMO BASE (Alina OS - Espacio / VirtualStudio3DEngine)│
│ • Edificio métrico 1:1 (26m × 16m × 4.9m/nivel, 12 spots, openSide: south)   │
│ • Salto 1+2: Baked GI (Lightmaps/Probes), HDRI 2K Poly Haven, PBR escaneados,│
│   SSAO DepthNormals, Bokeh DoF, Espejo Planar, Agua animada, molduras 4.9m   │
│ • Salto 3+4: Mobiliario esculpido GLB + Avatar 4 materiales (piel/ojos/pelo)  │
├──────────────────────────────────────────────────────────────────────────────┤
│ CAPA 2 · MÓDULO «DIRECTOR DE FOTOGRAFÍA» (CinematographySolver + LightRig)   │
│ • Opera en espacio relativo al personaje (alinaPos, alinaRotY, 1.72m)        │
│ • 8 Directores Reales · 11 Tipos de Toma · 8 Movimientos A→B · 8 Rigs Luz    │
│ • Óptica física real (sensor gate 35mm → vFOV + Bokeh DoF) + Wall Guard      │
├──────────────────────────────────────────────────────────────────────────────┤
│ CAPA 3 · MAQUETADOR MULTI-PLANO (Storyboard 1:2, Timeline Audio & Multipass) │
│ • Secuencias A-Roll + B-Roll con audio ElevenLabs (Alina-Hypno-v1)           │
│ • Exportación sincronizada: Beauty, Depth 16-bit, Normal, OpenPose2D, Mask   │
│ • Animatic .webm + Shot Bundle .zip + JSON listo para ComfyUI / DaVinci      │
├──────────────────────────────────────────────────────────────────────────────┤
│ CAPA 4 · PIPELINE INDUSTRIAL LMNJDRS (Zero-Waste & Prompt Engine)            │
│ • Guardrails automáticos en vivo (≤4.0s, ≤25° rotación, motion ≤3.5, 1:2)    │
│ • Ensamblaje sin contradicciones: Prompt Flux.1 Dev + Motion Prompt Kling    │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Integración Exacta con «Alina OS - Espacio» (Saltos 1–4)

### 2.1 Compatibilidad con Salto 1 + Salto 2 (en curso)

| Tecnología de Salto 1 + 2 | Cómo se acopla el Módulo de Directores | Restricción crítica |
| :--- | :--- | :--- |
| **Baked Global Illumination** (Lightmaps + Light Probes + Reflection Probes por piso) | La iluminación arquitectónica permanece fija en lightmaps (`0 FPS`). El módulo añade un `CinemaLightRig` **100% Realtime** (`Key SpotLight` + `Rim SpotLight`) montado sobre el spot activo + overrides del `VolumeProfile`. | **Prohibido** desactivar o mover luces *Baked* en runtime. Las luces del director son siempre `LightMode = Realtime`. |
| **HDRI 2K Poly Haven** (`Day` / `Night`) | Mantiene la coherencia física de reflejos en mármol, cobre y piel. El esquema del director ajusta `ambientMultiplier` y `reflectionMultiplier` sin reemplazar el Skybox base. | Usar `compatibleBaseModes` (`day`/`night`) para evitar mezclar luz nocturna de club con HDRI diurno. |
| **Bokeh Depth of Field** (`VolumeProfile` URP) | Al elegir lente (`24mm`–`100mm`) y apertura (`f/1.4`–`f/2.8`), el solver inyecta directamente `focalLengthMm`, `apertureFStop` y `focusDistanceM` (calculado al iris de Alina o al prop B-Roll), activando *Rack Focus* animado entre `startFocusDistM` y `endFocusDistM`. | En Motor A (Three.js), si no hay pass DoF activo en tiempo real, el cálculo igualmente viaja en `CinemaShotPayload.dof` y en los tokens de Flux. |
| **SSAO `_SOURCE_DEPTH_NORMALS`** | El buffer de normales en espacio de cámara ya se genera para SSAO; permite exponer el pase `"normal"` en `SetRenderPass` con sobrecoste mínimo. | Desactivar `SSAO` y post-proceso (`renderPostProcessing = false`) durante los pases técnicos `"depth"`, `"normal"` y `"mask"`. |
| **Espejo Planar Real** (`Piso 2 · vanity`) | Habilita el plano `ots_mirror` (sobre el hombro mirando hacia el reflejo de Alina). | Activar `mirrorShot: true` y reducir `ControlNet Depth Weight` a `0.35` (`controlNetDepthWeightOverride`), priorizando `Normal + Canny/OpenPose` para que la superficie plana del espejo no aplaste la profundidad del reflejo. |
| **Agua Animada** (`bath` / `pool`) | Habilita planos rasantes, cenitales (`top_down_zenital`) y B-Rolls de reflejos sobre piedra basáltica (`waterReflections: true`). | Preferir `denoisingStrength` bajo (`0.28–0.35`) en B-Rolls de agua para conservar la geometría de ondas del motor. |
| **Techos `4.90 m` vestidos** (molduras, cortinas, cuadros, zócalos) | Desbloquea `low_angle_authority` (`+11°` contrapicado), `pedestal_reveal_up` y `ws_architectural` sin mostrar paredes vacías. | Mantener la cámara bajo `floorY + 4.55 m` en plantas `0..3` para no atravesar el forjado superior. |

### 2.2 Salto 3 (Completado) + Salto 4
 
1. **Salto 3 (Foreground Framing & Props Poly Haven 3D — Implementado):**
   - Habilita **Foreground Framing** real en estilos como `wong_kar_wai_doyle` y `guadagnino_mukdeeprom` (coloca un prop desenfocado en primer término a `0.46–0.55 m` de la lente con `Bokeh f/1.4`: hojas tropicales de monstera, frascos de tocador en latón, copas de cristal o micrófono de estudio).
   - El `cinematographySolver` calcula la posición 3D relativa al frustum de la cámara (`startPos + camForward * dist + camRight * offset`), proyecta el objeto en el mapa de profundidad en blanco cercano, y añade el token de desenfoque al prompt de Flux.
   - Disponible mediante toggle interactivo `🌿 Primer Término (Bokeh f/1.4)` en el panel del Director y activo por defecto en la escena del tocador de Wong Kar-wai.
2. **Salto 4 (Nuevo Avatar de Alina con 4 materiales separados: Piel, Ojos, Cabello, Vestuario):**
   - **ID / Segmentation Mask automática (`"mask"`):** el pase reemplaza cada uno de los 4 materiales por colores planos deterministas (`Piel = #FF3B30`, `Ojos = #34C759`, `Cabello = #FFCC00`, `Vestuario = #007AFF`, `Entorno = #000000`) para *FaceDetailer* y *Regional Inpainting* en ComfyUI.
   - **OpenPose / DWPose 2D real:** proyección directa de los huesos del esqueleto Humanoid/glTF a coordenadas 2D del encuadre activo (`[x, y, confidence]`), exportado en PNG + JSON.

---

## 3. Matemáticas del `CinematographySolver` (Espacio del Personaje)

El solver evita hardcodear coordenadas por cada combinación `spot × director`. Todo se resuelve dinámicamente a partir de `spot.alinaPos`, `spot.alinaRotY` (en radianes en `alina-sanctuary.blueprint.json`), `characterReference` (`1.72 m`) y el `ShotType` / `CameraMove` / `LightingScheme` elegido.

### 3.1 Base Ortonormal en Espacio de Alina (Y-Up, glTF `+Z` frontal)

Dado `rotY = spot.alinaRotY` (radianes):
- **Vector frontal hacia cámara** (dirección a la que mira Alina):
  $$\vec{F} = (\sin(\text{rotY}),\ 0,\ \cos(\text{rotY}))$$
- **Vector derecho en pantalla** (cuando la cámara mira a Alina de frente):
  $$\vec{R} = \vec{U} \times \vec{F} = (\cos(\text{rotY}),\ 0,\ -\sin(\text{rotY}))$$
- **Vector vertical mundial:**
  $$\vec{U} = (0,\ 1,\ 0)$$

### 3.2 Conversión Óptica Exacta (`focalLengthMm` → `verticalFovDeg`)

Según la relación de aspecto del proyecto (`sensorGates` en `cinematography-catalog.json`):
- Para `9:16` y `4:5` (puerta vertical 35mm Full Frame rotada 90°): `sensorHeightMm = 36.0`
- Para `16:9`: `sensorHeightMm = 20.25`
- Para `21:9`: `sensorHeightMm = 15.43`

$$\text{vFOV}_{\text{deg}} = 2 \cdot \arctan\left(\frac{\text{sensorHeightMm}}{2 \cdot f_{\text{mm}}}\right) \cdot \frac{180}{\pi}$$

*Ejemplo de paridad:* en `9:16` (`36.0 mm`), un **50 mm** produce $\text{vFOV} = 39.60^\circ$ (equivalente directo al viewport base de `42°` en `cameraAndExport.js`) y un **85 mm** a `1.80 m` produce $\text{vFOV} = 23.91^\circ$ con altura visible de `0.76 m` (encuadre clásico busto-cabeza).

### 3.3 Resolución de `target` y `camPos` (A-Roll vs B-Roll)

1. **Punto de enfoque (`baseTarget`):**
   - **Si `shotRole === "A-Roll"`:**
     - Si `specialFlags.isLayingPosture === true` (o `animation === "Laying"`), usar `h = shotType.layingHeightOverrideM ?? 0.22`; en otro caso usar `h = shotType.targetHeightM`.
     - $\vec{T}_0 = \text{alinaPos} + (0,\ h,\ 0)$.
   - **Si `shotRole === "B-Roll"` (`macro_broll_prop`):**
     - $\vec{T}_0 = \text{spot.macroTarget}$ (y el vector base frontal pasa a ser la dirección normalizada en XZ desde `spot.macroTarget` hacia `spot.macroPos`).

2. **Posición base de cámara (`baseCamPos`):**
   Con `az = deg2rad(shotType.azimuthOffsetDeg)` y `el = deg2rad(shotType.elevationDeg)`:
   $$\vec{D}_{\text{cam}} = \cos(\text{el})\cdot\big(\cos(\text{az})\vec{F} + \sin(\text{az})\vec{R}\big) + \sin(\text{el})\vec{U}$$
   $$\vec{C}_0 = \vec{T}_0 + \text{distanceM} \cdot \vec{D}_{\text{cam}}$$

3. **Trayectoria `A → B` (`startPos` → `endPos`):**
   Cada `CameraMove` aplica `startOffsetLocal` y `endOffsetLocal` (`{right, up, forward}`) expresados en la base $(\vec{R}_{\text{cam}}, \vec{U}, \vec{D}_{\text{cam}})$ donde $\vec{R}_{\text{cam}}$ es perpendicular horizontal a $\vec{D}_{\text{cam}}$:
   $$\vec{P}(t) = \vec{C}_0 + \text{offset.right}\cdot\vec{R}_{\text{cam}} + \text{offset.up}\cdot\vec{U} + \text{offset.forward}\cdot\vec{D}_{\text{cam}}$$
   - Para `t = 0` (`startOffsetLocal`) → `startPos`
   - Para `t = 1` (`endOffsetLocal`) → `endPos`
   - Distancia de enfoque Bokeh (`focusDistanceM`):
     - `iris_lock` / `macro_prop_lock`: $\|\vec{T}_0 - \vec{P}(t)\|$
     - `rack_prop_to_iris`: interpola de `0.48 * dist` (primer término) a `dist` (sujeto).
     - `mirror_reflection_plane`: `dist_to_mirror + dist_mirror_to_subject` (para que el espejo planar quede nítido en reflejo).

4. **Wall-Collision Guard (Seguridad en Interiores Cerrados):**
   En `spots` con `specialFlags.wallGuardSide === "south"` (pisos 0 interior, 1, 2, 3):
   - Volumen interior seguro por planta: `X ∈ [-12.5, +12.5]`, `Z ∈ [-14.1, +1.4]`, `Y ∈ [floorY + 0.35, floorY + 4.55]`.
   - En Motor A/B se lanza un raycast desde $\vec{T}_0$ hasta $\vec{P}(t)$. Si colisiona con tabique interior o muro perimetral antes de llegar a $\vec{P}(t)$, se retrocede al `88%` de la distancia al impacto o, si queda por debajo de `0.9 m`, se refleja el signo de `azimuthOffsetDeg` hacia `openSide: "south"` (`+Z`).

5. **Posicionamiento del `CinemaLightRig` (Luces Realtime):**
   Tanto `realtimeKeyLight` como `realtimeRimLight` usan las mismas coordenadas esféricas `(azimuthDeg, elevationDeg, distanceM)` en la base $(\vec{F}, \vec{R}, \vec{U})$ centrada en $\vec{T}_{\text{luz}} = \text{alinaPos} + (0,\ 1.35,\ 0)$ (o `0.25` si es postura acostada), apuntando `targetPos = \vec{T}_{\text{luz}}`.

---

## 4. Contrato del Puente Dual-Engine (`unityBridge.js` ↔ `AlinaSanctuaryBridge.cs`)

Solo se añaden **3 métodos** sobre el puente actual de `VirtualStudio3DEngine`:

### 4.1 `ApplyCinemaShot(string json)`
Recibe un `CinemaShotPayload` serializado (definido en [`studio-blueprint-v2.schema.json`](./studio-blueprint-v2.schema.json#L326-L420)).  
En Unity 6 URP (`AlinaSanctuaryBridge.cs`):
1. Coloca `orbitCam` de forma inmediata o suavizada en `camera.startPos` mirando a `camera.startTarget`, fija `mainCamera.fieldOfView = camera.verticalFovDeg` y roll Z = `camera.rollDeg`.
2. Actualiza dos `Light` dedicadas de tipo `Spot` (`cinemaKeyLight`, `cinemaRimLight`, siempre `LightShadows.Soft` y `LightmapBakeType.Realtime`) con `worldPos`, `LookAt(targetPos)`, `color`, `intensity` y `spotAngle`.
3. Aplica overrides no destructivos sobre el `VolumeProfile` existente: `DepthOfField` (modo `Bokeh`, `focalLength`, `aperture`, `focusDistance`), `ColorAdjustments`, `WhiteBalance`, `SplitToning`, `Bloom` y `Vignette`.

### 4.2 `PlayCameraMove(string json)`
Recibe el mismo `CinemaShotPayload` y ejecuta una corrutina de duración `camera.durationSec` interpolando:
- `camera.startPos` → `camera.endPos` (con `easing` y micro-ruido Perlin si `handheldAmpM > 0`).
- `camera.startTarget` → `camera.endTarget`.
- `dof.startFocusDistM` → `dof.endFocusDistM` (Rack Focus en vivo).

### 4.3 `SetRenderPass(string pass)`
Amplía el enumerado actual (`"beauty" | "depth"`) a:
- `"beauty"`: render PBR + GI + Post-Processing completo.
- `"depth"`: `AlinaLinearDepth.shader` (Z-Buffer normalizado 16-bit sobre el `focusDistance`, sin fog/skybox/post).
- `"normal"`: shader de normales en espacio de cámara (`RGB = N_view * 0.5 + 0.5`), reutilizable junto al pase `DepthNormals` ya activo para SSAO.
- `"mask"`: mapa de segmentación cromática por material/submalla (preparado para los 4 materiales del avatar de Salto 4: Piel, Ojos, Cabello, Vestuario + Fondo negro).

*(Nota: En Motor A Three.js, la proyección **OpenPose 2D** se calcula directamente en JS leyendo `skeleton.bones` del `SkinnedMesh` de `alina.glb` y proyectándolos con `boneWorldPos.project(camera)` sobre un canvas 2D superpuesto.)*

---

## 5. Reglas Zero-Waste & Ensamblaje Automático de Prompts

Antes de exportar un plano o renderizar un Animatic, el validador verifica:

1. **Duración máxima de plano (`Regla 07`):** `shot.durationSec <= 4.0` (y `<= 3.0` si el movimiento es `handheld_walking_lubezki`).
2. **Ángulo de rotación ciego (`Regla 02`):** `cameraMove.arcDegrees <= 25` y `shotType.maxSafeHeadYawDeg <= 25`.
3. **Techo de Motion Strength (`Regla 03`):** `shot.motionStrength <= 3.5` en todo plano `A-Roll` con rostro humano.
4. **Proporción Fórmula `1:2` (`Regla 06`):** cada maqueta de escena debe contener al menos **2 planos `B-Roll` Zero-Face** (`bRollCount >= 2` y proporción de planos B-Roll `>= 50%` en secuencias estándar de apertura/cierre).
5. **Protección de Espejo (`mirrorShot`):** en spots con `specialFlags.mirrorShot === true` cuando la toma apunta al espejo (`ots_mirror` o reflejos), el payload fuerza `controlNetOverrides.depthWeight <= 0.40` y recomienda activar `Normal` + `Canny` / `OpenPose`.
6. **Ensamblaje del Prompt Flux.1 Dev:**
   ```text
   {character.tokenLockPrompt}, {spot.prompt_context_sin_lente_repetida},
   {shotType.promptTokens}, {lightingScheme.promptLightingTokens},
   {directorStyle.fluxPromptTokens} --ar {scene.aspectRatio}
   ```
7. **Ensamblaje del Motion Prompt (Higgsfield / Kling):**
   ```text
   {cameraMove.motionPromptTokens}, {directorStyle.motionPromptStyle}
   ```

---

## 6. Checklist de Integración en `VirtualStudio3DEngine` (cuando cierre Salto 1+2)

1. Copiar `studio-blueprint-v2.schema.json` a `VirtualStudio3DEngine/schema/` y `cinematography-catalog.json` a `VirtualStudio3DEngine/templates/web-dual-engine/src/data/`.
2. Crear `templates/web-dual-engine/src/engine/cinematographySolver.js` implementando las fórmulas de la Sección 3 y el ensamblador de prompts de la Sección 5.
3. Añadir `applyCinemaShot(payload)`, `playCameraMove(payload)` y `setRenderPass("beauty"|"depth"|"normal"|"mask")` en `unityBridge.js` y en `AlinaSanctuaryBridge.cs` (`cinemaKeyLight`, `cinemaRimLight`, `VolumeProfile` overrides).
4. Añadir en `main.js` el selector de **Director + Toma + Movimiento + Luz** y el panel inferior de **Storyboard / Maqueta Multi-Plano** con exportación **Shot Bundle `.zip`** y **Animatic `.webm`**.
5. Ejecutar `verify_webgl_cdp.mjs` tras recompilar Unity WebGL para auditar visualmente ambos motores en headless Chrome antes de sincronizarlo en `LMNJDRS`.
