# Catálogo de questões e alternativas — Trilhas InfoPlay

Gerado em **2026-09-29** a partir do banco Supabase ao vivo (`questoes` + `alternativas`, via quizzes → lições → módulos).

> **Arquivo completo em texto:** [`docs/TODAS_QUESTOES.txt`](./TODAS_QUESTOES.txt)

> **Legenda:** `[CORRETA]` = alternativa correta. Em `ordenacao_blocos`, `(N)` = ordem. Tipos: `multipla_escolha`, `verdadeiro_falso`, `complete_lacuna`, `ordenacao_blocos`, `resposta_digitada`, `multipla_selecao`, `pratica_windows`.

## Resumo

| Trilha | Slug | Questões |
|--------|------|----------|
| Informática Básica | `informatica-basica` | 9 |
| Introdução ao Processamento de Dados | `ipd` | 120 |
| Windows 11 | `windows` | 140 |
| Introdução à segurança digital | `seguranca_informacao` | 121 |
| Microsoft Word | `word` | 250 |
| Microsoft Excel | `excel` | 139 |
| Microsoft PowerPoint | `powerpoint` | 132 |
| Google Workspace | `workspace` | 73 |
| Informática Avançada | `informatica_avancada` | 10 |
| **Total** | | **994** |

---

O enunciado completo com alternativas está em **`docs/TODAS_QUESTOES.txt`** (arquivo de texto único, pronto para copiar/imprimir).

Para regenerar: exportar cada trilha do banco para `docs/catalogo-questoes/parts/<slug>.txt` e rodar:

```bash
node scripts/assemble-catalogo-questoes.mjs
```
