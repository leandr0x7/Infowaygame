/**
 * Gera migration: Word 145 Q → 29 lições × 5.
 * Mantém triplets Rayane (e8…xx1/2/3) juntos ao empacotar.
 */
import fs from "node:fs";

const IDS = `
a5a5a5a5-0000-4000-8000-000000000107
a5a5a5a5-0000-4000-8000-000000000108
a5a5a5a5-0000-4000-8000-000000000109
a5a5a5a5-0000-4000-8000-000000000110
a5a5a5a5-0000-4000-8000-000000000111
c7c7c7c7-0000-4000-8000-000000000007
c7c7c7c7-0000-4000-8000-000000000008
e8e8e8e8-0000-4000-8000-000000200061
e8e8e8e8-0000-4000-8000-000000200062
e8e8e8e8-0000-4000-8000-000000200063
e8e8e8e8-0000-4000-8000-000000200221
e8e8e8e8-0000-4000-8000-000000200222
e8e8e8e8-0000-4000-8000-000000200223
e8e8e8e8-0000-4000-8000-000000200451
e8e8e8e8-0000-4000-8000-000000200452
e8e8e8e8-0000-4000-8000-000000200453
e8e8e8e8-0000-4000-8000-000000200461
e8e8e8e8-0000-4000-8000-000000200462
e8e8e8e8-0000-4000-8000-000000200463
e8e8e8e8-0000-4000-8000-000000200471
e8e8e8e8-0000-4000-8000-000000200472
e8e8e8e8-0000-4000-8000-000000200473
a5a5a5a5-0000-4000-8000-000000000112
a5a5a5a5-0000-4000-8000-000000000113
a5a5a5a5-0000-4000-8000-000000000114
a5a5a5a5-0000-4000-8000-000000000115
a5a5a5a5-0000-4000-8000-000000000116
e8e8e8e8-0000-4000-8000-000000200101
e8e8e8e8-0000-4000-8000-000000200102
e8e8e8e8-0000-4000-8000-000000200103
e8e8e8e8-0000-4000-8000-000000200111
e8e8e8e8-0000-4000-8000-000000200112
e8e8e8e8-0000-4000-8000-000000200113
e8e8e8e8-0000-4000-8000-000000200171
e8e8e8e8-0000-4000-8000-000000200172
e8e8e8e8-0000-4000-8000-000000200173
e8e8e8e8-0000-4000-8000-000000200181
e8e8e8e8-0000-4000-8000-000000200182
e8e8e8e8-0000-4000-8000-000000200183
e8e8e8e8-0000-4000-8000-000000200231
e8e8e8e8-0000-4000-8000-000000200232
e8e8e8e8-0000-4000-8000-000000200233
e8e8e8e8-0000-4000-8000-000000200391
e8e8e8e8-0000-4000-8000-000000200392
e8e8e8e8-0000-4000-8000-000000200393
e8e8e8e8-0000-4000-8000-000000200401
e8e8e8e8-0000-4000-8000-000000200402
e8e8e8e8-0000-4000-8000-000000200403
e8e8e8e8-0000-4000-8000-000000200411
e8e8e8e8-0000-4000-8000-000000200412
e8e8e8e8-0000-4000-8000-000000200413
a5a5a5a5-0000-4000-8000-000000000117
a5a5a5a5-0000-4000-8000-000000000118
a5a5a5a5-0000-4000-8000-000000000119
a5a5a5a5-0000-4000-8000-000000000120
a5a5a5a5-0000-4000-8000-000000000121
e8e8e8e8-0000-4000-8000-000000200121
e8e8e8e8-0000-4000-8000-000000200122
e8e8e8e8-0000-4000-8000-000000200123
e8e8e8e8-0000-4000-8000-000000200131
e8e8e8e8-0000-4000-8000-000000200132
e8e8e8e8-0000-4000-8000-000000200133
e8e8e8e8-0000-4000-8000-000000200241
e8e8e8e8-0000-4000-8000-000000200242
e8e8e8e8-0000-4000-8000-000000200243
e8e8e8e8-0000-4000-8000-000000200301
e8e8e8e8-0000-4000-8000-000000200302
e8e8e8e8-0000-4000-8000-000000200303
e8e8e8e8-0000-4000-8000-000000200421
e8e8e8e8-0000-4000-8000-000000200422
e8e8e8e8-0000-4000-8000-000000200423
a5a5a5a5-0000-4000-8000-000000000122
a5a5a5a5-0000-4000-8000-000000000123
a5a5a5a5-0000-4000-8000-000000000124
a5a5a5a5-0000-4000-8000-000000000125
a5a5a5a5-0000-4000-8000-000000000126
e8e8e8e8-0000-4000-8000-000000200271
e8e8e8e8-0000-4000-8000-000000200272
e8e8e8e8-0000-4000-8000-000000200273
e8e8e8e8-0000-4000-8000-000000200281
e8e8e8e8-0000-4000-8000-000000200282
e8e8e8e8-0000-4000-8000-000000200283
a5a5a5a5-0000-4000-8000-000000000127
a5a5a5a5-0000-4000-8000-000000000128
a5a5a5a5-0000-4000-8000-000000000129
a5a5a5a5-0000-4000-8000-000000000130
a5a5a5a5-0000-4000-8000-000000000131
e8e8e8e8-0000-4000-8000-000000200211
e8e8e8e8-0000-4000-8000-000000200212
e8e8e8e8-0000-4000-8000-000000200213
a5a5a5a5-0000-4000-8000-000000000132
a5a5a5a5-0000-4000-8000-000000000133
a5a5a5a5-0000-4000-8000-000000000134
a5a5a5a5-0000-4000-8000-000000000135
a5a5a5a5-0000-4000-8000-000000000136
c7c7c7c7-0000-4000-8000-000000000009
e8e8e8e8-0000-4000-8000-000000200251
e8e8e8e8-0000-4000-8000-000000200252
e8e8e8e8-0000-4000-8000-000000200253
e8e8e8e8-0000-4000-8000-000000200261
e8e8e8e8-0000-4000-8000-000000200262
e8e8e8e8-0000-4000-8000-000000200263
e8e8e8e8-0000-4000-8000-000000200291
e8e8e8e8-0000-4000-8000-000000200292
e8e8e8e8-0000-4000-8000-000000200293
e8e8e8e8-0000-4000-8000-000000200311
e8e8e8e8-0000-4000-8000-000000200312
e8e8e8e8-0000-4000-8000-000000200313
e8e8e8e8-0000-4000-8000-000000200331
e8e8e8e8-0000-4000-8000-000000200332
e8e8e8e8-0000-4000-8000-000000200333
e8e8e8e8-0000-4000-8000-000000200341
e8e8e8e8-0000-4000-8000-000000200342
e8e8e8e8-0000-4000-8000-000000200343
e8e8e8e8-0000-4000-8000-000000200351
e8e8e8e8-0000-4000-8000-000000200352
e8e8e8e8-0000-4000-8000-000000200353
e8e8e8e8-0000-4000-8000-000000200371
e8e8e8e8-0000-4000-8000-000000200372
e8e8e8e8-0000-4000-8000-000000200373
e8e8e8e8-0000-4000-8000-000000200381
e8e8e8e8-0000-4000-8000-000000200382
e8e8e8e8-0000-4000-8000-000000200383
e8e8e8e8-0000-4000-8000-000000200431
e8e8e8e8-0000-4000-8000-000000200432
e8e8e8e8-0000-4000-8000-000000200433
e8e8e8e8-0000-4000-8000-000000200441
e8e8e8e8-0000-4000-8000-000000200442
e8e8e8e8-0000-4000-8000-000000200443
e8e8e8e8-0000-4000-8000-000000200481
e8e8e8e8-0000-4000-8000-000000200482
e8e8e8e8-0000-4000-8000-000000200483
e8e8e8e8-0000-4000-8000-000000200491
e8e8e8e8-0000-4000-8000-000000200492
e8e8e8e8-0000-4000-8000-000000200493
e8e8e8e8-0000-4000-8000-000000200501
e8e8e8e8-0000-4000-8000-000000200502
e8e8e8e8-0000-4000-8000-000000200503
a5a5a5a5-0000-4000-8000-000000000137
a5a5a5a5-0000-4000-8000-000000000138
a5a5a5a5-0000-4000-8000-000000000139
a5a5a5a5-0000-4000-8000-000000000140
a5a5a5a5-0000-4000-8000-000000000141
a5a5a5a5-0000-4000-8000-000000000142
a5a5a5a5-0000-4000-8000-000000000143
`
  .trim()
  .split(/\n/)
  .map((s) => s.trim())
  .filter(Boolean);

if (IDS.length !== 145) {
  console.error("Expected 145 ids, got", IDS.length);
  process.exit(1);
}

/**
 * Empacota mantendo triplets e8 juntos.
 * Fallback: fatia linear de 5 (145÷5=29).
 */
function packLessons(ids) {
  const atomic = [];
  for (let i = 0; i < ids.length; ) {
    const id = ids[i];
    if (id.startsWith("e8e8e8e8")) {
      atomic.push(ids.slice(i, i + 3));
      i += 3;
    } else {
      atomic.push([id]);
      i += 1;
    }
  }

  const out = [];
  let cur = [];
  const queue = atomic.slice();
  while (queue.length) {
    const g = queue[0];
    if (cur.length + g.length <= 5) {
      cur.push(...queue.shift());
      if (cur.length === 5) {
        out.push(cur);
        cur = [];
      }
      continue;
    }
    const need = 5 - cur.length;
    let filled = 0;
    const borrowIdx = [];
    for (let j = 0; j < queue.length && filled < need; j++) {
      if (queue[j].length === 1) {
        borrowIdx.push(j);
        filled += 1;
      } else break;
    }
    if (cur.length > 0 && filled === need) {
      for (const j of borrowIdx.reverse()) {
        cur.push(...queue.splice(j, 1)[0]);
      }
      out.push(cur);
      cur = [];
      continue;
    }
    return null;
  }
  if (cur.length) return null;
  return out.length === 29 && out.every((l) => l.length === 5) ? out : null;
}

let lessons = packLessons(IDS);
if (!lessons) {
  console.warn("Triplet pack falhou; usando fatia linear de 5.");
  lessons = [];
  for (let i = 0; i < IDS.length; i += 5) lessons.push(IDS.slice(i, i + 5));
}

if (lessons.some((l) => l.length !== 5) || lessons.length !== 29) {
  console.error("Pack failed", {
    n: lessons.length,
    sizes: lessons.map((l) => l.length),
  });
  process.exit(1);
}

// Títulos alinhados à fatia linear (ordem pedagógica atual das 145 Qs)
const TITLES = [
  "Conhecendo o Word",
  "Zoom, texto de teste e LibreOffice",
  "Novo documento e usos",
  "Popularidade e extensão .docx",
  "Extensão .docx e formatação básica",
  "Itálico, seleção e maiúsculas",
  "Limpar formatação e negrito",
  "Atalhos de negrito e realce",
  "Realce e marcas de parágrafo",
  "Tab, recuo e kerning",
  "Kerning, página e margens",
  "Impressão, cor da página e guias",
  "Guias e quebra de página",
  "Cabeçalho na capa e vincular",
  "Seções, colunas e capitular",
  "Bordas, clipboard e imagens",
  "Imagens e células de tabela",
  "Tabelas e gráficos",
  "Modelos, currículo e ABNT",
  "Proteger e localizar/substituir",
  "Controlar alterações e senha",
  "Sumário e inspecionar documento",
  "Propriedades e ortografia",
  "Referências cruzadas",
  "Navegação e aceitar alterações",
  "Comparar documentos e ortografia",
  "Modo protegido e atualizar campos",
  "Campos dinâmicos e revisão final",
  "Desafio Final: Word e ABNT",
];

function pad(n) {
  return String(n).padStart(12, "0");
}
function licaoId(i) {
  if (i < 7) return `a3a3a3a3-0000-4000-8000-${pad(21 + i)}`;
  return `a3a3a3a3-0000-4000-8000-${pad(400 + (i - 7))}`;
}
function quizId(i) {
  if (i < 7) return `a4a4a4a4-0000-4000-8000-${pad(21 + i)}`;
  return `a4a4a4a4-0000-4000-8000-${pad(400 + (i - 7))}`;
}

const MODULOS = [
  {
    id: "a2a2a2a2-0000-4000-8000-000000000009",
    titulo: "1. Interface e Primeiros Passos",
    subtitulo: "Conhecer o Word, criar documentos e formatar texto",
    ordem: 0,
    from: 0,
    to: 9,
  },
  {
    id: "a2a2a2a2-0000-4000-8000-000000000010",
    titulo: "2. Layout e Estrutura",
    subtitulo: "Página, cabeçalhos, colunas, imagens e tabelas",
    ordem: 1,
    from: 10,
    to: 19,
  },
  {
    id: "a2a2a2a2-0000-4000-8000-000000000011",
    titulo: "3. Recursos Avançados e ABNT",
    subtitulo: "Modelos, revisão, referências e desafio final",
    ordem: 2,
    from: 20,
    to: 28,
  },
];

const TRILHA = "a1a1a1a1-0000-4000-8000-000000000004";
const lines = [];
const L = (s = "") => lines.push(s);

L("-- Reorganiza trilha Word: 145 questões ativas → 29 lições × 5 (INFO_ARCH §6).");
L("-- Não apaga questões; reatribui quiz_id/ordem. Práticas Simulador (ativo=false) intactas.");
L("-- Arena/Duelo/Treino continuam usando trilha_slug='word' (~149 questões totais).");
L("");
L("BEGIN;");
L("");

for (const m of MODULOS) {
  L(
    `UPDATE modulos SET titulo = '${m.titulo.replace(/'/g, "''")}', subtitulo = '${m.subtitulo.replace(/'/g, "''")}', ordem = ${m.ordem}`
  );
  L(`WHERE id = '${m.id}' AND trilha_id = '${TRILHA}';`);
  L("");
}

L("-- Lições/quizzes: atualiza 021–027; cria 400–421");
for (let i = 0; i < 29; i++) {
  const mod = MODULOS.find((m) => i >= m.from && i <= m.to);
  const ordemInMod = i - mod.from;
  const tipo = i === 28 ? "boss" : "lesson";
  const titulo = TITLES[i].replace(/'/g, "''");
  const lid = licaoId(i);
  const qid = quizId(i);
  const xp = tipo === "boss" ? 40 : 20;
  const tempo = tipo === "boss" ? 8 : 5;

  if (i < 7) {
    L(`UPDATE licoes SET modulo_id = '${mod.id}', titulo = '${titulo}', tipo = '${tipo}'::licao_tipo, ordem = ${ordemInMod}, ativo = true`);
    L(`WHERE id = '${lid}';`);
    L(`UPDATE quizzes SET licao_id = '${lid}', xp_base = ${xp}, tempo_estimado_min = ${tempo} WHERE id = '${qid}';`);
  } else {
    L(`INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ativo, ilustracao)`);
    L(`VALUES ('${lid}', '${mod.id}', '${titulo}', '${tipo}'::licao_tipo, ${ordemInMod}, true, '📝')`);
    L(`ON CONFLICT (id) DO UPDATE SET modulo_id = EXCLUDED.modulo_id, titulo = EXCLUDED.titulo, tipo = EXCLUDED.tipo, ordem = EXCLUDED.ordem, ativo = true;`);
    L(`INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min)`);
    L(`VALUES ('${qid}', '${lid}', ${xp}, ${tempo})`);
    L(`ON CONFLICT (id) DO UPDATE SET licao_id = EXCLUDED.licao_id, xp_base = EXCLUDED.xp_base, tempo_estimado_min = EXCLUDED.tempo_estimado_min;`);
  }
  L("");
}

L("-- Reatribui questões");
for (let i = 0; i < 29; i++) {
  const qid = quizId(i);
  lessons[i].forEach((id, ordem) => {
    L(`UPDATE questoes SET quiz_id = '${qid}', ordem = ${ordem} WHERE id = '${id}';`);
  });
  L("");
}

L("-- Progresso: seed locked para novas lições (alunos com progresso Word)");
L(`INSERT INTO progresso_licao (profile_id, licao_id, status)`);
L(`SELECT DISTINCT pl.profile_id, l.id, 'locked'::licao_status`);
L(`FROM progresso_licao pl`);
L(`JOIN licoes old_l ON old_l.id = pl.licao_id`);
L(`JOIN modulos old_m ON old_m.id = old_l.modulo_id`);
L(`JOIN trilhas t ON t.id = old_m.trilha_id AND t.slug = 'word'`);
L(`CROSS JOIN licoes l`);
L(`JOIN modulos m ON m.id = l.modulo_id AND m.trilha_id = t.id`);
L(`WHERE l.ativo = true`);
L(`  AND l.id LIKE 'a3a3a3a3-0000-4000-8000-0000000004%'`);
L(`ON CONFLICT (profile_id, licao_id) DO NOTHING;`);
L("");

L("-- Desbloqueia próxima após a completed mais avançada (Word)");
L(`WITH farthest AS (`);
L(`  SELECT DISTINCT ON (pl.profile_id)`);
L(`    pl.profile_id, m.ordem AS mo, l.ordem AS lo`);
L(`  FROM progresso_licao pl`);
L(`  JOIN licoes l ON l.id = pl.licao_id AND l.ativo = true`);
L(`  JOIN modulos m ON m.id = l.modulo_id`);
L(`  JOIN trilhas t ON t.id = m.trilha_id AND t.slug = 'word'`);
L(`  WHERE pl.status = 'completed'`);
L(`  ORDER BY pl.profile_id, m.ordem DESC, l.ordem DESC`);
L(`),`);
L(`next_lesson AS (`);
L(`  SELECT DISTINCT ON (f.profile_id) f.profile_id, l.id AS next_id`);
L(`  FROM farthest f`);
L(`  JOIN modulos m ON m.trilha_id = '${TRILHA}'`);
L(`  JOIN licoes l ON l.modulo_id = m.id AND l.ativo = true`);
L(`  WHERE (m.ordem > f.mo) OR (m.ordem = f.mo AND l.ordem > f.lo)`);
L(`  ORDER BY f.profile_id, m.ordem, l.ordem`);
L(`)`);
L(`INSERT INTO progresso_licao (profile_id, licao_id, status)`);
L(`SELECT profile_id, next_id, 'available'::licao_status FROM next_lesson`);
L(`ON CONFLICT (profile_id, licao_id)`);
L(`DO UPDATE SET status = 'available', updated_at = now()`);
L(`WHERE progresso_licao.status = 'locked';`);
L("");

L("-- Garante que simuladores Word permanecem inativos");
L(`UPDATE licoes SET ativo = false`);
L(`WHERE titulo ILIKE 'Prática Simulador%'`);
L(`  AND modulo_id IN (`);
L(`    SELECT id FROM modulos WHERE trilha_id = '${TRILHA}'`);
L(`  );`);
L("");
L("COMMIT;");

const out =
  "c:/Users/leandro/Documents/jogo infowayduolingo/supabase/migrations/20260723_reorg_word_licoes_5q.sql";
fs.writeFileSync(out, lines.join("\n"), "utf8");
console.log("Wrote", out);
console.log(
  lessons
    .map((l, i) => `${String(i + 1).padStart(2)}. ${TITLES[i]} — ${l.length}q`)
    .join("\n")
);
