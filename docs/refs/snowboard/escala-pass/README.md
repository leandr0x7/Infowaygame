# INFO ICE — Pass de escala (Etapa 8)

Atualizado: 2026-09-09  

Prints EEVEE do `MapRoot_Resort.blend` após etapas 1–7 (alongar, alargar, bowls, íngreme, far peaks, marcações, waypoints).  
Sem IP GMA. GLB: `public/models/environment/glacier/resort-map-root.glb`.

| # | Arquivo | Ângulo |
|---|---------|--------|
| 01 | `01-cume.png` | Cume / face alta (nets + lift no horizonte) |
| 02 | `02-mid.png` | Meio da pista (park / bancadas) |
| 03 | `03-steep.png` | Íngreme → vale (overview) |
| 04 | `04-vila.png` | Platô da cidadizinha / base |

## Checklist de aprovação (Bloco I)

- [ ] Face larga (não corredor)
- [ ] Descida “dura” mais tempo (escala ×1.3)
- [ ] Bowls/bancadas legíveis nas laterais
- [ ] Íngreme contínuo + respiro antes da vila
- [ ] Silhueta / haze de fundo
- [ ] Marcações laterais; eixo limpo
- [ ] Vila reconhecível no fim

**Próximo:** se OK → Bloco II Etapa 9 (penhasco). Se algo falhar, corrigir antes de expandir zonas.

## Dev

```bash
node scripts/pass-escala.mjs   # tenta in-game (WebGL); Blender EEVEE = fonte deste pass
```

`window.__INFO_ICE_WARP(scroll, x)` — teleport dev para dbg.
