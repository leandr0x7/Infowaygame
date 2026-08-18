"use client";

import {
  WORD_DOC_THEMES,
  WORD_BORDER_FILLS,
  type WordDocLayout,
  type WordPageBorder,
  type WordThemeId,
} from "@/lib/data/documentos-word";
import { WordColorPalette } from "@/components/word-online/FontColorPicker";
import {
  Menu,
  MenuItem,
  RibbonBar,
  SetupBtn,
  useRibbonMenu,
} from "@/components/word-online/WordRibbonChrome";

type MenuId = "temas" | "cor" | "borda" | "fontes";

interface WordDesignRibbonProps {
  layout: WordDocLayout;
  onChange: (patch: Partial<WordDocLayout>) => void;
}

const BORDAS: { id: WordPageBorder; label: string }[] = [
  { id: "none", label: "Nenhuma" },
  { id: "box", label: "Caixa" },
  { id: "shadow", label: "Sombra" },
  { id: "double", label: "Dupla" },
];

export function WordDesignRibbon({ layout, onChange }: WordDesignRibbonProps) {
  const { open, setOpen, box } = useRibbonMenu<MenuId>();

  function applyTheme(id: WordThemeId) {
    const theme = WORD_DOC_THEMES.find((t) => t.id === id);
    if (!theme) return;
    onChange({
      theme: theme.id,
      pageColor: theme.pageColor,
      pageBorder: theme.pageBorder,
      pageBorderColor: theme.pageBorderColor,
      headingFont: theme.headingFont,
      bodyFont: theme.bodyFont,
      headingColor: theme.headingColor,
    });
    setOpen(null);
  }

  const pageColor = layout.pageColor ?? "#ffffff";
  const pageBorderColor = layout.pageBorderColor ?? "#1b4f8a";
  const headingColor = layout.headingColor ?? "#1f4e79";

  return (
    <RibbonBar boxRef={box}>
      <div className="relative">
        <SetupBtn
          stacked
          label="Temas"
          open={open === "temas"}
          onClick={() => setOpen(open === "temas" ? null : "temas")}
        >
          <TemasIcon accent={headingColor} />
        </SetupBtn>
        {open === "temas" && (
          <Menu wide>
            {WORD_DOC_THEMES.map((t) => (
              <MenuItem
                key={t.id}
                active={layout.theme === t.id}
                onClick={() => applyTheme(t.id)}
              >
                <span className="flex items-center gap-2">
                  <span
                    className="h-6 w-8 shrink-0 rounded-sm border border-[#ccc]"
                    style={{
                      background: t.pageColor,
                      boxShadow: `inset 0 -3px 0 ${t.accent}`,
                    }}
                  />
                  <span>{t.label}</span>
                </span>
              </MenuItem>
            ))}
          </Menu>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-center gap-0.5">
        <div className="relative">
          <SetupBtn
            label="Cor da página"
            open={open === "cor"}
            onClick={() => setOpen(open === "cor" ? null : "cor")}
          >
            <CorPaginaIcon fill={pageColor} />
          </SetupBtn>
          {open === "cor" && (
            <div className="absolute left-0 z-50 mt-1 rounded-md border border-[#c5c5c5] bg-white shadow-xl">
              <WordColorPalette
                selected={pageColor}
                onPick={(hex) => {
                  onChange({ pageColor: hex });
                  setOpen(null);
                }}
              />
            </div>
          )}
        </div>
        <div className="relative">
          <SetupBtn
            label="Borda da página"
            open={open === "borda"}
            onClick={() => setOpen(open === "borda" ? null : "borda")}
          >
            <BordaIcon />
          </SetupBtn>
          {open === "borda" && (
            <Menu>
              {BORDAS.map((b) => (
                <MenuItem
                  key={b.id}
                  active={layout.pageBorder === b.id}
                  onClick={() => {
                    onChange({ pageBorder: b.id });
                    setOpen(null);
                  }}
                >
                  {b.label}
                </MenuItem>
              ))}
              <div className="my-1 border-t border-[#ddd]" />
              <p className="px-3 pb-1 pt-0.5 text-[10px] font-bold text-[#555]">
                Cor da borda
              </p>
              {WORD_BORDER_FILLS.map((c) => (
                <MenuItem
                  key={c.hex}
                  active={pageBorderColor.toLowerCase() === c.hex}
                  onClick={() => {
                    onChange({
                      pageBorder:
                        layout.pageBorder === "none" ? "box" : layout.pageBorder,
                      pageBorderColor: c.hex,
                    });
                    setOpen(null);
                  }}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className="h-4 w-4 rounded-sm border border-[#bbb]"
                      style={{ background: c.hex }}
                    />
                    {c.label}
                  </span>
                </MenuItem>
              ))}
            </Menu>
          )}
        </div>
        <div className="relative">
          <SetupBtn
            label="Fontes"
            open={open === "fontes"}
            onClick={() => setOpen(open === "fontes" ? null : "fontes")}
          >
            <FontesIcon />
          </SetupBtn>
          {open === "fontes" && (
            <Menu>
              {WORD_DOC_THEMES.map((t) => (
                <MenuItem
                  key={`font-${t.id}`}
                  active={
                    layout.headingFont === t.headingFont &&
                    layout.bodyFont === t.bodyFont
                  }
                  onClick={() => {
                    onChange({
                      headingFont: t.headingFont,
                      bodyFont: t.bodyFont,
                      headingColor: t.headingColor,
                    });
                    setOpen(null);
                  }}
                >
                  {t.headingFont} / {t.bodyFont}
                </MenuItem>
              ))}
            </Menu>
          )}
        </div>
      </div>
    </RibbonBar>
  );
}

function TemasIcon({ accent }: { accent: string }) {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <rect x="4" y="3" width="20" height="22" fill="#fff" stroke="#2b579a" strokeWidth="1.4" />
      <rect x="7" y="6" width="10" height="2.2" fill={accent} />
      <rect x="7" y="10" width="14" height="1.4" fill="#c5d3e8" />
      <rect x="7" y="13" width="12" height="1.4" fill="#c5d3e8" />
      <rect x="7" y="16" width="14" height="1.4" fill="#c5d3e8" />
    </svg>
  );
}

function CorPaginaIcon({ fill }: { fill: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <rect x="3" y="2" width="10" height="12" fill={fill} stroke="#2b579a" />
      <path d="M2 13.5h12" stroke="#5b9bd5" strokeWidth="1.4" />
    </svg>
  );
}

function BordaIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <rect
        x="3"
        y="2"
        width="10"
        height="12"
        fill="#fff"
        stroke="#2b579a"
        strokeWidth="1.8"
        strokeDasharray="2 1.2"
      />
    </svg>
  );
}

function FontesIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <text x="2" y="12" fontSize="11" fontFamily="Georgia" fill="#2b579a">
        A
      </text>
      <text x="8" y="12" fontSize="8" fontFamily="Calibri" fill="#5b9bd5">
        a
      </text>
    </svg>
  );
}
