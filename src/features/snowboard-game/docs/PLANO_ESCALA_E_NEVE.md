# INFO ICE — Plano grande: escala + penhascos + neve viva (pós A–E)

Atualizado: 2026-09-09  

**Estado atual:** ciclo A–E do [`PLANO_EXPANSAO.md`](./PLANO_EXPANSAO.md) fechado (relevo, vila, lift, NPCs, zonas laterais, mapa lobby, grind park).  
**Norte:** aproximar ainda mais as refs `docs/refs/snowboard/gma-14/` **e** aumentar o tamanho do mapa — sem virar open-world Fiedeljoch.

**Regras que continuam valendo:**
1. Crescer **por zonas** (fechar look → depois alongar).
2. Alto → baixo; face aberta (sem tubo).
3. Caminho = marcações (B-net laterais; A-net perigo; madeira **só** penhasco).
4. Eixo da pista limpo.
5. Blender primeiro para terreno/props; runtime para neve viva / hit / rastro.
6. Sem copiar IP GMA — mood + estrutura.

**Refs âncora deste plano:**
| Mood | Ref |
|------|-----|
| Face larga / sulcos / neve | `gma-01`, `gma-06`, `gma-09`, `05-gma-carve-rastro` |
| Penhasco / crista / névoa | `gma-02`, `gma-08` |
| Colinas / groomers | `gma-10`, `gma-09` |
| Vale / vila / lago | `gma-03`, `gma-04`, `gma-11` |
| Lifts / overview | `gma-13`, `resort-pass/05-overview` |
| Park | `gma-07` |

---

## Visão em camadas

```
  ESCALA (deck ×N + zonas novas)
       │
       ├─ PENHASCOS / CRISTAS (madeira + A-net + drop-off legível)
       ├─ ÁREAS LATERAIS (mata, bowl, face 2, lago+, vila+)
       └─ NEVE VIVA (fofa + rastro + deslocamento + árvore reage)
```

Ordem sugerida: **blocos 1–8 (mapa/escala)** → **9–14 (penhasco/áreas)** → **15–22 (neve + feedback)** → polish.  
Não fazer 15–22 antes de o deck estar estável o bastante para testar (senão o rastro “voa” no vazio).

---

## As 22 etapas

### Bloco I — Escala e silhueta (mapa maior)

| # | Etapa | Onde | Entrega mínima | Critério “parece ref” |
|---|--------|------|----------------|------------------------|
| **1** | **Alongar o deck de novo** | Blender `BLOCK_MountainDeck` | **Feito (2026-09-09)** — ×1.3 downhill (span Y 434→564); peaks+props; 2 platôs intermediários; `RUN_FINISH` 874; spawn 181; lift 14s | Cume → vila demora mais |
| **2** | **Alargar a face** | Deck + peaks | **Feito (2026-09-09)** — ×1.25 em X (span 190→237.5); peaks L/R empurrados; props laterais; `TRACK_HALF` 145 / `PISTE_HALF` 28 | `gma-01` / `gma-06`: neve larga |
| **3** | **Bancadas e bowls grandes** | Escultura deck | **Feito (2026-09-09)** — 4 bowls laterais + 2 bancadas (`ZONE_BOWL_*` / `ZONE_BENCH_*`); eixo limpo; reexport GLB | Silhueta respira; linhas laterais |
| **4** | **Íngreme longo + platô de respiro** | Meio→base | **Feito (2026-09-09)** — steep contínuo Y −130→−255 (~125 m / ~190 scroll, drop/m≈0.22); platô −300→−360; `ZONE_STEEP_*` / `ZONE_BREATHER`; waypoint Respiro | Queda + alívio antes da vila |
| **5** | **Silhueta de fundo** | Peaks / far props | **Feito (2026-09-09)** — 8× `FAR_Peak_*` em `COL_FAR_SILHOUETTE` (sem colisão); material mais claro; fog vale 160→980 | Overview `gma-08` |
| **6** | **Marcações acompanham a escala** | `COL_RESORT_ROUTE` | **Feito (2026-09-09)** — B-nets fill cume→base; A-nets no íngreme (±24); postes/placas laterais; eixo limpo (`|x|≥6`); poles `matrix_world` corrigido; `COL_ROUTE_SCALE_FILL` | Caminho legível |
| **7** | **Waypoints + mapa lobby** | Código | **Feito (2026-09-09)** — `ROUTE_WAYPOINTS` alinhados a `ZONE_*`; SVG com íngreme/respiro; `MAP_LABEL_IDS` | HUD/lobby batem com o terreno |
| **8** | **Pass de escala** | Prints + GLB | **Feito (2026-09-09)** — 4 prints EEVEE em `docs/refs/snowboard/escala-pass/`; reexport GLB; `pass-escala.mjs` + `__INFO_ICE_WARP` | Aprovar look → Bloco II |

### Bloco II — Penhascos e outras áreas

| # | Etapa | Onde | Entrega mínima | Critério |
|---|--------|------|----------------|----------|
| **9** | **Penhasco principal (cliff ride)** | Lateral; `gma-02`/`08` | **Feito (2026-09-09)** — drop-off esquerdo Y −40→−210; shelf + queda até −40 m; 18 cercas madeira + 11 A-nets; B-nets retorno; `ZONE_CLIFF_*`; física sem parede invisível (queda); waypoint Penhasco | Perigo legível |
| **10** | **Crista longa (ridge run)** | Expandir `COL_ZONE_RIDGE` | **Feito (2026-09-09)** — spine Y +10→−275 (~280 m, ~2×); fences/nets/A-nets/flags; `ZONE_RIDGE_IN/OUT/MID`; `ExploreValleyFog` no mid-vale | Fog + vilarejo distante |
| **11** | **Mata densa lateral** | Fora do eixo | **Feito (2026-09-09)** — 22 manchas / 114 `RE_Forest_*` em `COL_ZONE_FOREST`; `|x|≥26`; eixo limpo; colisão Pine hard já existente | `gma-06` laterais |
| **12** | **Bowl / face alternativa 2** | Expandir `COL_ZONE_ALTFACE` | **Feito (2026-09-09)** — 2º corredor `RE_Alt2*` (funil Y 58→−98 → hub); 16 B-nets + 5 flags; `ZONE_ALTFACE_2` / `_MERGE`; pinheiros mid fora do corredor; `AltNet`→netB | Escolha de linha sem labirinto |
| **13** | **Park mid-size** | Expandir `COL_ZONE_PARK` | **Feito (2026-09-09)** — +`RE_ParkBox_2`, +`RE_ParkRail_1`, +`RE_ParkKicker_1` (+flags); `sampleMapRampBoost` + impulso leve no mapa | `gma-07` legível de longe |
| **14** | **Vila + lago densos** | `COL_TOWN` + `COL_ZONE_LAKE` | **Feito (2026-09-10)** — +9 chalés, 4 estradas, 10 lampadas, racks/snowcat/bancos; margem `RE_LakeShore_*` + 14 floes; floes do lago em `COL_ZONE_LAKE`; colisão: road/shore walkable | `gma-03`/`04`/`11` mood (sem wake jogável) |

### Bloco III — Neve fofa e feedback físico (prioridade do jogador)

| # | Etapa | Onde | Entrega mínima | Critério |
|---|--------|------|----------------|----------|
| **15** | **Neve fofa (look)** | Materiais deck + luz | **Feito (2026-09-10)** — `MeshPhysicalMaterial` sheen + roughness 0.97; vertex piste/powder + grain; sol um pouco mais difuso | Neve não parece plástico chapado |
| **16** | **Rastro da prancha (carve trail)** | Runtime (já existe `CarveTrail` — reativar/tunar no Explorar) | **Feito (2026-09-10)** — `CarveTrail` no `GameCanvas`; sulco contínuo + fade ~4 s; mais largo em powder | `05-gma-carve-rastro` / `gma-01` |
| **17** | **Spray + neve que “sai do chão”** | `SnowSpray` + particles | **Feito (2026-09-10)** — spawn no contato board↔chão + lift; taxa ∝ speed×carve×`SNOW_SPRAY_MUL`; powder ↑ / ice ↓; pool 96 | Ao afastar/virar, neve levanta e cai |
| **18** | **Deslocamento local da neve (wake)** | Shader/decal sob a board | **Feito (2026-09-10)** — `SnowWake`: canal+bermas sob a board + ribbon atrás que cede e some (~2,8 s); powder mais fundo | Chão “cede” e abre ao passar |
| **19** | **Árvore reage ao impacto** | Props pine + física | **Feito (2026-09-10)** — `treeReaction` lean/spring ~0,3–0,65 s; shake 0,35–0,6; soft bump quase nada | Feedback tátil sem derrubar árvore |
| **20** | **Tipos de neve jogáveis** | Física + VFX | **Feito (2026-09-10)** — `sampleSnowTypeResort` por \|x\|; grip/friction/yaw/spray/trail/wake distintos; powder↑ spray+rastro; ice↓ grip+slide | Powder = mais spray + rastro fundo; ice = pouco spray + slide |
| **21** | **Corduroy / groomers legíveis** | Deck paint ou decals mid | **Feito (2026-09-10)** — vertex corduroy no eixo; `RR_PisteTrack` realçados; 5× `RE_GroomCat_*` mid laterais; envelope groomer alongado | Leitura “pista tratada” vs powder fora |
| **22** | **Pass final + perf mobile** | Código + prints | **Feito (2026-09-10)** — caps VFX (spray 48/16, trail 28 seg, wake LOD 2); sem `computeVertexNormals` no wake; checklist abaixo | Fechar o ciclo “mapa grande + neve viva” |

---

## Ordem de execução (recomendada)

```
1 → 2 → 3 → 4 → 5 → 6 → 7 → 8          (escala)
  → 9 → 10 → 11 → 12 → 13 → 14         (penhasco / áreas)
    → 15 → 16 → 17 → 18 → 19 → 20 → 21 → 22   (neve viva)
```

**Paralelismo seguro:** 15 (material) pode começar cedo junto com 6–7; **16–19** só depois do Pass 8 (senão calibra no terreno errado).  
**Não** alongar deck (1) e densificar vila (14) no mesmo pass Blender.

---

## Fora de escopo (ainda)

- Mapa aberto clicável tipo Fiedeljoch (`gma-05` full).
- Wake / zip / speedwing **jogáveis**.
- Multijogador / score meta no Explorar.
- Shadow map pesado em tudo (mobile).

---

## Checklist técnico por pass

1. Editar `MapRoot_Resort.blend` → salvar.  
2. Único raycast: `BLOCK_MountainDeck`.  
3. Prefixos: `RR_` rota, `RE_` zonas, `RT_` town, `RL_` lift, `RM_` mid.  
4. Export `resort-map-root.glb`.  
5. Ajustar `RUN_FINISH_SCROLL` / spawn / waypoints se o comprimento mudou.  
6. `node scripts/dbg-snowboard.mjs` + entrada no `CHANGELOG.md`.

---

## Próximo passo imediato

**Etapas 1–22 feitas — plano fechado.** Manutenção / polish sob demanda.

**Ciclo seguinte:** [`PLANO_ALONGAR_DESCIDA.md`](./PLANO_ALONGAR_DESCIDA.md) — alongar parte nevada ×1.35 (**feito 2026-09-10**).

**Depois:** [`PLANO_CAMINHOS_LATERAIS.md`](./PLANO_CAMINHOS_LATERAIS.md) — face ×1.2 + glade / azul / bowl (**feito 2026-09-10**).

### Checklist Etapa 22 (pass final)

- [x] Cap de partículas (spray/ice/clumps ↓ em `DESCENT_ONLY`)
- [x] LOD trail / wake (menos segmentos + update a cada 2 frames)
- [x] Wake sem `computeVertexNormals` por frame
- [x] Redes removidas; caminho = rastros `RR_PisteTrack`
- [x] Tipos de neve + spray + carve + árvore no Explorar
- [ ] Validar 30+ FPS no device alvo (manual)
- [ ] Revisar refs `gma-01`…`13` / `escala-pass` no olho (manual)
