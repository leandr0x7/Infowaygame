import fs from "fs";

const inv = JSON.parse(
  fs.readFileSync("atividades/_hebert_ipd_inventory.json", "utf8"),
);

/**
 * PDF filename = IPD, but content is segurança digital.
 * Default trilha: seguranca_informacao
 * Formatos InfoPlay; MC A–E → 4 opções no seed.
 */
const D = {};
const set = (n, o) => {
  D[n] = o;
};

set(1, {
  decisao: "—",
  formato: "—",
  trilha: "—",
  nivel: "—",
  conceito: "Capa / título",
  nota: "Só capa",
});
set(27, {
  decisao: "—",
  formato: "—",
  trilha: "—",
  nivel: "—",
  conceito: "Capa intermediário?",
  nota: "Verificar se só título",
});
set(57, {
  decisao: "—",
  formato: "—",
  trilha: "—",
  nivel: "—",
  conceito: "Capa bloco 2?",
  nota: "Verificar se só título",
});

const T = "seguranca_informacao";

// Básico / fundamentos CIA + higiene
set(2, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "basico",
  conceito: "Objetivo da segurança digital",
  nota: "Intro",
});
set(3, {
  decisao: "nova",
  formato: "verdadeiro_falso",
  trilha: T,
  nivel: "basico",
  conceito: "Confidencialidade",
  nota: "CIA — VF (2 alts no PDF)",
});
set(4, {
  decisao: "nova",
  formato: "complete_lacuna",
  trilha: T,
  nivel: "basico",
  conceito: "Integridade",
  nota: "Lacuna CIA",
});
set(5, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "basico",
  conceito: "PC desbloqueado ao se afastar",
  nota: "Higiene; liga Win+L (windows já tem)",
});
set(6, {
  decisao: "nova",
  formato: "verdadeiro_falso",
  trilha: T,
  nivel: "basico",
  conceito: "Senha com dados pessoais = fraca",
  nota: "Enunciado negativo — VF",
});
set(7, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "basico",
  conceito: "Características de senha segura",
  nota: "Essencial",
});
set(8, {
  decisao: "nova",
  formato: "ordenacao_blocos",
  trilha: T,
  nivel: "basico",
  conceito: "Tratar senha comprometida",
  nota: "Ordem importa",
});
set(9, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "basico",
  conceito: "Phishing",
  nota: "Prioridade",
});
set(10, {
  decisao: "variante",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "basico",
  conceito: "Phishing visual (logo falso)",
  nota: "Espaçar ≥3 lições de p.9",
});
set(11, {
  decisao: "nova",
  formato: "complete_lacuna",
  trilha: T,
  nivel: "basico",
  conceito: "Malware (definição)",
  nota: "Lacuna",
});
set(12, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "basico",
  conceito: "Exemplos de malware",
  nota: "",
});
set(13, {
  decisao: "nova",
  formato: "verdadeiro_falso",
  trilha: T,
  nivel: "basico",
  conceito: "Vírus não se espalha sozinho",
  nota: "Precisa hospedeiro",
});
set(14, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "intermediario",
  conceito: "Worm vs vírus",
  nota: "",
});
set(15, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "basico",
  conceito: "Ransomware",
  nota: "Prioridade",
});
set(16, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "basico",
  conceito: "MFA finalidade",
  nota: "Sobreposição fila Windows UAC/Hello — MFA aqui",
});
set(17, {
  decisao: "nova",
  formato: "complete_lacuna",
  trilha: T,
  nivel: "intermediario",
  conceito: "MFA: sabe / tem / é",
  nota: "Espaçar de p.16",
});
set(18, {
  decisao: "nova",
  formato: "verdadeiro_falso",
  trilha: T,
  nivel: "intermediario",
  conceito: "SMS sozinho ≠ proteção absoluta",
  nota: "",
});
set(19, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "basico",
  conceito: "Firewall finalidade",
  nota: "Substitui/espaca fila Windows p.48",
});
set(20, {
  decisao: "variante",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "intermediario",
  conceito: "Firewall com regras",
  nota: "Espaçar p.19",
});
set(21, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "basico",
  conceito: "Atualizações de segurança",
  nota: "",
});
set(22, {
  decisao: "variante",
  formato: "verdadeiro_falso",
  trilha: T,
  nivel: "basico",
  conceito: "Atualizar reduz vulnerabilidades",
  nota: "Espaçar p.21",
});
set(23, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "basico",
  conceito: "O que é backup",
  nota: "",
});
set(24, {
  decisao: "nova",
  formato: "verdadeiro_falso",
  trilha: T,
  nivel: "basico",
  conceito: "Backup ≠ imune a ransomware",
  nota: "",
});
set(25, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "basico",
  conceito: "Engenharia social",
  nota: "",
});
set(26, {
  decisao: "variante",
  formato: "complete_lacuna",
  trilha: T,
  nivel: "basico",
  conceito: "Engenharia social / phishing humano",
  nota: "Espaçar p.25",
});

// Intermediário
set(28, {
  decisao: "variante",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "intermediario",
  conceito: "Phishing e-mail banco",
  nota: "Cluster phishing — espaçar",
});
set(29, {
  decisao: "nova",
  formato: "verdadeiro_falso",
  trilha: T,
  nivel: "intermediario",
  conceito: "HTTPS ≠ site legítimo garantido",
  nota: "Pegadinha boa",
});
set(30, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "intermediario",
  conceito: "O que HTTPS faz",
  nota: "Espaçar p.29",
});
set(31, {
  decisao: "nova",
  formato: "ordenacao_blocos",
  trilha: T,
  nivel: "intermediario",
  conceito: "Analisar suspeita de phishing",
  nota: "Ordem importa",
});
set(32, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "intermediario",
  conceito: "Reutilizar senhas",
  nota: "",
});
set(33, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "intermediario",
  conceito: "Menor privilégio",
  nota: "",
});
set(34, {
  decisao: "variante",
  formato: "verdadeiro_falso",
  trilha: T,
  nivel: "intermediario",
  conceito: "Admin para todos = mau",
  nota: "Espaçar p.33",
});
set(35, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "intermediario",
  conceito: "Contas separadas no Windows",
  nota: "Pode cruzar windows; manter segurança",
});
set(36, {
  decisao: "nova",
  formato: "complete_lacuna",
  trilha: T,
  nivel: "intermediario",
  conceito: "Disponibilidade (CIA)",
  nota: "Fecha trio CIA",
});
set(37, {
  decisao: "variante",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "intermediario",
  conceito: "Integridade violada",
  nota: "Espaçar p.4",
});
set(38, {
  decisao: "variante",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "intermediario",
  conceito: "Integridade vs disponibilidade",
  nota: "Opcional se saturar CIA",
});
set(39, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "intermediario",
  conceito: "Engenharia social por telefone",
  nota: "",
});
set(40, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "intermediario",
  conceito: "OSINT / dados públicos em ataque",
  nota: "",
});
set(41, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "intermediario",
  conceito: "USB encontrado = risco",
  nota: "",
});
set(42, {
  decisao: "variante",
  formato: "verdadeiro_falso",
  trilha: T,
  nivel: "intermediario",
  conceito: "Mídia removível cautela",
  nota: "Espaçar p.41",
});
set(43, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "intermediario",
  conceito: "Autenticação vs autorização",
  nota: "Prioridade",
});
set(44, {
  decisao: "nova",
  formato: "complete_lacuna",
  trilha: T,
  nivel: "intermediario",
  conceito: "Autenticação (definição)",
  nota: "Espaçar p.43",
});
set(45, {
  decisao: "nova",
  formato: "verdadeiro_falso",
  trilha: T,
  nivel: "intermediario",
  conceito: "Autenticado ≠ acesso a tudo",
  nota: "",
});
set(46, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "intermediario",
  conceito: "Permissão ler sem escrever",
  nota: "Autorização prática",
});
set(47, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "intermediario",
  conceito: "Criptografia uso",
  nota: "Liga fila BitLocker (conceito)",
});
set(48, {
  decisao: "nova",
  formato: "verdadeiro_falso",
  trilha: T,
  nivel: "intermediario",
  conceito: "Criptografia ≠ zero risco",
  nota: "Espaçar p.47",
});
set(49, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "intermediario",
  conceito: "Backup — alternativa incorreta",
  nota: "",
});
set(50, {
  decisao: "variante",
  formato: "verdadeiro_falso",
  trilha: T,
  nivel: "intermediario",
  conceito: "Backup nunca testado",
  nota: "Espaçar p.23/49",
});
set(51, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "intermediario",
  conceito: "Não instalar de fonte desconhecida",
  nota: "",
});
set(52, {
  decisao: "nova",
  formato: "ordenacao_blocos",
  trilha: T,
  nivel: "intermediario",
  conceito: "Resposta a incidente malware",
  nota: "Ordem importa",
});
set(53, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "intermediario",
  conceito: "Desconectar da rede se comprometido",
  nota: "",
});
set(54, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "intermediario",
  conceito: "Alerta de certificado no navegador",
  nota: "",
});
set(55, {
  decisao: "nova",
  formato: "verdadeiro_falso",
  trilha: T,
  nivel: "intermediario",
  conceito: "Ataques técnicos + humanos",
  nota: "",
});
set(56, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "intermediario",
  conceito: "Defesa em profundidade",
  nota: "Prioridade",
});

set(58, {
  decisao: "nova",
  formato: "verdadeiro_falso",
  trilha: T,
  nivel: "intermediario",
  conceito: "Vários controles ≠ imunidade",
  nota: "Espaçar p.56",
});
set(59, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "intermediario",
  conceito: "Phishing + MFA ainda ajuda",
  nota: "",
});
set(60, {
  decisao: "variante",
  formato: "verdadeiro_falso",
  trilha: T,
  nivel: "intermediario",
  conceito: "MFA não é bala de prata",
  nota: "Espaçar MFA cluster",
});
set(61, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "intermediario",
  conceito: "Link enganoso / spoofing URL",
  nota: "",
});
set(62, {
  decisao: "nova",
  formato: "ordenacao_blocos",
  trilha: T,
  nivel: "intermediario",
  conceito: "Analisar página phishing",
  nota: "Espaçar p.31",
});
set(63, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "intermediario",
  conceito: "Patch para vulnerabilidade conhecida",
  nota: "",
});
set(64, {
  decisao: "nova",
  formato: "verdadeiro_falso",
  trilha: T,
  nivel: "avancado",
  conceito: "Sem evidência ≠ sem risco",
  nota: "",
});
set(65, {
  decisao: "variante",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "avancado",
  conceito: "Menor privilégio (I/II)",
  nota: "Espaçar p.33; pode fundir",
});
set(66, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "avancado",
  conceito: "Malware com conta elevada",
  nota: "",
});
set(67, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "avancado",
  conceito: "Backup só no mesmo PC = frágil",
  nota: "",
});
set(68, {
  decisao: "variante",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "avancado",
  conceito: "Backup offsite / separado",
  nota: "Espaçar p.67",
});
set(69, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "intermediario",
  conceito: "Só antivírus ≠ seguro",
  nota: "Defesa em profundidade",
});
set(70, {
  decisao: "nova",
  formato: "ordenacao_blocos",
  trilha: T,
  nivel: "avancado",
  conceito: "Camadas de defesa",
  nota: "Se ordem for arbitrária → MC; revisar no seed",
});
set(71, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "avancado",
  conceito: "Acesso legítimo ainda risco (insider)",
  nota: "",
});
set(72, {
  decisao: "variante",
  formato: "verdadeiro_falso",
  trilha: T,
  nivel: "avancado",
  conceito: "Usuário autenticado pode ser risco",
  nota: "Espaçar p.71",
});
set(73, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "avancado",
  conceito: "Spear phishing",
  nota: "",
});
set(74, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "intermediario",
  conceito: "CIA afirmações I/II/III",
  nota: "Revisão CIA",
});
set(75, {
  decisao: "nova",
  formato: "ordenacao_blocos",
  trilha: T,
  nivel: "avancado",
  conceito: "Resposta a comprometimento Windows",
  nota: "Espaçar p.52",
});
set(76, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "intermediario",
  conceito: "App grátis site não oficial",
  nota: "",
});
set(77, {
  decisao: "variante",
  formato: "verdadeiro_falso",
  trilha: T,
  nivel: "intermediario",
  conceito: "Software adulto/fonte ruim",
  nota: "Espaçar p.76",
});
set(78, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "intermediario",
  conceito: "UAC / elevação de privilégios",
  nota: "Absorve fila Windows p.66–67",
});
set(79, {
  decisao: "variante",
  formato: "verdadeiro_falso",
  trilha: T,
  nivel: "intermediario",
  conceito: "Prompt UAC ≠ automaticamente seguro",
  nota: "Espaçar p.78",
});
set(80, {
  decisao: "variante",
  formato: "multipla_escolha",
  trilha: T,
  nivel: "intermediario",
  conceito: "MFA reduz mas não elimina",
  nota: "Fechar cluster MFA; opcional",
});

// Fill any inventory pages missing
for (const q of inv.questoes) {
  if (!D[q.page]) {
    D[q.page] = {
      decisao: "nova",
      formato: q.tipo.startsWith("ordenacao")
        ? "ordenacao_blocos"
        : q.tipo.startsWith("complete")
          ? "complete_lacuna"
          : "multipla_escolha",
      trilha: T,
      nivel: q.nivel,
      conceito: q.enunciado.slice(0, 60),
      nota: "Auto — revisar",
    };
  }
}

// Seções do PDF: p.1 Básico, p.27 Intermediário, p.57 Avançado
for (const [p, r] of Object.entries(D)) {
  const n = Number(p);
  if (r.decisao === "—") continue;
  if (n >= 58) r.nivel = "avancado";
  else if (n >= 28) r.nivel = "intermediario";
  else r.nivel = "basico";
}

const counts = {};
for (const r of Object.values(D)) counts[r.decisao] = (counts[r.decisao] || 0) + 1;
const rows = Object.entries(D)
  .sort((a, b) => Number(a[0]) - Number(b[0]))
  .map(([p, r]) => ({ pagina: Number(p), ...r }));

const lote1 = rows.filter((r) => r.decisao === "nova" || r.decisao === "variante");

const md = [
  "# Hebert — QUESTÕES IPD.pdf — decisões (conteúdo = SEGURANÇA)",
  "",
  "**Atenção:** o arquivo chama-se IPD, mas as questões são de **segurança da informação**.",
  "Trilha alvo: `seguranca_informacao` (não `ipd`).",
  "",
  "Gabarito do PDF **não** marcado — validar no seed.",
  "",
  "## Resumo",
  "",
  "| Decisão | Qtd |",
  "|---|---|",
  ...Object.entries(counts)
    .sort()
    .map(([k, v]) => `| ${k} | ${v} |`),
  "",
  `- **Lote 1 sugerido:** ~${lote1.length} itens em \`seguranca_informacao\`.`,
  "- Absorve/substitui a fila Windows de Firewall/Defender/UAC/Hello/BitLocker (conceitos alinhados).",
  "- **Não** misturar com IPD Arena (redes/Turing já filtrados no duelo).",
  "",
  "## Pares para espaçar (≥3 lições)",
  "",
  "- Phishing: 9 ↔ 10 ↔ 28 ↔ 61 ↔ 73",
  "- CIA: 3/4/36 ↔ 37/38/74",
  "- MFA: 16 ↔ 17 ↔ 59 ↔ 60 ↔ 80",
  "- Firewall: 19 ↔ 20",
  "- Backup: 23 ↔ 24 ↔ 49 ↔ 50 ↔ 67 ↔ 68",
  "- Menor privilégio / UAC: 33 ↔ 34 ↔ 65 ↔ 78 ↔ 79",
  "- Incidente: 52 ↔ 75",
  "",
  "## Tabela",
  "",
  "| Pág | Decisão | Formato | Trilha | Nível | Conceito | Nota |",
  "|---:|---|---|---|---|---|---|",
  ...rows.map(
    (r) =>
      `| ${r.pagina} | **${r.decisao}** | ${r.formato} | ${r.trilha} | ${r.nivel} | ${r.conceito} | ${r.nota} |`,
  ),
  "",
].join("\n");

fs.writeFileSync(
  "atividades/_hebert_ipd_decisoes.json",
  JSON.stringify({ resumo: counts, lote1_count: lote1.length, aviso: "conteudo_e_seguranca_nao_ipd", rows }, null, 2),
);
fs.writeFileSync("atividades/_hebert_ipd_decisoes.md", md);
console.log(JSON.stringify({ counts, lote1: lote1.length }, null, 2));
