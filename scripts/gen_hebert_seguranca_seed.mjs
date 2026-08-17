/**
 * Seed Hebert Segurança (PDF "QUESTÕES IPD" = segurança digital).
 * Trilha: seguranca_informacao — NÃO misturar com IPD/Windows/Arena.
 * Fonte: atividades/_hebert_ipd_* + KEY abaixo.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const ATIV = path.join(ROOT, "atividades");

const decisoes = JSON.parse(
  fs.readFileSync(path.join(ATIV, "_hebert_ipd_decisoes.json"), "utf8"),
).rows;
const parsed = JSON.parse(
  fs.readFileSync(path.join(ATIV, "_hebert_ipd_parsed_pages.json"), "utf8"),
);

const esc = (s) => String(s).replace(/'/g, "''");
const pad = (n, w = 12) => String(n).padStart(w, "0");
const Q = (n) => `f8f8f8f8-0000-4000-8000-${pad(n)}`;
const A = (n) => `f9f9f9f9-0000-4000-8000-${pad(n)}`;
const LICAO = (n) => `a3a3a3a3-0000-4000-8000-${pad(n)}`;
const QUIZ = (n) => `a4a4a4a4-0000-4000-8000-${pad(n)}`;

const TRILHA = "a1a1a1a1-0000-4000-8000-000000000003";
const MOD = "a2a2a2a2-0000-4000-8000-000000000640";
const LICAO_START = 650;
const TRILHA_SLUG = "seguranca_informacao";

/** ok: letra A–E (CERTO=A / ERRADO=B no PDF). drop: letra a omitir (5→4). */
const KEY = {
  2: { ok: "B", drop: "E" },
  3: { ok: "A" }, // CERTO
  4: {
    ok: "C",
    lacuna: true,
    enunciado:
      "A propriedade de segurança da informação que assegura que os dados não sejam alterados de forma indevida chama-se _____.",
  },
  5: { ok: "B", drop: "E" },
  6: { ok: "B" }, // ERRADO — senha com dados pessoais NÃO é mais segura
  7: { ok: "D", drop: "E" },
  8: {
    tipo: "ordenacao_blocos",
    blocos: [
      "Identificar que a credencial foi exposta",
      "Alterar a senha comprometida",
      "Verificar outras contas que utilizavam a mesma senha",
      "Substituir a senha também nos demais serviços afetados",
    ],
    enunciado: "Ordene as etapas para tratar uma senha comprometida:",
    explicacao: "Identificar exposição → trocar senha → checar reuso → trocar nos demais serviços.",
  },
  9: { ok: "B", drop: "E" },
  10: { ok: "A" }, // CERTO
  11: {
    ok: "B",
    lacuna: true,
    enunciado:
      "O software desenvolvido para causar danos, obter acesso indevido ou realizar ações maliciosas chama-se _____.",
  },
  12: { ok: "A", drop: "E" },
  13: { ok: "B" }, // ERRADO — vírus não se propaga sozinho como worm
  14: { ok: "C", drop: "E" },
  15: { ok: "A" }, // CERTO
  16: { ok: "B", drop: "E" },
  17: {
    ok: "B",
    lacuna: true,
    enunciado:
      "Em autenticação multifator, os fatores envolvem algo que o usuário _____, algo que ele _____ e algo que ele _____.",
    // chips from options — use short answers
    altsOverride: [
      { texto: "conhece; possui; é", correta: true, ordem: 0 },
      { texto: "possui; conhece; é", correta: false, ordem: 1 },
      { texto: "instala; conhece; compartilha", correta: false, ordem: 2 },
      { texto: "conhece; instala; possui", correta: false, ordem: 3 },
    ],
  },
  18: { ok: "B" }, // ERRADO
  19: { ok: "B", drop: "E" },
  20: { ok: "A" }, // CERTO
  21: { ok: "B", drop: "E" },
  22: { ok: "A" }, // CERTO
  23: { ok: "A", drop: "E" },
  24: { ok: "B" }, // ERRADO
  25: { ok: "B", drop: "E" },
  26: {
    ok: "B",
    lacuna: true,
    enunciado:
      "Obter informações confidenciais enganando diretamente uma pessoa é um exemplo de _____.",
  },
  28: { ok: "C", drop: "E" },
  29: { ok: "B" }, // ERRADO
  30: { ok: "B", drop: "E" },
  31: {
    tipo: "ordenacao_blocos",
    blocos: [
      "Evitar clicar em links ou abrir anexos suspeitos",
      "Verificar cuidadosamente o remetente e o endereço real dos links",
      "Confirmar a solicitação por um canal oficial independente",
      "Caso seja fraude, denunciar ou excluir adequadamente",
    ],
    enunciado: "Ordene as ações prudentes ao suspeitar de phishing:",
    explicacao: "Não clicar → inspecionar → confirmar por canal oficial → denunciar/excluir.",
  },
  32: { ok: "A" }, // CERTO
  33: { ok: "B", drop: "E" },
  34: { ok: "B" }, // ERRADO
  35: { ok: "C", drop: "E" },
  36: {
    ok: "C",
    lacuna: true,
    enunciado:
      "O princípio segundo o qual a informação deve estar acessível quando necessária a usuários autorizados chama-se _____.",
  },
  37: { ok: "B", drop: "E" },
  // 38 dropped (redundante com 37)
  39: { ok: "B", drop: "E" },
  40: { ok: "A" }, // CERTO
  41: { ok: "A", drop: "E" },
  42: { ok: "A" }, // CERTO
  43: { ok: "A", drop: "E" },
  44: {
    ok: "B",
    lacuna: true,
    enunciado:
      "O processo de verificar se determinado usuário é realmente quem afirma ser chama-se _____.",
  },
  45: { ok: "B" }, // ERRADO
  46: { ok: "B", drop: "E" },
  47: { ok: "A", drop: "E" },
  48: { ok: "A" }, // CERTO
  49: { ok: "C", drop: "E" }, // INCORRETA = C
  50: { ok: "A" }, // CERTO
  51: { ok: "A", drop: "E" },
  52: {
    tipo: "ordenacao_blocos",
    blocos: [
      "Identificar sinais de comprometimento",
      "Isolar o equipamento quando apropriado",
      "Investigar e realizar procedimentos de recuperação",
      "Adotar medidas para reduzir a possibilidade de recorrência",
    ],
    enunciado: "Ordene a resposta básica a um incidente com possível malware:",
    explicacao: "Identificar → isolar → investigar/recuperar → prevenir recorrência.",
  },
  53: { ok: "A" }, // CERTO
  54: { ok: "C", drop: "E" },
  55: { ok: "A" }, // CERTO
  56: { ok: "B", drop: "E" },
  58: { ok: "B" }, // ERRADO
  59: { ok: "B", drop: "E" },
  60: { ok: "A" }, // CERTO
  61: { ok: "B", drop: "E" },
  62: {
    tipo: "ordenacao_blocos",
    blocos: [
      "Examinar o endereço real do site",
      "Evitar inserir credenciais enquanto houver dúvida",
      "Confirmar o serviço por meio de um canal oficial",
      "Prosseguir somente após verificar a legitimidade",
    ],
    enunciado: "Ordene a análise de uma possível página de phishing:",
    explicacao: "URL → não digitar senha → canal oficial → só então prosseguir.",
  },
  63: { ok: "C", drop: "E" },
  64: { ok: "A" }, // CERTO
  65: { ok: "C", drop: "E" }, // I e III
  66: { ok: "A" }, // CERTO
  67: { ok: "B", drop: "E" },
  68: { ok: "A" }, // CERTO
  69: { ok: "C", drop: "E" },
  70: {
    ok: "B",
    lacuna: true,
    enunciado:
      "A estratégia de múltiplas camadas de proteção, de modo que a falha de uma não comprometa tudo de imediato, chama-se defesa em _____.",
    altsOverride: [
      { texto: "profundidade", correta: true, ordem: 0 },
      { texto: "superfície", correta: false, ordem: 1 },
      { texto: "sequência", correta: false, ordem: 2 },
      { texto: "isolamento", correta: false, ordem: 3 },
    ],
  },
  71: { ok: "B", drop: "E" },
  // 72 dropped
  73: { ok: "B", drop: "E" },
  74: { ok: "E" }, // I, II e III — keep A–E; drop none, trim to 4 keeping E
  75: {
    tipo: "ordenacao_blocos",
    blocos: [
      "Identificar e avaliar o incidente",
      "Conter o incidente, quando apropriado",
      "Erradicar a causa e recuperar o ambiente",
      "Avaliar o ocorrido e implementar melhorias",
    ],
    enunciado: "Ordene a resposta coerente a comprometimento de uma estação:",
    explicacao: "Identificar → conter → erradicar/recuperar → lições aprendidas.",
  },
  76: { ok: "A", drop: "E" },
  77: { ok: "A" }, // CERTO
  78: { ok: "C", drop: "E" },
  79: { ok: "B" }, // ERRADO
  80: { ok: "A" }, // CERTO
};

const EXPLAIN = {
  2: "Segurança digital protege confidencialidade, integridade e disponibilidade (tríade CIA).",
  3: "Confidencialidade restringe o acesso à informação a quem está autorizado.",
  4: "Integridade: dados sem alteração indevida ou não autorizada.",
  5: "PC desbloqueado facilita acesso indevido às informações da sessão.",
  6: "Senhas com dados pessoais/públicos são fáceis de adivinhar.",
  7: "Senha segura: longa e difícil de adivinhar; sem reuso óbvio ou dados públicos.",
  9: "Phishing tenta obter dados por engano (e-mail, site, mensagem).",
  10: "Fraudadores imitam marcas legítimas para parecer confiáveis.",
  11: "Malware = software malicioso.",
  12: "Vírus, worm e ransomware são exemplos de malware.",
  13: "Vírus clássico depende de hospedeiro/ação; worm pode se propagar sozinho.",
  14: "Worm destaca-se pela propagação automática em rede.",
  15: "Ransomware cifra/bloqueia dados e exige pagamento.",
  16: "MFA adiciona fatores além da senha.",
  17: "Fatores: conhece (senha), possui (token), é (biometria).",
  18: "SMS sozinho não torna a conta absolutamente segura.",
  19: "Firewall filtra/controla tráfego conforme regras.",
  20: "Firewalls aplicam regras de conexão definidas.",
  21: "Atualizações corrigem vulnerabilidades conhecidas.",
  22: "Manter SO/apps atualizados reduz exposição.",
  23: "Backup = cópia para recuperação.",
  24: "Backup não impede infecção; ajuda na recuperação.",
  25: "Engenharia social explora o fator humano.",
  26: "Enganar a pessoa para obter dados = engenharia social.",
  28: "Use canal oficial; não clique no link do e-mail suspeito.",
  29: "HTTPS cifra o canal; não prova legitimidade absoluta do site.",
  30: "HTTPS protege a comunicação navegador↔servidor.",
  32: "Reusar senha amplia o impacto de um vazamento.",
  33: "Menor privilégio: só o necessário à função.",
  34: "Admin para todos aumenta o impacto de malware/erros.",
  35: "Contas individuais com permissões adequadas.",
  36: "Disponibilidade = acesso quando necessário (e autorizado).",
  37: "Alteração não autorizada viola a integridade.",
  39: "Ligação fingindo TI para pedir senha = engenharia social.",
  40: "Dados públicos ajudam a personalizar ataques.",
  41: "USB desconhecido pode trazer malware.",
  42: "Trate mídias desconhecidas com cautela.",
  43: "Autenticação = quem é; autorização = o que pode.",
  44: "Verificar identidade = autenticação.",
  45: "Autenticado ≠ autorizado a tudo.",
  46: "Permissão só de leitura = somente leitura.",
  47: "Criptografia limita leitura a quem tem a chave/autorização.",
  48: "Criptografia sozinha não zera todos os riscos.",
  49: "Uma única cópia no mesmo PC não é proteção completa.",
  50: "Backup não testado pode falhar na restauração.",
  51: "Evitar fontes duvidosas reduz malware.",
  53: "Isolar da rede pode conter a propagação.",
  54: "Alerta de certificado exige investigação antes de seguir.",
  55: "Ataques exploram técnica e/ou pessoas.",
  56: "Defesa em profundidade = várias camadas.",
  58: "Muitos controles não garantem segurança absoluta.",
  59: "MFA dificulta, mas não anula o phishing.",
  60: "MFA é camada adicional, não garantia total.",
  61: "URL diferente do esperado indica possível phishing.",
  63: "Não aplicar patch conhecido mantém exposição.",
  64: "Falta de evidência ≠ ausência de risco.",
  65: "I e III corretos; II (admin indiscriminado) é errado.",
  66: "Malware com privilégios altos causa mais dano.",
  67: "Backup só na mesma máquina falha na segregação.",
  68: "Cópias offline/separadas aumentam resiliência.",
  69: "Só antivírus é visão incompleta da segurança.",
  70: "Defesa em profundidade.",
  71: "Controles de acesso precisam de monitoramento e outras camadas.",
  73: "Mensagem altamente personalizada = engenharia social direcionada.",
  74: "As três afirmações da tríade CIA estão corretas.",
  76: "Instale só de fontes confiáveis e oficiais.",
  77: "Pacote adulterado de fonte duvidosa é risco.",
  78: "Antes de elevar privilégios, verifique origem e necessidade.",
  79: "O prompt UAC não prova automaticamente que a ação é segura.",
  80: "MFA reduz risco, mas não elimina comprometimento.",
};

function cleanText(t) {
  return String(t)
    .replace(/^Questão\s+\d+\s*[—\-]\s*[^\n]*?\s*/i, "")
    .replace(/^Múltipla escolha\s*/i, "")
    .replace(/\s+-\s+/g, "-")
    .replace(/\s+/g, " ")
    .replace(/\s*Gabarito:\s*[A-E]\s*$/i, "")
    .replace(/^["“]|["”]$/g, "")
    .trim();
}

function pickAlts(page, meta, formato) {
  const src = parsed[String(page)];
  if (!src) throw new Error(`missing page ${page}`);

  if (meta.altsOverride) return meta.altsOverride;

  if (formato === "verdadeiro_falso") {
    const v = meta.ok === "A";
    return [
      { texto: "Verdadeiro", correta: v, ordem: 0 },
      { texto: "Falso", correta: !v, ordem: 1 },
    ];
  }

  if (meta.tipo === "ordenacao_blocos") {
    return meta.blocos.map((texto, i) => ({
      texto,
      correta: true,
      ordem: i,
    }));
  }

  // MC / lacuna chips: 4 opções
  let alts = src.alts.filter((a) => a.letter !== (meta.drop || ""));
  // page 74: keep A,B,C,E (drop D) so correta E fica
  if (page === 74) {
    alts = src.alts.filter((a) => a.letter !== "D");
  }
  if (alts.length > 4) {
    const correct = alts.find((a) => a.letter === meta.ok);
    const wrongs = alts.filter((a) => a.letter !== meta.ok).slice(0, 3);
    alts = [correct, ...wrongs];
  }
  return alts.map((a, i) => ({
    texto: cleanText(a.text).replace(/\s*Gabarito:\s*[A-E]\s*$/i, ""),
    correta: a.letter === meta.ok,
    ordem: i,
  }));
}

const DROP = new Set([38, 72]); // redundantes; 75 = múltiplo de 5

const selected = decisoes.filter(
  (r) =>
    (r.decisao === "nova" || r.decisao === "variante") &&
    r.trilha === "seguranca_informacao" &&
    KEY[r.pagina] &&
    !DROP.has(r.pagina),
);

/**
 * Temas amplos; pares do mesmo conceito ≥3 lições de distância.
 * Índices 0..14
 */
const ORDER = [
  // L0 fundamentos CIA + higiene
  2, 3, 5, 11, 12,
  // L1 senha MC + phishing + malware
  7, 9, 14, 15, 16,
  // L2 MFA fatores + firewall + update
  17, 18, 19, 20, 21,
  // L3 integridade lacuna + update VF + backup intro
  4, 22, 23, 25, 26,
  // L4 senha VF + comprometida + phishing e-mail + HTTPS VF
  6, 8, 28, 29, 32,
  // L5 HTTPS MC + phishing ordem + privilegiо
  30, 31, 33, 34, 35,
  // L6 disponibilidade + social + USB
  36, 39, 40, 41, 42,
  // L7 integridade MC (≥3 de L3) + auth
  37, 43, 44, 45, 46,
  // L8 cripto + backup política
  47, 48, 49, 50, 51,
  // L9 incidente + alerta cert
  52, 53, 54, 55, 56,
  // L10 defesa VF + MFA phishing
  58, 59, 60, 61, 63,
  // L11 phishing página (≥3 de L5/31) + patch + menor privilégio
  62, 64, 65, 66, 67,
  // L12 backup offsite + defesa narrativa
  68, 69, 70, 71, 73,
  // L13 CIA síntese + IR + software
  74, 75, 76, 77, 78,
  // L14 UAC + MFA fechamento
  10, 13, 24, 79, 80,
];

const selectedPages = new Set(selected.map((s) => s.pagina));
const ordered = [];
for (const p of ORDER) {
  if (selectedPages.has(p) && !ordered.includes(p)) ordered.push(p);
}
for (const s of selected) {
  if (!ordered.includes(s.pagina)) ordered.push(s.pagina);
}
while (ordered.length % 5 !== 0) ordered.pop();
if (ordered.length !== 75) {
  console.warn("expected 75, got", ordered.length);
}

const byPage = Object.fromEntries(selected.map((s) => [s.pagina, s]));

const LESSON_TITLES = [
  "Fundamentos e ameaças iniciais",
  "Senhas, phishing e malware",
  "Multifator, firewall e atualizações",
  "Integridade, backup e engenharia social",
  "Credenciais, e-mail e HTTPS",
  "Canais seguros e menor privilégio",
  "Disponibilidade, engenharia e mídias",
  "Integridade, autenticação e autorização",
  "Criptografia e cópias de segurança",
  "Incidentes e alertas do navegador",
  "Camadas de defesa e MFA",
  "Phishing avançado e privilégios",
  "Resiliência e defesa em profundidade",
  "CIA, resposta e softwares",
  "UAC, mitos e MFA no dia a dia",
];

const chunks = [];
for (let i = 0; i < ordered.length; i += 5) chunks.push(ordered.slice(i, i + 5));

let qSeq = 1;
let aSeq = 1;
const lines = [];
const push = (...xs) => lines.push(...xs);
const report = { lessons: [], questions: [], dropped: [...DROP] };
const pageToQid = {};

push(`-- Seed Hebert: QUESTÕES IPD.pdf → trilha seguranca_informacao
-- Conteúdo = segurança digital (não IPD/Windows)
-- 15 lições × 5 = 75 questões; MC 4 opções; ordenação/lacuna/VF conforme KEY
-- Idempotente.

BEGIN;

INSERT INTO modulos (id, trilha_id, titulo, subtitulo, ordem, ilustracao) VALUES
  ('${MOD}', '${TRILHA}', '4. Segurança digital (Hebert)', 'CIA, senhas, phishing, malware, MFA e resposta a incidentes', 3, '🔒')
ON CONFLICT (id) DO NOTHING;
`);

const licaoRows = [];
const quizRows = [];
for (let i = 0; i < chunks.length; i++) {
  const lid = LICAO_START + i;
  licaoRows.push(
    `  ('${LICAO(lid)}', '${MOD}', '${esc(LESSON_TITLES[i] || `Segurança ${i + 1}`)}', 'lesson', ${i}, true, '🔒')`,
  );
  quizRows.push(`  ('${QUIZ(lid)}', '${LICAO(lid)}', 20, 6)`);
}

push(`INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ativo, ilustracao) VALUES`);
push(licaoRows.join(",\n"));
push(`ON CONFLICT (id) DO UPDATE SET modulo_id = EXCLUDED.modulo_id, titulo = EXCLUDED.titulo, ordem = EXCLUDED.ordem, ativo = true;
`);
push(`INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min) VALUES`);
push(quizRows.join(",\n"));
push(`ON CONFLICT (id) DO UPDATE SET licao_id = EXCLUDED.licao_id, xp_base = EXCLUDED.xp_base;
`);

const qRows = [];
const aRows = [];

for (let li = 0; li < chunks.length; li++) {
  const lid = LICAO_START + li;
  const quizId = QUIZ(lid);
  const lessonRep = { titulo: LESSON_TITLES[li], pages: chunks[li], qids: [] };

  chunks[li].forEach((page, ordem) => {
    const meta = KEY[page];
    const dec = byPage[page];
    let tipo = meta.tipo || dec.formato;
    if (tipo === "complete_lacuna_candidata") tipo = "complete_lacuna";
    if (tipo === "ordenacao_candidata") tipo = "ordenacao_blocos";
    if (meta.lacuna) tipo = "complete_lacuna";
    if (tipo === "verdadeiro_falso" || /^CERTO|ERRADO/i.test((parsed[String(page)].alts[0] || {}).text || "")) {
      if (!meta.tipo && !meta.lacuna && parsed[String(page)].alts.length <= 2) {
        tipo = "verdadeiro_falso";
      }
    }

    const enunciado = cleanText(meta.enunciado || parsed[String(page)].enunciado);
    const explicacao = meta.explicacao || EXPLAIN[page] || "Revise o conceito de segurança digital.";
    const dif = tipo === "resposta_digitada" ? "basico" : dec.nivel || "basico";

    const qid = Q(qSeq);
    pageToQid[page] = { qid, qSeq, tipo, lesson: li };
    qSeq += 1;
    lessonRep.qids.push(qid);
    qRows.push(
      `  ('${qid}', '${quizId}', '${TRILHA_SLUG}', '${esc(enunciado)}', '${tipo}', ${ordem}, '${esc(explicacao)}', '🔒', '${dif}')`,
    );

    const alts = pickAlts(page, meta, tipo);
    if (!alts.some((a) => a.correta)) throw new Error(`no correct alt page ${page}`);
    for (const alt of alts) {
      aRows.push(
        `  ('${A(aSeq++)}', '${qid}', '${esc(alt.texto)}', ${alt.correta}, ${alt.ordem})`,
      );
    }

    report.questions.push({
      page,
      qid,
      tipo,
      dif,
      conceito: dec.conceito,
      lesson: LESSON_TITLES[li],
      lessonIdx: li,
    });
  });
  report.lessons.push(lessonRep);
}

push(`INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES`);
push(qRows.join(",\n"));
push(`ON CONFLICT (id) DO NOTHING;
`);
push(`INSERT INTO alternativas (id, questao_id, texto, correta, ordem) VALUES`);
push(aRows.join(",\n"));
push(`ON CONFLICT (id) DO NOTHING;
`);
push(`COMMIT;
`);

const outSql = path.join(ROOT, "supabase/migrations/20260822_seed_hebert_seguranca.sql");
fs.writeFileSync(outSql, lines.join("\n"));
fs.writeFileSync(
  path.join(ATIV, "_hebert_seguranca_seed_report.json"),
  JSON.stringify(
    {
      migration: "supabase/migrations/20260822_seed_hebert_seguranca.sql",
      total_questoes: report.questions.length,
      licoes: report.lessons.length,
      pageToQid,
      ...report,
    },
    null,
    2,
  ),
);

console.log(
  JSON.stringify(
    {
      questoes: report.questions.length,
      licoes: report.lessons.length,
      alts: aSeq - 1,
      dropped: [...DROP],
      file: outSql,
    },
    null,
    2,
  ),
);
