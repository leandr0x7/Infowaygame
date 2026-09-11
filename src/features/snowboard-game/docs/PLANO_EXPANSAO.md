# INFO ICE — Plano de expansão do mapa (pista → cidadizinha)

Atualizado: 2026-09-09  

**Visão:** uma **pista principal no meio** que desce o vale e **chega numa cidadizinha** no fundo — mood das refs `gma-03` (vale/vilarejo), `gma-04` (rua de chalés), `gma-13` (lifts), `resort-pass/05-overview`. Sem copiar IP GMA.

**Fonte editável:** `public/models/environment/glacier/MapRoot_Resort.blend`  
**Runtime:** `resort-map-root.glb` + colisão em `propColliders.ts`

**Regras que já valem (não quebrar):**
1. Crescer **por zonas** (fechar look → depois expandir).
2. Alto → baixo, inclinações variadas.
3. Face aberta (sem tubo).
4. Caminho = marcações (B-Nets laterais; madeira só em penhasco).
5. Eixo da pista **limpo** (sem cones/placas no meio).
6. Blender primeiro; jogo depois (exceto lift/NPC que precisam de runtime).

---

## Norte visual (o que o jogador deve sentir)

```
  [CUME] shelter / flags
     │  face aberta + B-nets + rastros
     ▼
  [MEIO] hub / park leve / NPCs cruzando
     │  mais íngreme → redes A em perigo
     ▼
  [BASE] lodge + lift (volta pro cume)
     │
     ▼
  [CIDADIZINHA] rua de chalés, luzes, gente parada
     (fim da descida / overview)
```

Refs âncora:
| Trecho | Ref |
|--------|-----|
| Face / sulcos | `gma-01`, `gma-06`, `gma-09` |
| Cristas / penhasco | `gma-02`, `gma-08` |
| Vilarejo no vale | `gma-03`, `gma-04` |
| Lift cheio | `gma-13`, `resort-pass/04-base-lift` |
| Overview | `resort-pass/05-overview` |

---

## Fase A — Relevo + eixo (fundação)

**Status: feito (2026-09-09)** — deck ×1.4, bowls/íngreme, platô `ZONE_TOWN`, nets/rastros no eixo, `RUN_FINISH` 672, waypoint Cidadizinha.

**Objetivo:** a pista “ler” como uma descida real até um fundo de vale.

| # | Entrega | Onde | Critério de pronto |
|---|---------|------|--------------------|
| A1 | Alongar o deck ~1.3–1.5× no downhill (mais scroll até a base) | Blender `BLOCK_MountainDeck` | Descida > ~60–90 s sem ficar plana |
| A2 | Elevações novas: 2–3 bowls / lombadas no meio; 1 trecho íngreme antes da base | Blender sculpt / displacer | Rider acelera e freia naturalmente |
| A3 | Platô da **cidadizinha** no fim (quase plano, Y baixo) | Blender | Scroll final = zona “rua”, não precipício |
| A4 | Recolocar B/A-nets e rastros no novo eixo | Blender | Eixo limpo; redes nas laterais |
| A5 | Atualizar `START_SCROLL` / `RIDE_END` / waypoints | Código | Física cola no deck novo |

**Fora desta fase:** casas densas, NPCs, lift jogável.

---

## Fase B — Cidadizinha + casas na rota

**Status: feito (2026-09-09)** — `COL_TOWN` (rua em L: chalés + lodge + ticket + benches + kiosk), `COL_MID_CABINS` (5 cabanas laterais), materiais madeira/telhado neve; colisão `RT_`/`RM_Cabin`.

**Objetivo:** chegar embaixo e ver uma **vila**, não só lodge isolado.

| # | Entrega | Onde | Critério |
|---|---------|------|----------|
| B1 | Cluster base: 6–12 chalés + ticket + benches + postes de luz | Blender `COL_TOWN` | Silhueta legível de longe (ref `gma-03/04`) |
| B2 | 3–5 casas / cabanas **fora** da pista no mid-route (laterais) | Blender | Não invadem o corredor; colisão hard |
| B3 | Rua da vila perpendicular ou em L no platô (cercas madeira só aqui / penhasco) | Blender | Pista desemboca na rua, não atravessa casas |
| B4 | Materiais: madeira escura + telhado neve (kit atual + variantes de cor) | Blender | Low-poly limpo, sem textura foto |
| B5 | Waypoint “Cidadizinha” / Plaza no fim | Código `routeWaypoints` | HUD aponta para a vila |

**Assets:** reusar `chalet`, `base-lodge`, `ticket-booth`, `bench`; se faltar variedade, 1–2 variantes no Blender (não Kenney suburbano no eixo alpino).

---

## Fase C — Elevador de volta ao cume

**Status: feito (2026-09-09)** — linha `COL_LIFT_LINE` (pylons/cabo/gondolas); `ZONE_LIFT_BOARD` / `ZONE_LIFT_TOP`; `LiftRide` no GameCanvas; botão **Pegar teleférico** no `ExploreHUD`; subida ~11 s até `RIDE_SPAWN_SCROLL`.

**Objetivo:** na base (ou na vila), **pegar o lift** e voltar para cima — loop de explorar.

| # | Entrega | Onde | Critério |
|---|---------|------|----------|
| C1 | Visual: pylons + cabo + gondolas/cadeiras ao longo da lateral da pista | Blender (já há base; densificar) | Linha contínua base→cume |
| C2 | Zona de embarque (base) + desembarque (cume) com placa / trigger | Blender + código | Volume claro “entrar no lift” |
| C3 | Runtime: estado `LIFTING` (já existia legado) — mover rider ao longo do cabo, sem física de neve | Código | Não cai; câmera acompanha |
| C4 | Prompt HUD “Pegar teleférico” / “Sair” | `ExploreHUD` | 1 botão; sandbox sem score |
| C5 | Tempo de subida ~8–12 s; spawn de novo no `RIDE_SPAWN_SCROLL` | Código | Loop infinito de explorar |

**Nota:** T-bar/dummies da ref `gma-13` = visual; o elevador **jogável** é uma linha só (prioridade).

---

## Fase D — NPCs esquiando

**Status: feito (2026-09-09)** — `ExploreNpcs` (6 em lanes laterais + 6 estáticos na vila/lift); `npcColliders` soft bump; empties `NPC_Path_*` / `NPC_Stand_*` no Blender.

**Objetivo:** a pista parecer viva (várias pranchas já passaram + gente descendo).

| # | Entrega | Onde | Critério |
|---|---------|------|----------|
| D1 | 4–8 NPCs em splines paralelas ao eixo (offset lateral ±2–6 m) | Código + empties Blender `NPC_Path_*` | Andam só downhill; loop ou despawn na base |
| D2 | Modelo: rider low-poly existente (clone do loadout) ou dummy capsule+board | Código | 30+ FPS no mobile alvo |
| D3 | Colisão leve com NPC (soft bump, não hard como árvore) | `propColliders` / física | Empurra / freia suave |
| D4 | 3–6 NPCs **parados** na vila / fila do lift | Blender ou código estático | Só visual |
| D5 | Densidade por zona (mais no mid, menos no cume) | Config | Não lotar o eixo |

**Ordem sugerida:** D1–D2 primeiro (fantasmas na pista); colisão depois.

---

## Fase E — Outros cenários (ramificações)

**Status: feito (2026-09-09)** — E1–E4 (crista/park/lago/face) + **E5** mapa lobby/HUD com waypoints reais da descida INFO ICE.

Só depois de A–C estáveis. Cada um = **zona lateral**, não substitui a pista principal.

| # | Cenário | Ref | Entrega mínima |
|---|---------|-----|----------------|
| E1 | Crista / cliff ride (A-nets + madeira) | `gma-02`, `gma-08` | Bifurcação marcada; volta ao eixo |
| E2 | Mini-park (box + kicker) perto do hub | `gma-07` | **Feito** — visual + grind em `RE_ParkBox_*` / `RE_ParkRail_*` (`mapGrindRails`) |
| E3 | Lago / gelo no fundo do vale (ao lado da vila) | `gma-03`, `gma-11` | Visual + colisão; sem nadar |
| E4 | Face aberta alternativa (poucas árvores) | `gma-06` | Segundo corredor B-net |
| E5 | Mapa do lobby / minimapa da *nossa* descida | `gma-05` | **Feito** — SVG com `ROUTE_WAYPOINTS`; lobby aba Mapa; botão Mapa no `ExploreHUD` |

---

## Ordem de execução (recomendada)

```
A (relevo + eixo)
  → B (cidadizinha + casas)
    → C (elevador jogável)
      → D (NPCs na pista)
        → E (cenários laterais, um por vez)
```

**Não fazer em paralelo** A+E ou B+D no mesmo pass — o look some e o GLB explode de novo.

---

## Checklist técnico por pass Blender

1. Editar no `MapRoot_Resort.blend` (salvar sempre).  
2. Manter `BLOCK_MountainDeck` como **único** mesh de raycast.  
3. Props com prefixo claro: `RH_` hub, `RT_` town, `RB_` base, `RN_` NPC paths, `RR_` rota.  
4. Export `resort-map-root.glb` (só visibles; stash fora).  
5. `node scripts/dbg-snowboard.mjs` — render, descida, sem queda no vazio.  
6. Entrada no `CHANGELOG.md`.

---

## Fora de escopo (de propósito, por enquanto)

- Mapa aberto tipo Fiedeljoch com várias montanhas clicáveis.  
- Zip / wake / speedwing **jogáveis**.  
- Multijogador.  
- Score / km / meta (modo Explorar fica limpo).  
- Shadow map em tudo (mobile).

---

## Próximo passo imediato

**Ciclo A–E + polish grind park concluídos.**  
Próximo ciclo: [`PLANO_ESCALA_E_NEVE.md`](./PLANO_ESCALA_E_NEVE.md) — Etapa **1** (alongar deck) em diante.
