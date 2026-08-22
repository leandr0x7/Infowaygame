/** Modelos de caixa de texto (galeria estilo Word — Inserido). */

import type { CSSProperties } from "react";

export type WordTextBoxTemplate = {
  id: string;
  label: string;
  /** HTML inserido no documento. */
  html: string;
  /** Estilo da caixa na miniatura (página). */
  previewBox: CSSProperties;
  previewInner?: string;
};

const PLACEHOLDER =
  '<p style="margin:0;color:#666">Caixa de texto</p>';

export const WORD_TEXTBOX_TEMPLATES: WordTextBoxTemplate[] = [
  {
    id: "simple",
    label: "Caixa de Texto Simples",
    html: `<div class="word-textbox" data-textbox="simple" contenteditable="true" style="display:inline-block;min-width:10rem;max-width:100%;min-height:3rem;margin:8px 0;padding:10px 12px;border:1.5px solid #2b579a;background:#fff;vertical-align:top;box-sizing:border-box">${PLACEHOLDER}</div><p><br></p>`,
    previewBox: {
      position: "absolute",
      left: "10%",
      top: "12%",
      height: "28%",
      width: "42%",
      border: "1px solid #2b579a",
      background: "#fff",
    },
    previewInner:
      '<span style="display:block;height:2px;width:70%;margin:4px;background:#bbb"></span><span style="display:block;height:2px;width:55%;margin:4px;background:#ccc"></span>',
  },
  {
    id: "grid-sidebar",
    label: "Barra Lateral de Grade",
    html: `<aside class="word-textbox" data-textbox="grid-sidebar" contenteditable="true" style="float:right;width:32%;min-height:12rem;margin:0 0 12px 12px;padding:14px 12px;background:#d6eaf8;border:1px solid #9dc3e6;box-sizing:border-box"><p style="margin:0 0 6px;font-weight:700;color:#1b4f8a">Destaque</p>${PLACEHOLDER}</aside><p><br></p>`,
    previewBox: {
      position: "absolute",
      right: 0,
      top: 0,
      height: "100%",
      width: "28%",
      borderLeft: "1px solid #9dc3e6",
      background: "#d6eaf8",
    },
    previewInner:
      '<span style="display:block;height:2px;width:70%;margin:6px auto 3px;background:#7aa8d0"></span><span style="display:block;height:2px;width:55%;margin:3px auto;background:#9dc3e6"></span>',
  },
  {
    id: "annual-sidebar",
    label: "Barra Lateral de Anual",
    html: `<aside class="word-textbox" data-textbox="annual-sidebar" contenteditable="true" style="float:right;width:30%;min-height:12rem;margin:0 0 12px 12px;padding:0;background:#2f2f2f;color:#fff;box-sizing:border-box;overflow:hidden"><div style="padding:14px 12px 10px"><p style="margin:0 0 8px;font-weight:700;font-size:11pt">Título</p><p style="margin:0;font-size:10pt;color:#ddd">Caixa de texto</p></div><div style="height:10px;background:#70ad47"></div></aside><p><br></p>`,
    previewBox: {
      position: "absolute",
      right: 0,
      top: 0,
      height: "100%",
      width: "26%",
      display: "flex",
      flexDirection: "column",
      background: "#2f2f2f",
    },
    previewInner:
      '<span style="flex:1;display:block"></span><span style="display:block;height:8px;width:100%;background:#70ad47;margin-top:auto"></span>',
  },
  {
    id: "austin-sidebar",
    label: "Barra Lateral de Austin",
    html: `<aside class="word-textbox" data-textbox="austin-sidebar" contenteditable="true" style="float:right;width:30%;min-height:12rem;margin:0 0 12px 12px;padding:0;background:#fff;border:1px solid #d0d0d0;box-sizing:border-box;overflow:hidden"><div style="background:#1b4f8a;color:#fff;padding:8px 10px;font-weight:700;font-size:10pt">Austin</div><div style="padding:12px 10px">${PLACEHOLDER}</div></aside><p><br></p>`,
    previewBox: {
      position: "absolute",
      right: 0,
      top: 0,
      height: "100%",
      width: "28%",
      border: "1px solid #ccc",
      background: "#fff",
    },
    previewInner:
      '<span style="display:block;height:14px;width:100%;background:#1b4f8a"></span><span style="display:block;height:2px;width:60%;margin:8px 6px 3px;background:#bbb"></span><span style="display:block;height:2px;width:45%;margin:3px 6px;background:#ccc"></span>',
  },
  {
    id: "exhibit-sidebar",
    label: "Barra Lateral de Exibição",
    html: `<aside class="word-textbox" data-textbox="exhibit-sidebar" contenteditable="true" style="float:right;width:28%;min-height:11rem;margin:0 0 12px 12px;padding:18px 12px;background:#f7f7f7;border-left:3px solid #2b579a;text-align:center;box-sizing:border-box"><p style="margin:0 0 8px;font-weight:700;color:#2b579a;letter-spacing:0.04em">EXIBIÇÃO</p>${PLACEHOLDER}</aside><p><br></p>`,
    previewBox: {
      position: "absolute",
      right: "4%",
      top: "10%",
      height: "70%",
      width: "26%",
      borderLeft: "3px solid #2b579a",
      background: "#f7f7f7",
    },
    previewInner:
      '<span style="display:block;height:2px;width:50%;margin:14px auto 4px;background:#2b579a"></span><span style="display:block;height:2px;width:40%;margin:4px auto;background:#bbb"></span>',
  },
  {
    id: "facet-sidebar",
    label: "Barra Lateral de Faceta",
    html: `<aside class="word-textbox" data-textbox="facet-sidebar" contenteditable="true" style="float:right;width:32%;min-height:12rem;margin:0 0 12px 12px;padding:0;display:flex;box-sizing:border-box;overflow:hidden"><div style="width:10px;background:repeating-linear-gradient(45deg,#2b579a,#2b579a 4px,#5b9bd5 4px,#5b9bd5 8px)"></div><div style="flex:1;padding:12px 10px;background:#eef3fa"><p style="margin:0 0 6px;font-weight:700;color:#1b4f8a">Faceta</p>${PLACEHOLDER}</div></aside><p><br></p>`,
    previewBox: {
      position: "absolute",
      right: 0,
      top: 0,
      height: "100%",
      width: "30%",
      display: "flex",
      overflow: "hidden",
      background: "#eef3fa",
    },
    previewInner:
      '<span style="display:block;width:8px;height:100%;background:repeating-linear-gradient(45deg,#2b579a,#2b579a 3px,#5b9bd5 3px,#5b9bd5 6px)"></span>',
  },
];

export function getWordTextBoxTemplate(
  id: string
): WordTextBoxTemplate | undefined {
  return WORD_TEXTBOX_TEMPLATES.find((t) => t.id === id);
}

/** Caixa simples (fallback / desenho). */
export function wordTextBoxHtml(templateId = "simple"): string {
  return (
    getWordTextBoxTemplate(templateId)?.html ?? WORD_TEXTBOX_TEMPLATES[0].html
  );
}
