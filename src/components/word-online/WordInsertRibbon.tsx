"use client";

import { useMemo, useState, type CSSProperties } from "react";
import {
  Menu,
  MenuItem,
  RibbonBar,
  RibbonDivider,
  RibbonGroup,
  SetupBtn,
  keepWordFocus,
  useRibbonMenu,
} from "@/components/word-online/WordRibbonChrome";
import type {
  WordPageNumFormat,
  WordShapeKind,
} from "@/lib/simulator/word-edit";
import {
  WORD_FOOTER_TEMPLATES,
  WORD_HEADER_TEMPLATES,
} from "@/lib/simulator/word-chrome-templates";
import {
  WORD_SHAPE_GROUPS,
  WORD_SHAPES,
  getWordShape,
  pushRecentWordShape,
  readRecentWordShapes,
  wordShapeSvgMarkup,
  type WordShapeId,
} from "@/lib/simulator/word-shapes";
import { WORD_TEXTBOX_TEMPLATES } from "@/lib/simulator/word-textbox-templates";

type MenuId =
  | "paginas"
  | "tabela"
  | "imagens"
  | "formas"
  | "link"
  | "cabecalho"
  | "rodape"
  | "numpagina"
  | "caixa"
  | "wordart"
  | "capitular"
  | "datetime";

type GroupId =
  | "all"
  | "paginas"
  | "tabelas"
  | "ilustracoes"
  | "links"
  | "cabrod"
  | "texto";

const TABLE_GRID = 8;

const GROUPS: { id: GroupId; label: string }[] = [
  { id: "all", label: "Todos" },
  { id: "paginas", label: "Páginas" },
  { id: "tabelas", label: "Tabelas" },
  { id: "ilustracoes", label: "Ilustrações" },
  { id: "links", label: "Links" },
  { id: "cabrod", label: "Cab./Rodapé" },
  { id: "texto", label: "Texto" },
];

interface WordInsertRibbonProps {
  onGallery: () => void;
  onCamera: () => void;
  onTable: (rows: number, cols: number) => void;
  onInsertTableDialog: () => void;
  onDrawTable: () => void;
  onPageBreak: () => void;
  onBlankPage: () => void;
  onHeader: (enable: boolean) => void;
  onFooter: (enable: boolean) => void;
  onApplyHeaderTemplate: (html: string) => void;
  onApplyFooterTemplate: (html: string) => void;
  onPageNumber: (
    format: WordPageNumFormat,
    where: "footer" | "header" | "cursor"
  ) => void;
  onDropCap: (enable: boolean) => void;
  onShape: (kind: WordShapeKind) => void;
  onLink: (url: string) => void;
  onTextBox: (templateId?: string) => void;
  onWordArt?: (style?: "fill" | "outline" | "gradient") => void;
  onDateTime: () => void;
  headerEnabled: boolean;
  footerEnabled: boolean;
  drawingTable: boolean;
}

export function WordInsertRibbon({
  onGallery,
  onCamera,
  onTable,
  onInsertTableDialog,
  onDrawTable,
  onPageBreak,
  onBlankPage,
  onHeader,
  onFooter,
  onApplyHeaderTemplate,
  onApplyFooterTemplate,
  onPageNumber,
  onDropCap,
  onShape,
  onLink,
  onTextBox,
  onWordArt,
  onDateTime,
  headerEnabled,
  footerEnabled,
  drawingTable,
}: WordInsertRibbonProps) {
  const { open, setOpen, box } = useRibbonMenu<MenuId>();
  const [linkUrl, setLinkUrl] = useState("https://");
  const [gridHover, setGridHover] = useState({ rows: 0, cols: 0 });
  const [group, setGroup] = useState<GroupId>("all");
  const [filter, setFilter] = useState("");
  const [recentShapes, setRecentShapes] = useState<WordShapeId[]>([]);

  const q = filter.trim().toLowerCase();

  const show = useMemo(() => {
    const byGroup = (id: GroupId) => group === "all" || group === id;
    const byText = (words: string[]) =>
      !q || words.some((w) => w.toLowerCase().includes(q));
    return {
      paginas: byGroup("paginas") && byText(["páginas", "paginas", "quebra", "branco"]),
      tabelas:
        byGroup("tabelas") &&
        byText(["tabela", "tabelas", "desenhar", "personalizar", "grade", "inserir"]),
      ilustracoes:
        byGroup("ilustracoes") &&
        byText(["ilustrações", "ilustracoes", "imagem", "formas", "galeria", "câmera", "camera"]),
      links: byGroup("links") && byText(["link", "links", "endereço", "url"]),
      cabrod:
        byGroup("cabrod") &&
        byText([
          "cabeçalho",
          "cabecalho",
          "rodapé",
          "rodape",
          "página",
          "pagina",
          "número",
          "numero",
        ]),
      texto:
        byGroup("texto") &&
        byText([
          "texto",
          "caixa",
          "capitular",
          "data",
          "hora",
          "wordart",
        ]),
    };
  }, [group, q]);

  function toggle(id: MenuId) {
    const next = open === id ? null : id;
    setOpen(next);
    if (id === "tabela") setGridHover({ rows: 0, cols: 0 });
    if (next === "formas") setRecentShapes(readRecentWordShapes());
  }

  function pickShape(id: WordShapeId) {
    pushRecentWordShape(id);
    setRecentShapes(readRecentWordShapes());
    setOpen(null);
    onShape(id);
  }

  return (
    <RibbonBar boxRef={box}>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {/* Mobile: chips de grupo + busca. Desktop: select + busca. */}
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-1.5">
          <div className="flex gap-1 overflow-x-auto pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] sm:hidden [&::-webkit-scrollbar]:hidden">
            {GROUPS.map((g) => (
              <button
                key={g.id}
                type="button"
                onPointerDown={keepWordFocus}
                onMouseDown={keepWordFocus}
                onClick={() => {
                  setGroup(g.id);
                  setOpen(null);
                }}
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                  group === g.id
                    ? "bg-[#2b579a] text-white"
                    : "bg-white text-[#333] ring-1 ring-[#c5c5c5]"
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
          <div className="hidden items-center gap-1.5 sm:flex sm:min-w-0 sm:flex-1">
            <label className="sr-only" htmlFor="word-insert-group">
              Grupo Inserir
            </label>
            <select
              id="word-insert-group"
              value={group}
              onChange={(e) => setGroup(e.target.value as GroupId)}
              className="h-7 shrink-0 rounded border border-[#c5c5c5] bg-white px-1.5 text-[11px] text-[#222]"
            >
              {GROUPS.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
            </select>
            <input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Buscar ferramenta…"
              className="h-7 min-w-0 flex-1 rounded border border-[#c5c5c5] bg-white px-2 text-[11px] text-[#222] outline-none focus:border-[#2b579a]"
              aria-label="Buscar ferramenta de inserir"
            />
          </div>
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Buscar…"
            className="h-7 w-full rounded border border-[#c5c5c5] bg-white px-2 text-[11px] text-[#222] outline-none focus:border-[#2b579a] sm:hidden"
            aria-label="Buscar ferramenta de inserir"
          />
        </div>

        <div className="relative min-w-0">
          <div className="flex min-w-0 items-stretch gap-0.5 overflow-x-auto overflow-y-visible overscroll-x-contain pb-0.5 touch-pan-x snap-x snap-mandatory [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {show.paginas && (
          <>
            <RibbonGroup label="Páginas">
              <div className="relative snap-start">
                <SetupBtn
                  compact
                  stacked
                  label="Páginas"
                  open={open === "paginas"}
                  onClick={() => toggle("paginas")}
                >
                  <PaginasIcon />
                </SetupBtn>
                {open === "paginas" && (
                  <Menu>
                    <MenuItem
                      icon={<MiniBlankPageIcon />}
                      onClick={() => {
                        setOpen(null);
                        onBlankPage();
                      }}
                    >
                      Página em branco
                    </MenuItem>
                    <MenuItem
                      icon={<MiniPageBreakIcon />}
                      onClick={() => {
                        setOpen(null);
                        onPageBreak();
                      }}
                    >
                      Quebra de página
                    </MenuItem>
                  </Menu>
                )}
              </div>
            </RibbonGroup>
            <RibbonDivider />
          </>
        )}

        {show.tabelas && (
          <>
            <RibbonGroup label="Tabelas">
              <div className="relative">
                <SetupBtn
                  compact
                  stacked
                  label="Tabela"
                  open={open === "tabela"}
                  onClick={() => toggle("tabela")}
                >
                  <TabelaIcon />
                </SetupBtn>
                {open === "tabela" && (
                  <Menu minWidthClass="min-w-[min(15rem,92vw)]">
                    <p className="px-2 pb-1 pt-0.5 text-[10px] font-bold text-[#555]">
                      Personalizar tabela
                    </p>
                    <div
                      className="grid gap-0.5 px-2 pb-1"
                      style={{
                        gridTemplateColumns: `repeat(${TABLE_GRID}, 1.1rem)`,
                      }}
                      onPointerLeave={() =>
                        setGridHover({ rows: 0, cols: 0 })
                      }
                    >
                      {Array.from(
                        { length: TABLE_GRID * TABLE_GRID },
                        (_, i) => {
                          const row = Math.floor(i / TABLE_GRID) + 1;
                          const col = (i % TABLE_GRID) + 1;
                          const on =
                            row <= gridHover.rows && col <= gridHover.cols;
                          return (
                            <button
                              key={i}
                              type="button"
                              title={`${row} × ${col}`}
                              onPointerDown={keepWordFocus}
                              onMouseDown={keepWordFocus}
                              onPointerEnter={() =>
                                setGridHover({ rows: row, cols: col })
                              }
                              onClick={() => {
                                setOpen(null);
                                onTable(row, col);
                              }}
                              className={`h-[1.1rem] w-[1.1rem] rounded-[2px] border ${
                                on
                                  ? "border-[#2b579a] bg-[#c5d3e8]"
                                  : "border-[#bbb] bg-white"
                              }`}
                            />
                          );
                        }
                      )}
                    </div>
                    <p className="px-2 pb-2 text-[11px] text-[#333]">
                      {gridHover.rows > 0
                        ? `${gridHover.rows} × ${gridHover.cols} tabela`
                        : "Passe o mouse / toque para escolher"}
                    </p>
                    <div className="border-t border-[#ddd] pt-1">
                      <MenuItem
                        icon={<MiniInsertTableIcon />}
                        onClick={() => {
                          setOpen(null);
                          onInsertTableDialog();
                        }}
                      >
                        Inserir tabela…
                      </MenuItem>
                      <MenuItem
                        icon={<MiniDrawTableIcon />}
                        onClick={() => {
                          setOpen(null);
                          onDrawTable();
                        }}
                      >
                        {drawingTable
                          ? "Desenhando… (arraste na folha)"
                          : "Desenhar tabela"}
                      </MenuItem>
                      <MenuItem
                        icon={<MiniQuickTableIcon />}
                        onClick={() => {
                          setOpen(null);
                          onTable(2, 2);
                        }}
                      >
                        Tabela rápida 2×2
                      </MenuItem>
                      <MenuItem
                        icon={<MiniQuickTableIcon />}
                        onClick={() => {
                          setOpen(null);
                          onTable(3, 3);
                        }}
                      >
                        Tabela rápida 3×3
                      </MenuItem>
                    </div>
                  </Menu>
                )}
              </div>
            </RibbonGroup>
            <RibbonDivider />
          </>
        )}

        {show.ilustracoes && (
          <>
            <RibbonGroup label="Ilustrações">
              <div className="relative">
                <SetupBtn
                  compact
                  stacked
                  label="Imagens"
                  open={open === "imagens"}
                  onClick={() => toggle("imagens")}
                >
                  <ImagensMiniIcon />
                </SetupBtn>
                {open === "imagens" && (
                  <Menu>
                    <MenuItem
                      icon={<MiniGalleryIcon />}
                      onClick={() => {
                        setOpen(null);
                        onGallery();
                      }}
                    >
                      Galeria
                    </MenuItem>
                    <MenuItem
                      icon={<MiniCameraIcon />}
                      onClick={() => {
                        setOpen(null);
                        onCamera();
                      }}
                    >
                      Câmera
                    </MenuItem>
                  </Menu>
                )}
              </div>

              <div className="relative">
                <SetupBtn
                  compact
                  stacked
                  label="Formas"
                  open={open === "formas"}
                  onClick={() => toggle("formas")}
                >
                  <FormasGalleryIcon />
                </SetupBtn>
                {open === "formas" && (
                <Menu
                  side="right"
                  scroll
                  minWidthClass="min-w-[min(16.5rem,92vw)] sm:min-w-[19rem]"
                >
                    {recentShapes.length > 0 && (
                      <>
                        <p className="px-2 pb-1 pt-1 text-[10px] font-bold text-[#555]">
                          Formas Usadas Recentemente
                        </p>
                        <ShapeIconGrid
                          ids={recentShapes}
                          onPick={pickShape}
                        />
                        <div className="my-1 border-t border-[#e5e5e5]" />
                      </>
                    )}
                    {WORD_SHAPE_GROUPS.map((g) => (
                      <div key={g.id}>
                        <p className="px-2 pb-1 pt-1 text-[10px] font-bold text-[#555]">
                          {g.label}
                        </p>
                        <ShapeIconGrid
                          ids={WORD_SHAPES.filter((s) => s.group === g.id).map(
                            (s) => s.id
                          )}
                          onPick={pickShape}
                        />
                        <div className="my-1 border-t border-[#e5e5e5]" />
                      </div>
                    ))}
                    <MenuItem
                      icon={<MiniTextBoxIcon />}
                      onClick={() => {
                        setOpen(null);
                        onTextBox("simple");
                      }}
                    >
                      Nova tela de desenho (caixa de texto)
                    </MenuItem>
                  </Menu>
                )}
              </div>
            </RibbonGroup>
            <RibbonDivider />
          </>
        )}

        {show.links && (
          <>
            <RibbonGroup label="Links">
              <div className="relative">
                <SetupBtn
                  compact
                  stacked
                  label="Links"
                  open={open === "link"}
                  onClick={() => toggle("link")}
                >
                  <LinkRibbonIcon />
                </SetupBtn>
                {open === "link" && (
                  <Menu>
                    <div className="space-y-1.5 px-2 py-1.5">
                      <p className="text-[10px] font-bold text-[#555]">
                        Endereço do link
                      </p>
                      <input
                        value={linkUrl}
                        onChange={(e) => setLinkUrl(e.target.value)}
                        className="h-8 w-full rounded border border-[#c5c5c5] px-2 text-xs"
                        inputMode="url"
                      />
                      <button
                        type="button"
                        className="w-full rounded bg-[#2b579a] py-1.5 text-xs font-bold text-white"
                        onClick={() => {
                          const url = linkUrl.trim();
                          if (!url) return;
                          setOpen(null);
                          onLink(url);
                        }}
                      >
                        Inserir
                      </button>
                    </div>
                  </Menu>
                )}
              </div>
            </RibbonGroup>
            <RibbonDivider />
          </>
        )}

        {show.cabrod && (
          <>
            <RibbonGroup label="Cab. e Rodapé">
              <div className="relative">
                <SetupBtn
                  compact
                  stacked
                  label="Cabeçalho"
                  open={open === "cabecalho"}
                  onClick={() => toggle("cabecalho")}
                >
                  <CabecalhoBtnIcon />
                </SetupBtn>
                {open === "cabecalho" && (
                  <Menu side="right" scroll minWidthClass="min-w-[min(16rem,92vw)] sm:min-w-[18rem]">
                    <p className="px-2 pb-1 pt-1 text-[10px] font-bold uppercase tracking-wide text-[#555]">
                      Em Branco
                    </p>
                    {WORD_HEADER_TEMPLATES.filter((t) => t.group === "Em Branco").map(
                      (t) => (
                        <ChromePreviewCard
                          key={t.id}
                          label={t.label}
                          html={t.html}
                          kind="header"
                          onPick={() => {
                            setOpen(null);
                            onApplyHeaderTemplate(t.html);
                          }}
                        />
                      )
                    )}
                    <p className="px-2 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wide text-[#555]">
                      Geral
                    </p>
                    {WORD_HEADER_TEMPLATES.filter((t) => t.group === "Geral").map(
                      (t) => (
                        <ChromePreviewCard
                          key={t.id}
                          label={t.label}
                          html={t.html}
                          kind="header"
                          onPick={() => {
                            setOpen(null);
                            onApplyHeaderTemplate(t.html);
                          }}
                        />
                      )
                    )}
                    <p className="px-2 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wide text-[#555]">
                      Animação
                    </p>
                    {WORD_HEADER_TEMPLATES.filter((t) => t.group === "Animação").map(
                      (t) => (
                        <ChromePreviewCard
                          key={t.id}
                          label={t.label}
                          html={t.html}
                          kind="header"
                          onPick={() => {
                            setOpen(null);
                            onApplyHeaderTemplate(t.html);
                          }}
                        />
                      )
                    )}
                    <div className="mt-1 border-t border-[#ddd] pt-1">
                      <MenuItem
                        icon={<MiniEditChromeIcon />}
                        onClick={() => {
                          setOpen(null);
                          onHeader(true);
                        }}
                      >
                        Editar cabeçalho
                      </MenuItem>
                      <MenuItem
                        icon={<MiniRemoveChromeIcon />}
                        onClick={() => {
                          setOpen(null);
                          onHeader(false);
                        }}
                      >
                        Remover cabeçalho
                      </MenuItem>
                    </div>
                  </Menu>
                )}
              </div>

              <div className="relative">
                <SetupBtn
                  compact
                  stacked
                  label="Rodapé"
                  open={open === "rodape"}
                  onClick={() => toggle("rodape")}
                >
                  <RodapeBtnIcon />
                </SetupBtn>
                {open === "rodape" && (
                  <Menu side="right" scroll minWidthClass="min-w-[min(16rem,92vw)] sm:min-w-[18rem]">
                    <p className="px-2 pb-1 pt-1 text-[10px] font-bold uppercase tracking-wide text-[#555]">
                      Em Branco
                    </p>
                    {WORD_FOOTER_TEMPLATES.filter((t) => t.group === "Em Branco").map(
                      (t) => (
                        <ChromePreviewCard
                          key={t.id}
                          label={t.label}
                          html={t.html}
                          kind="footer"
                          onPick={() => {
                            setOpen(null);
                            onApplyFooterTemplate(t.html);
                          }}
                        />
                      )
                    )}
                    <p className="px-2 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wide text-[#555]">
                      Geral
                    </p>
                    {WORD_FOOTER_TEMPLATES.filter((t) => t.group === "Geral").map(
                      (t) => (
                        <ChromePreviewCard
                          key={t.id}
                          label={t.label}
                          html={t.html}
                          kind="footer"
                          onPick={() => {
                            setOpen(null);
                            onApplyFooterTemplate(t.html);
                          }}
                        />
                      )
                    )}
                    <p className="px-2 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wide text-[#555]">
                      Animação
                    </p>
                    {WORD_FOOTER_TEMPLATES.filter((t) => t.group === "Animação").map(
                      (t) => (
                        <ChromePreviewCard
                          key={t.id}
                          label={t.label}
                          html={t.html}
                          kind="footer"
                          onPick={() => {
                            setOpen(null);
                            onApplyFooterTemplate(t.html);
                          }}
                        />
                      )
                    )}
                    <div className="mt-1 border-t border-[#ddd] pt-1">
                      <MenuItem
                        icon={<MiniEditChromeIcon />}
                        onClick={() => {
                          setOpen(null);
                          onFooter(true);
                        }}
                      >
                        Editar rodapé
                      </MenuItem>
                      <MenuItem
                        icon={<MiniRemoveChromeIcon />}
                        onClick={() => {
                          setOpen(null);
                          onFooter(false);
                        }}
                      >
                        Remover rodapé
                      </MenuItem>
                    </div>
                  </Menu>
                )}
              </div>

              <div className="relative">
                <SetupBtn
                  compact
                  stacked
                  label="Nº página"
                  open={open === "numpagina"}
                  onClick={() => toggle("numpagina")}
                >
                  <NumPaginaBtnIcon />
                </SetupBtn>
                {open === "numpagina" && (
                  <Menu>
                    <p className="px-2 pb-1 pt-0.5 text-[10px] font-bold text-[#555]">
                      Número de página
                    </p>
                    <MenuItem
                      icon={<MiniPageNumIcon label="1" />}
                      onClick={() => {
                        setOpen(null);
                        onPageNumber("n", "footer");
                      }}
                    >
                      1, 2, 3… (rodapé)
                    </MenuItem>
                    <MenuItem
                      icon={<MiniPageNumIcon label="P" />}
                      onClick={() => {
                        setOpen(null);
                        onPageNumber("page-n", "footer");
                      }}
                    >
                      Página 1 (rodapé)
                    </MenuItem>
                    <MenuItem
                      icon={<MiniPageNumIcon label="N" />}
                      onClick={() => {
                        setOpen(null);
                        onPageNumber("page-n-of-m", "footer");
                      }}
                    >
                      Página 1 de N (rodapé)
                    </MenuItem>
                    <MenuItem
                      icon={<MiniPageNumHeaderIcon />}
                      onClick={() => {
                        setOpen(null);
                        onPageNumber("n", "header");
                      }}
                    >
                      Nº no cabeçalho
                    </MenuItem>
                    <MenuItem
                      icon={<MiniCursorIcon />}
                      onClick={() => {
                        setOpen(null);
                        onPageNumber("page-n", "cursor");
                      }}
                    >
                      Inserir no cursor
                    </MenuItem>
                  </Menu>
                )}
              </div>
            </RibbonGroup>
            <RibbonDivider />
          </>
        )}

        {show.texto && (
          <RibbonGroup label="Texto">
            <div className="relative">
              <SetupBtn
                compact
                stacked
                label="Caixa de Texto"
                shortLabel="Caixa"
                open={open === "caixa"}
                onClick={() => toggle("caixa")}
              >
                <CaixaTextoBtnIcon />
              </SetupBtn>
              {open === "caixa" && (
                <Menu
                  side="right"
                  scroll
                  minWidthClass="min-w-[min(16.5rem,92vw)] sm:min-w-[19rem]"
                >
                  <p className="px-2 pb-1 pt-1 text-[10px] font-bold uppercase tracking-wide text-[#555]">
                    Inserido
                  </p>
                  <div className="grid grid-cols-2 gap-1.5 px-2 pb-2">
                    {WORD_TEXTBOX_TEMPLATES.map((t) => (
                      <TextBoxPreviewCard
                        key={t.id}
                        label={t.label}
                        boxStyle={t.previewBox}
                        innerHtml={t.previewInner}
                        onPick={() => {
                          setOpen(null);
                          onTextBox(t.id);
                        }}
                      />
                    ))}
                  </div>
                  <div className="border-t border-[#ddd] pt-1">
                    <MenuItem
                      icon={<MiniTextBoxIcon />}
                      onClick={() => {
                        setOpen(null);
                        onTextBox("simple");
                      }}
                    >
                      Desenhar caixa de texto
                    </MenuItem>
                  </div>
                </Menu>
              )}
            </div>

            <div className="relative">
              <SetupBtn
                compact
                stacked
                label="WordArt"
                open={open === "wordart"}
                onClick={() => toggle("wordart")}
              >
                <WordArtBtnIcon />
              </SetupBtn>
              {open === "wordart" && (
                <Menu>
                  <MenuItem
                    icon={<WordArtBtnIcon />}
                    onClick={() => {
                      setOpen(null);
                      onWordArt?.("fill");
                    }}
                  >
                    Preenchimento azul
                  </MenuItem>
                  <MenuItem
                    icon={<MiniWordArtOutlineIcon />}
                    onClick={() => {
                      setOpen(null);
                      onWordArt?.("outline");
                    }}
                  >
                    Contorno
                  </MenuItem>
                  <MenuItem
                    icon={<MiniWordArtGradientIcon />}
                    onClick={() => {
                      setOpen(null);
                      onWordArt?.("gradient");
                    }}
                  >
                    Gradiente
                  </MenuItem>
                </Menu>
              )}
            </div>

            <div className="relative">
              <SetupBtn
                compact
                stacked
                label="Letra Capitular"
                shortLabel="Capitular"
                open={open === "capitular"}
                onClick={() => toggle("capitular")}
              >
                <CapitularBtnIcon />
              </SetupBtn>
              {open === "capitular" && (
                <Menu>
                  <MenuItem
                    icon={<MiniDropCapIcon />}
                    onClick={() => {
                      setOpen(null);
                      onDropCap(true);
                    }}
                  >
                    Adicionar letra capitular
                  </MenuItem>
                  <MenuItem
                    icon={<MiniRemoveDropCapIcon />}
                    onClick={() => {
                      setOpen(null);
                      onDropCap(false);
                    }}
                  >
                    Remover letra capitular
                  </MenuItem>
                </Menu>
              )}
            </div>

            <div className="relative">
              <SetupBtn
                compact
                stacked
                label="Data e Hora"
                shortLabel="Data"
                open={false}
                onClick={() => {
                  setOpen(null);
                  onDateTime();
                }}
              >
                <DateTimeBtnIcon />
              </SetupBtn>
            </div>
          </RibbonGroup>
        )}

        {!show.paginas &&
          !show.tabelas &&
          !show.ilustracoes &&
          !show.links &&
          !show.cabrod &&
          !show.texto && (
            <p className="px-2 py-3 text-[11px] text-[#666]">
              Nenhuma ferramenta encontrada.
            </p>
          )}
          </div>
          <p className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-[#f3f3f3] to-transparent sm:hidden" aria-hidden />
        </div>
      </div>
    </RibbonBar>
  );
}

function ImagensMiniIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden>
      <rect x="4" y="6" width="20" height="16" fill="#fff" stroke="#2b579a" strokeWidth="1.4" />
      <circle cx="10" cy="12" r="2" fill="#5b9bd5" />
      <path d="M6 19l5-5 4 4 3-3 4 4" fill="none" stroke="#2b579a" strokeWidth="1.3" />
    </svg>
  );
}

function FormasGalleryIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden>
      <rect x="3" y="14" width="10" height="8" fill="#deebf7" stroke="#2b579a" />
      <circle cx="20" cy="10" r="5" fill="#deebf7" stroke="#2b579a" />
      <path d="M12 4l4 7H8z" fill="#5b9bd5" stroke="#2b579a" />
    </svg>
  );
}

function ShapeIconGrid({
  ids,
  onPick,
}: {
  ids: WordShapeId[];
  onPick: (id: WordShapeId) => void;
}) {
  return (
    <div className="grid grid-cols-6 gap-0.5 px-2 pb-1.5 sm:grid-cols-7">
      {ids.map((id) => {
        const def = getWordShape(id);
        if (!def) return null;
        return (
          <button
            key={id}
            type="button"
            title={def.label}
            onPointerDown={keepWordFocus}
            onMouseDown={keepWordFocus}
            onClick={() => onPick(id)}
            className="flex h-8 w-8 items-center justify-center rounded border border-transparent hover:border-[#2b579a] hover:bg-[#eef3fa]"
            dangerouslySetInnerHTML={{
              __html: wordShapeSvgMarkup(def, 22),
            }}
          />
        );
      })}
    </div>
  );
}

function PaginasIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden>
      <rect x="5" y="3" width="12" height="16" fill="#fff" stroke="#2b579a" strokeWidth="1.3" />
      <rect x="10" y="7" width="12" height="16" fill="#deebf7" stroke="#2b579a" strokeWidth="1.3" />
    </svg>
  );
}

function TabelaIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden>
      <rect x="4" y="5" width="20" height="18" fill="#deebf7" stroke="#2b579a" />
      <path d="M4 12h20M4 19h20M11 5v18M18 5v18" stroke="#2b579a" />
    </svg>
  );
}

function CabecalhoBtnIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden>
      <rect x="5" y="3" width="18" height="22" fill="#fff" stroke="#2b579a" />
      <rect x="5" y="3" width="18" height="6" fill="#f4b183" opacity="0.9" />
    </svg>
  );
}

function RodapeBtnIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden>
      <rect x="5" y="3" width="18" height="22" fill="#fff" stroke="#2b579a" />
      <rect x="5" y="19" width="18" height="6" fill="#f4b183" opacity="0.9" />
    </svg>
  );
}

function NumPaginaBtnIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden>
      <rect x="6" y="3" width="16" height="22" fill="#fff" stroke="#2b579a" />
      <text
        x="14"
        y="22"
        textAnchor="middle"
        fontSize="10"
        fontFamily="Calibri,sans-serif"
        fontWeight="700"
        fill="#2b579a"
      >
        #
      </text>
    </svg>
  );
}

function ChromePreviewCard({
  label,
  html,
  kind,
  onPick,
}: {
  label: string;
  html: string;
  kind: "header" | "footer";
  onPick: () => void;
}) {
  return (
    <button
      type="button"
      title={label}
      onPointerDown={keepWordFocus}
      onMouseDown={keepWordFocus}
      onClick={onPick}
      className="mx-2 mb-2 block w-[calc(100%-1rem)] rounded border border-[#ccc] bg-[#f3f3f3] p-1.5 text-left hover:border-[#2b579a] hover:bg-[#eef3fa]"
    >
      <span className="mb-1 block text-[10px] font-semibold text-[#444]">
        {label}
      </span>
      <span
        className="block overflow-hidden rounded border border-[#ddd] bg-white px-2 py-1.5 shadow-sm"
        style={{
          minHeight: kind === "header" ? "2.4rem" : "2.1rem",
          fontSize: "10px",
          color: "#333",
          lineHeight: 1.25,
        }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </button>
  );
}

function TextBoxPreviewCard({
  label,
  boxStyle,
  innerHtml,
  onPick,
}: {
  label: string;
  boxStyle: CSSProperties;
  innerHtml?: string;
  onPick: () => void;
}) {
  return (
    <button
      type="button"
      title={label}
      onPointerDown={keepWordFocus}
      onMouseDown={keepWordFocus}
      onClick={onPick}
      className="rounded border border-[#ccc] bg-[#f3f3f3] p-1 text-left hover:border-[#2b579a] hover:bg-[#eef3fa]"
    >
      <span className="relative mb-1 block h-[4.6rem] overflow-hidden rounded border border-[#ddd] bg-white shadow-sm">
        <span style={boxStyle}>
          {innerHtml ? (
            <span
              className="block h-full w-full"
              dangerouslySetInnerHTML={{ __html: innerHtml }}
            />
          ) : null}
        </span>
      </span>
      <span className="block px-0.5 text-[9px] font-semibold leading-tight text-[#444]">
        {label}
      </span>
    </button>
  );
}

function CaixaTextoBtnIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden>
      <rect x="4" y="6" width="20" height="16" fill="#fff" stroke="#2b579a" strokeWidth="1.5" />
      <text x="9" y="18" fontSize="12" fontFamily="Calibri,sans-serif" fontWeight="700" fill="#2b579a">
        A
      </text>
    </svg>
  );
}

function WordArtBtnIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden>
      <text
        x="5"
        y="22"
        fontSize="20"
        fontFamily="Impact,Arial Black,sans-serif"
        fontWeight="700"
        fill="#5b9bd5"
        stroke="#2b579a"
        strokeWidth="0.6"
        transform="rotate(-12 14 16)"
      >
        A
      </text>
    </svg>
  );
}

function CapitularBtnIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden>
      <text x="3" y="22" fontSize="18" fontFamily="Georgia,serif" fontWeight="700" fill="#555">
        A
      </text>
      <path d="M14 8h11M14 12h10M14 16h9M14 20h8" stroke="#999" strokeWidth="1.2" />
    </svg>
  );
}

function DateTimeBtnIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden>
      <rect x="3" y="6" width="12" height="12" rx="1" fill="#fff" stroke="#2b579a" />
      <path d="M3 10h12" stroke="#2b579a" />
      <circle cx="20" cy="18" r="6" fill="#deebf7" stroke="#2b579a" />
      <path d="M20 15v3.5l2.5 1.5" fill="none" stroke="#2b579a" strokeWidth="1.2" />
    </svg>
  );
}

function MiniBlankPageIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <rect x="3" y="1" width="10" height="14" fill="#fff" stroke="#2b579a" />
    </svg>
  );
}

function MiniPageBreakIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <path d="M2 4h12M2 12h12" stroke="#2b579a" strokeWidth="1.2" />
      <path d="M3 8h10" stroke="#999" strokeDasharray="2 1" />
    </svg>
  );
}

function MiniInsertTableIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <rect x="1" y="2" width="14" height="12" fill="#deebf7" stroke="#2b579a" />
      <path d="M1 6h14M1 10h14M6 2v12M11 2v12" stroke="#2b579a" />
    </svg>
  );
}

function MiniDrawTableIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <rect x="2" y="3" width="9" height="7" fill="none" stroke="#2b579a" strokeDasharray="2 1" />
      <path d="M9 12l4-4 1.5 1.5-4 4H9v-1.5z" fill="#5b9bd5" stroke="#2b579a" strokeWidth="0.8" />
    </svg>
  );
}

function MiniQuickTableIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <rect x="2" y="3" width="12" height="10" fill="#fff" stroke="#2b579a" />
      <path d="M2 8h12M8 3v10" stroke="#2b579a" />
    </svg>
  );
}

function MiniGalleryIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <rect x="1" y="3" width="14" height="10" fill="#fff" stroke="#2b579a" />
      <circle cx="5" cy="7" r="1.2" fill="#5b9bd5" />
      <path d="M2 12l3-3 2 2 2-2 4 3" fill="none" stroke="#2b579a" />
    </svg>
  );
}

function MiniCameraIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <rect x="2" y="5" width="12" height="8" rx="1" fill="#deebf7" stroke="#2b579a" />
      <path d="M5 5l1.5-2h3L11 5" fill="#fff" stroke="#2b579a" />
      <circle cx="8" cy="9" r="2" fill="#fff" stroke="#2b579a" />
    </svg>
  );
}

function MiniTextBoxIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <rect x="2" y="3" width="12" height="10" fill="#fff" stroke="#2b579a" />
      <text x="5" y="11" fontSize="8" fontWeight="700" fill="#2b579a">
        A
      </text>
    </svg>
  );
}

function MiniEditChromeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <rect x="3" y="2" width="10" height="12" fill="#fff" stroke="#2b579a" />
      <path d="M5 6h6M5 9h5" stroke="#5b9bd5" />
    </svg>
  );
}

function MiniRemoveChromeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <rect x="3" y="2" width="10" height="12" fill="#fff" stroke="#999" />
      <path d="M4 4l8 8M12 4L4 12" stroke="#c00" strokeWidth="1.3" />
    </svg>
  );
}

function MiniPageNumIcon({ label }: { label: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <rect x="3" y="2" width="10" height="12" fill="#fff" stroke="#2b579a" />
      <text x="5.5" y="11" fontSize="7" fontWeight="700" fill="#2b579a">
        {label}
      </text>
    </svg>
  );
}

function MiniPageNumHeaderIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <rect x="3" y="2" width="10" height="12" fill="#fff" stroke="#2b579a" />
      <rect x="3" y="2" width="10" height="4" fill="#deebf7" />
      <text x="6" y="5.2" fontSize="5" fontWeight="700" fill="#2b579a">
        1
      </text>
    </svg>
  );
}

function MiniCursorIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <path d="M4 2v12l3-3h5z" fill="#deebf7" stroke="#2b579a" />
    </svg>
  );
}

function MiniDropCapIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <text x="1" y="13" fontSize="12" fontFamily="Georgia,serif" fontWeight="700" fill="#2b579a">
        A
      </text>
      <path d="M8 4h7M8 7h6M8 10h5" stroke="#999" />
    </svg>
  );
}

function MiniRemoveDropCapIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <text x="1" y="13" fontSize="11" fontFamily="Georgia,serif" fill="#999">
        A
      </text>
      <path d="M3 3l10 10" stroke="#c00" strokeWidth="1.4" />
    </svg>
  );
}

function MiniWordArtOutlineIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <text
        x="3"
        y="13"
        fontSize="12"
        fontWeight="700"
        fill="none"
        stroke="#2b579a"
        strokeWidth="0.8"
      >
        A
      </text>
    </svg>
  );
}

function MiniWordArtGradientIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <defs>
        <linearGradient id="wa-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5b9bd5" />
          <stop offset="100%" stopColor="#2b579a" />
        </linearGradient>
      </defs>
      <text x="3" y="13" fontSize="12" fontWeight="700" fill="url(#wa-grad)">
        A
      </text>
    </svg>
  );
}

function LinkRibbonIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden>
      <path
        d="M11 17l-2 2a3.5 3.5 0 01-5-5l2.5-2.5a3.5 3.5 0 015 0"
        fill="none"
        stroke="#2b579a"
        strokeWidth="1.5"
      />
      <path
        d="M17 11l2-2a3.5 3.5 0 015 5L21.5 16.5a3.5 3.5 0 01-5 0"
        fill="none"
        stroke="#2b579a"
        strokeWidth="1.5"
      />
      <path d="M11 17l6-6" stroke="#5b9bd5" strokeWidth="1.5" />
    </svg>
  );
}
