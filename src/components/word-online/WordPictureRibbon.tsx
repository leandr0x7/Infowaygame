"use client";

import {
  applyWordImageLayer,
  applyWordImageQuickStyle,
  applyWordImageWidth,
  applyWordImageWrap,
  imageWidthPct,
  type WordImgQuickStyle,
  type WordImgWrap,
} from "@/lib/simulator/word-edit";
import {
  Menu,
  MenuItem,
  keepWordFocus,
  useRibbonMenu,
} from "@/components/word-online/WordRibbonChrome";

type MenuId = "quebra" | "organizar" | "estilos";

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

const QUICK: { id: WordImgQuickStyle; label: string }[] = [
  { id: "none", label: "Simples" },
  { id: "borda", label: "Borda" },
  { id: "azul", label: "Moldura" },
  { id: "sombra", label: "Sombra" },
  { id: "arredondado", label: "Arredondado" },
  { id: "pb", label: "P&B" },
];

interface WordPictureRibbonProps {
  img: HTMLImageElement;
  onChange: () => void;
  onRemove?: () => void;
}

export function WordPictureRibbon({ img, onChange, onRemove }: WordPictureRibbonProps) {
  const { open, setOpen, box } = useRibbonMenu<MenuId>();
  const pct = imageWidthPct(img);
  const wrap = (img.dataset.wrap as WordImgWrap) || "inline";
  const style = (img.dataset.picStyle as WordImgQuickStyle) || "none";

  function mutate(run: () => void) {
    run();
    onChange();
  }

  return (
    <div
      ref={box}
      className="word-studio-chrome relative z-30 flex shrink-0 flex-col gap-1 bg-[#eef3fa] px-2 py-1.5"
    >
      <p className="text-[10px] font-bold uppercase tracking-wide text-[#2b579a]">
        Formato da Imagem
      </p>
      <p className="text-[10px] leading-snug text-[#555]">
        Use as bolinhas para redimensionar. Arraste a imagem (ou a moldura) para
        mover. Em “Na frente/Atrás” fica livre na página.
      </p>
      <div className="flex items-center gap-2">
        <span className="shrink-0 text-[10px] font-semibold text-[#333]">
          Tamanho
        </span>
        <input
          type="range"
          min={15}
          max={100}
          step={1}
          value={pct}
          aria-label="Redimensionar imagem"
          className="h-6 min-w-0 flex-1"
          onPointerDown={keepWordFocus}
          onChange={(e) =>
            mutate(() => applyWordImageWidth(img, Number(e.target.value)))
          }
        />
        <span className="w-9 shrink-0 text-right text-[11px] font-semibold text-[#222]">
          {pct}%
        </span>
      </div>
      <div className="flex gap-1">
        {[25, 50, 75, 100].map((n) => (
          <button
            key={n}
            type="button"
            onPointerDown={keepWordFocus}
            onMouseDown={keepWordFocus}
            onClick={() => mutate(() => applyWordImageWidth(img, n))}
            className={`h-7 flex-1 rounded-md border text-[10px] font-bold ${
              pct === n
                ? "border-[#2b579a] bg-[#2b579a] text-white"
                : "border-[#c5c5c5] bg-white text-[#333]"
            }`}
          >
            {n}%
          </button>
        ))}
      </div>
      <div className="flex gap-1">
        <div className="relative flex-1">
          <button
            type="button"
            onPointerDown={keepWordFocus}
            onMouseDown={keepWordFocus}
            onClick={() => setOpen(open === "quebra" ? null : "quebra")}
            className={`flex h-8 w-full items-center justify-center rounded-md border px-1 text-[10px] font-semibold ${
              open === "quebra"
                ? "border-[#2b579a] bg-[#c5d3e8] text-[#2b579a]"
                : "border-[#c5c5c5] bg-white text-[#333]"
            }`}
          >
            Quebra de texto
          </button>
          {open === "quebra" && (
            <Menu scroll>
              {WRAPS.map((item) => (
                <MenuItem
                  key={item.id}
                  onClick={() => {
                    mutate(() => applyWordImageWrap(img, item.id));
                    setOpen(null);
                  }}
                >
                  {item.label}
                  {wrap === item.id ? " ✓" : ""}
                </MenuItem>
              ))}
            </Menu>
          )}
        </div>
        <div className="relative flex-1">
          <button
            type="button"
            onPointerDown={keepWordFocus}
            onMouseDown={keepWordFocus}
            onClick={() => setOpen(open === "organizar" ? null : "organizar")}
            className={`flex h-8 w-full items-center justify-center rounded-md border px-1 text-[10px] font-semibold ${
              open === "organizar"
                ? "border-[#2b579a] bg-[#c5d3e8] text-[#2b579a]"
                : "border-[#c5c5c5] bg-white text-[#333]"
            }`}
          >
            Organizar
          </button>
          {open === "organizar" && (
            <Menu>
              <MenuItem
                onClick={() => {
                  mutate(() => applyWordImageLayer(img, 1));
                  setOpen(null);
                }}
              >
                Avançar
              </MenuItem>
              <MenuItem
                onClick={() => {
                  mutate(() => applyWordImageLayer(img, -1));
                  setOpen(null);
                }}
              >
                Recuar
              </MenuItem>
            </Menu>
          )}
        </div>
        <div className="relative flex-1">
          <button
            type="button"
            onPointerDown={keepWordFocus}
            onMouseDown={keepWordFocus}
            onClick={() => setOpen(open === "estilos" ? null : "estilos")}
            className={`flex h-8 w-full items-center justify-center rounded-md border px-1 text-[10px] font-semibold ${
              open === "estilos"
                ? "border-[#2b579a] bg-[#c5d3e8] text-[#2b579a]"
                : "border-[#c5c5c5] bg-white text-[#333]"
            }`}
          >
            Estilos rápidos
          </button>
          {open === "estilos" && (
            <Menu>
              {QUICK.map((item) => (
                <MenuItem
                  key={item.id}
                  onClick={() => {
                    mutate(() => applyWordImageQuickStyle(img, item.id));
                    setOpen(null);
                  }}
                >
                  {item.label}
                  {style === item.id ? " ✓" : ""}
                </MenuItem>
              ))}
            </Menu>
          )}
        </div>
        <button
          type="button"
          onPointerDown={keepWordFocus}
          onMouseDown={keepWordFocus}
          onClick={() => onRemove?.()}
          className="flex h-8 shrink-0 items-center gap-1 rounded-md border border-[#c5c5c5] bg-white px-2 text-[10px] font-semibold text-[#c00000] hover:bg-[#fce4e4]"
          title="Remover imagem (Delete)"
          aria-label="Remover"
        >
          <DeletePicIcon />
          Remover
        </button>
      </div>
    </div>
  );
}

function DeletePicIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden>
      <rect x="1" y="3" width="10" height="10" fill="#deebf7" stroke="#2b579a" />
      <circle cx="12" cy="5" r="3.2" fill="#fff" stroke="#c00000" />
      <path d="M10.5 5h3" stroke="#c00000" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}
