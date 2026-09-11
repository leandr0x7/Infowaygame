# INFO ICE — Alongar a descida (parte nevada)

Atualizado: 2026-09-10  

**Objetivo:** alongar só a faixa nevada (cume → antes da vila) em ×**1.35** no eixo downhill, sem esticar a cidadizinha/lago.

**Estado:** feito (2026-09-10).

## Decisões

| Item | Valor |
|------|--------|
| Fator Y (Blender) | ×1.35 na neve |
| Corte | Y ≤ −348 (após respiro; vila/lago rígidos) |
| Deck span Y | 564.2 → **736.75** |
| `RUN_FINISH` length | 874 → **1141** (`START` 82 → finish 1223) |
| `RIDE_SPAWN` | 181 → **211** |
| `LIFT_DURATION` | 14 → **18** s |
| Lift board window | −208 → **−272** do finish |

## Pipeline

1. Script [`scripts/tmp-alongar-descida.py`](../../../scripts/tmp-alongar-descida.py) — verts do deck + props; marker `INFO_ICE_STRETCH_SNOW_135`.
2. Reexport [`resort-map-root.glb`](../../../public/models/environment/glacier/resort-map-root.glb).
3. Runtime: `constants.ts`, `routeWaypoints.ts`, `liftStation.ts`, `ExploreValleyFog`, SVG `ResortMap`.

## Checklist

- [x] Stretch seletivo neve ×1.35; vila/lago tamanho preservado
- [x] GLB reexportado
- [x] `RUN_FINISH` / spawn / lift / waypoints / fog
- [x] Fit runtime pelo deck (não bbox da cena / FAR peaks)
- [x] `dbg-snowboard` — render/descida/sem vazio OK (avanço parcial em 54s)
- [ ] Hard refresh manual `/dev-ice` no teu browser
- [ ] FPS ok no device

## Fora de escopo

Alargar face (X), densificar vila, open-world.

**Seguinte:** [`PLANO_CAMINHOS_LATERAIS.md`](./PLANO_CAMINHOS_LATERAIS.md) (**feito 2026-09-10**).
