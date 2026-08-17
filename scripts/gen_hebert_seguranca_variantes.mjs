/**
 * Variantes Hebert Segurança → outros formatos (questao_variantes).
 * Origem: f8f8… do seed 20260822; UUIDs b8 / b9 (hex válido; g/h inválidos).
 * semanas_apos: 2 ≈14d; 3 ≈21d.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const ATIV = path.join(ROOT, "atividades");

const report = JSON.parse(
  fs.readFileSync(path.join(ATIV, "_hebert_seguranca_seed_report.json"), "utf8"),
);
const pageToQid = report.pageToQid;

const pad = (n, w = 12) => String(n).padStart(w, "0");
const V = (n) => `b8b8b8b8-0000-4000-8000-${pad(n)}`;
const VA = (n) => `b9b9b9b9-0000-4000-8000-${pad(n)}`;
const esc = (s) => String(s).replace(/'/g, "''");

/** page = página do PDF / KEY do seed */
const variants = [
  {
    page: 2,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado:
      "A tríade clássica da segurança da informação é confidencialidade, integridade e _____.",
    explicacao: "Disponibilidade completa a tríade CIA.",
    cfg: { gabarito: "disponibilidade" },
    alts: [
      { t: "disponibilidade", c: true, o: 0 },
      { t: "Disponibilidade", c: true, o: 1 },
      { t: "escalabilidade", c: false, o: 2 },
      { t: "virtualização", c: false, o: 3 },
    ],
  },
  {
    page: 3,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado:
      "Qual princípio da CIA garante que só quem está autorizado acesse a informação?",
    explicacao: "Confidencialidade.",
    alts: [
      { t: "confidencialidade", c: true, o: 0 },
      { t: "Confidencialidade", c: true, o: 1 },
    ],
  },
  {
    page: 4,
    formato: "resposta_digitada",
    semanas: 3,
    enunciado:
      "Qual propriedade da CIA evita alteração indevida dos dados?",
    explicacao: "Integridade.",
    alts: [
      { t: "integridade", c: true, o: 0 },
      { t: "Integridade", c: true, o: 1 },
    ],
  },
  {
    page: 7,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado:
      "Uma senha segura deve ser suficientemente _____ e difícil de adivinhar.",
    explicacao: "Comprimento (longa) dificulta força bruta e adivinhação.",
    cfg: { gabarito: "longa" },
    alts: [
      { t: "longa", c: true, o: 0 },
      { t: "curta", c: false, o: 1 },
      { t: "igual ao login", c: false, o: 2 },
      { t: "pública", c: false, o: 3 },
    ],
  },
  {
    page: 9,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado:
      "A tentativa fraudulenta de obter dados por e-mail ou site falso chama-se _____.",
    explicacao: "Phishing.",
    cfg: { gabarito: "phishing" },
    alts: [
      { t: "phishing", c: true, o: 0 },
      { t: "Phishing", c: true, o: 1 },
      { t: "backup", c: false, o: 2 },
      { t: "firewall", c: false, o: 3 },
    ],
  },
  {
    page: 11,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Qual termo designa software feito para causar dano ou acesso indevido?",
    explicacao: "Malware.",
    alts: [
      { t: "malware", c: true, o: 0 },
      { t: "Malware", c: true, o: 1 },
    ],
  },
  {
    page: 15,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado:
      "O malware que cifra ou bloqueia dados e exige pagamento chama-se _____.",
    explicacao: "Ransomware.",
    cfg: { gabarito: "ransomware" },
    alts: [
      { t: "ransomware", c: true, o: 0 },
      { t: "Ransomware", c: true, o: 1 },
      { t: "firewall", c: false, o: 2 },
      { t: "backup", c: false, o: 3 },
    ],
  },
  {
    page: 16,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado:
      "Autenticação _____ combina senha com outro fator (app, SMS, biometria).",
    explicacao: "Multifator (MFA).",
    cfg: { gabarito: "multifator" },
    alts: [
      { t: "multifator", c: true, o: 0 },
      { t: "única", c: false, o: 1 },
      { t: "local", c: false, o: 2 },
      { t: "offline", c: false, o: 3 },
    ],
  },
  {
    page: 19,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado:
      "Qual mecanismo filtra conexões de rede segundo regras definidas?",
    explicacao: "Firewall.",
    alts: [
      { t: "firewall", c: true, o: 0 },
      { t: "Firewall", c: true, o: 1 },
    ],
  },
  {
    page: 23,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Como se chama a cópia de dados feita para permitir recuperação?",
    explicacao: "Backup.",
    alts: [
      { t: "backup", c: true, o: 0 },
      { t: "Backup", c: true, o: 1 },
    ],
  },
  {
    page: 25,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado:
      "Explorar vulnerabilidades humanas para induzir ações inseguras é _____.",
    explicacao: "Engenharia social.",
    cfg: { gabarito: "engenharia social" },
    alts: [
      { t: "engenharia social", c: true, o: 0 },
      { t: "Engenharia social", c: true, o: 1 },
      { t: "desfragmentação", c: false, o: 2 },
      { t: "virtualização", c: false, o: 3 },
    ],
  },
  {
    page: 30,
    formato: "verdadeiro_falso",
    semanas: 2,
    enunciado:
      "O HTTPS, por si só, garante que o site seja de uma empresa legítima e que todo conteúdo seja verdadeiro.",
    explicacao: "Falso: HTTPS cifra o canal; não valida legitimidade absoluta do conteúdo.",
    alts: [
      { t: "Verdadeiro", c: false, o: 0 },
      { t: "Falso", c: true, o: 1 },
    ],
  },
  {
    page: 33,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado:
      "O princípio do _____ privilégio recomenda conceder apenas as permissões necessárias.",
    explicacao: "Menor privilégio.",
    cfg: { gabarito: "menor" },
    alts: [
      { t: "menor", c: true, o: 0 },
      { t: "maior", c: false, o: 1 },
      { t: "igual", c: false, o: 2 },
      { t: "total", c: false, o: 3 },
    ],
  },
  {
    page: 36,
    formato: "resposta_digitada",
    semanas: 3,
    enunciado:
      "Qual princípio da CIA trata de a informação estar acessível quando necessária?",
    explicacao: "Disponibilidade.",
    alts: [
      { t: "disponibilidade", c: true, o: 0 },
      { t: "Disponibilidade", c: true, o: 1 },
    ],
  },
  {
    page: 43,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado:
      "_____ verifica identidade; autorização define o que o usuário pode fazer.",
    explicacao: "Autenticação vs autorização.",
    cfg: { gabarito: "Autenticação" },
    alts: [
      { t: "Autenticação", c: true, o: 0 },
      { t: "autenticação", c: true, o: 1 },
      { t: "Criptografia", c: false, o: 2 },
      { t: "Compressão", c: false, o: 3 },
    ],
  },
  {
    page: 47,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado:
      "Qual técnica transforma dados para que só entidades autorizadas consigam lê-los?",
    explicacao: "Criptografia.",
    alts: [
      { t: "criptografia", c: true, o: 0 },
      { t: "Criptografia", c: true, o: 1 },
    ],
  },
  {
    page: 52,
    formato: "multipla_escolha",
    semanas: 3,
    enunciado:
      "Em resposta a possível malware, qual ação costuma vir logo após identificar sinais de comprometimento?",
    explicacao: "Isolar o equipamento quando apropriado.",
    alts: [
      { t: "Isolar o equipamento quando apropriado", c: true, o: 0 },
      { t: "Ignorar e continuar usando normalmente", c: false, o: 1 },
      { t: "Compartilhar a senha de admin com colegas", c: false, o: 2 },
      { t: "Desativar todos os backups permanentemente", c: false, o: 3 },
    ],
  },
  {
    page: 56,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado:
      "Usar antivírus, MFA, atualizações e backup juntos é exemplo de defesa em _____.",
    explicacao: "Profundidade (múltiplas camadas).",
    cfg: { gabarito: "profundidade" },
    alts: [
      { t: "profundidade", c: true, o: 0 },
      { t: "superfície", c: false, o: 1 },
      { t: "exclusividade", c: false, o: 2 },
      { t: "velocidade", c: false, o: 3 },
    ],
  },
  {
    page: 61,
    formato: "verdadeiro_falso",
    semanas: 2,
    enunciado:
      "Se o texto do link mostra um banco, mas o endereço real aponta para outro domínio, isso pode indicar phishing.",
    explicacao: "Verdadeiro: divergência de URL é indicador clássico.",
    alts: [
      { t: "Verdadeiro", c: true, o: 0 },
      { t: "Falso", c: false, o: 1 },
    ],
  },
  {
    page: 65,
    formato: "verdadeiro_falso",
    semanas: 2,
    enunciado:
      "Conceder privilégios administrativos a todos os usuários facilita tarefas e é recomendado pelo menor privilégio.",
    explicacao: "Falso: menor privilégio evita admin indiscriminado.",
    alts: [
      { t: "Verdadeiro", c: false, o: 0 },
      { t: "Falso", c: true, o: 1 },
    ],
  },
  {
    page: 70,
    formato: "resposta_digitada",
    semanas: 3,
    enunciado:
      "Complete: defesa em ________ (estratégia de várias camadas de proteção).",
    explicacao: "Profundidade.",
    alts: [
      { t: "profundidade", c: true, o: 0 },
      { t: "Profundidade", c: true, o: 1 },
    ],
  },
  {
    page: 74,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado:
      "Na tríade CIA, _____ relaciona-se à manutenção da exatidão e consistência da informação.",
    explicacao: "Integridade.",
    cfg: { gabarito: "integridade" },
    alts: [
      { t: "integridade", c: true, o: 0 },
      { t: "Integridade", c: true, o: 1 },
      { t: "anonimização", c: false, o: 2 },
      { t: "obsolescência", c: false, o: 3 },
    ],
  },
  {
    page: 78,
    formato: "multipla_escolha",
    semanas: 2,
    enunciado:
      "Ao receber um pedido de elevação de privilégios (UAC) no Windows, a atitude mais segura é:",
    explicacao: "Verificar origem e necessidade antes de aceitar.",
    alts: [
      { t: "Verificar origem e necessidade antes de aceitar", c: true, o: 0 },
      { t: "Aceitar sempre, pois o Windows nunca erra", c: false, o: 1 },
      { t: "Informar a senha a qualquer programa", c: false, o: 2 },
      { t: "Desativar o UAC permanentemente", c: false, o: 3 },
    ],
  },
  {
    page: 80,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado:
      "A autenticação _____ reduz o risco de conta comprometida, mas não elimina totalmente a possibilidade.",
    explicacao: "Multifator.",
    cfg: { gabarito: "multifator" },
    alts: [
      { t: "multifator", c: true, o: 0 },
      { t: "única fraca", c: false, o: 1 },
      { t: "inexistente", c: false, o: 2 },
      { t: "compartilhada", c: false, o: 3 },
    ],
  },
];

const vRows = [];
const aRows = [];
let va = 1;
const outReport = [];

variants.forEach((v, i) => {
  const map = pageToQid[String(v.page)] || pageToQid[v.page];
  if (!map) throw new Error(`page ${v.page} not in seed report`);
  // digitada só basico — origem pode ser intermediario; variante ainda ok no schema
  const vid = V(i + 1);
  const cfg = v.cfg ? `'${esc(JSON.stringify(v.cfg))}'::jsonb` : "'{}'::jsonb";
  vRows.push(
    `  ('${vid}', '${map.qid}', '${v.formato}', '${esc(v.enunciado)}', '${esc(v.explicacao)}', ${v.semanas}, 1, ${cfg})`,
  );
  for (const a of v.alts) {
    aRows.push(`  ('${VA(va++)}', '${vid}', '${esc(a.t)}', ${a.c}, ${a.o})`);
  }
  outReport.push({
    variante: vid,
    page: v.page,
    origem: map.qid,
    formato: v.formato,
    semanas_apos: v.semanas,
  });
});

const sql = `-- Variantes Hebert Segurança (PDF IPD → seguranca_informacao)
-- Origem: f8f8… seed 20260822; variantes b8b8… / alts b9b9…
-- semanas_apos: 2≈14d; 3≈21d
-- Idempotente.

INSERT INTO questao_variantes (id, questao_origem_id, formato, enunciado, explicacao, semanas_apos, ordem_variante, configuracao_variante) VALUES
${vRows.join(",\n")}
ON CONFLICT (questao_origem_id, ordem_variante) DO NOTHING;

INSERT INTO variante_alternativas (id, variante_id, texto, correta, ordem) VALUES
${aRows.join(",\n")}
ON CONFLICT (id) DO NOTHING;
`;

fs.writeFileSync(
  path.join(ROOT, "supabase/migrations/20260822_hebert_seguranca_variantes.sql"),
  sql,
);
fs.writeFileSync(
  path.join(ATIV, "_hebert_seguranca_variantes_report.json"),
  JSON.stringify({ total: variants.length, variants: outReport }, null, 2),
);
console.log(
  JSON.stringify(
    {
      total: variants.length,
      byFmt: variants.reduce((a, v) => {
        a[v.formato] = (a[v.formato] || 0) + 1;
        return a;
      }, {}),
    },
    null,
    2,
  ),
);
