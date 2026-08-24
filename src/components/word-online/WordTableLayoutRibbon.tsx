"use client";

import {
  applyWordTableCellAlign,
  deleteWordTable,
  deleteWordTableColumn,
  deleteWordTableRow,
  insertWordTableColumn,
  insertWordTableRow,
  selectWordTableCells,
  type WordTableCellAlignH,
  type WordTableCellAlignV,
} from "@/lib/simulator/word-table-ops";
import {
  Menu,
  MenuItem,
  RibbonBar,
  RibbonDivider,
  RibbonGroup,
  RibbonToolsScroll,
  SetupBtn,
  keepWordFocus,
  useRibbonMenu,
} from "@/components/word-online/WordRibbonChrome";

type MenuId = "excluir" | "alinhar";

const ALIGNS: {
  h: WordTableCellAlignH;
  v: WordTableCellAlignV;
  label: string;
}[] = [
  { h: "left", v: "top", label: "Superior esquerdo" },
  { h: "center", v: "top", label: "Superior centro" },
  { h: "right", v: "top", label: "Superior direito" },
  { h: "left", v: "middle", label: "Meio esquerdo" },
  { h: "center", v: "middle", label: "Meio centro" },
  { h: "right", v: "middle", label: "Meio direito" },
  { h: "left", v: "bottom", label: "Inferior esquerdo" },
  { h: "center", v: "bottom", label: "Inferior centro" },
  { h: "right", v: "bottom", label: "Inferior direito" },
];

interface WordTableLayoutRibbonProps {
  table: HTMLTableElement;
  cell: HTMLTableCellElement | null;
  onChange: () => void;
  onDeleted: () => void;
}

export function WordTableLayoutRibbon({
  table,
  cell,
  onChange,
  onDeleted,
}: WordTableLayoutRibbonProps) {
  const { open, setOpen, box } = useRibbonMenu<MenuId>();

  function mutate(run: () => void | boolean) {
    const removed = run();
    if (removed === true || !table.isConnected) {
      onDeleted();
      return;
    }
    onChange();
  }

  function activeCell(): HTMLTableCellElement | null {
    if (cell && table.contains(cell)) return cell;
    return (
      (table.querySelector("td,th") as HTMLTableCellElement | null) ?? null
    );
  }

  return (
    <div className="word-studio-chrome relative z-30 flex min-w-0 shrink-0 flex-col bg-[#eef3fa]">
      <div className="flex items-center gap-2 border-b border-[#c5d3e8] px-2 py-1">
        <p className="text-[10px] font-bold uppercase tracking-wide text-[#2b579a]">
          Ferramentas de Tabela · Layout
        </p>
        <p className="hidden text-[10px] text-[#666] sm:inline">
          Botão + nas bordas ou comandos abaixo
        </p>
      </div>
      <RibbonBar boxRef={box}>
        <RibbonToolsScroll>
        <RibbonGroup label="Tabela">
          <button
            type="button"
            title="Selecionar tabela"
            onPointerDown={keepWordFocus}
            onMouseDown={keepWordFocus}
            onClick={() => {
              selectWordTableCells(table);
              onChange();
            }}
            className="flex h-full min-w-[3.2rem] flex-col items-center justify-center gap-0.5 rounded-md px-1 py-0.5 text-[#2b579a] hover:bg-[#e6e6e6]"
          >
            <SelectTableIcon />
            <span className="text-[9px] font-semibold text-[#333]">
              Selecionar
            </span>
          </button>
        </RibbonGroup>
        <RibbonDivider />

        <RibbonGroup label="Linhas e Colunas">
          <div className="relative">
            <SetupBtn
              compact
              stacked
              label="Excluir"
              open={open === "excluir"}
              onClick={() => setOpen(open === "excluir" ? null : "excluir")}
            >
              <DeleteIcon />
            </SetupBtn>
            {open === "excluir" ? (
              <Menu>
                <MenuItem
                  onClick={() => {
                    setOpen(null);
                    mutate(() => deleteWordTableRow(table, activeCell()));
                  }}
                >
                  Excluir linhas
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    setOpen(null);
                    mutate(() => deleteWordTableColumn(table, activeCell()));
                  }}
                >
                  Excluir colunas
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    setOpen(null);
                    mutate(() => {
                      deleteWordTable(table);
                      return true;
                    });
                  }}
                >
                  Excluir tabela
                </MenuItem>
              </Menu>
            ) : null}
          </div>

          <IconBtn
            label="Acima"
            title="Inserir acima"
            onClick={() =>
              mutate(() => {
                insertWordTableRow(table, activeCell(), "above");
              })
            }
          >
            <InsertRowAboveIcon />
          </IconBtn>
          <IconBtn
            label="Abaixo"
            title="Inserir abaixo"
            onClick={() =>
              mutate(() => {
                insertWordTableRow(table, activeCell(), "below");
              })
            }
          >
            <InsertRowBelowIcon />
          </IconBtn>
          <IconBtn
            label="Esquerda"
            title="Inserir à esquerda"
            onClick={() =>
              mutate(() => {
                insertWordTableColumn(table, activeCell(), "left");
              })
            }
          >
            <InsertColLeftIcon />
          </IconBtn>
          <IconBtn
            label="Direita"
            title="Inserir à direita"
            onClick={() =>
              mutate(() => {
                insertWordTableColumn(table, activeCell(), "right");
              })
            }
          >
            <InsertColRightIcon />
          </IconBtn>
        </RibbonGroup>
        <RibbonDivider />

        <RibbonGroup label="Alinhamento">
          <div className="relative">
            <SetupBtn
              compact
              stacked
              label="Alinhar"
              open={open === "alinhar"}
              onClick={() => setOpen(open === "alinhar" ? null : "alinhar")}
            >
              <AlignIcon />
            </SetupBtn>
            {open === "alinhar" ? (
              <Menu>
                <div className="grid grid-cols-3 gap-1 p-2">
                  {ALIGNS.map((a) => (
                    <button
                      key={`${a.v}-${a.h}`}
                      type="button"
                      title={a.label}
                      onPointerDown={keepWordFocus}
                      onMouseDown={keepWordFocus}
                      onClick={() => {
                        setOpen(null);
                        const c = activeCell();
                        if (!c) return;
                        mutate(() =>
                          applyWordTableCellAlign(c, a.h, a.v)
                        );
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded border border-[#ccc] bg-white hover:border-[#2b579a] hover:bg-[#e8f0fa]"
                    >
                      <AlignCellIcon h={a.h} v={a.v} />
                    </button>
                  ))}
                </div>
              </Menu>
            ) : null}
          </div>
        </RibbonGroup>
        </RibbonToolsScroll>
      </RibbonBar>
    </div>
  );
}

function IconBtn({
  label,
  title,
  onClick,
  children,
}: {
  label: string;
  title: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      onPointerDown={keepWordFocus}
      onMouseDown={keepWordFocus}
      onClick={onClick}
      className="flex h-full min-w-[2.8rem] flex-col items-center justify-center gap-0.5 rounded-md px-1 py-0.5 text-[#2b579a] hover:bg-[#e6e6e6]"
    >
      {children}
      <span className="text-[9px] font-semibold text-[#333]">{label}</span>
    </button>
  );
}

function SelectTableIcon() {
  return (
    <svg width="22" height="18" viewBox="0 0 22 18" fill="none" aria-hidden>
      <rect
        x="1"
        y="1"
        width="20"
        height="16"
        rx="1"
        stroke="#2b579a"
        strokeWidth="1.5"
      />
      <path
        d="M1 6h20M1 12h20M8 1v16M15 1v16"
        stroke="#2b579a"
        strokeWidth="1.2"
      />
    </svg>
  );
}

function DeleteIcon() {
  return (
    <svg width="20" height="18" viewBox="0 0 20 18" fill="none" aria-hidden>
      <rect
        x="2"
        y="2"
        width="16"
        height="14"
        rx="1"
        stroke="#2b579a"
        strokeWidth="1.4"
      />
      <path d="M2 7h16M8 2v14" stroke="#2b579a" strokeWidth="1.2" />
      <path
        d="M11 9l5 5M16 9l-5 5"
        stroke="#c00"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function InsertRowAboveIcon() {
  return (
    <svg width="22" height="18" viewBox="0 0 22 18" fill="none" aria-hidden>
      <rect x="2" y="7" width="18" height="10" stroke="#2b579a" strokeWidth="1.3" />
      <path d="M2 12h18" stroke="#2b579a" strokeWidth="1" />
      <path
        d="M11 1v5M8.5 3.5L11 1l2.5 2.5"
        stroke="#2b579a"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function InsertRowBelowIcon() {
  return (
    <svg width="22" height="18" viewBox="0 0 22 18" fill="none" aria-hidden>
      <rect x="2" y="1" width="18" height="10" stroke="#2b579a" strokeWidth="1.3" />
      <path d="M2 6h18" stroke="#2b579a" strokeWidth="1" />
      <path
        d="M11 12v5M8.5 14.5L11 17l2.5-2.5"
        stroke="#2b579a"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function InsertColLeftIcon() {
  return (
    <svg width="22" height="18" viewBox="0 0 22 18" fill="none" aria-hidden>
      <rect x="8" y="2" width="12" height="14" stroke="#2b579a" strokeWidth="1.3" />
      <path d="M14 2v14" stroke="#2b579a" strokeWidth="1" />
      <path
        d="M1 9h5M3.5 6.5L1 9l2.5 2.5"
        stroke="#2b579a"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function InsertColRightIcon() {
  return (
    <svg width="22" height="18" viewBox="0 0 22 18" fill="none" aria-hidden>
      <rect x="2" y="2" width="12" height="14" stroke="#2b579a" strokeWidth="1.3" />
      <path d="M8 2v14" stroke="#2b579a" strokeWidth="1" />
      <path
        d="M16 9h5M18.5 6.5L21 9l-2.5 2.5"
        stroke="#2b579a"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function AlignIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <rect
        x="2"
        y="2"
        width="14"
        height="14"
        rx="1"
        stroke="#2b579a"
        strokeWidth="1.3"
      />
      <circle cx="5" cy="5" r="1.2" fill="#2b579a" />
      <circle cx="9" cy="9" r="1.2" fill="#2b579a" />
      <circle cx="13" cy="13" r="1.2" fill="#2b579a" />
    </svg>
  );
}

function AlignCellIcon({
  h,
  v,
}: {
  h: WordTableCellAlignH;
  v: WordTableCellAlignV;
}) {
  const x = h === "left" ? 4 : h === "center" ? 9 : 14;
  const y = v === "top" ? 4 : v === "middle" ? 9 : 14;
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <rect x="1" y="1" width="14" height="14" stroke="#999" strokeWidth="1" />
      <circle cx={x} cy={y} r="2" fill="#2b579a" />
    </svg>
  );
}
