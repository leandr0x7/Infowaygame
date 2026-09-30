// Helpers de autoria. Convenção: em mc/cl/ms a PRIMEIRA opção (ou "certas") é a correta;
// o build embaralha de forma determinística e balanceia o gabarito A–D.
export const Q = [];
let topico = "";
export const T = (t) => { topico = t; };
const N = { F: "Fácil", M: "Médio", D: "Difícil" };
const push = (tipo, n, enunciado, extra, comentario) =>
  Q.push({ tipo, nivel: N[n], topico, enunciado, ...extra, comentario });

export const mc = (n, e, opts, c) => push("multipla_escolha", n, e, { opts }, c);
export const cl = (n, e, opts, c) => push("complete_lacuna", n, e, { opts }, c);
export const vf = (n, e, ok, c) => push("verdadeiro_falso", n, e, { ok }, c);
export const ms = (n, e, certas, erradas, c) =>
  push("multipla_selecao", n, e + " Marque todas as corretas.", { certas, erradas }, c);
export const or = (n, e, blocos, c) => push("ordenacao_blocos", n, e, { blocos }, c);
export const rd = (n, e, aceitas, c) => push("resposta_digitada", n, e, { aceitas }, c);
