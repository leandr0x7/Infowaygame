# INFO ICE — Resort map pass (etapa 12)

Atualizado: 2026-09-07  

Prints do pass Blender (`MapRoot_Resort`). Sem IP GMA.

| # | Arquivo | Ângulo |
|---|---------|--------|
| 01 | `01-summit.png` | Cume (shelter / flags) |
| 02 | `02-mid-route.png` | Meio da rota marcada |
| 03 | `03-hub.png` | Hub Z7 |
| 04 | `04-base-lift.png` | Base + lift Z8 |
| 05 | `05-overview.png` | Overview geral |

## GLBs exportados

Pasta: `public/models/environment/glacier/`

Novos / atualizados na etapa 12:
- `summit-shelter.glb`, `ski-rack.glb`, `flag-red.glb`, `flag-blue.glb`, `snowcat.glb`
- `chalet.glb`, `ticket-booth.glb`, `bench.glb`, `base-lodge.glb`
- `lift-pylon.glb`, `gondola.glb`, `route-sign.glb`
- `peak-block-l.glb`, `peak-block-r.glb`, `peak-block-back.glb`
- refresh: `fence-wood-a/b`, `pole-orange/blue`, `safety-net`

**Nota:** composição completa exportada como `resort-map-root.glb` e ligada no jogo com `RESORT_MAP_GLB` (esticada ~1.55× no downhill para START→FINISH).

Span Blender AABB Y ≈ 310 → runLen 480; cume raw z≈−145 → `−START_SCROLL`.
