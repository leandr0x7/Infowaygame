# INFO ICE — Caminhos laterais + expansão da face

Atualizado: 2026-09-10  

**Objetivo:** alargar a face e criar três rotas escolhíveis que voltam ao eixo antes da vila.

**Estado:** feito (2026-09-10).

## Decisões

| Item | Valor |
|------|--------|
| Face X | ×1.20 (span 237.5 → **285**) |
| `TRACK_HALF` / `PISTE_HALF` | **170** / **34** |
| C1 Glade L | corredor powder Y ~70→−185, x≈−42; merge hub |
| C2 Pista azul R | groomed Y ~100→−185, x≈+44; merge bancada |
| C3 Bowl powder R | amphitheater ~(65, −340); saída respiro |

## Pipeline

1. [`scripts/tmp-lateral-widen.py`](../../../scripts/tmp-lateral-widen.py) + fix/undo → span X 285.
2. [`scripts/tmp-lateral-routes.py`](../../../scripts/tmp-lateral-routes.py) — sculpt + pines/tracks/flags + `ZONE_*`.
3. Runtime: constants, `sampleSnowTypeResort`, waypoints, SVG, colliders.

## Checklist

- [x] Deck alargado; half-widths atualizados
- [x] Glade / azul / bowl no Blender + GLB
- [x] Waypoints + mapa lobby
- [x] Snow types por rota
- [x] Pinheiros glade/bowl = hard
- [ ] Hard refresh `/dev-ice` (manual)
- [ ] FPS no device (manual)

## Fora de escopo

Open-world, 2º lift, zip/wake jogável.
