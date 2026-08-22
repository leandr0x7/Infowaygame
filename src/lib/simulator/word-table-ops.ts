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
