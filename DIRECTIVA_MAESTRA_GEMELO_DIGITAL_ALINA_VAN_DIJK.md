# DIRECTIVA MAESTRA DE PRODUCCIÓN TÉCNICA: GEMELO DIGITAL DE ALINA VAN DIJK
## Proyecto: Manejadores (LMNJDRS / INCEL) — Fase 2: Automatización Determinista & Producción Virtual
**Código de Operación:** `LMNJDRS-OP-ALINA-PHASE2-UNITY`  
**Versión del Protocolo:** 2.0.0 (Producción Virtual & Hybrid AI Pipeline)  
**Fecha de Emisión:** Noviembre 2026  
**Clasificación:** Confidencial / Manual Técnico de Operaciones  

---

## 1. OBJETIVO ESTRATÉGICO

Diseñar, implementar y estandarizar la infraestructura del **Gemelo Digital 3D en tiempo real** para **Alina Van Dijk** (28 años, creadora sex-positive, dominatrix consciente y sexóloga clínica) utilizando **Unity 6 / HDRP (High Definition Render Pipeline)** como motor determinista de control de cámara, iluminación física calibrada, captura de movimiento (*mocap*) y pre-renderizado de poses, integrado bidireccionalmente con el ecosistema de IA generativa (Flux.1 Dev, ElevenLabs, LivePortrait/ControlNet) y el panel de administración web de Manejadores.

### Problema Resuelto (Fase 1 vs. Fase 2)
- **Fase 1 (Text-to-Video Puro en la Nube):** Alto desperdicio de créditos en plataformas como Higgsfield o Kling debido a alucinaciones anatómicas (dedos duplicados, extremidades fusionadas al girar, parpadeos de iluminación e inestabilidad del fondo al superar los 4 segundos).
- **Fase 2 (Pipeline Híbrido 3D-to-AI):** La pose, la geometría espacial, las sombras físicas, la profundidad de campo y el movimiento esquelético son calculados de forma **100% determinista dentro de Unity 6 HDRP**. Los pases de render (RGB, Depth, OpenPose, Normal) alimentan modelos locales de difusión (Flux.1 Dev + ControlNet), garantizando **cero alucinaciones corporales, coherencia lumínica del 100% y un ahorro del 85% en costes de cómputo**.

---

## 2. ARQUITECTURA TÉCNICA DEL GEMELO DIGITAL (ASSET 3D & TOPOLOGÍA)

```
                    [ALINA VAN DIJK: ASSET 3D MASTER]
                                   │
         ┌─────────────────────────┼─────────────────────────┐
         ▼                         ▼                         ▼
 [Malla & Topología]      [Rigging & Blendshapes]    [PBR HDRP Shaders]
 • Quad-dominant (62k)    • Mecanim Humanoid Rig    • Subsurface Scattering (Skin)
 • .fbx / .vrm export     • Secondary Dynamic Bones • 4K Micro-pore Normal Map
 • LOD0 / LOD1 setups     • 52 Apple ARKit Shapes   • Corneal Eye Multilayer
                          • Smirk +0.15 permanente  • Hair Strand Anisotropy
```

### 2.1 Malla Base & Anatomía (Character Topology)
- **Densidad Poligonal:** 45.000 a 70.000 polígonos (promedio óptimo: 62.400 quads). Topología limpia orientada al flujo de deformación muscular en cuello, hombros, caderas y rostro.
- **Formato de Intercambio:** Archivo maestro `.fbx` (riggeado con texturas embebidas y mapas PBR desacoplados) y copia optimizada `.vrm` para tracking facial en vivo.
- **Jerarquía Esquelética:** Esqueleto humanoide estandarizado compatible con **Unity Mecanim** y bibliotecas de movimiento **Mixamo / Rokoko / Xsens**.
- **Física Secundaria (Dynamic Bones / Spring Bones):**
  - Cadenas de huesos secundarios configuradas para rebote inercial del cabello cobrizo (mechones sueltos frontales y coleta/moño).
  - Aros y pendientes colgantes metálicos (oro envejecido/bronce) con amortiguación gravitacional.
  - Colgantes, cuerdas y caída de tejidos livianos (lino blanco y satén de seda).

### 2.2 Rigging Facial & Blendshapes ARKit (Apple FaceID 52 Blendshapes)
Integración nativa con **Unity Live Capture** vía protocolo ARKit de Apple FaceID (52 Blendshapes estándar):
- **Ojos & Mirada:**
  - `eyeBlinkLeft`, `eyeBlinkRight` (peso calibrado con retardo asimétrico de 12ms para naturalidad orgánica).
  - `eyeLookInLeft`, `eyeLookOutLeft`, `eyeLookUpLeft`, `eyeLookDownLeft` (ídem para ojo derecho).
  - `eyeWideLeft`, `eyeWideRight`, `eyeSquintLeft`, `eyeSquintRight`.
- **Mandíbula & Articulación Oral:**
  - `jawOpen`, `jawForward`, `jawLeft`, `jawRight`.
  - `mouthSmileLeft`, `mouthSmileRight`, `mouthFrownLeft`, `mouthFrownRight`.
  - `mouthPucker`, `mouthFunnel`, `mouthLeft`, `mouthRight`.
  - `mouthRollLower`, `mouthRollUpper`, `mouthShrugLower`, `mouthShrugUpper`.
  - `mouthClose`, `mouthDimpleLeft`, `mouthDimpleRight`, `mouthUpperUpLeft`, `mouthUpperUpRight`, `mouthLowerDownLeft`, `mouthLowerDownRight`, `mouthPressLeft`, `mouthPressRight`, `mouthStretchLeft`, `mouthStretchRight`.
- **Cejas & Frente:**
  - `browDownLeft`, `browDownRight`, `browInnerUp`, `browOuterUpLeft`, `browOuterUpRight`.
- **Mejillas & Nariz:**
  - `cheekPuff`, `cheekSquintLeft`, `cheekSquintRight`, `noseSneerLeft`, `noseSneerRight`, `tongueOut`.

#### Calibración de Micro-Expresiones Específicas de Alina:
1. **Firma Psicológica (The Magnetic Smirk):**
   - Offset permanente fijado en **+0.15** en `mouthSmileLeft` y **+0.05** en `mouthDimpleLeft`. Esta asimetría sutil proyecta seguridad, control mental y empatía clínica sin caer en la mueca artificial.
2. **Umbral Labial de Susurro (Whisper Ceiling):**
   - Limitar `jawOpen` a un valor máximo de **0.35** durante pistas de audio binaural y susurros de ElevenLabs, evitando la sobre-apertura de mandíbula típica de los rigs genéricos.
3. **Contacto Ocular Penetrante (Eye Tracking Damping):**
   - Amortiguación (*damping*) de 0.25s en el micro-sacádico ocular para mantener la mirada fija en el eje de cámara cuando se utiliza la lente de 85mm.

### 2.3 Texturizado & Shaders PBR Fotorrealistas (Unity HDRP)
1. **Piel (HDRP Lit / Subsurface Scattering Profile):**
   - *Diffusion Profile:* SSS calibrado para fototipo Fitzpatrick II (piel clara con traslúcido subdérmico cálido). Radio de dispersión en 1.4mm (rojo profundo a nivel capilar).
   - *Mapas de Textura:*
     - Albedo 4K: Tono neutro con distribución natural de pecas difusas en el puente nasal, pómulos superiores y hombros.
     - Normal Map 4K Tileable: Micro-poros reales y pliegues cutáneos microscópicos.
     - Smoothness / Mask Map: Canal R = Metallic (0.0), Canal G = Ambient Occlusion, Canal B = Detail Mask, Canal A = Smoothness (0.42 a 0.68 con mayor brillo especular en zona T y párpados).
2. **Ojos (HDRP Eye Shader):**
   - Córnea transparente con índice de refracción (*IOR*) de 1.376.
   - Iris cóncavo de color verde esmeralda con trabéculas de colágeno y anillo limbal oscuro bien definido.
   - Esclerótica con vascularización fina y capa húmeda lagrimal (*tear line mesh*) con shader especular.
3. **Cabello (HDRP Hair Strand Shader):**
   - Tintado cobrizo rojizo natural (base hex `#9E3D24` con transiciones doradas hacia las puntas `#C26733`).
   - Doble reflejo especular anisotrópico (reflejo primario R con tinte blanco cálido y reflejo secundario TT/TRT con dispersión cromática dorada/ámbar).

---

## 3. ARQUITECTURA DE LOS 4 SETS VIRTUALES INMUTABLES (UNITY SCENES)

Para eliminar definitivamente el *background drift* y garantizar la persistencia del universo visual de Alina, se construyen 4 escenas 3D oficiales dentro de Unity:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       LOS 4 SETS INMUTABLES EN UNITY 6                     │
├───────────────────────┬─────────────────────────────┬───────────────────────┤
│ Escena                │ Temperatura / Iluminación   │ Accesorios Clave      │
├───────────────────────┼─────────────────────────────┼───────────────────────┤
│ SET-01: Barcelona     │ 2700K (Edison Filaments)    │ Shure SM7B, libros de │
│ Dark Loft             │ Sombras suaves, Fog 0.02    │ psicoanálisis, café   │
├───────────────────────┼─────────────────────────────┼───────────────────────┤
│ SET-02: Eixample      │ 4500K (Golden Hour Sunset)  │ Forja modernista,     │
│ Sunset Terrace        │ HDRI mediterráneo dinámico  │ copa de vino de forja │
├───────────────────────┼─────────────────────────────┼───────────────────────┤
│ SET-03: Tulum         │ 5600K (Dappled Jungle Sun)  │ Deck teca, monsteras, │
│ Jungle Deck           │ Sombra tamizada con cookies │ lino, polvo zen       │
├───────────────────────┼─────────────────────────────┼───────────────────────┤
│ SET-04: Boudoir       │ 2200K (Flickering Candles)  │ Terciopelo esmeralda, │
│ Velvet Chiaroscuro    │ Tenebrismo, sombras duras   │ shibari, gargantilla  │
└───────────────────────┴─────────────────────────────┴───────────────────────┘
```

### 3.1 ESCENA 01: `SET-01_Barcelona_Dark_Loft` (The Mind Sanctuary)
- **Concepto:** Estudio íntimo en el corazón del Born barcelonés. Refleja intelectualidad, serenidad y elegancia sobria.
- **Geometría & Materiales:**
  - Paredes de ladrillo visto envejecido con mortero oscuro y vigas industriales de hierro forjado negro en el techo.
  - Suelo de tablones anchos de roble macizo ahumado con barniz mate.
  - Estanterías de caoba empotradas de piso a techo, repletas de lomos de cuero con títulos clásicos de psicoanálisis y sexología clínica:
    * *Georges Bataille — "El Erotismo & La Transgresión"*
    * *Michel Foucault — "Historia de la Sexualidad (Vol. 1: La Voluntad de Saber)"*
    * *Sigmund Freud — "Más allá del Principio del Placer & La Transferencia"*
    * *Helen Singer Kaplan — "Trastornos del Deseo Sexual & Psicoterapia"*
- **Accesorios 3D Interactivos:**
  - Micrófono Shure SM7B sobre brazo articulado metálico negro con anillo LED de grabación.
  - Audífonos over-ear de monitorización profesional (acabado mate).
  - Taza de espresso de cerámica negra mate sobre plato de teca con sistema de partículas para vapor ascendente (*Particle System: Subdued Steam*).
  - Sillón Chesterfield clásico en cuero marrón tabaco envejecido.
- **Iluminación HDRP:**
  - Lámparas de mesa con filamento Edison de tungsteno (2700K) con decaimiento cuadrático real (*Inverse Square Falloff*).
  - Luz de recorte cenital fría tenue (*Cool Rim Light* a 5500K a baja intensidad) para separar el cabello cobrizo del fondo oscuro.
  - *Volumetric Fog* tenue con scattering para materializar los conos de luz cálida.
- **Uso:** Grabación de podcasts en casa, confesionarios íntimos, reflexiones clínicas y sesiones de audio binaural.

### 3.2 ESCENA 02: `SET-02_Eixample_Sunset_Terrace`
- **Concepto:** Terraza en ático modernista del Eixample con vistas panorámicas al atardecer sobre Barcelona.
- **Geometría & Materiales:**
  - Pavimento de baldosa hidráulica barcelonesa tradicional con motivos florales azul marino, terracota y blanco marfil.
  - Barandilla de forja ornamental modernista con volutas de hierro forjado lacado en negro mate.
  - Parapeto de piedra arenisca de Montjuïc con pátina histórica.
- **Skybox & Atmósfera:**
  - HDRI dinámico de atardecer mediterráneo (*Golden Hour* a 4500K) con degradado hacia cielo lila y melocotón.
  - Horizonte urbano difuminado mediante profundidad de campo física (*Depth of Field Bokeh* con 9 palas de apertura).
- **Accesorios 3D:**
  - Mesa de forja con copa de vino de cristal translúcido (con refracción cáustica en el suelo).
- **Uso:** Walking selfies (cámara frontal en mano), videos de lifestyle cosmopolita y reflexiones en exterior.

### 3.3 ESCENA 03: `SET-03_Tulum_Jungle_Deck`
- **Concepto:** Deck privado de eco-villa inmersa en la selva caribeña de Tulum. Conexión sensorial, descanso y libertad corporal.
- **Geometría & Materiales:**
  - Deck elevado de madera de teca envejecida con textura de grano rústico expuesto.
  - Vegetación tropical de primer plano y fondo: monsteras gigantes, palmeras y helechos con *Vertex Shader Wind Animation* de oscilación suave.
  - Cortinas flotantes de lino blanco crudo con translucidez de doble faz.
- **Iluminación HDRP:**
  - Luz solar cenital filtrada a través del follaje mediante *Shadow Cookies* dinámicas a 5600K (*Dappled Light*).
  - Partículas suspendidas de polvo atmosférico brillante flotando en los rayos de sol (*Sunbeams Dust Motes*).
- **Uso:** Sesiones sensoriales de respiración rítmica, contenido de relajación, estética bikini/lino y meditaciones de audio.

### 3.4 ESCENA 04: `SET-04_Boudoir_Velvet_Chiaroscuro`
- **Concepto:** Santuario nocturno de seducción y dominación psicológica consciente. Atmósfera de lujo clandestino.
- **Geometría & Materiales:**
  - Cama king-size con cabecero capitoné tapizado en terciopelo verde esmeralda profundo (`#0B2B20`).
  - Sábanas arrugadas de satén de seda carbón oscuro con brillos especulares suaves.
  - Cortinajes pesados de terciopelo negro noche cayendo en pliegues rectos.
- **Accesorios 3D:**
  - Cuerdas de shibari de seda lila dispuestas con precisión geométrica sobre la banqueta de pie de cama.
  - Antifaz de terciopelo con forro interior de satén.
  - Gargantilla artesanal de cuero con aro de bronce pulido reposando en la mesita de noche.
- **Iluminación HDRP:**
  - Sistema procedural de velas trémulas (*Flickering Point Lights* a 2200K) con fluctuaciones de intensidad basadas en ruido Perlin.
  - Tenebrismo dramático: sombras de alto contraste con penumbra profunda y luces de recorte en contornos anatómicos.
- **Uso:** Dominación psicológica, fetiches elegantes, audios 3D Midnight y exclusivas de alta gama para suscriptores VIP de Fanvue.

---

## 4. SISTEMA CINEMATOGRÁFICO DETERMINISTA (UNITY CINEMACHINE & CAMERA RIGS)

Se configuran 4 plataformas de cámara virtual calibradas bajo especificaciones de cinematografía física (*Physical Camera Mode* en Unity 6):

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                 CINEMACHINE VIRTUAL CAMERAS (PRESETS FÍSICOS)               │
├────────────────────┬───────────┬────────┬───────────┬───────────────────────┤
│ Preset             │ Lente     │ Sensor │ Apertura  │ Dinámica de Movimiento│
├────────────────────┼───────────┼────────┼───────────┼───────────────────────┤
│ Cam_Podcast_Master │ 85mm      │ 35mm   │ f/1.4     │ Tracked Dolly: Push-in│
│                    │ Portrait  │ Full   │           │ 20 cm en 15 segundos  │
├────────────────────┼───────────┼────────┼───────────┼───────────────────────┤
│ Cam_Walking_Selfie │ 24mm      │ iPhone │ f/2.4     │ Handheld Shake leve   │
│                    │ Wide      │ 15 Pro │           │ Vinculado a clavícula │
├────────────────────┼───────────┼────────┼───────────┼───────────────────────┤
│ Cam_TikTok_Dance   │ 50mm      │ 35mm   │ f/1.8     │ Trípode fijo vertical │
│                    │ Standard  │ Full   │ (9:16)    │ Micro-paneo a CoM     │
├────────────────────┼───────────┼────────┼───────────┼───────────────────────┤
│ Cam_B_Roll_Macro   │ 100mm     │ 35mm   │ f/2.8     │ Rack Focus automático │
│                    │ Macro     │ Full   │           │ Taza / Libro / Cuero  │
└────────────────────┴───────────┴────────┴───────────┴───────────────────────┘
```

### 4.1 `Cam_Podcast_Master` (85mm f/1.4)
- **Sensor:** Full Frame 35mm (36.0 x 24.0 mm).
- **Encuadre:** Plano medio corto (busto a cabeza). Enfoque rígido en el iris de Alina mediante *Cinemachine Target Tracking*.
- **Profundidad de Campo:** Bokeh suave y cremoso en las estanterías de caoba y lomos de libros de fondo.
- **Movimiento de Cámara:** *Cinemachine Tracked Dolly* con un avance milimétrico continuo de **20 centímetros a lo largo de 15 segundos** (*slow push-in* de alta retención cognitiva).

### 4.2 `Cam_Walking_Selfie` (24mm f/2.4)
- **Sensor:** Simulación de sensor frontal de smartphone premium (iPhone 15 Pro, 1/2.55").
- **Encuadre:** Plano selfie con brazo virtual extendido ligeramente hacia el hombro derecho de Alina.
- **Noise Profile:** Perfil de vibración orgánica de mano al caminar (*Handheld Shake - Mild Walking* con frecuencias de paso humano entre 1.6 y 1.9 Hz).
- **Regla Estricta:** Duración máxima del clip de **3.0 segundos** para evitar toda distorsión en bordes angulares.

### 4.3 `Cam_TikTok_Dance` (50mm f/1.8)
- **Sensor:** Relación de aspecto vertical 9:16 (resolución nativa de render: 1080x1920 o 2160x3840).
- **Encuadre:** Plano entero o plano americano vertical.
- **Estabilidad:** Cámara fija sobre trípode virtual con micro-paneo sutil de seguimiento amortiguado al centro de masa (*Center of Mass*) del esqueleto de Alina, asegurando que los pies permanezcan anclados al suelo en todo momento.

### 4.4 `Cam_B_Roll_Macro` (100mm Macro f/2.8)
- **Sensor:** Full Frame 35mm con lente macro 1:1.
- **Encuadre:** Planos de detalle táctil sin rostro humano (taza de café humeante, reflejo de vela en cuero, lomos de libros, cuerdas de seda).
- **Mecánica Focal:** *Rack Focus* procedural automático: transición de foco de 1.8 segundos entre el primer término y el fondo antes del corte de edición.

---

## 5. EL PIPELINE HÍBRIDO «3D-TO-AI» (AHORRO RADICAL DE CRÉDITOS)

El flujo de trabajo desacopla la geometría y la física de la renderización final de difusión, garantizando consistencia absoluta y coste marginal de producción:

```
                      [MOCAP / ANIMACIÓN EN UNITY 6]
                                     │
                                     ▼
                      [UNITY RECORDER: MULTIPASS EXPORT]
             ┌───────────────────────┼───────────────────────┐
             ▼                       ▼                       ▼
      [Pass 1: RGB Base]    [Pass 2: Depth Map]    [Pass 3: OpenPose / DWPose]
      • Iluminación física  • Z-Buffer 16-bit      • Rig Mecanim mapeado
      • Sombras reales HDRP • Grises normalizados  • 100% rigidez esquelética
             │                       │                       │
             └───────────────────────┼───────────────────────┘
                                     ▼
                      [Pass 4: Normal Map & Face Mask]
                      • Vectores tangentes de superficie
                      • Máscara de rostro para inpainting
                                     │
                                     ▼
                     [PASE NEURONAL COMFYUI / CONTROLNET]
                     • Modelo Base: Flux.1 Dev
                     • LoRA Alina Van Dijk (Peso: 0.82)
                     • Conditioning: Depth + OpenPose + Normal
                     • Cero alucinaciones anatómicas ni dedos extra
                                     │
                                     ▼
                        [LIP-SYNC & INYECCIÓN DE VOZ]
                     • ElevenLabs: Voice ID Alina-Hypno-v1
                     • LivePortrait / Hedra Lipsync quirúrgico
                     • Montaje final en CapCut con subtítulos dinámicos
```

### 5.1 Los 4 Pases de Render en Unity Recorder
1. **Pass 1 — RGB Estilizado:** Render nativo con la iluminación física del set, materiales PBR y shaders de piel/cabello pre-compuestos. Aporta la base cromática y lumínica al modelo de difusión.
2. **Pass 2 — Depth Map (Z-Buffer):** Mapa de profundidad en escala de grises de 16-bit que define con exactitud matemática la distancia de cada vértice a la cámara. Bloquea las proporciones espaciales en ControlNet Depth.
3. **Pass 3 — Pose Esquelética (OpenPose / DWPose):** Representación cromática estandarizada de las articulaciones del esqueleto humanoide de Alina. Garantiza que en bailes de TikTok o poses complejas jamás aparezcan extremidades deformadas o flotantes.
4. **Pass 4 — Normal Map & Face Mask:** Mapa de normales de superficie en espacio de cámara y máscara binaria del óvalo facial para refinamiento selectivo (*Face Inpainting*) si se requiere un micro-detalle superior.

### 5.2 Pase Neuronal Local (ComfyUI Workflow)
- **Modelo Base:** `Flux.1 Dev` (ejecutado en entorno local o contenedor RunPod con GPU RTX 4090).
- **LoRA de Sujeto:** `alina_vandijk_v2.safetensors` (peso óptimo: **0.82**).
- **Preprocesadores:** Desactivados en ComfyUI (se inyectan directamente los pases generados por Unity Recorder, eliminando errores de estimación).
- **Denoising Strength:** Calibrado entre **0.45 y 0.62** para respetar la volumetría de Unity mientras se inyecta el fotorrealismo de Flux.1.

### 5.3 Inyección de Voz & Sincronización Labial
- **Locución Master:** ElevenLabs utilizando la voz entrenada `Alina-Hypno-v1` (estabilidad: 0.65, claridad: 0.85, estilo: 0.15 para susurro íntimo).
- **Lipsync:** La imagen o secuencia renderizada con boca neutra se procesa mediante **LivePortrait** o **Hedra Lipsync**, sincronizando fonemas con las formas labiales sin alterar la estructura facial de Alina.

---

## 6. INTEGRACIÓN CON EL PANEL WEB DE INCEL / LMNJDRS

### 6.1 Santuario 3D Interactivo (`#santuario-3d`)
Para ofrecer un valor diferencial exclusivo a suscriptores de Fanvue VIP y usuarios del panel web, se despliega una experiencia interactiva en tiempo real sobre Three.js / WebGL:
- **Órbita 360°:** El usuario puede rotar, hacer zoom y recorrer el loft de Barcelona en tiempo real.
- **Lámpara Edison Conmutable:** Interruptor 3D interactivo que apaga y enciende la lámpara de tungsteno con actualización dinámica de sombras y luces en tiempo real.
- **Biblioteca Interactiva:** Clic en los lomos de los libros de psicoanálisis para desplegar fichas clínicas y reproducir micro-cápsulas explicativas de Alina.
- **Audio Espacial Web Audio API:** Simulación de escucha binaural 3D donde la voz de Alina cambia de paneo estéreo y atenuación según la orientación y distancia de la cámara respecto al micrófono.

### 6.2 Panel de Telemetría de Rodaje en Vivo (`#content-pipeline`)
- Conexión simulada y preparada para puente WebSocket/IPC local entre Unity y el navegador web.
- Monitorización del estado del motor (FPS, resolución, preset de cámara activo y set seleccionado).
- Previsualizador interactivo de los 4 pases multipass (RGB, Depth, OpenPose, Normal) directamente en la interfaz.

---

## 7. PROTOCOLO OPERATIVO PARA EL EQUIPO DE 3 (DISTRIBUCIÓN DE ROLES)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                 MATRIZ OPERATIVA DE PRODUCCIÓN (EQUIPO DE 3)                │
├────────────────────┬──────────────────────┬─────────────────────────────────┤
│ Responsable        │ Base Geográfica      │ Responsabilidades Principales   │
├────────────────────┼──────────────────────┼─────────────────────────────────┤
│ Daniel Santander   │ Alemania (Baviera)   │ • Mantenimiento Unity 6 HDRP    │
│                    │ Base Técnica & AI    │ • Calibración Shaders PBR & Rigs│
│                    │                      │ • Pipeline ComfyUI / ControlNet │
│                    │                      │ • Integración Web & WebGL       │
├────────────────────┼──────────────────────┼─────────────────────────────────┤
│ Pancho Ipinza      │ Canadá               │ • Showrunner & Dirección Guión  │
│                    │ Base Creativa        │ • Locución & Voice Prompting    │
│                    │                      │ • Curaduría Psicológica & Tono  │
│                    │                      │ • Validación de Storytelling    │
├────────────────────┼──────────────────────┼─────────────────────────────────┤
│ Wladimir Gutierrez │ Chile                │ • Tracking Facial ARKit (iPhone)│
│                    │ Media Operations     │ • Selección Mocap & Animación   │
│                    │                      │ • Montaje B-Roll & CapCut       │
│                    │                      │ • Distribución en X / Fanvue    │
└────────────────────┴──────────────────────┴─────────────────────────────────┘
```

---

## 8. CRITERIOS DE ÉXITO & VALIDACIÓN DE PRODUCCIÓN

- [x] **Cero extremidades deformadas:** En planos de baile vertical (TikTok/Reels), las manos y pies se mantienen íntegros gracias a la guía esquelética de OpenPose desde Unity.
- [x] **Reducción del 85% en el descarte de tomas:** Frente al 60% habitual de tomas fallidas en Text-to-Video puro, el pipeline híbrido reduce el descarte a menos del 10%.
- [x] **Coherencia lumínica del 100%:** Planos rodados en el mismo set virtual mantienen la misma dirección de sombras, temperatura de color Kelvin y reflejos especulares.
- [x] **Despliegue del prototipo WebGL del Santuario:** Integrado completamente en la plataforma web de Manejadores bajo la ruta `#santuario-3d` con audio binaural y telemetría de rodaje en `#content-pipeline`.

---
*Directiva aprobada para ejecución inmediata en la Fase 2 de Producción Virtual.*
