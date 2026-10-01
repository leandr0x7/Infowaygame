// node build.mjs  → valida e gera powerpoint-questoes.json (formato de importação)
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import { Q } from "./h.mjs";

const dir = path.dirname(fileURLToPath(import.meta.url));
const parts = fs.readdirSync(path.join(dir, "parts")).filter((f) => /^p\d+\.mjs$/.test(f)).sort();
for (const f of parts) await import(pathToFileURL(path.join(dir, "parts", f)).href);

const L = "ABCDE";
const erros = [], avisos = [];
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, " ");
const toks = (s) => new Set(norm(s).split(/\s+/).filter((w) => w.length > 2));
const jac = (a, b) => { let i = 0; for (const x of a) if (b.has(x)) i++; return i / (a.size + b.size - i || 1); };

// enunciados do banco atual (120) para checar parecença
const atual = fs.readFileSync(path.join(dir, "../../catalogo-questoes/parts/powerpoint.txt"), "utf8").replace(/\r/g, "")
  .split(/^### Q/m).slice(1).map((q) => (q.match(/\n\n([\s\S]*?)\n\n(?:Alternativas|Blocos)/) || [, ""])[1]);
const atualT = atual.map(toks);

const longas = (await import("./longas.mjs")).default;
Q.forEach((q) => { if (q.comentario.length < 60 && longas[q.enunciado]) q.comentario = longas[q.enunciado]; });

const out = Q.map((q, i) => {
  const id = i + 1;
  const o = { id, tipo: q.tipo, nivel: q.nivel, topico: q.topico, enunciado: q.enunciado };
  if (q.tipo === "multipla_escolha" || q.tipo === "complete_lacuna") {
    const n = q.opts.length;
    if (n < 3 || n > 5) erros.push(`#${id} nº de alternativas`);
    if (new Set(q.opts).size !== n) erros.push(`#${id} alternativas repetidas`);
    const pos = (id * 7 + 3) % n; // posição do gabarito, distribuída
    const rest = q.opts.slice(1);
    const arr = [...rest.slice(0, pos), q.opts[0], ...rest.slice(pos)];
    o.alternativas = Object.fromEntries(arr.map((t, k) => [L[k], t]));
    o.correta = L[pos];
    if (q.tipo === "complete_lacuna" && !q.enunciado.includes("_____")) erros.push(`#${id} lacuna sem _____`);
    if (/\bNÃO\b|INCORRET|EXCETO|FALSA/.test(q.enunciado)) o.estilo = "negativa";
  } else if (q.tipo === "verdadeiro_falso") {
    o.alternativas = { A: "Verdadeiro", B: "Falso" };
    o.correta = q.ok ? "A" : "B";
  } else if (q.tipo === "multipla_selecao") {
    const all = [...q.certas.map((t) => [t, 1]), ...q.erradas.map((t) => [t, 0])];
    if (all.length < 4 || all.length > 5 || q.certas.length < 2) erros.push(`#${id} seleção múltipla mal formada`);
    // intercala determinístico
    const ord = all.map((x, k) => [x, (k * 5 + id * 3) % 11]).sort((a, b) => a[1] - b[1] || 0).map((x) => x[0]);
    o.alternativas = Object.fromEntries(ord.map(([t], k) => [L[k], t]));
    o.correta = ord.map(([, c], k) => (c ? L[k] : null)).filter(Boolean);
  } else if (q.tipo === "ordenacao_blocos") {
    if (q.blocos.length < 3 || q.blocos.length > 5) erros.push(`#${id} nº de blocos`);
    o.ordem_correta = q.blocos;
  } else if (q.tipo === "resposta_digitada") {
    const s = new Set();
    for (const a of q.aceitas) { s.add(a); s.add(a.toLowerCase()); s.add(a.toUpperCase()); s.add(a[0].toUpperCase() + a.slice(1).toLowerCase()); }
    o.respostas_aceitas = [...s];
  } else erros.push(`#${id} tipo desconhecido`);
  // gabarito comentado: se a explicação é curta, abre com a resposta correta por extenso
  let pre = "";
  if (q.comentario.length < 70) {
    if (o.tipo === "multipla_escolha" || o.tipo === "complete_lacuna") pre = `Resposta: ${o.alternativas[o.correta]}. `;
    else if (o.tipo === "multipla_selecao") pre = `Corretas: ${o.correta.map((l) => o.alternativas[l]).join("; ")}. `;
    else if (o.tipo === "ordenacao_blocos") pre = `Ordem correta: ${o.ordem_correta.map((b, k) => `${k + 1}) ${b}`).join(" → ")}. `;
    else if (o.tipo === "resposta_digitada") pre = `Resposta: ${q.aceitas[0]}. `;
    else if (!/^(Verdadeiro|Falso)/.test(q.comentario)) pre = q.ok ? "Verdadeiro. " : "Falso. ";
  }
  o.comentario = pre + q.comentario;
  if (!q.comentario || q.comentario.length < 20) erros.push(`#${id} sem comentário`);
  return o;
});

// duplicatas internas e parecença com o banco atual
const ts = out.map((o) => toks(o.enunciado + " " + Object.values(o.alternativas || {}).join(" ") + " " + (o.ordem_correta || []).join(" ")));
const tsE = out.map((o) => toks(o.enunciado));
for (let i = 0; i < out.length; i++) {
  for (let j = i + 1; j < out.length; j++)
    if (norm(out[i].enunciado) === norm(out[j].enunciado) || jac(tsE[i], tsE[j]) > 0.8 && jac(ts[i], ts[j]) > 0.7)
      avisos.push(`#${out[i].id} ~ #${out[j].id} parecidas`);
  atualT.forEach((t, k) => { if (jac(tsE[i], t) > 0.75) avisos.push(`#${out[i].id} ~ banco atual Q${k + 1}`); });
}

const cnt = (f) => out.reduce((m, o) => ((m[f(o)] = (m[f(o)] || 0) + 1), m), {});
console.log("total", out.length);
console.log("tipo", cnt((o) => o.tipo));
console.log("nivel", cnt((o) => o.nivel));
console.log("gabarito (mc/lacuna)", cnt((o) => (typeof o.correta === "string" && o.tipo !== "verdadeiro_falso" ? o.correta : "-")));
console.log("vf verdadeiro/falso", cnt((o) => (o.tipo === "verdadeiro_falso" ? o.correta : "-")));
console.log("negativas", out.filter((o) => o.estilo).length);
console.log("tópicos", cnt((o) => o.topico));
avisos.forEach((a) => console.log("AVISO", a));
erros.forEach((e) => console.log("ERRO", e));
if (!erros.length) fs.writeFileSync(path.join(dir, "powerpoint-questoes.json"), JSON.stringify(out, null, 2), "utf8");





