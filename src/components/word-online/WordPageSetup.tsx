"use client";

import { useState } from "react";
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
  SetupBtn,
  useRibbonMenu,
} from "@/components/word-online/WordRibbonChrome";
import { WordPageMarginsDialog } from "@/components/word-online/WordPageMarginsDialog";

type MenuId = "margins" | "orientation" | "size" | "columns";

const MARGIN_PRESETS = Object.keys(WORD_MARGIN_CM) as Exclude<
  WordMargins,
  "custom"
>[];

interface WordPageSetupProps {
  layout: WordDocLayout;
  onChange: (patch: Partial<WordDocLayout>) => void;
}

export function WordPageSetup({ layout, onChange }: WordPageSetupProps) {
  const { open, setOpen, box } = useRibbonMenu<MenuId>();
  const [customOpen, setCustomOpen] = useState(false);

  function pick<K extends keyof WordDocLayout>(key: K, value: WordDocLayout[K]) {
    onChange({ [key]: value } as Partial<WordDocLayout>);
    setOpen(null);
  }

  return (
    <>
      <RibbonBar boxRef={box}>
        <div className="relative">
          <SetupBtn
            stacked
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

        <div className="flex min-w-0 flex-1 flex-col justify-center gap-0.5">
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
      <rect x="2" y="2" width="3.2" height="12" fill="#deebf7" stroke="#2b579a" />
      <rect x="6.4" y="2" width="3.2" height="12" fill="#deebf7" stroke="#2b579a" />
      <rect x="10.8" y="2" width="3.2" height="12" fill="#deebf7" stroke="#2b579a" />
    </svg>
  );
}
