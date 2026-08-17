import fs from "fs";

/** @typedef {{ decisao: string, formato: string, trilha: string, nivel: string, conceito: string, nota: string }} Dec */

/** @type {Record<number, Dec>} */
const D = {};
const set = (n, o) => {
  D[n] = o;
};

set(1, {
  decisao: "—",
  formato: "—",
  trilha: "—",
  nivel: "—",
  conceito: "Capa Básico",
  nota: "Só título",
});
set(18, {
  decisao: "—",
  formato: "—",
  trilha: "—",
  nivel: "—",
  conceito: "Capa Intermediário",
  nota: "Só título",
});
set(62, {
  decisao: "—",
  formato: "—",
  trilha: "—",
  nivel: "—",
  conceito: "Capa Avançado",
  nota: "Só título",
});

// BÁSICO 2-17
set(2, {
  decisao: "variante",
  formato: "verdadeiro_falso",
  trilha: "windows",
  nivel: "basico",
  conceito: "Delete → Lixeira",
  nota: "Já coberto; VF ok se ≥3 lições da MC/checkbox",
});
set(3, {
  decisao: "variante",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "basico",
  conceito: "Botão Restaurar",
  nota: "Já temos minimizar; Restaurar é nuance útil — 4 opções",
});
set(4, {
  decisao: "nova",
  formato: "complete_lacuna",
  trilha: "windows",
  nivel: "basico",
  conceito: "Win+A notificações",
  nota: "Central de Ações/notificações pouco coberta",
});
set(5, {
  decisao: "nova",
  formato: "ordenacao_blocos",
  trilha: "windows",
  nivel: "basico",
  conceito: "Criar pasta (passos)",
  nota: "Ordem importa; bom para blocos",
});
set(6, {
  decisao: "nova",
  formato: "verdadeiro_falso",
  trilha: "windows",
  nivel: "basico",
  conceito: "Atalho ≠ cópia do arquivo",
  nota: "Conceito importante, pouco explorado",
});
set(7, {
  decisao: "descartar",
  formato: "—",
  trilha: "—",
  nivel: "—",
  conceito: "Botão = barra de tarefas",
  nota: "Enunciado tautológico / óbvio demais",
});
set(8, {
  decisao: "descartar",
  formato: "—",
  trilha: "—",
  nivel: "—",
  conceito: "Win+E Explorador",
  nota: "Já MC+digitada+checkbox; saturado",
});
set(9, {
  decisao: "nova",
  formato: "verdadeiro_falso",
  trilha: "windows",
  nivel: "basico",
  conceito: "Duplo clique abre com app associado",
  nota: "Básico útil",
});
set(10, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "basico",
  conceito: "Tecla Esc (cancelar)",
  nota: "Pouco no banco",
});
set(11, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "basico",
  conceito: "Menu de contexto (botão direito)",
  nota: "Copiar/renomear/excluir",
});
set(12, {
  decisao: "variante",
  formato: "complete_lacuna",
  trilha: "windows",
  nivel: "basico",
  conceito: "Win+L bloquear",
  nota: "Já VF/checkbox; lacuna só se espaçada",
});
set(13, {
  decisao: "variante",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "basico",
  conceito: "Ctrl+Z desfazer",
  nota: "Saturado — opcional",
});
set(14, {
  decisao: "variante",
  formato: "complete_lacuna",
  trilha: "windows",
  nivel: "basico",
  conceito: "Alt+Tab → janelas",
  nota: "Já aparece como distrator; lacuna ok",
});
set(15, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "basico",
  conceito: "Win+S Pesquisa",
  nota: "Boa lacuna do material",
});
set(16, {
  decisao: "nova",
  formato: "ordenacao_blocos",
  trilha: "windows",
  nivel: "basico",
  conceito: "Abrir arquivo de Downloads",
  nota: "Sequência didática",
});
set(17, {
  decisao: "nova",
  formato: "verdadeiro_falso",
  trilha: "windows",
  nivel: "basico",
  conceito: "Win10 vs Win11 (UI muda, conceitos iguais)",
  nota: "Bom contextualizar",
});

// INTERMEDIÁRIO
set(19, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "Snap Layouts (finalidade)",
  nota: "Prioridade alta",
});
set(20, {
  decisao: "variante",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "Exclusão → Lixeira",
  nota: "Já coberto; opcional",
});
set(21, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "Win+Z Snap Layouts",
  nota: "Par com p.19; NÃO mesma lição — ≥3 lições",
});
set(22, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "Copiar vs recortar",
  nota: "Essencial",
});
set(23, {
  decisao: "variante",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "Task Manager (CPU/RAM)",
  nota: "Já checkbox/digitada; MC se espaçada",
});
set(24, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "Extensão = tipo/app associado",
  nota: "Útil",
});
set(25, {
  decisao: "variante",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "Alt+Tab",
  nota: "Sobreposição c/ p.14 — escolher 1",
});
set(26, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "Win+Shift+S captura",
  nota: "Prioridade alta",
});
set(27, {
  decisao: "descartar",
  formato: "—",
  trilha: "—",
  nivel: "—",
  conceito: "Ctrl+Shift+Esc",
  nota: "Já digitada+checkbox; saturado",
});
set(28, {
  decisao: "variante",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "Lixeira (esvaziar etc.)",
  nota: "Usar esta; p.29 é clone",
});
set(29, {
  decisao: "descartar",
  formato: "—",
  trilha: "—",
  nivel: "—",
  conceito: "Lixeira (duplicata p.28)",
  nota: "Clone interno do PDF",
});
set(30, {
  decisao: "descartar",
  formato: "—",
  trilha: "—",
  nivel: "—",
  conceito: "Win+L efeito",
  nota: "Já VF/checkbox; saturado c/ p.12",
});
set(31, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "NTFS permissões/journaling",
  nota: "IPD fala FAT32/exFAT; este ângulo Windows ok",
});
set(32, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "O que é Prompt (cmd)",
  nota: "Intro linha de comando",
});
set(33, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "Win+R Executar",
  nota: "Pouco no banco (só distrator)",
});
set(34, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "Clipboard guarda copiado/recortado",
  nota: "Base",
});
set(35, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "Win+V histórico clipboard",
  nota: "Prioridade alta",
});
set(36, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "Win+P projeção",
  nota: "Prioridade alta",
});
set(37, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "Win+H digitação por voz",
  nota: "Nova",
});
set(38, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "Monitores: Estender",
  nota: "Par com p.39; ≥3 lições",
});
set(39, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "Monitores: Duplicar",
  nota: "Par com p.38",
});
set(40, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "Gerenciador de Dispositivos",
  nota: "Prioridade",
});
set(41, {
  decisao: "variante",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "Driver → Ger. Dispositivos",
  nota: "Mesmo conceito p.40 — espaçar ou fundir",
});
set(42, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "O que é driver",
  nota: "Definição",
});
set(43, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "Não Perturbe",
  nota: "Nova",
});
set(44, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "Modo Avião",
  nota: "Uso diário Windows",
});
set(45, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "Suspender vs desligar",
  nota: "Energia",
});
set(46, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "Hibernação",
  nota: "Par energia; ≥3 lições de p.45",
});
set(47, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "avancado",
  conceito: "Inicialização Rápida",
  nota: "Mais técnico",
});
set(48, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "seguranca_informacao",
  nivel: "intermediario",
  conceito: "Firewall (regras)",
  nota: "Melhor na trilha segurança",
});
set(49, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "seguranca_informacao",
  nivel: "intermediario",
  conceito: "Microsoft Defender",
  nota: "Trilha segurança",
});
set(50, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "Quick Settings",
  nota: "Rede/volume/bateria",
});
set(51, {
  decisao: "nova",
  formato: "verdadeiro_falso",
  trilha: "windows",
  nivel: "basico",
  conceito: "Contas com arquivos separados",
  nota: "Pode ser básico mesmo no bloco interm.",
});
set(52, {
  decisao: "nova",
  formato: "complete_lacuna",
  trilha: "windows",
  nivel: "avancado",
  conceito: "msconfig = Config. do Sistema",
  nota: "Avançado leve",
});
set(53, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "shutdown (desligar/reiniciar)",
  nota: "CMD útil",
});
set(54, {
  decisao: "nova",
  formato: "verdadeiro_falso",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "Windows Update (+drivers)",
  nota: "Bom",
});
set(55, {
  decisao: "nova",
  formato: "ordenacao_blocos",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "Fluxo Windows Update",
  nota: "Ordem importa",
});
set(56, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "avancado",
  conceito: "Visualizador de Eventos",
  nota: "Admin",
});
set(57, {
  decisao: "variante",
  formato: "verdadeiro_falso",
  trilha: "windows",
  nivel: "avancado",
  conceito: "Logs ajudam investigar",
  nota: "Par p.56 — espaçar",
});
set(58, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "avancado",
  conceito: "Agendador de Tarefas",
  nota: "Admin útil",
});
set(59, {
  decisao: "nova",
  formato: "verdadeiro_falso",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "Atributos Somente leitura / Oculto",
  nota: "Boa",
});
set(60, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "intermediario",
  conceito: "Impressoras e dispositivos",
  nota: "Usar esta",
});
set(61, {
  decisao: "descartar",
  formato: "—",
  trilha: "—",
  nivel: "—",
  conceito: "Impressoras (duplicata p.60)",
  nota: "Clone interno",
});

// AVANÇADO
set(63, {
  decisao: "variante",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "avancado",
  conceito: "Task Manager CPU/memória",
  nota: "Sobreposição p.23 — 1 basta no lote",
});
set(64, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "seguranca_informacao",
  nivel: "intermediario",
  conceito: "Windows Hello",
  nota: "Autenticação → segurança",
});
set(65, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "seguranca_informacao",
  nivel: "avancado",
  conceito: "BitLocker",
  nota: "Criptografia",
});
set(66, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "seguranca_informacao",
  nivel: "intermediario",
  conceito: "UAC finalidade",
  nota: "Prioridade",
});
set(67, {
  decisao: "variante",
  formato: "multipla_escolha",
  trilha: "seguranca_informacao",
  nivel: "intermediario",
  conceito: "UAC pede elevação",
  nota: "Par p.66 — ≥3 lições",
});
set(68, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "avancado",
  conceito: "Modo de Segurança",
  nota: "Troubleshooting",
});
set(69, {
  decisao: "adiar",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "avancado",
  conceito: "Secure Boot",
  nota: "Muito UEFI; lote 2",
});
set(70, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "avancado",
  conceito: "Arrastar C:→D: copia",
  nota: "Pegadinha clássica — prioridade",
});
set(71, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "avancado",
  conceito: "Ctrl+arrastar força cópia",
  nota: "Par p.70; espaçar",
});
set(72, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "avancado",
  conceito: "O que é PowerShell",
  nota: "Intro, sem aprofundar",
});
set(73, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "avancado",
  conceito: "regedit.exe",
  nota: "Só conceito; sem incentivar edição",
});
set(74, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "avancado",
  conceito: "ipconfig",
  nota: "CMD Windows",
});
set(75, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "avancado",
  conceito: "Processos vs serviços",
  nota: "Bom",
});
set(76, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "avancado",
  conceito: "Apps na Inicialização (Task Mgr)",
  nota: "Prático",
});
set(77, {
  decisao: "adiar",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "avancado",
  conceito: "Permissões NTFS efetivas",
  nota: "Denso demais p/ Fase 1 típica",
});
set(78, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "avancado",
  conceito: "Restauração do Sistema",
  nota: "Útil",
});
set(79, {
  decisao: "adiar",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "avancado",
  conceito: "netstat",
  nota: "Admin/rede — lote 2",
});
set(80, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "avancado",
  conceito: "chkdsk",
  nota: "Manutenção",
});
set(81, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "avancado",
  conceito: "sfc /scannow",
  nota: "Manutenção",
});
set(82, {
  decisao: "nova",
  formato: "multipla_escolha",
  trilha: "windows",
  nivel: "avancado",
  conceito: "hostname",
  nota: "Simples e útil",
});
set(83, {
  decisao: "nova",
  formato: "resposta_digitada",
  trilha: "windows",
  nivel: "basico",
  conceito: "Comando dir",
  nota: "Digitada curta",
});
set(84, {
  decisao: "nova",
  formato: "resposta_digitada",
  trilha: "windows",
  nivel: "basico",
  conceito: "Comando cd",
  nota: "Par dir; não mesma lição",
});

const counts = {};
for (const r of Object.values(D)) {
  counts[r.decisao] = (counts[r.decisao] || 0) + 1;
}

const rows = Object.entries(D)
  .sort((a, b) => Number(a[0]) - Number(b[0]))
  .map(([p, r]) => ({ pagina: Number(p), ...r }));

const lote1 = rows.filter((r) => r.decisao === "nova" || r.decisao === "variante");
const lote1Win = lote1.filter((r) => r.trilha === "windows");
const lote1Seg = lote1.filter((r) => r.trilha === "seguranca_informacao");

const md = [
  "# Hebert — QUESTÕES WINDOWS — decisões página a página",
  "",
  "Fonte: `Downloads/QUESTÕES WINDOWS.pdf`",
  "",
  "Gabarito do PDF **não** vem marcado — validar na migration.",
  "",
  "## Resumo",
  "",
  "| Decisão | Qtd |",
  "|---|---|",
  ...Object.entries(counts)
    .sort()
    .map(([k, v]) => `| ${k} | ${v} |`),
  "",
  `- **Lote 1 (seed):** \`nova\` + \`variante\` ≈ **${lote1.length}** itens (${lote1Win.length} windows + ${lote1Seg.length} segurança).`,
  "- **Lote 2:** `adiar` (Secure Boot, NTFS efetivas, netstat).",
  "- **Fora:** `descartar` + capas.",
  "",
  "## Pares para espaçar (≥3 lições)",
  "",
  "- p.19 ↔ p.21 (Snap)",
  "- p.14 ↔ p.25 (Alt+Tab — escolher 1)",
  "- p.38 ↔ p.39 (Estender / Duplicar)",
  "- p.40 ↔ p.41 (Dispositivos)",
  "- p.45 ↔ p.46 (Suspender / Hibernar)",
  "- p.56 ↔ p.57 (Event Viewer)",
  "- p.66 ↔ p.67 (UAC)",
  "- p.70 ↔ p.71 (arrastar / Ctrl+arrastar)",
  "- p.83 ↔ p.84 (`dir` / `cd`)",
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
  "atividades/_hebert_windows_decisoes.json",
  JSON.stringify({ resumo: counts, lote1_count: lote1.length, rows }, null, 2),
);
fs.writeFileSync("atividades/_hebert_windows_decisoes.md", md);

console.log(JSON.stringify({ counts, lote1: lote1.length, windows: lote1Win.length, seg: lote1Seg.length }, null, 2));
