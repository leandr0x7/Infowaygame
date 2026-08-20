# Snowboard Data Run — 5 pilares visuais e de gameplay

Referências oficiais (não apagar). O alvo visual é **low poly limpo**, não realismo.

| Arquivo | Uso |
| :--- | :--- |
| `01-carve-rastro-spray.png` | Alvo de **carve**: rastro em fita azul, spray de neve, luz dourada, sombras longas, HUD em barra de vidro. |
| `02-salto-aura-combo.png` | Alvo de **salto**: aura no ar, partículas de movimento, câmera abaixo/atrás, combo flutuando, aviso no topo. |
| `03-estado-atual.png` | Baseline recente: low poly e HUD já existem; falta spray, rastro, sombras e fluidez. |
| `04-gma-estacao.png` | Estação / teleférico / pessoas (Grand Mountain Adventure). |
| `05-gma-carve-rastro.png` | Sulco no chão + corpo inclinando na curva. |
| `gma-14/` | Série de 14 prints GMA (`README.md` na pasta). Etapa atual: **01** face ondulada. |

Fora da Arena e de `atividades`. Só `/jogo/snowboard`.

---

## Pilar 1 — Direção de arte low poly estilizada

**Nas refs:** pinheiros em blocos de cor, neve branca lisa, montanhas que somem na névoa, céu limpo.

**No código hoje:** `ProceduralSlope` já pinta faces com cores sólidas (sem foto). Árvores GLB low poly. `DynamicFog` linear (`#d7e2ec`). Sombras de mesh **desligadas** de propósito (celular).

**Fazer:** materiais `meshStandardMaterial` / vertex colors; sem textura fotográfica. Névoa **exp2** para o fundo “sumir”. Não aumentar polígonos.

## Pilar 2 — Iluminação e sombras suaves

**Nas refs:** sol forte, sombra alongada da árvore e do rider, áreas escuras ainda azuis (neve refletindo).

**No código hoje:** `ambientLight` + `directionalLight` **sem** `castShadow`. `castShadow={false}` em personagem, pista e props.

**Fazer (celular):** `ContactShadows` no rider (leve). Luz ambiente **azulada**. Sol quente. **Não** ligar shadow map em toda a pista (FPS).

## Pilar 3 — VFX e fluidez

**Nas refs (01):** spray branco atrás da prancha na curva; fita translúcida no carve. **(02):** rastro no ar + aura.

**No código hoje:** `SnowSpray` (56 pontos, some no ar), `SnowTracks` (risco no chão), `AtmosphereFX` (neve/vento), `PostFXOverlay` (vinheta CSS). Sem fita de carve nem aura de salto.

**Fazer:** spray mais visível no chão/curva; **trail/ribbon** no carve e no ar; burst no pouso; câmera com atraso de mola (já existe em `CameraRig`) + shake no pouso.

## Pilar 4 — Física e game feel

**Nas refs:** carve com inclinação, salto em parábola, peso na curva.

**No código hoje:** `useSnowboardPhysics` já tem inércia (`DRAG`, `YAW_DAMP`), `lean` no carve, gravidade/jump, compressão de pouso. `Player` inclina o corpo.

**Fazer:** polir constantes se o movimento ainda parecer travado; reforçar lean visual; feedback de pouso (spray extra + câmera). Não trocar o modelo de física por Cannon sem necessidade.

## Pilar 5 — HUD premium

**Nas refs:** uma **barra inferior** de vidro: Pontos · Fluxo (barra + `xN`) · Velocidade km/h · cronômetro/gates. Fonte fina. Aviso no **topo** (`FORA DO CORREDOR` / `FORA DO TERRENO`). Combo no centro.

**No código hoje:** `FreerideHUD` em **cards no topo**, fluxo em %, zoom +/−.

**Fazer:** barra inferior glass; números com transição; fluxo em multiplicador; aviso de fora da pista; zoom discreto.

---

## Ordem de execução

1. Guardar refs nesta pasta (feito).
2. Pilar 2 + 3: luz, névoa exp2, contact shadow, spray, rastro, aura, shake de pouso.
3. Pilar 5: HUD no layout das refs.
4. Pilar 1/4: só o que ainda destoar depois de jogar no celular.
