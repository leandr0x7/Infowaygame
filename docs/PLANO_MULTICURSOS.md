# Plano — InfoPlay multi-cursos

Ordem: **Farmácia → Inglês → Manutenção de Computadores → Design Gráfico → Técnicas Administrativas**.

## Princípio

Um sistema só, com um campo **curso** que separa o conteúdo. Toda a estrutura de hoje
(trilha → módulo → lição → quiz → questão → alternativas, atividades por aula, turmas,
XP, ofensiva, ranking, loja, amigos, chat, clã) continua igual. O curso decide:

1. **Qual conteúdo** o aluno vê (trilhas, aulas, questões da Arena).
2. **Qual cara** a interface tem (cores, ícones, ilustrações, nomes das áreas).
3. **Quais áreas** aparecem (Modo Computador, Word, Concurso e InfoIce são só de Informática).

## O que já existe e será reaproveitado

| Já existe | Uso no multi-curso |
|---|---|
| `turmas.curso` (texto, padrão `'Informática'`) | vira a chave do curso da turma |
| `profiles.curso` (espelhado da turma no cadastro) | curso do aluno |
| `trilhas` → `modulos` → `licoes` → `quizzes` → `questoes` | sem mudança; só ganha o dono (curso) na trilha |
| `atividades` (aulas por módulo) | herdam o curso pelo módulo/trilha |
| `areas_app` + liberação por usuário | ligar o curso novo só para turmas de teste |
| tipos de questão (múltipla, V/F, lacuna, ordenação, digitada, imagem) | servem para todos os cursos |

## Fase 0 — Base multi-curso (sem mudança visível)

1. Tabela `cursos`: `slug`, `nome`, `icone`, `cor_primaria`, `cor_secundaria`, `ordem`, `ativo`.
   Seeds: `informatica` (ativo), `farmacia`, `ingles`, `manutencao`, `design`, `administrativo` (inativos).
2. `trilhas.curso_slug` → FK para `cursos`, preenchido `'informatica'` em tudo que existe.
3. `turmas.curso_slug` e `profiles.curso_slug` (backfill a partir do texto atual → `'informatica'`).
4. Função `meu_curso()` (SQL) e hook `useCurso()` (front) — fonte única do curso atual.
5. Filtrar por curso em todos os pontos que puxam conteúdo:
   - Aprender (lista de trilhas, caminho, revisão)
   - Atividades / Professor → Liberar / Painel → Atividades
   - Pool de questões da Arena, Duelo, Dinâmica, Campeonato, Sala custom, Treino
6. Admin/Dev continua vendo todos os cursos (seletor de curso no painel).

**Pronto quando:** Informática funciona exatamente igual e o banco já aceita outro curso.

## Fase 1 — Cadastro e professores por curso

- Cadastro: escolher o **curso** antes do professor/dia/horário (ou um código por curso, ex.: `FARM2026`).
- Lista de professores por curso (hoje `PROFESSORES_CADASTRO` é fixa no código → mover para o banco).
- Turma criada automaticamente já nasce com `curso_slug`.
- Painel: filtro por curso em turmas, alunos, ranking e liberações.

## Fase 2 — Interface por curso (tema)

- `CursoProvider` aplica tokens de cor (`--accent`, gradientes) e textos da marca por curso.
- Mapa de áreas por curso: esconder Modo Computador, Word, Concurso, InfoIce fora de Informática.
- Cards e artes da tela Aprender / Arena por curso (ex.: Farmácia com cápsulas e frascos).
- Patentes, emblemas, loja e social continuam **iguais para todos**.

## Fase 3 — Farmácia (primeiro curso novo)

1. Grade curricular da escola → trilhas/módulos/aulas (preciso do material das aulas).
2. Questões por aula (múltipla, V/F, lacuna, digitada para cálculo de dosagem, imagem de medicamento/receita).
3. Atividades por aula (mesmo modelo de Informática).
4. Arte/tema Farmácia.
5. Piloto: liberar para **uma turma** via `areas_app` (modo `selecionados`), depois todos.

## Fases 4–7 — Demais cursos (mesmo roteiro da Fase 3)

| Curso | Particularidade |
|---|---|
| Inglês | questões de **áudio** (listening) e pronúncia → novo tipo de questão; vocabulário por imagem |
| Manutenção de Computadores | muita imagem de peça/hardware; dá para reaproveitar parte de Informática |
| Design Gráfico | imagem pesada (cores, tipografia, comparar layouts) → comprimir tudo |
| Técnicas Administrativas | texto/documentos; reaproveita bem o modelo atual e o Word |

## Decisões em aberto

1. **Ranking da Arena:** separado por curso ou um só para todos? (recomendado: separado, com social compartilhado)
2. **Aluno em dois cursos:** permitir troca de curso no perfil ou um curso por conta?
3. **Nome do app:** continua "InfoPlay" para todos ou nome/marca por curso?

## Riscos

- **Supabase Storage já está em 183% do plano grátis** — cursos com muita imagem (Farmácia, Manutenção,
  Design) vão piorar. Antes da Fase 3: limpar imagens órfãs e comprimir uploads (~200 KB) ou subir de plano.
- Funções da Arena sem filtro de curso misturariam questões — a Fase 0 precisa cobrir todas antes de ativar outro curso.
