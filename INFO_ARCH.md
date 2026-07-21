# INFOPLAY — Arquitetura de Dados, Regras de Conteúdo e Requisitos do Cursor

Este arquivo é a fonte única da verdade para a estrutura do InfoPlay. Toda e qualquer alteração no código, novas migrações de banco de dados ou inserção de perguntas via IA/Cursor **deve** seguir rigorosamente os padrões descritos aqui.

---

## 1. As 7 trilhas essenciais e o modo avançado

O conteúdo do InfoPlay é dividido em duas fases de progresso. O aluno só pode visualizar e acessar a Fase 2 após concluir 100% da Fase 1.

### Fase 1: O Essencial (acesso aberto por escolha)

Os alunos podem escolher por qual assunto querem navegar dentro destas 7 trilhas padrão:

1. `ipd` (Introdução à Informática)
2. `windows` (Windows 11 e Recursos Práticos)
3. `seguranca_informacao` (Introdução à segurança digital)
4. `word` (Word e Normas ABNT)
5. `excel` (Excel Essencial e Fórmulas de Negócios)
6. `powerpoint` (PowerPoint e Apresentações Impactantes)
7. `workspace` (Google Workspace e Produtividade em Nuvem)

### Fase 2: Informática Avançada (bloqueada)

- **Identificador:** `informatica_avancada`
- **Regra de trava:** Esta trilha permanece bloqueada e oculta dos modos de Competição e Arena até que o `progresso_licao` do aluno atinja 100% de conclusão nas 7 trilhas da Fase 1.

---

## 2. Comportamento dos modos de jogo

| Modo | Regra de conteúdo | Regra de filtro |
| :--- | :--- | :--- |
| **Aprender — Trilhas** | Sequencial por lição | Fixo por lição. Ordem: Básico → Avançado |
| **Aprender — Computador Online** | Prática hands-on por assunto | 7 assuntos (espelham Fase 1), todos abertos. Somente `pratica_windows` (desktop + teclado). Progresso independente em `progresso_modo_computador`. |
| **Competição** | Global aleatório | Puxa **apenas** as 7 trilhas essenciais (Fase 1). Nível misto. |
| **Treino** | Global aleatório | Filtra pelo nível de dificuldade escolhido pelo aluno. |
| **Duelo** | Por assunto escolhido | Puxa 8 questões aleatórias da trilha selecionada. |

### Modo Computador Online (estrutura de dados)

- **Tabelas:** `modo_computador_assuntos`, `modo_computador_sessoes`, `modo_computador_questoes`, `progresso_modo_computador`
- **Rotas:** `/aprender/computador` → assuntos → sessões → `/aprender/computador/sessao/[id]`
- **Regra:** Questões `pratica_windows` **nunca** entram na Arena. A trilha legada `aprendendo-pc` está **desativada** (`ativo = false`).
- **XP:** Concedido na primeira conclusão de cada sessão via RPC `finalizar_sessao_computador` (fonte `modo_computador`).
- **Prática avançada:** `configuracao_pratica` aceita `noVisualHints`, `contextImage`, `practiceKind: "typing"` com `expectedText`, e atalhos sem `highlightKeys`. Imagens em `public/simulador/`.

---

## 3. Padrão de evolução pedagógica (variantes de questões)

Para fixação profunda, o banco armazena a mesma competência técnica em três formatos de dificuldade progressiva usando as tabelas `questoes` e `questao_variantes`.

### Formato 1: Múltipla escolha / VF (`multipla_escolha` / `verdadeiro_falso`)

- **Objetivo:** Reconhecimento visual básico.
- **Estrutura:** Pergunta direta com 4 alternativas (apenas 1 correta).

### Formato 2: Completar lacuna (`complete_lacuna`)

- **Objetivo:** Lembrança de termos e sintaxe exata.
- **Estrutura:** O enunciado contém a marcação `_____`. A tabela de alternativas guarda os termos de preenchimento, onde o correto deve bater exatamente com o que o aluno digitar ou selecionar do bloco.

### Formato 3: Ordenação de blocos (`ordenacao_blocos`)

- **Objetivo:** Construção lógica (perfeito para fórmulas de Excel ou caminhos do Windows).
- **Estrutura:** A tabela `alternativas` armazena os pedaços da resposta e o campo `ordem` (inteiro) dita a sequência exata.
  - *Exemplo:* `[=SOMASE(]` (ordem 1), `[A1:A10;]` (ordem 2), `[">50") ]` (ordem 3).

---

## 4. Modelagem de banco de dados (padrão SQL seed)

Sempre que gerar novos inserts no arquivo `seed_conteudo.sql`, certifique-se de preencher os metadados corretamente para não quebrar as RPCs da Arena e do Duelo.

### Tabela `questoes`

```sql
INSERT INTO questoes (id, licao_id, trilha_slug, tipo_questao, enunciado, explicacao, dificuldade, ordem)
VALUES
(
  'uuid-aqui',
  'uuid-da-licao',
  'excel',
  'multipla_escolha',
  'Enunciado da questão?',
  'Explicação didática para o feedback do aluno.',
  'intermediario',
  1
);
```

### Tabela `alternativas`

```sql
INSERT INTO alternativas (id, questao_id, texto_alternativa, correta, ordem)
VALUES
(
  'uuid-alternativa',
  'uuid-da-questao',
  'Texto da resposta',
  TRUE,
  1
);
```

### Tabela `questao_variantes` (revisões espaçadas e repetições dinâmicas)

```sql
INSERT INTO questao_variantes (id, questao_pai_id, tipo_questao, enunciado, configuracao_variante)
VALUES
(
  'uuid-variante',
  'uuid-da-questao-original',
  'complete_lacuna',
  'Texto com _____ para o aluno completar.',
  '{"gabarito": "PROCX"}'
);
```

---

## 5. Instrução comportamental para o Cursor

- **NUNCA** misture dados das tabelas de `atividades` com o fluxo da Arena/Duelo.
- **NUNCA** mude a estrutura das rotas sem garantir que o middleware/proxy valide se o usuário está logado no Supabase.
- Ao criar queries de sorteio na Arena (`arena_questoes`), aplique o filtro `WHERE trilha_slug != 'informatica_avancada'` por padrão, a menos que o parâmetro do usuário explicitamente autorize a trilha avançada.
- **Moedas / loja:** saldo em `profiles.moedas`; coleta via conquistas (`coletar_moedas_conquista`); gastos em `loja_itens` (restaurar ofensiva, tags, molduras). Não misturar com Atividades.

## 📏 6. DIRETRIZ DE ESCALA DE CONTEÚDO (META: 100 LIÇÕES)
- Cada uma das 7 trilhas essenciais deve evoluir progressivamente até atingir a meta de **100 lições**.
- Cada lição deve conter estritamente **5 questões** no modo 'Aprender' (progresso fixo ordenado do básico ao intermediário/avançado).
- As lições são agrupadas em Módulos Temáticos de 10 a 15 lições para manter a navegação scannable no app.