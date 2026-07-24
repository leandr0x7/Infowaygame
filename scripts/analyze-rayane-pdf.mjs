/**
 * Analyze Rayane PDF questions: parse, classify, dedupe, compare to DB export.
 */
import fs from "fs";

const text = fs.readFileSync("atividades/rayane-extracted.txt", "utf8");

function normalize(s) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function stripAlternatives(raw) {
  // Remove trailing alternatives A) B) C) D)
  return raw
    .replace(/\s+A\)\s+.*$/s, "")
    .replace(/\s+[ABCD]\)\s+Verdadeiro\s+[ABCD]\)\s+Falso.*$/s, "")
    .trim();
}

function parseQuestions(raw) {
  const cleaned = raw.replace(/--- PAGE \d+ ---/g, " ");
  // Questions are inline: "... Falso  2 – Enunciado... A) ..."
  const re = /(\d+)\s*[-–]\s*/g;
  const matches = [...cleaned.matchAll(re)];
  const questions = [];

  for (let i = 0; i < matches.length; i++) {
    const num = parseInt(matches[i][1], 10);
    const start = matches[i].index + matches[i][0].length;
    const end = i + 1 < matches.length ? matches[i + 1].index : cleaned.length;
    let body = cleaned.slice(start, end).trim();
    const altIdx = body.search(/\s+A\)\s+/);
    let enunciado = altIdx >= 0 ? body.slice(0, altIdx).trim() : body;
    enunciado = enunciado.replace(/\s+/g, " ").trim();
    if (!enunciado) continue;
    questions.push({ num, enunciado, enunciadoNorm: normalize(enunciado) });
  }
  return questions;
}

function classify(q) {
  const e = q.enunciadoNorm;
  const orig = q.enunciado;

  // Security (CIA triad) — keep as segurança, not IoT
  if (/\bprinc[ií]pio da (integridade|disponibilidade|confidencialidade)\b/i.test(orig)) {
    return { category: "Other", subject: "Segurança da Informação" };
  }

  const iotKeywords =
    /\b(iot|internet das coisas|arduino|mqtt|lora(wan)?|bluetooth low energy|ble|edge computing|jetson nano|sensor(es)?|atuador(es)?|firmware|lampada inteligente|geladeira inteligente|residencia inteligente|dispositivo(s)? de iot|interoperabilidade.*iot|arquitetura.*iot|protocolo mqtt)\b/i;
  const iaKeywords =
    /\b(intelig[êe]ncia artificial|\bia\b|chatbot|deep learning|machine learning|aprendizado (de m[aá]quina|supervisionado)|rede(s)? neural(is)?|pln|linguagem natural|vis[aã]o computacional|reconhecimento facial|algoritmo.*problema|todos os chatbots utilizam ia)\b/i;

  // Q1 and Q9 mention both IA and IoT — classify as both or pick primary
  if (/\bia e iot\b/i.test(orig) || /\biot e ia\b/i.test(orig)) {
    return { category: "IA+IoT", subject: "IA e IoT" };
  }
  if (/\brecursos de ia e iot\b/i.test(orig)) return { category: "IA+IoT", subject: "IA e IoT" };

  // Security questions in IoT section - Q57-58 are CIA triad (segurança)
  const segurancaKeywords =
    /\b(princ[ií]pio da (integridade|disponibilidade|confidencialidade)|seguran[çc]a de dispositivos iot)\b/i;

  if (iotKeywords.test(e) || /\biot\b/i.test(orig)) {
    if (segurancaKeywords.test(e) && !/\biot\b/i.test(orig.split(" ")[0])) {
      // Q61 is IoT security - still IoT context
    }
    return { category: "IoT", subject: "IoT" };
  }

  if (iaKeywords.test(e) || /\bia\b/i.test(orig)) {
    // Q73 "O que é um algoritmo?" - general CS, not IA specific
    if (/^o que [eé] um algoritmo/i.test(orig.trim())) {
      return { category: "Other", subject: "IPD / Algoritmos" };
    }
    return { category: "IA", subject: "Inteligência Artificial" };
  }

  // Word
  if (
    /\bword\b/i.test(orig) ||
    /\bmicrosoft word\b/i.test(orig) ||
    /\bdocumento(s)? do word\b/i.test(orig) ||
    /\bno word\b/i.test(orig) ||
    /\bquebra de p[aá]gina\b/i.test(orig) ||
    /\bsum[aá]rio autom[aá]tico\b/i.test(orig) ||
    /\bcabe[cç]alho\b/i.test(orig) ||
    /\bcontrolar altera[cç][oõ]es\b/i.test(orig) ||
    /\blocalizar e substituir\b/i.test(orig) ||
    /\b[aá]rea de transfer[eê]ncia\b/i.test(orig) ||
    /\brealce do texto\b/i.test(orig) ||
    /\bma[ií]usculas e minusculas\b/i.test(e) ||
    /\blimpar.*formata[cç][aã]o\b/i.test(e) ||
    /\bmodo de exibi[cç][aã]o protegido\b/i.test(e) ||
    /\bdocx\b/i.test(orig) ||
    /\bverifica[cç][aã]o ortogr[aá]fica\b/i.test(e) ||
    /\bkerning\b/i.test(e) ||
    /\brefer[eê]ncias cruzadas\b/i.test(e) ||
    /\bpainel de navega[cç][aã]o\b/i.test(e) ||
    /\bcomparar documentos\b/i.test(e) ||
    /\b\.docx\b/i.test(orig)
  ) {
    return { category: "Word", subject: "Microsoft Word" };
  }

  // Keyboard / atalhos
  if (/\btecla (enter|delete|tab)\b/i.test(orig) || /\batalho.*negrito\b/i.test(orig) || /\bctrl \+ [biun]\b/i.test(orig)) {
    if (/\bword\b/i.test(orig) || q.num === 20) {
      return { category: "Word", subject: "Microsoft Word" };
    }
    if (/\bprogramas de edi[cç][aã]o de texto\b/i.test(orig)) {
      return { category: "Other", subject: "Teclado / Edição de texto" };
    }
    if (/negrito/i.test(orig)) {
      return { category: "Other", subject: "Teclado / Atalhos" };
    }
    return { category: "Other", subject: "Teclado / Atalhos" };
  }

  // Excel history
  if (/excel.*macintosh|primeira vers[aã]o do excel/i.test(orig)) {
    return { category: "Other", subject: "Excel / História" };
  }

  // IPD history
  if (/alan turing|ada lovelace|linguagens de programa|ibm pc|primeiro computador pessoal/i.test(orig)) {
    return { category: "Other", subject: "IPD / História" };
  }

  // General Word usage without "Word" keyword
  if (/software mais popular de edi[cç][aã]o de texto/i.test(orig)) {
    return { category: "Word", subject: "Microsoft Word" };
  }

  if (/ambiente.*criar.*editar.*organizar documentos de texto/i.test(orig)) {
    return { category: "Word", subject: "Microsoft Word" };
  }

  if (/tabela no word/i.test(orig)) return { category: "Word", subject: "Microsoft Word" };
  if (/novo documento/i.test(orig) && q.num <= 25) return { category: "Word", subject: "Microsoft Word" };

  if (/\bprograma word\b/i.test(orig) || /\bo programa word\b/i.test(orig)) {
    return { category: "Word", subject: "Microsoft Word" };
  }

  return { category: "Other", subject: "Outros" };
}

const all = parseQuestions(text);
const classified = all.map((q) => ({ ...q, ...classify(q) }));

// Stats
const byCategory = {};
for (const q of classified) {
  byCategory[q.category] = (byCategory[q.category] || 0) + 1;
}

// Exclude IA, IoT, IA+IoT
const excluded = classified.filter((q) =>
  ["IA", "IoT", "IA+IoT"].includes(q.category)
);
const kept = classified.filter((q) => !["IA", "IoT", "IA+IoT"].includes(q.category));

// Internal dedup by normalized enunciado
const seen = new Map();
const internalDupes = [];
const uniqueKept = [];
for (const q of kept) {
  if (seen.has(q.enunciadoNorm)) {
    internalDupes.push({ ...q, duplicateOf: seen.get(q.enunciadoNorm) });
  } else {
    seen.set(q.enunciadoNorm, q.num);
    uniqueKept.push(q);
  }
}

const reservedIaIot = excluded.map((q) => ({
  num: q.num,
  category: q.category,
  subject: q.subject,
  enunciado: q.enunciado,
}));

const output = {
  summary: {
    totalInPdf: classified.length,
    uniqueNumbers: [...new Set(classified.map((q) => q.num))].length,
    byCategory,
    excludedIaIot: excluded.length,
    keptAfterExclude: kept.length,
    internalDuplicates: internalDupes.length,
    uniqueAfterExclude: uniqueKept.length,
  },
  all: classified,
  excluded,
  internalDupes,
  uniqueKept,
  reservedIaIot,
};

fs.writeFileSync("atividades/rayane-analysis.json", JSON.stringify(output, null, 2), "utf8");
console.log(JSON.stringify(output.summary, null, 2));
