"use client";

import {
  WORD_MARGIN_CM,
  WORD_PAPER_MM,
  type WordColumns,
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

type MenuId = "margins" | "orientation" | "size" | "columns";

interface WordPageSetupProps {
  layout: WordDocLayout;
  onChange: (patch: Partial<WordDocLayout>) => void;
}

export function WordPageSetup({ layout, onChange }: WordPageSetupProps) {
  const { open, setOpen, box } = useRibbonMenu<MenuId>();

  function pick<K extends keyof WordDocLayout>(key: K, value: WordDocLayout[K]) {
    onChange({ [key]: value } as Partial<WordDocLayout>);
    setOpen(null);
  }

  return (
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
          <Menu>
            {(Object.keys(WORD_MARGIN_CM) as WordMargins[]).map((id) => (
              <MenuItem
                key={id}
                active={layout.margins === id}
                onClick={() => pick("margins", id)}
              >
                {WORD_MARGIN_CM[id].label}
              </MenuItem>
            ))}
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
                onClick={() => pick("orientation", "portrait" as WordOrientation)}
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
            <Menu>
              {([1, 2, 3] as WordColumns[]).map((n) => (
                <MenuItem
                  key={n}
                  active={layout.columns === n}
                  onClick={() => pick("columns", n)}
                >
                  {n === 1 ? "Uma" : n === 2 ? "Duas" : "Três"}
                </MenuItem>
              ))}
            </Menu>
          )}
        </div>
      </div>
    </RibbonBar>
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
      <path d="M3 4h10M5 4l-1.5 1.5M5 4L3.5 2.5M11 4l1.5 1.5M11 4l1.5-1.5" stroke="#2b579a" fill="none" strokeWidth="1" />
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
