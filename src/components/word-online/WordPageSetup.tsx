"use client";

import { useMemo, useState } from "react";
import {
  WORD_MARGIN_CM,
  WORD_PAPER_MM,
  formatMarginCm,
  resolveWordMargins,
  type WordDocLayout,
  type WordMargins,
  type WordOrientation,
  type WordPaper,
} from "@/lib/data/documentos-word";
import {
  Menu,
  MenuItem,
  RibbonBar,
  RibbonDivider,
  RibbonGroup,
  RibbonToolsScroll,
  SetupBtn,
  useRibbonMenu,
} from "@/components/word-online/WordRibbonChrome";
import { WordPageMarginsDialog } from "@/components/word-online/WordPageMarginsDialog";
import {
  applyWordObjectAlign,
  applyWordObjectLayer,
  applyWordObjectPosition,
  applyWordObjectRotate,
  applyWordObjectWrap,
  listWordSelectableObjects,
  readWordObjWrap,
  setWordObjectRotateAbsolute,
  type WordImgWrap,
  type WordObjAlignId,
  type WordObjPositionId,
} from "@/lib/simulator/word-edit";

type MenuId =
  | "margins"
  | "orientation"
  | "size"
  | "columns"
  | "position"
  | "wrap"
  | "forward"
  | "back"
  | "selection"
  | "align"
  | "group"
  | "rotate";

const MARGIN_PRESETS = Object.keys(WORD_MARGIN_CM) as Exclude<
  WordMargins,
  "custom"
>[];

const WRAPS: { id: WordImgWrap; label: string }[] = [
  { id: "inline", label: "Alinhado ao texto" },
  { id: "left", label: "Quadrado — esquerda" },
  { id: "right", label: "Quadrado — direita" },
  { id: "justa", label: "Justo — esquerda" },
  { id: "justa-right", label: "Justo — direita" },
  { id: "through", label: "Através" },
  { id: "top", label: "Superior e inferior" },
  { id: "front", label: "Em frente ao texto" },
  { id: "behind", label: "Atrás do texto" },
];

const POSITIONS: { id: WordObjPositionId; label: string }[] = [
  { id: "tl", label: "Canto superior esquerdo" },
  { id: "tc", label: "Centro superior" },
  { id: "tr", label: "Canto superior direito" },
  { id: "ml", label: "Meio esquerdo" },
  { id: "mc", label: "Centro da página" },
  { id: "mr", label: "Meio direito" },
  { id: "bl", label: "Canto inferior esquerdo" },
  { id: "bc", label: "Centro inferior" },
  { id: "br", label: "Canto inferior direito" },
];

const ALIGNS: { id: WordObjAlignId; label: string }[] = [
  { id: "left", label: "Alinhar à esquerda" },
  { id: "center", label: "Alinhar ao centro" },
  { id: "right", label: "Alinhar à direita" },
  { id: "top", label: "Alinhar à parte superior" },
  { id: "middle", label: "Alinhar ao meio" },
  { id: "bottom", label: "Alinhar à parte inferior" },
];

interface WordPageSetupProps {
  layout: WordDocLayout;
  onChange: (patch: Partial<WordDocLayout>) => void;
  /** Objeto selecionado (imagem/forma/caixa) p/ Organizar. */
  selectedObj?: HTMLElement | null;
  getEditorRoots?: () => HTMLElement[];
  onSelectObject?: (el: HTMLElement | null) => void;
  onObjectChange?: () => void;
}

export function WordPageSetup({
  layout,
  onChange,
  selectedObj = null,
  getEditorRoots,
  onSelectObject,
  onObjectChange,
}: WordPageSetupProps) {
  const { open, setOpen, box } = useRibbonMenu<MenuId>();
  const [customOpen, setCustomOpen] = useState(false);
  const hasObj = Boolean(selectedObj);
  const wrap = selectedObj ? readWordObjWrap(selectedObj) : "inline";
  const selectables = useMemo(() => {
    const roots = getEditorRoots?.() ?? [];
    return roots.flatMap((r) => listWordSelectableObjects(r));
  }, [getEditorRoots, selectedObj, open]);

  function pick<K extends keyof WordDocLayout>(key: K, value: WordDocLayout[K]) {
    onChange({ [key]: value } as Partial<WordDocLayout>);
    setOpen(null);
  }

  function resolveRoot(el: HTMLElement): HTMLElement | null {
    const roots = getEditorRoots?.() ?? [];
    return roots.find((r) => r.contains(el)) ?? roots[0] ?? null;
  }

  function withObj(run: (el: HTMLElement, root: HTMLElement) => void) {
    if (!selectedObj) return;
    const root = resolveRoot(selectedObj);
    if (!root) return;
    run(selectedObj, root);
    onObjectChange?.();
    setOpen(null);
  }

  return (
    <>
      <RibbonBar boxRef={box}>
        <RibbonToolsScroll>
        <RibbonGroup label="Configurar Página">
          <div className="relative">
            <SetupBtn
              stacked
              compact
              label="Margens"
              open={open === "margins"}
              onClick={() => setOpen(open === "margins" ? null : "margins")}
            >
              <MargensIcon />
            </SetupBtn>
            {open === "margins" && (
              <Menu minWidthClass="min-w-[min(15rem,92vw)]" scroll>
                {MARGIN_PRESETS.map((id) => {
                  const preset = WORD_MARGIN_CM[id];
                  const s = preset.sides;
                  const same =
                    s.top === s.bottom &&
                    s.left === s.right &&
                    s.top === s.left;
                  const dim = same
                    ? formatMarginCm(s.top)
                    : `Esq./Dir. ${formatMarginCm(s.left)}`;
                  return (
                    <MenuItem
                      key={id}
                      active={layout.margins === id}
                      onClick={() => {
                        onChange({
                          margins: id,
                          marginCustom: { ...s },
                        });
                        setOpen(null);
                      }}
                    >
                      <span className="flex w-full flex-col gap-0.5">
                        <span className="font-semibold">{preset.label}</span>
                        <span className="text-[10px] text-[#666]">{dim}</span>
                      </span>
                    </MenuItem>
                  );
                })}
                <div className="my-1 border-t border-[#ddd]" />
                <MenuItem
                  active={layout.margins === "custom"}
                  onClick={() => {
                    setOpen(null);
                    setCustomOpen(true);
                  }}
                >
                  <span className="flex w-full flex-col gap-0.5">
                    <span className="font-semibold">Margens personalizadas…</span>
                    {layout.margins === "custom" ? (
                      <span className="text-[10px] text-[#666]">
                        {(() => {
                          const s = resolveWordMargins(layout);
                          return `Sup. ${formatMarginCm(s.top)} · Inf. ${formatMarginCm(s.bottom)}`;
                        })()}
                      </span>
                    ) : null}
                  </span>
                </MenuItem>
              </Menu>
            )}
          </div>

          <div className="flex min-w-0 flex-col justify-center gap-0.5">
            <div className="relative">
              <SetupBtn
                label="Orientação"
                open={open === "orientation"}
                onClick={() =>
                  setOpen(open === "orientation" ? null : "orientation")
                }
              >
                <OrientacaoIcon />
              </SetupBtn>
              {open === "orientation" && (
                <Menu>
                  <MenuItem
                    active={layout.orientation === "portrait"}
                    onClick={() =>
                      pick("orientation", "portrait" as WordOrientation)
                    }
                  >
                    Retrato
                  </MenuItem>
                  <MenuItem
                    active={layout.orientation === "landscape"}
                    onClick={() =>
                      pick("orientation", "landscape" as WordOrientation)
                    }
                  >
                    Paisagem
                  </MenuItem>
                </Menu>
              )}
            </div>
            <div className="relative">
              <SetupBtn
                label="Tamanho"
                open={open === "size"}
                onClick={() => setOpen(open === "size" ? null : "size")}
              >
                <TamanhoIcon />
              </SetupBtn>
              {open === "size" && (
                <Menu>
                  {(Object.keys(WORD_PAPER_MM) as WordPaper[]).map((id) => (
                    <MenuItem
                      key={id}
                      active={layout.paper === id}
                      onClick={() => pick("paper", id)}
                    >
                      {WORD_PAPER_MM[id].label}
                    </MenuItem>
                  ))}
                </Menu>
              )}
            </div>
            <div className="relative">
              <SetupBtn
                label="Colunas"
                open={open === "columns"}
                onClick={() => setOpen(open === "columns" ? null : "columns")}
              >
                <ColunasIcon />
              </SetupBtn>
              {open === "columns" && (
                <Menu minWidthClass="min-w-[11rem]" scroll>
                  <p className="px-2 pb-1 pt-0.5 text-[10px] font-bold text-[#555]">
                    Colunas
                  </p>
                  {(
                    [
                      [1, "Uma"],
                      [2, "Duas"],
                      [3, "Três"],
                      [4, "Quatro"],
                      [5, "Cinco"],
                      [6, "Seis"],
                    ] as const
                  ).map(([n, label]) => (
                    <MenuItem
                      key={n}
                      active={layout.columns === n}
                      icon={<ColumnsPreview n={n} />}
                      onClick={() => pick("columns", n)}
                    >
                      {label}
                    </MenuItem>
                  ))}
                </Menu>
              )}
            </div>
          </div>
        </RibbonGroup>

        <RibbonDivider />

        <RibbonGroup label="Organizar">
          {!hasObj ? (
            <p className="max-w-[7.5rem] px-1 py-2 text-center text-[10px] leading-snug text-[#666]">
              Selecione uma imagem ou forma
            </p>
          ) : null}

          <div className="relative">
            <SetupBtn
              stacked
              compact
              label="Posição"
              open={open === "position"}
              onClick={() => {
                if (!hasObj) return;
                setOpen(open === "position" ? null : "position");
              }}
            >
              <PositionIcon disabled={!hasObj} />
            </SetupBtn>
            {open === "position" && hasObj && (
              <Menu minWidthClass="min-w-[13rem]" scroll>
                {POSITIONS.map((p) => (
                  <MenuItem
                    key={p.id}
                    onClick={() =>
                      withObj((el, root) => applyWordObjectPosition(root, el, p.id))
                    }
                  >
                    {p.label}
                  </MenuItem>
                ))}
              </Menu>
            )}
          </div>

          <div className="relative">
            <SetupBtn
              stacked
              compact
              label="Quebra de Texto"
              shortLabel="Quebra"
              open={open === "wrap"}
              onClick={() => {
                if (!hasObj) return;
                setOpen(open === "wrap" ? null : "wrap");
              }}
            >
              <WrapTextIcon disabled={!hasObj} />
            </SetupBtn>
            {open === "wrap" && hasObj && (
              <Menu minWidthClass="min-w-[12rem]" scroll>
                {WRAPS.map((item) => (
                  <MenuItem
                    key={item.id}
                    active={wrap === item.id}
                    onClick={() =>
                      withObj((el) => applyWordObjectWrap(el, item.id))
                    }
                  >
                    {item.label}
                  </MenuItem>
                ))}
              </Menu>
            )}
          </div>

          <div className="flex flex-col gap-0.5">
            <div className="relative">
              <SetupBtn
                label="Avançar"
                open={open === "forward"}
                onClick={() => {
                  if (!hasObj) return;
                  setOpen(open === "forward" ? null : "forward");
                }}
              >
                <BringForwardIcon disabled={!hasObj} />
              </SetupBtn>
              {open === "forward" && hasObj && (
                <Menu>
                  <MenuItem
                    onClick={() =>
                      withObj((el) => applyWordObjectLayer(el, 1))
                    }
                  >
                    Avançar
                  </MenuItem>
                  <MenuItem
                    onClick={() =>
                      withObj((el) => {
                        el.style.zIndex = "20";
                        if (!el.style.position || el.style.position === "static") {
                          el.style.position = "relative";
                        }
                      })
                    }
                  >
                    Trazer para a frente
                  </MenuItem>
                </Menu>
              )}
            </div>
            <div className="relative">
              <SetupBtn
                label="Recuar"
                open={open === "back"}
                onClick={() => {
                  if (!hasObj) return;
                  setOpen(open === "back" ? null : "back");
                }}
              >
                <SendBackwardIcon disabled={!hasObj} />
              </SetupBtn>
              {open === "back" && hasObj && (
                <Menu>
                  <MenuItem
                    onClick={() =>
                      withObj((el) => applyWordObjectLayer(el, -1))
                    }
                  >
                    Recuar
                  </MenuItem>
                  <MenuItem
                    onClick={() =>
                      withObj((el) => {
                        el.style.zIndex = "0";
                        if (!el.style.position || el.style.position === "static") {
                          el.style.position = "relative";
                        }
                      })
                    }
                  >
                    Enviar para trás
                  </MenuItem>
                </Menu>
              )}
            </div>
            <div className="relative">
              <SetupBtn
                label="Painel de Seleção"
                shortLabel="Seleção"
                open={open === "selection"}
                onClick={() =>
                  setOpen(open === "selection" ? null : "selection")
                }
              >
                <SelectionPaneIcon />
              </SetupBtn>
              {open === "selection" && (
                <Menu minWidthClass="min-w-[12rem]" scroll>
                  {selectables.length === 0 ? (
                    <p className="px-2 py-2 text-[11px] text-[#666]">
                      Nenhum objeto no documento
                    </p>
                  ) : (
                    selectables.map((item, i) => (
                      <MenuItem
                        key={`${item.kind}-${i}`}
                        active={selectedObj === item.el}
                        onClick={() => {
                          onSelectObject?.(item.el);
                          setOpen(null);
                        }}
                      >
                        {item.label}
                      </MenuItem>
                    ))
                  )}
                </Menu>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-0.5">
            <div className="relative">
              <SetupBtn
                label="Alinhar"
                open={open === "align"}
                onClick={() => {
                  if (!hasObj) return;
                  setOpen(open === "align" ? null : "align");
                }}
              >
                <AlignObjectsIcon disabled={!hasObj} />
              </SetupBtn>
              {open === "align" && hasObj && (
                <Menu minWidthClass="min-w-[12rem]">
                  {ALIGNS.map((a) => (
                    <MenuItem
                      key={a.id}
                      onClick={() =>
                        withObj((el, root) =>
                          applyWordObjectAlign(root, el, a.id)
                        )
                      }
                    >
                      {a.label}
                    </MenuItem>
                  ))}
                </Menu>
              )}
            </div>
            <div className="relative opacity-45">
              <SetupBtn
                label="Agrupar"
                open={false}
                onClick={() => undefined}
              >
                <GroupIcon disabled />
              </SetupBtn>
            </div>
            <div className="relative">
              <SetupBtn
                label="Girar"
                open={open === "rotate"}
                onClick={() => {
                  if (!hasObj) return;
                  setOpen(open === "rotate" ? null : "rotate");
                }}
              >
                <RotateIcon disabled={!hasObj} />
              </SetupBtn>
              {open === "rotate" && hasObj && (
                <Menu>
                  <MenuItem
                    onClick={() =>
                      withObj((el) => applyWordObjectRotate(el, 90))
                    }
                  >
                    Girar 90° à direita
                  </MenuItem>
                  <MenuItem
                    onClick={() =>
                      withObj((el) => applyWordObjectRotate(el, -90))
                    }
                  >
                    Girar 90° à esquerda
                  </MenuItem>
                  <MenuItem
                    onClick={() =>
                      withObj((el) => applyWordObjectRotate(el, 180))
                    }
                  >
                    Girar 180°
                  </MenuItem>
                  <MenuItem
                    onClick={() =>
                      withObj((el) => setWordObjectRotateAbsolute(el, 0))
                    }
                  >
                    Sem rotação
                  </MenuItem>
                </Menu>
              )}
            </div>
          </div>
        </RibbonGroup>
        </RibbonToolsScroll>
      </RibbonBar>

      <WordPageMarginsDialog
        open={customOpen}
        layout={layout}
        onClose={() => setCustomOpen(false)}
        onConfirm={(patch) => onChange(patch)}
      />
    </>
  );
}

function MargensIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <rect x="4" y="3" width="20" height="22" fill="#fff" stroke="#2b579a" strokeWidth="1.4" />
      <rect x="8" y="7" width="12" height="14" fill="none" stroke="#5b9bd5" strokeWidth="1.2" />
    </svg>
  );
}

function OrientacaoIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <rect x="1" y="2" width="8" height="11" fill="#fff" stroke="#2b579a" />
      <rect x="6" y="5" width="9" height="7" fill="#deebf7" stroke="#2b579a" />
    </svg>
  );
}

function TamanhoIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <rect x="4" y="2" width="8" height="12" fill="#fff" stroke="#2b579a" />
      <path
        d="M3 4h10M5 4l-1.5 1.5M5 4L3.5 2.5M11 4l1.5 1.5M11 4l1.5-1.5"
        stroke="#2b579a"
        fill="none"
        strokeWidth="1"
      />
    </svg>
  );
}

function ColumnsPreview({ n }: { n: number }) {
  const gap = 1.2;
  const pad = 1.5;
  const inner = 16 - pad * 2;
  const w = (inner - gap * (n - 1)) / n;
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <rect
          key={i}
          x={pad + i * (w + gap)}
          y="2"
          width={Math.max(0.8, w)}
          height="12"
          fill="#deebf7"
          stroke="#2b579a"
          strokeWidth="0.8"
        />
      ))}
    </svg>
  );
}

function ColunasIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <rect x="1" y="2" width="4" height="12" fill="#deebf7" stroke="#2b579a" />
      <rect x="6" y="2" width="4" height="12" fill="#deebf7" stroke="#2b579a" />
      <rect x="11" y="2" width="4" height="12" fill="#deebf7" stroke="#2b579a" />
    </svg>
  );
}

function muted(disabled?: boolean) {
  return disabled ? "#9aa7b8" : "#2b579a";
}

function PositionIcon({ disabled }: { disabled?: boolean }) {
  const c = muted(disabled);
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <rect x="5" y="3" width="18" height="22" fill="#fff" stroke={c} strokeWidth="1.3" />
      <rect x="7" y="5" width="7" height="6" fill="#deebf7" stroke={c} strokeWidth="1.1" />
    </svg>
  );
}

function WrapTextIcon({ disabled }: { disabled?: boolean }) {
  const c = muted(disabled);
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <path
        d="M6 8h16M6 12h5M17 12h5M6 16h5M17 16h5M6 20h16"
        stroke={c}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M11 10c3 0 5 2.2 5 5s-2 5-5 5"
        fill="none"
        stroke={c}
        strokeWidth="1.5"
      />
    </svg>
  );
}

function BringForwardIcon({ disabled }: { disabled?: boolean }) {
  const c = muted(disabled);
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <rect x="2" y="5" width="8" height="8" fill="#fff" stroke={c} />
      <rect x="6" y="2" width="8" height="8" fill="#deebf7" stroke={c} />
    </svg>
  );
}

function SendBackwardIcon({ disabled }: { disabled?: boolean }) {
  const c = muted(disabled);
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <rect x="6" y="2" width="8" height="8" fill="#fff" stroke={c} />
      <rect x="2" y="5" width="8" height="8" fill="#deebf7" stroke={c} />
    </svg>
  );
}

function SelectionPaneIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <rect x="2" y="2" width="9" height="9" fill="#deebf7" stroke="#2b579a" />
      <path d="M9 9l5 1.2-2.2 1.1L10.6 14z" fill="#2b579a" />
    </svg>
  );
}

function AlignObjectsIcon({ disabled }: { disabled?: boolean }) {
  const c = muted(disabled);
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <path d="M2 2v12" stroke={c} strokeWidth="1.4" />
      <rect x="4" y="3" width="10" height="2.2" fill="#deebf7" stroke={c} />
      <rect x="4" y="7" width="7" height="2.2" fill="#deebf7" stroke={c} />
      <rect x="4" y="11" width="9" height="2.2" fill="#deebf7" stroke={c} />
    </svg>
  );
}

function GroupIcon({ disabled }: { disabled?: boolean }) {
  const c = muted(disabled ?? true);
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <rect
        x="2"
        y="3"
        width="7"
        height="7"
        fill="none"
        stroke={c}
        strokeDasharray="2 1.5"
      />
      <rect
        x="7"
        y="6"
        width="7"
        height="7"
        fill="none"
        stroke={c}
        strokeDasharray="2 1.5"
      />
    </svg>
  );
}

function RotateIcon({ disabled }: { disabled?: boolean }) {
  const c = muted(disabled);
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <path d="M3 12 L3 5 L10 12 Z" fill="#deebf7" stroke={c} />
      <path
        d="M11 3c2 1 3 3 2.2 5.2"
        fill="none"
        stroke={c}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path d="M10.2 7.2l3 .2-.8-2.6" fill={c} />
    </svg>
  );
}
