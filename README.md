# Infoway — Plataforma Gamificada de Informática

Plataforma estilo Duolingo/Mimo para ensino de informática, com XP, ofensiva semanal, ranking e área do professor.

## Stack

- **Next.js 16** (App Router) + **Tailwind CSS**
- **Supabase** (Auth, Postgres, Realtime, RLS)

## Configuração

### 1. Supabase

1. Crie um projeto em [supabase.com](https://supabase.com)
2. No SQL Editor, execute o conteúdo de:
   - `supabase/migrations/20240617000000_initial_schema.sql`
   - `supabase/seed.sql`
3. Em **Authentication → Providers**, habilite Email (confirmação desabilitada para MVP)
4. Copie URL e anon key do projeto

### 2. Variáveis de ambiente

```bash
cp .env.local.example .env.local
```

Preencha:

```
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon
```

### 3. Rodar localmente

```bash
npm install
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000)

## Primeiro uso

| Papel | Como configurar |
|-------|-----------------|
| **Aluno** | Cadastre-se com código `INFO2026` (seed) |
| **Professor** | Crie conta, depois no SQL Editor: `UPDATE profiles SET role = 'teacher' WHERE username = 'seu_usuario';` |

## Estrutura

- `/aprender` — Mapa da trilha e lições
- `/quiz/[licaoId]` — Quiz interativo
- `/ranking` — Leaderboard semanal (Realtime)
- `/perfil` — Seu perfil e certificados
- `/professor/questoes` — CRUD de perguntas
- `/professor/turmas` — Turmas e códigos de convite

## Conteúdo

A trilha demo "Informática Básica" vem no seed. Para adicionar perguntas baseadas nos documentos das aulas, use a área do professor ou insira diretamente nas tabelas `questoes` e `alternativas`.
