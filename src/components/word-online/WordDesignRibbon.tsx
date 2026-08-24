"use client";

import { useState } from "react";
import {
  WORD_DOC_THEMES,
  WORD_BORDER_FILLS,
  WORD_THEME_COLOR_SCHEMES,
  WORD_PARAGRAPH_SPACING,
  WORD_THEME_EFFECTS,
  WORD_WATERMARKS,
  saveWordDesignDefault,
  type WordDocLayout,
  type WordPageBorder,
  type WordThemeId,
  type WordThemeColorSchemeId,
  type WordParagraphSpacingId,
  type WordThemeEffectId,
  type WordWatermarkId,
} from "@/lib/data/documentos-word";
import { WordColorPalette } from "@/components/word-online/FontColorPicker";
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

type MenuId =
  | "temas"
  | "cores"
  | "fontes"
  | "espacamento"
  | "efeitos"
  | "marca"
  | "cor"
  | "borda";

interface WordDesignRibbonProps {
  layout: WordDocLayout;
  onChange: (patch: Partial<WordDocLayout>) => void;
  onHint?: (msg: string) => void;
}

const BORDAS: { id: WordPageBorder; label: string }[] = [
  { id: "none", label: "Nenhuma" },
  { id: "box", label: "Caixa" },
  { id: "shadow", label: "Sombra" },
  { id: "double", label: "Dupla" },
];

export function WordDesignRibbon({
  layout,
  onChange,
  onHint,
}: WordDesignRibbonProps) {
  const { open, setOpen, box } = useRibbonMenu<MenuId>();
  const [customWm, setCustomWm] = useState(layout.watermarkText || "");

  function applyTheme(id: WordThemeId) {
    const theme = WORD_DOC_THEMES.find((t) => t.id === id);
    if (!theme) return;
    const matchedScheme =
      WORD_THEME_COLOR_SCHEMES.find(
        (c) =>
          c.headingColor.toLowerCase() === theme.headingColor.toLowerCase() ||
          c.accent.toLowerCase() === theme.accent.toLowerCase()
      )?.id ?? "office";
    onChange({
      theme: theme.id,
      pageColor: theme.pageColor,
      pageBorder: theme.pageBorder,
      pageBorderColor: theme.pageBorderColor,
      headingFont: theme.headingFont,
      bodyFont: theme.bodyFont,
      headingColor: theme.headingColor,
      themeColorScheme: matchedScheme,
    });
    setOpen(null);
    onHint?.(`Tema “${theme.label}” aplicado.`);
  }

  function applyColorScheme(id: WordThemeColorSchemeId) {
    const scheme = WORD_THEME_COLOR_SCHEMES.find((c) => c.id === id);
    if (!scheme) return;
    onChange({
      themeColorScheme: scheme.id,
      headingColor: scheme.headingColor,
      pageBorderColor: scheme.accent,
    });
    setOpen(null);
    onHint?.(`Cores “${scheme.label}” aplicadas.`);
  }

  const pageColor = layout.pageColor ?? "#ffffff";
  const pageBorderColor = layout.pageBorderColor ?? "#1b4f8a";
  const headingColor = layout.headingColor ?? "#1f4e79";
  const activeScheme =
    WORD_THEME_COLOR_SCHEMES.find((c) => c.id === layout.themeColorScheme) ??
    WORD_THEME_COLOR_SCHEMES[0];

  return (
    <RibbonBar boxRef={box}>
      <RibbonToolsScroll>
        {/* Temas + Cores + Fontes + pilha */}
        <div className="relative flex shrink-0 items-stretch gap-0.5 self-stretch px-0.5 snap-start">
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
              <Menu wide minWidthClass="min-w-[min(22rem,94vw)]" scroll>
                <p className="px-2.5 pb-1 pt-1 text-[10px] font-bold uppercase tracking-wide text-[#666]">
                  Office
                </p>
                <div className="grid grid-cols-2 gap-1.5 px-2 pb-2 sm:grid-cols-4">
                  {WORD_DOC_THEMES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onPointerDown={keepWordFocus}
                      onMouseDown={keepWordFocus}
                      onClick={() => applyTheme(t.id)}
                      className={`flex flex-col items-stretch rounded border p-1 text-left hover:bg-[#f0f4fa] ${
                        layout.theme === t.id
                          ? "border-[#2b579a] bg-[#e8f0fe]"
                          : "border-[#ddd]"
                      }`}
                      title={t.label}
                    >
                      <ThemeThumb theme={t} />
                      <span className="mt-1 truncate text-[10px] font-semibold text-[#333]">
                        {t.label}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="my-1 border-t border-[#ddd]" />
                <MenuItem
                  onClick={() => {
                    applyTheme("office");
                    onHint?.("Tema redefinido para Office.");
                  }}
                >
                  Redefinir para Tema do Modelo
                </MenuItem>
              </Menu>
            )}
          </div>

          <div className="relative">
            <SetupBtn
              stacked
              label="Cores"
              open={open === "cores"}
              onClick={() => setOpen(open === "cores" ? null : "cores")}
            >
              <CoresIcon colors={activeScheme.colors} />
            </SetupBtn>
            {open === "cores" && (
              <Menu wide minWidthClass="min-w-[min(16rem,92vw)]">
                <p className="px-2.5 pb-1 pt-1 text-[10px] font-bold text-[#555]">
                  Cores do tema
                </p>
                {WORD_THEME_COLOR_SCHEMES.map((c) => (
                  <MenuItem
                    key={c.id}
                    active={layout.themeColorScheme === c.id}
                    onClick={() => applyColorScheme(c.id)}
                  >
                    <span className="flex items-center gap-2">
                      <span className="flex gap-0.5">
                        {c.colors.slice(2, 6).map((hex) => (
                          <span
                            key={hex}
                            className="h-3.5 w-3.5 rounded-sm border border-[#bbb]"
                            style={{ background: hex }}
                          />
                        ))}
                      </span>
                      <span>{c.label}</span>
                    </span>
                  </MenuItem>
                ))}
              </Menu>
            )}
          </div>

          <div className="relative">
            <SetupBtn
              stacked
              label="Fontes"
              open={open === "fontes"}
              onClick={() => setOpen(open === "fontes" ? null : "fontes")}
            >
              <FontesStackedIcon color={headingColor} />
            </SetupBtn>
            {open === "fontes" && (
              <Menu wide>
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
                    <span className="flex flex-col gap-0.5 leading-snug">
                      <span style={{ fontFamily: `${t.headingFont}, serif` }}>
                        {t.headingFont}
                      </span>
                      <span
                        className="text-[10px] text-[#666]"
                        style={{ fontFamily: `${t.bodyFont}, sans-serif` }}
                      >
                        {t.bodyFont} · {t.label}
                      </span>
                    </span>
                  </MenuItem>
                ))}
              </Menu>
            )}
          </div>

          <div className="flex min-w-[9.5rem] flex-col justify-center gap-0.5 self-stretch">
            <div className="relative">
              <SetupBtn
                label="Espaçamento entre Parágrafos"
                shortLabel="Espaçamento"
                open={open === "espacamento"}
                onClick={() =>
                  setOpen(open === "espacamento" ? null : "espacamento")
                }
              >
                <EspacamentoIcon />
              </SetupBtn>
              {open === "espacamento" && (
                <Menu>
                  {WORD_PARAGRAPH_SPACING.map((p) => (
                    <MenuItem
                      key={p.id}
                      active={layout.paragraphSpacing === p.id}
                      onClick={() => {
                        onChange({
                          paragraphSpacing: p.id as WordParagraphSpacingId,
                        });
                        setOpen(null);
                      }}
                    >
                      {p.label}
                    </MenuItem>
                  ))}
                </Menu>
              )}
            </div>
            <div className="relative">
              <SetupBtn
                label="Efeitos"
                open={open === "efeitos"}
                onClick={() => setOpen(open === "efeitos" ? null : "efeitos")}
              >
                <EfeitosIcon />
              </SetupBtn>
              {open === "efeitos" && (
                <Menu>
                  {WORD_THEME_EFFECTS.map((e) => (
                    <MenuItem
                      key={e.id}
                      active={layout.themeEffect === e.id}
                      onClick={() => {
                        onChange({
                          themeEffect: e.id as WordThemeEffectId,
                        });
                        setOpen(null);
                      }}
                    >
                      {e.label}
                    </MenuItem>
                  ))}
                </Menu>
              )}
            </div>
            <button
              type="button"
              title="Definir o design atual como padrão deste navegador"
              onPointerDown={keepWordFocus}
              onMouseDown={keepWordFocus}
              onClick={() => {
                saveWordDesignDefault(layout);
                onHint?.(
                  "Design definido como padrão neste navegador."
                );
              }}
              className="flex h-7 w-full items-center gap-1.5 rounded-md px-1.5 py-0.5 text-[#2b579a] hover:bg-[#e6e6e6]"
            >
              <PadraoIcon />
              <span className="truncate text-[10px] font-semibold text-[#333]">
                Definir como Padrão
              </span>
            </button>
          </div>
        </div>

        <RibbonDivider />

        <RibbonGroup label="Plano de Fundo da Página">
          <div className="relative self-stretch">
            <SetupBtn
              stacked
              compact
              label="Marca-d'água"
              shortLabel="Marca"
              open={open === "marca"}
              onClick={() => setOpen(open === "marca" ? null : "marca")}
            >
              <MarcaDaguaIcon />
            </SetupBtn>
            {open === "marca" && (
              <Menu wide>
                {WORD_WATERMARKS.map((w) => (
                  <MenuItem
                    key={w.id}
                    active={layout.watermark === w.id}
                    onClick={() => {
                      if (w.id === "custom") {
                        const text =
                          customWm.trim() ||
                          layout.watermarkText.trim() ||
                          "INFOWAY";
                        onChange({
                          watermark: "custom" as WordWatermarkId,
                          watermarkText: text.slice(0, 48),
                        });
                        setCustomWm(text);
                        setOpen(null);
                        return;
                      }
                      onChange({ watermark: w.id });
                      setOpen(null);
                    }}
                  >
                    {w.label}
                  </MenuItem>
                ))}
                <div className="border-t border-[#ddd] px-2.5 py-2">
                  <label className="mb-1 block text-[10px] font-bold text-[#555]">
                    Texto personalizado
                  </label>
                  <div className="flex gap-1">
                    <input
                      value={customWm}
                      onChange={(e) => setCustomWm(e.target.value)}
                      onPointerDown={(e) => e.stopPropagation()}
                      maxLength={48}
                      placeholder="Digite a marca…"
                      className="min-w-0 flex-1 rounded border border-[#ccc] px-2 py-1 text-xs"
                    />
                    <button
                      type="button"
                      onPointerDown={keepWordFocus}
                      onMouseDown={keepWordFocus}
                      onClick={() => {
                        const text = customWm.trim();
                        if (!text) return;
                        onChange({
                          watermark: "custom",
                          watermarkText: text.slice(0, 48),
                        });
                        setOpen(null);
                      }}
                      className="rounded bg-[#2b579a] px-2 py-1 text-[10px] font-semibold text-white"
                    >
                      OK
                    </button>
                  </div>
                </div>
              </Menu>
            )}
          </div>

          <div className="relative self-stretch">
            <SetupBtn
              stacked
              compact
              label="Cor da Página"
              shortLabel="Cor pág."
              open={open === "cor"}
              onClick={() => setOpen(open === "cor" ? null : "cor")}
            >
              <CorPaginaStackedIcon fill={pageColor} />
            </SetupBtn>
            {open === "cor" && (
              <Menu side="left" wide>
                <WordColorPalette
                  selected={pageColor}
                  onPick={(hex) => {
                    onChange({ pageColor: hex });
                    setOpen(null);
                  }}
                />
                <div className="border-t border-[#ddd] px-2 py-1.5">
                  <MenuItem
                    onClick={() => {
                      onChange({ pageColor: "#ffffff" });
                      setOpen(null);
                    }}
                  >
                    Sem cor (branco)
                  </MenuItem>
                </div>
              </Menu>
            )}
          </div>

          <div className="relative self-stretch">
            <SetupBtn
              stacked
              compact
              label="Bordas de Página"
              shortLabel="Bordas"
              open={open === "borda"}
              onClick={() => setOpen(open === "borda" ? null : "borda")}
            >
              <BordaStackedIcon color={pageBorderColor} />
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
                          layout.pageBorder === "none"
                            ? "box"
                            : layout.pageBorder,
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
        </RibbonGroup>
      </RibbonToolsScroll>
    </RibbonBar>
  );
}

function ThemeThumb({
  theme,
}: {
  theme: (typeof WORD_DOC_THEMES)[number];
}) {
  return (
    <div
      className="relative h-12 overflow-hidden rounded-sm border border-[#ccc]"
      style={{ background: theme.pageColor }}
    >
      <span
        className="absolute left-1 top-0.5 text-[18px] font-semibold leading-none"
        style={{
          fontFamily: `${theme.headingFont}, Calibri, sans-serif`,
          color: theme.headingColor,
        }}
      >
        Aa
      </span>
      <div className="absolute bottom-0 left-0 right-0 flex h-2.5">
        {theme.colors.slice(1, 7).map((hex, i) => (
          <span key={`${theme.id}-${i}`} className="flex-1" style={{ background: hex }} />
        ))}
      </div>
      <span
        className="absolute inset-y-0 right-0 w-1.5"
        style={{ background: theme.accent }}
        aria-hidden
      />
    </div>
  );
}

function TemasIcon({ accent }: { accent: string }) {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <rect x="4" y="3" width="20" height="22" fill="#fff" stroke="#2b579a" strokeWidth="1.4" />
      <text x="7" y="16" fontSize="11" fontFamily="Calibri" fontWeight="700" fill={accent}>
        Aa
      </text>
      <rect x="7" y="19" width="3" height="3" fill="#2b579a" />
      <rect x="11" y="19" width="3" height="3" fill="#5b9bd5" />
      <rect x="15" y="19" width="3" height="3" fill="#ed7d31" />
      <rect x="19" y="19" width="3" height="3" fill="#70ad47" />
    </svg>
  );
}

function CoresIcon({ colors }: { colors: string[] }) {
  const c = colors.slice(2, 6);
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <rect x="4" y="4" width="9" height="9" fill={c[0] ?? "#1f4e79"} stroke="#888" />
      <rect x="15" y="4" width="9" height="9" fill={c[1] ?? "#5b9bd5"} stroke="#888" />
      <rect x="4" y="15" width="9" height="9" fill={c[2] ?? "#ed7d31"} stroke="#888" />
      <rect x="15" y="15" width="9" height="9" fill={c[3] ?? "#70ad47"} stroke="#888" />
    </svg>
  );
}

function FontesStackedIcon({ color }: { color: string }) {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <text x="5" y="20" fontSize="18" fontFamily="Georgia" fontWeight="700" fill={color}>
        A
      </text>
      <rect x="5" y="22" width="16" height="2.2" fill="#5b9bd5" />
    </svg>
  );
}

function EspacamentoIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <path d="M3 3h10M3 6.5h8M3 10h10M3 13.5h7" stroke="#2b579a" strokeWidth="1.3" />
      <path d="M12 5l2 2-2 2" fill="none" stroke="#5b9bd5" strokeWidth="1.2" />
    </svg>
  );
}

function EfeitosIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <circle cx="8" cy="8" r="5.5" fill="#a6a6a6" stroke="#666" />
      <circle cx="8" cy="8" r="2.2" fill="#fff" />
    </svg>
  );
}

function PadraoIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <circle cx="8" cy="8" r="6" fill="#e2f0d9" stroke="#548235" />
      <path
        d="M5 8.2l2 2 4-4.2"
        fill="none"
        stroke="#548235"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MarcaDaguaIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <rect x="6" y="3" width="16" height="22" fill="#fff" stroke="#2b579a" />
      <text
        x="14"
        y="17"
        textAnchor="middle"
        fontSize="10"
        fontFamily="Calibri"
        fontWeight="700"
        fill="#f4a6c8"
        opacity="0.85"
        transform="rotate(-28 14 14)"
      >
        A
      </text>
    </svg>
  );
}

function CorPaginaStackedIcon({ fill }: { fill: string }) {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <rect x="6" y="3" width="16" height="22" fill={fill} stroke="#2b579a" />
      <circle cx="18" cy="20" r="3.2" fill="#fff" stroke="#2b579a" />
      <path d="M18 17.5v5M15.5 20h5" stroke="#2b579a" strokeWidth="1.1" />
    </svg>
  );
}

function BordaStackedIcon({ color }: { color: string }) {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <rect
        x="6"
        y="3"
        width="16"
        height="22"
        fill="#fff"
        stroke={color}
        strokeWidth="3"
      />
      <rect x="10" y="8" width="8" height="1.4" fill="#c5d3e8" />
      <rect x="10" y="12" width="8" height="1.4" fill="#c5d3e8" />
      <rect x="10" y="16" width="6" height="1.4" fill="#c5d3e8" />
    </svg>
  );
}
