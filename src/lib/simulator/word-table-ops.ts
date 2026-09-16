/** Operações de edição de tabela (estilo Word Online). */

export function findWordTable(
  target: EventTarget | null
): HTMLTableElement | null {
  if (!(target instanceof Element)) return null;
  const table = target.closest("table");
  if (!(table instanceof HTMLTableElement)) return null;
  return table.closest("[contenteditable]") ? table : null;
}

export function findWordTableCell(
  target: EventTarget | null
): HTMLTableCellElement | null {
  if (!(target instanceof Element)) return null;
  const cell = target.closest("td, th");
  if (!(cell instanceof HTMLTableCellElement)) return null;
  return cell.closest("table") ? cell : null;
}

export function wordTableColumnCount(table: HTMLTableElement): number {
  let max = 0;
  for (const row of Array.from(table.rows)) {
    let n = 0;
    for (const cell of Array.from(row.cells)) {
      n += cell.colSpan || 1;
    }
    max = Math.max(max, n);
  }
  return Math.max(1, max);
}

function newEmptyCell(
  template?: HTMLTableCellElement | null
): HTMLTableCellElement {
  const td = document.createElement("td");
  td.style.border = template?.style.border || "1px solid #999";
  td.style.padding = template?.style.padding || "8px";
  td.style.height = template?.style.height || "1.6em";
  if (template?.style.width) td.style.width = template.style.width;
  if (template?.style.minWidth) td.style.minWidth = template.style.minWidth;
  td.innerHTML = "&nbsp;";
  return td;
}

function cellColIndex(cell: HTMLTableCellElement): number {
  const row = cell.parentElement as HTMLTableRowElement | null;
  if (!row) return 0;
  let idx = 0;
  for (const c of Array.from(row.cells)) {
    if (c === cell) return idx;
    idx += c.colSpan || 1;
  }
  return 0;
}

export function insertWordTableRow(
  table: HTMLTableElement,
  refCell: HTMLTableCellElement | null,
  where: "above" | "below"
): HTMLTableRowElement | null {
  const rows = Array.from(table.rows);
  const refRow =
    (refCell?.closest("tr") as HTMLTableRowElement | null) ??
    rows[rows.length - 1] ??
    null;
  if (!refRow?.parentElement) return null;

  const cols = wordTableColumnCount(table);
  const tr = document.createElement("tr");
  for (let i = 0; i < cols; i++) {
    const template = refRow.cells[Math.min(i, refRow.cells.length - 1)] ?? null;
    tr.appendChild(newEmptyCell(template));
  }

  if (where === "above") refRow.parentElement.insertBefore(tr, refRow);
  else refRow.parentElement.insertBefore(tr, refRow.nextSibling);
  return tr;
}

/** Insere linha após `afterIndex` (-1 = antes da primeira). */
export function insertWordTableRowAt(
  table: HTMLTableElement,
  afterIndex: number
): HTMLTableRowElement | null {
  const rows = Array.from(table.rows);
  if (afterIndex < 0) {
    const first = rows[0];
    if (!first?.parentElement) return null;
    const cols = wordTableColumnCount(table);
    const tr = document.createElement("tr");
    for (let i = 0; i < cols; i++) {
      tr.appendChild(
        newEmptyCell(first.cells[Math.min(i, first.cells.length - 1)])
      );
    }
    first.parentElement.insertBefore(tr, first);
    return tr;
  }
  const ref = rows[afterIndex];
  if (!ref) return null;
  return insertWordTableRow(
    table,
    (ref.cells[0] as HTMLTableCellElement) ?? null,
    "below"
  );
}

export function insertWordTableColumn(
  table: HTMLTableElement,
  refCell: HTMLTableCellElement | null,
  where: "left" | "right"
): void {
  const rows = Array.from(table.rows);
  if (!rows.length) return;
  let colIndex = refCell
    ? cellColIndex(refCell)
    : wordTableColumnCount(table) - 1;
  if (where === "right") colIndex += refCell?.colSpan || 1;

  for (const row of rows) {
    let cursor = 0;
    let insertBefore: HTMLTableCellElement | null = null;
    for (const cell of Array.from(row.cells)) {
      if (cursor >= colIndex) {
        insertBefore = cell;
        break;
      }
      cursor += cell.colSpan || 1;
    }
    const td = newEmptyCell(row.cells[0] ?? null);
    if (insertBefore) row.insertBefore(td, insertBefore);
    else row.appendChild(td);
  }
}

/** Insere coluna após `afterIndex` (-1 = antes da primeira). */
export function insertWordTableColumnAt(
  table: HTMLTableElement,
  afterIndex: number
): void {
  const rows = Array.from(table.rows);
  if (!rows.length) return;
  if (afterIndex < 0) {
    for (const row of rows) {
      row.insertBefore(newEmptyCell(row.cells[0] ?? null), row.cells[0] ?? null);
    }
    return;
  }
  for (const row of rows) {
    let cursor = 0;
    let insertAfter: HTMLTableCellElement | null = null;
    for (const cell of Array.from(row.cells)) {
      const span = cell.colSpan || 1;
      if (cursor + span - 1 >= afterIndex) {
        insertAfter = cell;
        break;
      }
      cursor += span;
    }
    const td = newEmptyCell(row.cells[0] ?? null);
    if (insertAfter) insertAfter.insertAdjacentElement("afterend", td);
    else row.appendChild(td);
  }
}

/** @returns true se a tabela inteira foi removida */
export function deleteWordTableRow(
  table: HTMLTableElement,
  refCell: HTMLTableCellElement | null
): boolean {
  const row =
    (refCell?.closest("tr") as HTMLTableRowElement | null) ??
    table.rows[table.rows.length - 1] ??
    null;
  if (!row) return false;
  if (table.rows.length <= 1) {
    table.remove();
    return true;
  }
  row.remove();
  return false;
}

/** @returns true se a tabela inteira foi removida */
export function deleteWordTableColumn(
  table: HTMLTableElement,
  refCell: HTMLTableCellElement | null
): boolean {
  const rows = Array.from(table.rows);
  if (!rows.length) return false;
  const colIndex = refCell ? cellColIndex(refCell) : 0;
  if (wordTableColumnCount(table) <= 1) {
    table.remove();
    return true;
  }
  for (const row of rows) {
    let cursor = 0;
    for (const cell of Array.from(row.cells)) {
      const span = cell.colSpan || 1;
      if (cursor === colIndex && span === 1) {
        cell.remove();
        break;
      }
      if (cursor <= colIndex && cursor + span > colIndex) {
        if (span > 1) cell.colSpan = span - 1;
        else cell.remove();
        break;
      }
      cursor += span;
    }
  }
  return false;
}

export function deleteWordTable(table: HTMLTableElement): void {
  table.remove();
}

function caretAtPointLocal(
  x: number,
  y: number
): { node: Node; offset: number } | null {
  const doc = document as Document & {
    caretPositionFromPoint?: (
      x: number,
      y: number
    ) => { offsetNode: Node; offset: number } | null;
    caretRangeFromPoint?: (x: number, y: number) => Range | null;
  };
  if (typeof doc.caretPositionFromPoint === "function") {
    const pos = doc.caretPositionFromPoint(x, y);
    if (!pos?.offsetNode) return null;
    return { node: pos.offsetNode, offset: pos.offset };
  }
  const range = doc.caretRangeFromPoint?.(x, y);
  if (!range) return null;
  return { node: range.startContainer, offset: range.startOffset };
}

/** Move a tabela para a posição do caret sob o ponteiro (fora da própria tabela). */
export function moveWordTableToPoint(
  root: HTMLElement,
  table: HTMLTableElement,
  clientX: number,
  clientY: number
): boolean {
  const prevTablePe = table.style.pointerEvents;
  table.style.pointerEvents = "none";
  const chrome = document.querySelector(
    "[data-word-table-chrome]"
  ) as HTMLElement | null;
  const prevChromePe = chrome?.style.pointerEvents;
  if (chrome) chrome.style.pointerEvents = "none";

  try {
    const caret = caretAtPointLocal(clientX, clientY);
    if (
      !caret ||
      !root.contains(caret.node) ||
      table.contains(caret.node)
    ) {
      const hit = document
        .elementsFromPoint(clientX, clientY)
        .find((el) => {
          if (!(el instanceof Element)) return false;
          if (!root.contains(el) || table.contains(el)) return false;
          if (el.closest("[data-word-table-chrome]")) return false;
          return el.closest("[contenteditable]") === root;
        });
      if (!hit) return false;
      const block =
        (hit.closest("p,h1,h2,h3,li,div,table") as HTMLElement | null) ??
        (hit as HTMLElement);
      if (
        !block ||
        !root.contains(block) ||
        table.contains(block) ||
        block === table
      ) {
        return false;
      }
      const br = block.getBoundingClientRect();
      const before = clientY < br.top + br.height / 2;
      if (before) block.parentNode?.insertBefore(table, block);
      else block.parentNode?.insertBefore(table, block.nextSibling);
      return true;
    }

    const range = document.createRange();
    try {
      range.setStart(caret.node, caret.offset);
      range.collapse(true);
    } catch {
      return false;
    }

    const marker = document.createElement("span");
    marker.setAttribute("data-table-drop", "1");
    try {
      range.insertNode(marker);
    } catch {
      return false;
    }
    if (!root.contains(marker) || table.contains(marker)) {
      marker.remove();
      return false;
    }
    marker.parentNode?.insertBefore(table, marker);
    marker.remove();
    return true;
  } finally {
    table.style.pointerEvents = prevTablePe;
    if (chrome) chrome.style.pointerEvents = prevChromePe ?? "";
  }
}

function ensureFixedLayout(table: HTMLTableElement) {
  table.style.tableLayout = "fixed";
  table.dataset.autofit = "fixed";
  const w = table.getBoundingClientRect().width;
  if (w > 0) table.style.width = `${Math.round(w)}px`;
}

function columnWidthsPx(table: HTMLTableElement): number[] {
  const cols = wordTableColumnCount(table);
  const widths = new Array(cols).fill(0);
  const row = table.rows[0];
  if (!row) {
    const tw = table.getBoundingClientRect().width || cols * 80;
    return new Array(cols).fill(tw / cols);
  }
  let idx = 0;
  for (const cell of Array.from(row.cells)) {
    const span = cell.colSpan || 1;
    const w = cell.getBoundingClientRect().width / span;
    for (let s = 0; s < span; s++) {
      if (idx < cols) widths[idx++] = w;
    }
  }
  while (idx < cols) {
    widths[idx++] = 48;
  }
  return widths;
}

function applyColumnWidths(table: HTMLTableElement, widths: number[]) {
  ensureFixedLayout(table);
  const total = widths.reduce((a, b) => a + b, 0);
  table.style.width = `${Math.round(total)}px`;
  for (const row of Array.from(table.rows)) {
    let idx = 0;
    for (const cell of Array.from(row.cells)) {
      const span = cell.colSpan || 1;
      let w = 0;
      for (let s = 0; s < span && idx + s < widths.length; s++) {
        w += widths[idx + s];
      }
      cell.style.width = `${Math.round(w)}px`;
      idx += span;
    }
  }
}

/** Redimensiona a coluna à esquerda da borda `edgeIndex` (1..cols). */
export function resizeWordTableColumnAtEdge(
  table: HTMLTableElement,
  edgeIndex: number,
  deltaPx: number
): void {
  const widths = columnWidthsPx(table);
  if (edgeIndex <= 0 || widths.length === 0) return;

  // Borda direita externa: só a última coluna.
  if (edgeIndex >= widths.length) {
    const last = widths.length - 1;
    widths[last] = Math.max(28, widths[last]! + deltaPx);
    applyColumnWidths(table, widths);
    return;
  }

  const left = edgeIndex - 1;
  const right = edgeIndex;
  const minW = 28;
  let d = deltaPx;
  if (widths[left]! + d < minW) d = minW - widths[left]!;
  if (widths[right]! - d < minW) d = widths[right]! - minW;
  widths[left]! += d;
  widths[right]! -= d;
  applyColumnWidths(table, widths);
}

/** Redimensiona a linha acima da borda `edgeIndex` (1..rows). */
export function resizeWordTableRowAtEdge(
  table: HTMLTableElement,
  edgeIndex: number,
  deltaPx: number
): void {
  const rowIndex = Math.min(edgeIndex - 1, table.rows.length - 1);
  if (rowIndex < 0) return;
  const row = table.rows[rowIndex];
  if (!row) return;
  const h = Math.max(22, Math.round(row.getBoundingClientRect().height + deltaPx));
  row.style.height = `${h}px`;
  for (const cell of Array.from(row.cells)) {
    cell.style.height = `${h}px`;
  }
}

/** Redimensiona a caixa da tabela a partir do canto (mantém proporção das colunas/linhas). */
export type WordTableBoxSnapshot = {
  widths: number[];
  rowHeights: number[];
  width: number;
  height: number;
};

export function snapshotWordTableBox(
  table: HTMLTableElement
): WordTableBoxSnapshot {
  const box = table.getBoundingClientRect();
  return {
    widths: columnWidthsPx(table),
    rowHeights: Array.from(table.rows).map(
      (r) => r.getBoundingClientRect().height
    ),
    width: box.width,
    height: box.height,
  };
}

export function resizeWordTableBoxFrom(
  table: HTMLTableElement,
  snap: WordTableBoxSnapshot,
  newWidthPx: number,
  newHeightPx: number
): void {
  if (snap.width < 2 || snap.height < 2) return;

  // Escala uniforme (proporcional) — o canto diagonal não distorce a tabela.
  const sx = Math.max(40, newWidthPx) / snap.width;
  const sy = Math.max(40, newHeightPx) / snap.height;
  const scale = Math.max(0.2, Math.min(5, (sx + sy) / 2));

  applyColumnWidths(
    table,
    snap.widths.map((x) => Math.max(28, x * scale))
  );

  let totalH = 0;
  Array.from(table.rows).forEach((row, i) => {
    const nh = Math.max(22, Math.round((snap.rowHeights[i] ?? 28) * scale));
    totalH += nh;
    row.style.height = `${nh}px`;
    for (const cell of Array.from(row.cells)) {
      cell.style.height = `${nh}px`;
      cell.style.minHeight = `${nh}px`;
    }
  });
  table.style.height = `${totalH}px`;
}

/** @deprecated use resizeWordTableBoxFrom + snapshot */
export function resizeWordTableBox(
  table: HTMLTableElement,
  newWidthPx: number,
  newHeightPx: number
): void {
  resizeWordTableBoxFrom(table, snapshotWordTableBox(table), newWidthPx, newHeightPx);
}

export type WordTableCellAlignH = "left" | "center" | "right";
export type WordTableCellAlignV = "top" | "middle" | "bottom";

export function applyWordTableCellAlign(
  cell: HTMLTableCellElement,
  h: WordTableCellAlignH,
  v: WordTableCellAlignV
) {
  cell.style.textAlign = h;
  cell.style.verticalAlign = v;
}

export function selectWordTableCells(table: HTMLTableElement): void {
  const range = document.createRange();
  range.selectNodeContents(table);
  const sel = window.getSelection();
  sel?.removeAllRanges();
  sel?.addRange(range);
}

export function focusWordTableCell(cell: HTMLTableCellElement) {
  const range = document.createRange();
  range.selectNodeContents(cell);
  range.collapse(true);
  const sel = window.getSelection();
  sel?.removeAllRanges();
  sel?.addRange(range);
}
