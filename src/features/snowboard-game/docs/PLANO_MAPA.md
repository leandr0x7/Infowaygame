# INFO ICE — RECOMEÇO DO MAPA (resort / Blender)

Atualizado: 2026-09-07  

## Lógica permanente (gravada)

1. **Crescer o mapa** — criar uma área, fechar o look, **depois** adicionar outras áreas e expandir (não lotar tudo num pedaço).  
2. **Do alto para baixo** — o mapa começa no cume e só desce; há trechos **mais íngremes** e trechos **mais suaves**.  
3. **Face aberta** — sem corredor geométrico tipo vale/tubo.  
4. **Caminho = marcações** — cercas, postes, redes, placas (e depois props de setor) definem onde é a rota; o terreno não “desenha” a pista sozinho.  
5. **Só Blender** até o mapa estar composto; jogo depois.

---

## Princípio visual

- Assets **espalhados**; mapa **cresce** por zonas.  
- Rider segue marcações / escolhe linha no aberto.  
- Refs GMA = mood + estrutura; sem copiar IP.

**Fora de escopo agora:** código do jogo.

---

## 12 etapas

| # | Etapa | Entrega |
|---|--------|---------|
| 1 | Contrato | `MapRoot_Resort` |
| 2 | Silhueta | Massa / peaks |
| 3 | Face aberta | Neve ampla (sem ribbon) |
| 4 | Zonas Z1–Z8 | Empties de conteúdo (crescem com o mapa) |
| 5 | Relevo | Ondulação + **quedas variáveis** (íngreme vs suave) |
| 6 | Natureza | Manchas espalhadas |
| 7 | Gelo | Campo lateral |
| **8** | **Marcações de rota** | Postes/cercas/redes = caminho |
| 9 | Cume | Shelter / rack / snowcat… |
| 10 | Hub + base | Resort |
| 11 | Atmosfera | Sol / haze |
| 12 | Pass + export | Prints + GLBs |

---

## Progresso

| Etapa | Status |
|-------|--------|
| 1–7 | feitos (face aberta + escala ↑ + assets espalhados) |
| **8 Marcações** | **feito** — `COL_RESORT_ROUTE`: postes, cercas, redes (íngreme), placas cume→base |
| **9 Cume** | **feito** — `COL_RESORT_SUMMIT`: shelter, ski racks, snowcat, bandeiras no hub alto (lado da rota) |
| **10 Hub + base** | **feito** — `COL_RESORT_HUB` (chalés/ticket/benches) + `COL_RESORT_BASE` (lodge, pylons, cabos, gondolas) |
| **11 Atmosfera** | **feito** — `COL_RESORT_ATMO`: sol baixo, fill frio, rim neve, world haze |
| **12 Pass + export** | **feito** — prints em `docs/refs/snowboard/resort-pass/` + GLBs kit em `public/models/environment/glacier/` |

**Runtime (2026-09-09):** modo **Explorar** —
- `RESORT_MAP_GLB = true` → `resort-map-root.glb` (deck + lodge/lift/árvores/rota)
- **Pista:** B-Nets nas laterais (guia); A-Nets em trechos externos/perigosos; cercas de madeira **só** em laterais de penhasco (`RR_CliffFence`); madeira da rota antiga fica em `COL_FENCE_CLIFF_STASH` no `.blend`
- **Colisão:** `lib/propColliders.ts` — hard (árvore/casa/pylon/rocha) vs soft/net (amortece); física empurra + corta velocidade + shake
- Fonte editável: `public/models/environment/glacier/MapRoot_Resort.blend`
- Raycast só no `BLOCK_MountainDeck`; props mantêm materiais do Blender
- Waypoints em `config/routeWaypoints.ts` (orientação; sem pontuação)
- Céu procedural (`components/RealSky.tsx`): gradiente + sol + nuvens; IBL gerado do próprio céu
- Sem pontos / km/h / meta; HUD = Sair + próximo marco
- Sem LobbyPreview3D no sandbox (1 Canvas só)
- `GlacierDressing` permanece off (kit procedural ≠ composição Blender)

---

## Regra de ouro

Crescer por áreas · Alto→baixo com inclinações variadas · Caminho = marcações · Sem vale-tubo · Blender primeiro.

---

## Expansão (pista → cidadizinha)

Plano detalhado em [`PLANO_EXPANSAO.md`](./PLANO_EXPANSAO.md) — fases A–E: **concluídas**.

| Fase | Foco |
|------|------|
| **A** | Alongar relevo + elevações + platô da vila |
| **B** | Cidadizinha + casas laterais |
| **C** | Elevador jogável base → cume |
| **D** | NPCs esquiando (+ parados na vila) |
| **E** | Cenários laterais (crista, park, lago…) + mapa |

## Próximo ciclo (escala + neve viva)

Plano ativo: [`PLANO_ESCALA_E_NEVE.md`](./PLANO_ESCALA_E_NEVE.md) — **22 etapas** (alongar/alargar mapa, penhascos, áreas, neve fofa, rastro, deslocamento, árvore reage).
