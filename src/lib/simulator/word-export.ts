/**
 * Exportação “Salvar como” do Word Online — tipos da lista do Word.
 * Gera arquivos utilizáveis (Word/LibreOffice/navegador) a partir do HTML do documento.
 */

import type { WordDocLayout } from "@/lib/data/documentos-word";
import {
  paperSizeMm,
  resolveWordMargins,
  wordPageBorderCss,
} from "@/lib/data/documentos-word";

export type WordSaveKind =
  | "docx"
  | "docm"
  | "doc"
  | "dotx"
  | "dotm"
  | "dot"
  | "pdf"
  | "xps"
  | "mht"
  | "html"
  | "html-filtered"
  | "rtf"
  | "txt"
  | "xml"
  | "xml-2003"
  | "docx-strict"
  | "odt";

export type WordSaveOption = {
  id: WordSaveKind;
  label: string;
  ext: string;
};

/** Ordem igual à lista do Word (pt-BR). */
export const WORD_SAVE_OPTIONS: WordSaveOption[] = [
  { id: "docx", label: "Documento do Word (*.docx)", ext: "docx" },
  {
    id: "docm",
    label: "Documento Habilitado para Macro do Word (*.docm)",
    ext: "docm",
  },
  { id: "doc", label: "Documento do Word 97-2003 (*.doc)", ext: "doc" },
  { id: "dotx", label: "Modelo do Word (*.dotx)", ext: "dotx" },
  {
    id: "dotm",
    label: "Modelo Habilitado para Macro do Word (*.dotm)",
    ext: "dotm",
  },
  { id: "dot", label: "Modelo do Word 97-2003 (*.dot)", ext: "dot" },
  { id: "pdf", label: "PDF (*.pdf)", ext: "pdf" },
  { id: "xps", label: "Documento XPS (*.xps)", ext: "xps" },
  {
    id: "mht",
    label: "Página da Web de Arquivo Único (*.mht;*.mhtml)",
    ext: "mht",
  },
  { id: "html", label: "Página da Web (*.htm;*.html)", ext: "html" },
  {
    id: "html-filtered",
    label: "Página da Web, filtrada (*.htm;*.html)",
    ext: "html",
  },
  { id: "rtf", label: "Formato Rich Text (*.rtf)", ext: "rtf" },
  { id: "txt", label: "Texto sem Formatação (*.txt)", ext: "txt" },
  { id: "xml", label: "Documento XML do Word (*.xml)", ext: "xml" },
  {
    id: "xml-2003",
    label: "Documento XML do Word 2003 (*.xml)",
    ext: "xml",
  },
  {
    id: "docx-strict",
    label: "Documento Open XML Estrito (*.docx)",
    ext: "docx",
  },
  { id: "odt", label: "Texto do OpenDocument (*.odt)", ext: "odt" },
];

export function isWordSaveKind(v: string): v is WordSaveKind {
  return WORD_SAVE_OPTIONS.some((o) => o.id === v);
}

function xmlEscape(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function htmlToPlainText(html: string): string {
  const d = document.createElement("div");
  d.innerHTML = html;
  return (d.innerText || d.textContent || "")
    .replace(/\u00a0/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function stripScripts(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/\son\w+="[^"]*"/gi, "")
    .replace(/\son\w+='[^']*'/gi, "");
}

export function wrapWordHtmlFile(
  titulo: string,
  inner: string,
  layout: WordDocLayout,
  opts?: { template?: boolean; filtered?: boolean }
): string {
  const safe = xmlEscape(titulo.replace(/</g, ""));
  const { w, h } = paperSizeMm(layout.paper, layout.orientation);
  const m = resolveWordMargins(layout);
  const border = wordPageBorderCss(layout.pageBorder, layout.pageBorderColor);
  const bodyInner = opts?.filtered ? stripScripts(inner) : inner;
  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="pt-BR">
<head><meta charset="utf-8"/><title>${safe}</title>
<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View>${
    opts?.template ? "<w:AttachedTemplate></w:AttachedTemplate>" : ""
  }</w:WordDocument></xml><![endif]-->
<style>
@page{size:${w}mm ${h}mm;margin:${m.top}cm ${m.right}cm ${m.bottom}cm ${m.left}cm}
body{font-family:${layout.bodyFont},Calibri,Arial,sans-serif;line-height:1.5;color:#222;background:${layout.pageColor};column-count:${layout.columns};column-gap:1.2rem${border ? `;border:${border}` : ""}}
h1,h2,h3{font-family:${layout.headingFont},Calibri,sans-serif;color:${layout.headingColor}}
img{max-width:100%;height:auto}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:6px}
h1{font-size:22pt}h2{font-size:16pt}h3{font-size:14pt;font-weight:600;font-style:italic}
.page-break{break-after:page;page-break-after:always}
</style></head>
<body>
${layout.headerEnabled ? `<header>${layout.headerHtml}</header>` : ""}
${bodyInner}
${layout.footerEnabled ? `<footer>${layout.footerHtml}</footer>` : ""}
</body></html>`;
}

function crc32(buf: Uint8Array): number {
  let c = ~0;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i]!;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
    }
  }
  return ~c >>> 0;
}

function u16(n: number): Uint8Array {
  const b = new Uint8Array(2);
  b[0] = n & 255;
  b[1] = (n >>> 8) & 255;
  return b;
}

function u32(n: number): Uint8Array {
  const b = new Uint8Array(4);
  b[0] = n & 255;
  b[1] = (n >>> 8) & 255;
  b[2] = (n >>> 16) & 255;
  b[3] = (n >>> 24) & 255;
  return b;
}

function concatBytes(parts: Uint8Array[]): Uint8Array {
  const len = parts.reduce((a, p) => a + p.length, 0);
  const out = new Uint8Array(len);
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}

/** ZIP “store” (sem compressão) — suficiente para .docx/.odt/.xps. */
export function zipStore(
  files: { path: string; data: string | Uint8Array }[]
): Blob {
  const enc = new TextEncoder();
  const locals: Uint8Array[] = [];
  const centrals: Uint8Array[] = [];
  let offset = 0;

  for (const f of files) {
    const nameBytes = enc.encode(f.path);
    const data =
      typeof f.data === "string" ? enc.encode(f.data) : f.data;
    const crc = crc32(data);
    const local = concatBytes([
      u32(0x04034b50),
      u16(20),
      u16(0),
      u16(0),
      u16(0),
      u16(0),
      u32(crc),
      u32(data.length),
      u32(data.length),
      u16(nameBytes.length),
      u16(0),
      nameBytes,
      data,
    ]);
    const central = concatBytes([
      u32(0x02014b50),
      u16(20),
      u16(20),
      u16(0),
      u16(0),
      u16(0),
      u16(0),
      u32(crc),
      u32(data.length),
      u32(data.length),
      u16(nameBytes.length),
      u16(0),
      u16(0),
      u16(0),
      u16(0),
      u32(0),
      u32(offset),
      nameBytes,
    ]);
    locals.push(local);
    centrals.push(central);
    offset += local.length;
  }

  const centralDir = concatBytes(centrals);
  const end = concatBytes([
    u32(0x06054b50),
    u16(0),
    u16(0),
    u16(files.length),
    u16(files.length),
    u32(centralDir.length),
    u32(offset),
    u16(0),
  ]);

  const packed = concatBytes([...locals, centralDir, end]);
  return new Blob([packed as BlobPart], {
    type: "application/zip",
  });
}

function paragraphsFromHtml(html: string): string[] {
  const plain = htmlToPlainText(html);
  if (!plain) return [""];
  return plain.split(/\n+/).map((l) => l.trim()).filter(Boolean);
}

function buildDocumentXml(titulo: string, html: string): string {
  const paras = paragraphsFromHtml(html);
  const body = paras
    .map(
      (p) =>
        `<w:p><w:r><w:t xml:space="preserve">${xmlEscape(p)}</w:t></w:r></w:p>`
    )
    .join("");
  const titleP = `<w:p><w:r><w:rPr><w:b/></w:rPr><w:t>${xmlEscape(
    titulo || "Documento"
  )}</w:t></w:r></w:p>`;
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>${titleP}${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:body>
</w:document>`;
}

function buildDocxBlob(
  titulo: string,
  html: string,
  kind: "docx" | "docm" | "dotx" | "dotm" | "docx-strict"
): Blob {
  const mainType =
    kind === "docm"
      ? "application/vnd.ms-word.document.macroEnabled.main+xml"
      : kind === "dotm"
        ? "application/vnd.ms-word.template.macroEnabled.main+xml"
        : kind === "dotx"
          ? "application/vnd.openxmlformats-officedocument.wordprocessingml.template.main+xml"
          : "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml";

  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="${mainType}"/>
</Types>`;

  const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

  const docRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"/>`;

  const mime =
    kind === "docm"
      ? "application/vnd.ms-word.document.macroEnabled.12"
      : kind === "dotx"
        ? "application/vnd.openxmlformats-officedocument.wordprocessingml.template"
        : kind === "dotm"
          ? "application/vnd.ms-word.template.macroEnabled.12"
          : "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

  return new Blob(
    [
      zipStore([
        { path: "[Content_Types].xml", data: contentTypes },
        { path: "_rels/.rels", data: rels },
        { path: "word/_rels/document.xml.rels", data: docRels },
        { path: "word/document.xml", data: buildDocumentXml(titulo, html) },
      ]),
    ],
    { type: mime }
  );
}

function buildOdtBlob(titulo: string, html: string): Blob {
  const paras = paragraphsFromHtml(html)
    .map((p) => `<text:p>${xmlEscape(p)}</text:p>`)
    .join("");
  const content = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" office:version="1.2">
  <office:body><office:text>
    <text:h text:style-name="Heading_20_1" text:outline-level="1">${xmlEscape(
      titulo || "Documento"
    )}</text:h>
    ${paras}
  </office:text></office:body>
</office:document-content>`;

  const styles = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" office:version="1.2"/>`;

  const manifest = `<?xml version="1.0" encoding="UTF-8"?>
<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.2">
  <manifest:file-entry manifest:full-path="/" manifest:version="1.2" manifest:media-type="application/vnd.oasis.opendocument.text"/>
  <manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/>
  <manifest:file-entry manifest:full-path="styles.xml" manifest:media-type="text/xml"/>
</manifest:manifest>`;

  return new Blob(
    [
      zipStore([
        { path: "mimetype", data: "application/vnd.oasis.opendocument.text" },
        { path: "META-INF/manifest.xml", data: manifest },
        { path: "content.xml", data: content },
        { path: "styles.xml", data: styles },
      ]),
    ],
    { type: "application/vnd.oasis.opendocument.text" }
  );
}

function buildXpsBlob(titulo: string, html: string): Blob {
  const text = xmlEscape(
    [titulo, ...paragraphsFromHtml(html)].filter(Boolean).join(" · ").slice(0, 800)
  );
  const page = `<?xml version="1.0" encoding="UTF-8"?>
<FixedPage xmlns="http://schemas.microsoft.com/xps/2005/06" Width="816" Height="1056" xml:lang="pt-BR">
  <Path Data="M 0,0 L 816,0 816,1056 0,1056 Z" Fill="#FFFFFF"/>
  <Glyphs Fill="#000000" FontUri="/Resources/Fonts/Times.ttf" FontRenderingEmSize="14"
    OriginX="72" OriginY="100" UnicodeString="${text}"/>
</FixedPage>`;

  const fdoc = `<?xml version="1.0" encoding="UTF-8"?>
<FixedDocument xmlns="http://schemas.microsoft.com/xps/2005/06">
  <PageContent Source="Pages/1.fpage"/>
</FixedDocument>`;

  const seq = `<?xml version="1.0" encoding="UTF-8"?>
<FixedDocumentSequence xmlns="http://schemas.microsoft.com/xps/2005/06">
  <DocumentReference Source="Documents/1/FixedDocument.fdoc"/>
</FixedDocumentSequence>`;

  const contentTypes = `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="fdseq" ContentType="application/vnd.ms-package.xps-fixeddocumentsequence+xml"/>
  <Default Extension="fdoc" ContentType="application/vnd.ms-package.xps-fixeddocument+xml"/>
  <Default Extension="fpage" ContentType="application/vnd.ms-package.xps-fixedpage+xml"/>
</Types>`;

  const rels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.microsoft.com/xps/2005/06/fixedrepresentation" Target="FixedDocumentSequence.fdseq"/>
</Relationships>`;

  return new Blob(
    [
      zipStore([
        { path: "[Content_Types].xml", data: contentTypes },
        { path: "_rels/.rels", data: rels },
        { path: "FixedDocumentSequence.fdseq", data: seq },
        { path: "Documents/1/FixedDocument.fdoc", data: fdoc },
        { path: "Documents/1/Pages/1.fpage", data: page },
      ]),
    ],
    { type: "application/vnd.ms-xpsdocument" }
  );
}

function htmlToRtf(titulo: string, html: string): string {
  const lines = [titulo, ...paragraphsFromHtml(html)];
  const body = lines
    .map((l) => `\\pard\\sa120 ${rtfEscape(l)}\\par`)
    .join("\n");
  return `{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Calibri;}}\\f0\\fs22\n${body}\n}`;
}

function rtfEscape(s: string): string {
  return s
    .replace(/\\/g, "\\\\")
    .replace(/\{/g, "\\{")
    .replace(/\}/g, "\\}")
    .replace(/[^\x00-\x7f]/g, (ch) => {
      const code = ch.charCodeAt(0);
      return `\\u${code}?`;
    });
}

function buildMht(titulo: string, htmlDoc: string): string {
  const boundary = "----=_InfoPlay_Word_" + Date.now().toString(36);
  return `From: <saved@infoplay.local>
Subject: ${titulo}
Date: ${new Date().toUTCString()}
MIME-Version: 1.0
Content-Type: multipart/related; boundary="${boundary}"

--${boundary}
Content-Type: text/html; charset="utf-8"
Content-Transfer-Encoding: 8bit

${htmlDoc}

--${boundary}--
`;
}

function buildWord2003Xml(titulo: string, html: string): string {
  const paras = paragraphsFromHtml(html)
    .map(
      (p) =>
        `<w:p><w:r><w:t>${xmlEscape(p)}</w:t></w:r></w:p>`
    )
    .join("");
  return `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Word.Document"?>
<w:wordDocument xmlns:w="http://schemas.microsoft.com/office/word/2003/wordml">
  <w:body>
    <w:p><w:r><w:t>${xmlEscape(titulo || "Documento")}</w:t></w:r></w:p>
    ${paras}
  </w:body>
</w:wordDocument>`;
}

function buildFlatOpcXml(titulo: string, html: string): string {
  const docXml = buildDocumentXml(titulo, html);
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<?mso-application progid="Word.Document"?>
<pkg:package xmlns:pkg="http://schemas.microsoft.com/office/2006/xmlPackage">
  <pkg:part pkg:name="/_rels/.rels" pkg:contentType="application/vnd.openxmlformats-package.relationships+xml">
    <pkg:xmlData>
      <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
        <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
      </Relationships>
    </pkg:xmlData>
  </pkg:part>
  <pkg:part pkg:name="/word/document.xml" pkg:contentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml">
    <pkg:xmlData>
      ${docXml.replace(/^<\?xml[^?]+\?>\s*/, "")}
    </pkg:xmlData>
  </pkg:part>
</pkg:package>`;
}

export type WordExportPayload = {
  titulo: string;
  innerHtml: string;
  layout: WordDocLayout;
};

export function buildWordExportBlob(
  kind: WordSaveKind,
  payload: WordExportPayload
): { blob: Blob; filenameExt: string; mimeHint?: string } | null {
  if (kind === "pdf") return null; // PDF fica no fluxo com html2canvas

  const { titulo, innerHtml, layout } = payload;
  const opt = WORD_SAVE_OPTIONS.find((o) => o.id === kind)!;

  if (kind === "docx" || kind === "docx-strict") {
    return {
      blob: buildDocxBlob(titulo, innerHtml, kind === "docx-strict" ? "docx-strict" : "docx"),
      filenameExt: opt.ext,
    };
  }
  if (kind === "docm") {
    return { blob: buildDocxBlob(titulo, innerHtml, "docm"), filenameExt: opt.ext };
  }
  if (kind === "dotx") {
    return { blob: buildDocxBlob(titulo, innerHtml, "dotx"), filenameExt: opt.ext };
  }
  if (kind === "dotm") {
    return { blob: buildDocxBlob(titulo, innerHtml, "dotm"), filenameExt: opt.ext };
  }
  if (kind === "doc" || kind === "dot") {
    const html = wrapWordHtmlFile(titulo, innerHtml, layout, {
      template: kind === "dot",
    });
    return {
      blob: new Blob([html], { type: "application/msword" }),
      filenameExt: opt.ext,
    };
  }
  if (kind === "html" || kind === "html-filtered") {
    const html = wrapWordHtmlFile(titulo, innerHtml, layout, {
      filtered: kind === "html-filtered",
    });
    return {
      blob: new Blob([html], { type: "text/html;charset=utf-8" }),
      filenameExt: opt.ext,
    };
  }
  if (kind === "mht") {
    const html = wrapWordHtmlFile(titulo, innerHtml, layout);
    return {
      blob: new Blob([buildMht(titulo, html)], {
        type: "multipart/related",
      }),
      filenameExt: opt.ext,
    };
  }
  if (kind === "rtf") {
    return {
      blob: new Blob([htmlToRtf(titulo, innerHtml)], {
        type: "application/rtf",
      }),
      filenameExt: opt.ext,
    };
  }
  if (kind === "txt") {
    const text = [titulo, "", htmlToPlainText(innerHtml)].join("\n").trim();
    return {
      blob: new Blob([text], { type: "text/plain;charset=utf-8" }),
      filenameExt: opt.ext,
    };
  }
  if (kind === "xml") {
    return {
      blob: new Blob([buildFlatOpcXml(titulo, innerHtml)], {
        type: "application/xml",
      }),
      filenameExt: opt.ext,
    };
  }
  if (kind === "xml-2003") {
    return {
      blob: new Blob([buildWord2003Xml(titulo, innerHtml)], {
        type: "application/xml",
      }),
      filenameExt: opt.ext,
    };
  }
  if (kind === "odt") {
    return { blob: buildOdtBlob(titulo, innerHtml), filenameExt: opt.ext };
  }
  if (kind === "xps") {
    return { blob: buildXpsBlob(titulo, innerHtml), filenameExt: opt.ext };
  }
  return null;
}
