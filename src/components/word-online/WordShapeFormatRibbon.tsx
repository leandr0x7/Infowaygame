"use client";

import {
  applyWordObjectLayer,
  applyWordObjectSize,
  applyWordShapeFill,
  applyWordShapeOutline,
  applyWordShapeQuickStyle,
  readWordObjectSize,
  type WordShapeQuickStyle,
} from "@/lib/simulator/word-edit";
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

type MenuId = "estilos" | "preenchimento" | "contorno" | "organizar";

const QUICK: { id: WordShapeQuickStyle; label: string; fill: string; stroke: string }[] = [
  { id: "none", label: "Claro", fill: "#deebf7", stroke: "#2b579a" },
  { id: "blue", label: "Azul", fill: "#bdd7ee", stroke: "#2b579a" },
  { id: "green", label: "Verde", fill: "#c6efce", stroke: "#548235" },
  { id: "orange", label: "Laranja", fill: "#fce4d6", stroke: "#c65911" },
  { id: "black", label: "Cinza", fill: "#f2f2f2", stroke: "#222" },
  { id: "solid", label: "Sólido", fill: "#5b9bd5", stroke: "#2b579a" },
];

const COLORS = [
  "#deebf7",
  "#5b9bd5",
  "#2b579a",
  "#c6efce",
  "#70ad47",
  "#fce4d6",
  "#ed7d31",
  "#fff2cc",
  "#ffd966",
  "#f8cbad",
  "#f2f2f2",
  "#ffffff",
  "#000000",
  "#c00000",
  "#7030a0",
];

const OUTLINES = [
  "#2b579a",
  "#000000",
  "#548235",
  "#c65911",
  "#c00000",
  "#7030a0",
  "#ffffff",
  "#5b9bd5",
];

interface WordShapeFormatRibbonProps {
  el: HTMLElement;
  onChange: () => void;
  onInsertShape?: () => void;
  onRemove?: () => void;
}

export function WordShapeFormatRibbon({
  el,
  onChange,
  onInsertShape,
  onRemove,
}: WordShapeFormatRibbonProps) {
  const { open, setOpen, box } = useRibbonMenu<MenuId>();
  const size = readWordObjectSize(el);
  const style = (el.dataset.shapeStyle as WordShapeQuickStyle) || "none";

  function mutate(run: () => void) {
    run();
    onChange();
  }

  return (
    <div className="word-studio-chrome relative z-30 flex min-w-0 shrink-0 flex-col bg-[#eef3fa]">
      <div className="flex items-center gap-2 border-b border-[#c5d3e8] px-2 py-1">
        <p className="text-[10px] font-bold uppercase tracking-wide text-[#2b579a]">
          Formato de Forma
        </p>
        <p className="text-[10px] text-[#666]">
          Arraste pelas bolinhas para redimensionar · clique e arraste para mover
        </p>
      </div>
      <RibbonBar boxRef={box}>
        <RibbonToolsScroll>
        <RibbonGroup label="Inserir Formas">
          <button
            type="button"
            onPointerDown={keepWordFocus}
            onMouseDown={keepWordFocus}
            onClick={() => onInsertShape?.()}
            className="flex h-full min-w-[3.4rem] flex-col items-center justify-center gap-0.5 rounded-md px-1 py-0.5 text-[#2b579a] hover:bg-[#e6e6e6]"
            title="Inserir outra forma"
          >
            <ShapesMiniIcon />
            <span className="text-[9px] font-semibold text-[#333]">Formas</span>
          </button>
        </RibbonGroup>
        <RibbonDivider />

        <RibbonGroup label="Estilos de Forma">
          <div className="relative">
            <SetupBtn
              compact
              stacked
              label="Estilos"
              open={open === "estilos"}
              onClick={() => setOpen(open === "estilos" ? null : "estilos")}
            >
              <QuickStylesIcon />
            </SetupBtn>
            {open === "estilos" && (
              <Menu minWidthClass="min-w-[12rem]">
                <div className="grid grid-cols-3 gap-1 px-2 py-1.5">
                  {QUICK.map((q) => (
                    <button
                      key={q.id}
                      type="button"
                      title={q.label}
                      onPointerDown={keepWordFocus}
                      onMouseDown={keepWordFocus}
                      onClick={() => {
                        mutate(() => applyWordShapeQuickStyle(el, q.id));
                        setOpen(null);
                      }}
                      className={`flex h-9 items-center justify-center rounded border ${
                        style === q.id
                          ? "border-[#2b579a] ring-1 ring-[#2b579a]"
                          : "border-[#ccc]"
                      }`}
                      style={{ background: q.fill }}
                    >
                      <span
                        className="block h-5 w-7 rounded-sm border"
                        style={{ borderColor: q.stroke, background: q.fill }}
                      />
                    </button>
                  ))}
                </div>
              </Menu>
            )}
          </div>

          <div className="relative">
            <SetupBtn
              compact
              stacked
              label="Preenchimento"
              open={open === "preenchimento"}
              onClick={() =>
                setOpen(open === "preenchimento" ? null : "preenchimento")
              }
            >
              <FillIcon />
            </SetupBtn>
            {open === "preenchimento" && (
              <Menu minWidthClass="min-w-[11rem]">
                <p className="px-2 pb-1 pt-1 text-[10px] font-bold text-[#555]">
                  Preenchimento da Forma
                </p>
                <div className="grid grid-cols-5 gap-1 px-2 pb-2">
                  {COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      title={c}
                      onPointerDown={keepWordFocus}
                      onMouseDown={keepWordFocus}
                      onClick={() => {
                        mutate(() => applyWordShapeFill(el, c));
                        setOpen(null);
                      }}
                      className="h-6 w-6 rounded border border-[#999]"
                      style={{ background: c }}
                    />
                  ))}
                </div>
                <MenuItem
                  onClick={() => {
                    mutate(() => applyWordShapeFill(el, "transparent"));
                    setOpen(null);
                  }}
                >
                  Sem preenchimento
                </MenuItem>
              </Menu>
            )}
          </div>

          <div className="relative">
            <SetupBtn
              compact
              stacked
              label="Contorno"
              open={open === "contorno"}
              onClick={() => setOpen(open === "contorno" ? null : "contorno")}
            >
              <OutlineIcon />
            </SetupBtn>
            {open === "contorno" && (
              <Menu minWidthClass="min-w-[11rem]">
                <p className="px-2 pb-1 pt-1 text-[10px] font-bold text-[#555]">
                  Contorno da Forma
                </p>
                <div className="grid grid-cols-4 gap-1 px-2 pb-2">
                  {OUTLINES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      title={c}
                      onPointerDown={keepWordFocus}
                      onMouseDown={keepWordFocus}
                      onClick={() => {
                        mutate(() => applyWordShapeOutline(el, c));
                        setOpen(null);
                      }}
                      className="flex h-7 items-center justify-center rounded border border-[#ccc] bg-white"
                    >
                      <span
                        className="block h-0 w-5 border-t-2"
                        style={{ borderColor: c }}
                      />
                    </button>
                  ))}
                </div>
                <MenuItem
                  onClick={() => {
                    mutate(() => applyWordShapeOutline(el, "transparent", 0));
                    setOpen(null);
                  }}
                >
                  Sem contorno
                </MenuItem>
              </Menu>
            )}
          </div>
        </RibbonGroup>
        <RibbonDivider />

        <RibbonGroup label="Organizar">
          <div className="relative">
            <SetupBtn
              compact
              stacked
              label="Organizar"
              open={open === "organizar"}
              onClick={() => setOpen(open === "organizar" ? null : "organizar")}
            >
              <OrganizeIcon />
            </SetupBtn>
            {open === "organizar" && (
              <Menu>
                <MenuItem
                  onClick={() => {
                    mutate(() => applyWordObjectLayer(el, 1));
                    setOpen(null);
                  }}
                >
                  Trazer para a frente
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    mutate(() => applyWordObjectLayer(el, -1));
                    setOpen(null);
                  }}
                >
                  Enviar para trás
                </MenuItem>
              </Menu>
            )}
          </div>
        </RibbonGroup>
        <RibbonDivider />

        <RibbonGroup label="Tamanho">
          <div className="flex flex-col gap-0.5 px-1 py-0.5">
            <label className="flex items-center gap-1 text-[10px] text-[#333]">
              A
              <input
                type="number"
                min={24}
                max={800}
                value={size.h}
                onPointerDown={keepWordFocus}
                onChange={(e) =>
                  mutate(() =>
                    applyWordObjectSize(el, size.w, Number(e.target.value) || size.h)
                  )
                }
                className="h-6 w-14 rounded border border-[#c5c5c5] px-1 text-[11px]"
                aria-label="Altura"
              />
            </label>
            <label className="flex items-center gap-1 text-[10px] text-[#333]">
              L
              <input
                type="number"
                min={24}
                max={800}
                value={size.w}
                onPointerDown={keepWordFocus}
                onChange={(e) =>
                  mutate(() =>
                    applyWordObjectSize(el, Number(e.target.value) || size.w, size.h)
                  )
                }
                className="h-6 w-14 rounded border border-[#c5c5c5] px-1 text-[11px]"
                aria-label="Largura"
              />
            </label>
          </div>
        </RibbonGroup>
        <RibbonDivider />
        <RibbonGroup label="Excluir">
          <button
            type="button"
            onPointerDown={keepWordFocus}
            onMouseDown={keepWordFocus}
            onClick={() => onRemove?.()}
            className="flex h-full min-w-[3.6rem] flex-col items-center justify-center gap-0.5 rounded-md px-1.5 py-0.5 text-[#c00000] hover:bg-[#fce4e4]"
            title="Remover objeto (Delete)"
            aria-label="Remover"
          >
            <DeleteObjectIcon />
            <span className="text-[9px] font-semibold text-[#333]">Remover</span>
          </button>
        </RibbonGroup>
        </RibbonToolsScroll>
      </RibbonBar>
    </div>
  );
}

function DeleteObjectIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 28 28" aria-hidden>
      <rect x="4" y="8" width="14" height="12" rx="1" fill="#deebf7" stroke="#2b579a" />
      <circle cx="18" cy="10" r="5.5" fill="#fff" stroke="#c00000" strokeWidth="1.4" />
      <path d="M15.5 10h5" stroke="#c00000" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function ShapesMiniIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 28 28" aria-hidden>
      <rect x="3" y="14" width="10" height="8" fill="#deebf7" stroke="#2b579a" />
      <circle cx="20" cy="10" r="5" fill="#deebf7" stroke="#2b579a" />
    </svg>
  );
}

function QuickStylesIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 28 28" aria-hidden>
      <path d="M4 22L14 4l10 18" fill="none" stroke="#70ad47" strokeWidth="2" />
      <path d="M6 22L14 8l8 14" fill="none" stroke="#222" strokeWidth="2" />
      <path d="M8 22L14 12l6 10" fill="none" stroke="#2b579a" strokeWidth="2" />
    </svg>
  );
}

function FillIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 28 28" aria-hidden>
      <path d="M6 16l8-10 8 10v6H6z" fill="#5b9bd5" stroke="#2b579a" />
      <rect x="8" y="22" width="12" height="3" fill="#ed7d31" />
    </svg>
  );
}

function OutlineIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 28 28" aria-hidden>
      <path d="M6 20l6-14 4 8 2-4 4 10" fill="none" stroke="#2b579a" strokeWidth="2" />
      <rect x="4" y="22" width="8" height="3" fill="#2b579a" />
    </svg>
  );
}

function OrganizeIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 28 28" aria-hidden>
      <rect x="6" y="8" width="12" height="10" fill="#deebf7" stroke="#2b579a" />
      <rect x="10" y="12" width="12" height="10" fill="#fff" stroke="#2b579a" />
    </svg>
  );
}
