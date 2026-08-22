/** Modelos de cabeçalho/rodapé (galeria estilo Word). */

export type WordChromeTemplate = {
  id: string;
  label: string;
  group: string;
  html: string;
};

export const WORD_HEADER_TEMPLATES: WordChromeTemplate[] = [
  {
    id: "blank",
    label: "Em Branco",
    group: "Em Branco",
    html: `<p><br></p>`,
  },
  {
    id: "blank-3col",
    label: "Em Branco (Três Colunas)",
    group: "Em Branco",
    html: `<table style="width:100%;border-collapse:collapse"><tr>
<td style="width:33%;text-align:left;border:none;padding:0"><br></td>
<td style="width:34%;text-align:center;border:none;padding:0"><br></td>
<td style="width:33%;text-align:right;border:none;padding:0"><br></td>
</tr></table>`,
  },
  {
    id: "title",
    label: "Título",
    group: "Geral",
    html: `<p style="font-size:14pt;font-weight:700;color:#2b579a;margin:0">Adicione um título ao seu documento</p>`,
  },
  {
    id: "line",
    label: "Com Linha",
    group: "Geral",
    html: `<p style="margin:0 0 4px;font-weight:600;color:#333">Título do documento</p><div style="border-bottom:2px solid #2b579a;height:0"></div>`,
  },
  {
    id: "accent",
    label: "Animação",
    group: "Animação",
    html: `<table style="width:100%;border-collapse:collapse"><tr>
<td style="border:none;padding:0;vertical-align:middle"><p style="margin:0;font-size:12pt;font-weight:600;color:#333">Adicione um título ao seu documento</p></td>
<td style="width:3.2rem;border:none;padding:0;text-align:center;vertical-align:middle"><div style="background:#70ad47;color:#fff;font-weight:700;padding:8px 6px;border-radius:2px"><span class="word-page-num" contenteditable="false" data-word-page-num="1" data-word-page-format="n">1</span></div></td>
</tr></table>`,
  },
  {
    id: "band",
    label: "Faixa",
    group: "Geral",
    html: `<div style="background:#2b579a;color:#fff;padding:8px 10px;border-radius:2px"><p style="margin:0;font-weight:600">Cabeçalho</p></div>`,
  },
];

export const WORD_FOOTER_TEMPLATES: WordChromeTemplate[] = [
  {
    id: "blank",
    label: "Em Branco",
    group: "Em Branco",
    html: `<p><br></p>`,
  },
  {
    id: "blank-3col",
    label: "Em Branco (Três Colunas)",
    group: "Em Branco",
    html: `<table style="width:100%;border-collapse:collapse"><tr>
<td style="width:33%;text-align:left;border:none;padding:0"><br></td>
<td style="width:34%;text-align:center;border:none;padding:0"><br></td>
<td style="width:33%;text-align:right;border:none;padding:0"><br></td>
</tr></table>`,
  },
  {
    id: "page-center",
    label: "Número Central",
    group: "Geral",
    html: `<p style="text-align:center;margin:0"><span class="word-page-num" contenteditable="false" data-word-page-num="1" data-word-page-format="n">1</span></p>`,
  },
  {
    id: "page-label",
    label: "Página X",
    group: "Geral",
    html: `<p style="text-align:center;margin:0"><span class="word-page-num" contenteditable="false" data-word-page-num="1" data-word-page-format="page-n">Página 1</span></p>`,
  },
  {
    id: "line",
    label: "Com Linha",
    group: "Geral",
    html: `<div style="border-top:1px solid #2b579a;margin-bottom:4px"></div><p style="text-align:center;margin:0;color:#555"><span class="word-page-num" contenteditable="false" data-word-page-num="1" data-word-page-format="page-n-of-m">Página 1 de 1</span></p>`,
  },
  {
    id: "accent",
    label: "Animação",
    group: "Animação",
    html: `<table style="width:100%;border-collapse:collapse"><tr>
<td style="border:none;padding:0"><p style="margin:0;color:#555">Documento</p></td>
<td style="width:3rem;border:none;padding:0;text-align:right"><div style="display:inline-block;background:#70ad47;color:#fff;font-weight:700;padding:4px 8px;border-radius:2px"><span class="word-page-num" contenteditable="false" data-word-page-num="1" data-word-page-format="n">1</span></div></td>
</tr></table>`,
  },
];
