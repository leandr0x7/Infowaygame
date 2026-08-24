"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Menu,
  MenuItem,
  RibbonBar,
  RibbonDivider,
  RibbonGroup,
  RibbonHScrollBar,
  SetupBtn,
  keepWordFocus,
  useRibbonMenu,
} from "@/components/word-online/WordRibbonChrome";
import { WordManageSourcesDialog } from "@/components/word-online/WordManageSourcesDialog";
import {
  readWordBibSources,
  readWordBibStyle,
  writeWordBibSources,
  writeWordBibStyle,
  type WordBibSource,
  type WordCitationStyle,
} from "@/lib/simulator/word-references";

type MenuId =
  | "addText"
  | "footnoteMore"
  | "cite"
  | "style"
  | "bib"
  | "provider"
  | "captionMore";

interface WordReferencesRibbonProps {
  onInsertToc: () => void;
  onUpdateToc: () => void;
  onMarkHeading: (level: "h1" | "h2" | "h3") => void;
  onInsertFootnote: () => void;
  onInsertEndnote: () => void;
  onNextFootnote: () => void;
  onShowFootnotes: () => void;
  onInsertCitation: (source: WordBibSource, style: WordCitationStyle) => void;
  onInsertBibliography: (
    sources: WordBibSource[],
    style: WordCitationStyle
  ) => void;
  onInsertCaption: (kind: "figura" | "tabela") => void;
  onInsertFiguresIndex: () => void;
  onDeleteCaption: () => void;
  focusTool?: string | null;
  onFocusToolConsumed?: () => void;
}

export function WordReferencesRibbon({
  onInsertToc,
  onUpdateToc,
  onMarkHeading,
  onInsertFootnote,
  onInsertEndnote,
  onNextFootnote,
  onShowFootnotes,
  onInsertCitation,
  onInsertBibliography,
  onInsertCaption,
  onInsertFiguresIndex,
  onDeleteCaption,
  focusTool = null,
  onFocusToolConsumed,
}: WordReferencesRibbonProps) {
  const { open, setOpen, box } = useRibbonMenu<MenuId>();
  const [style, setStyle] = useState<WordCitationStyle>("APA");
  const [sources, setSources] = useState<WordBibSource[]>([]);
  const [manageOpen, setManageOpen] = useState(false);
  const toolsScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setStyle(readWordBibStyle());
    setSources(readWordBibSources());
  }, []);

  useEffect(() => {
    if (!focusTool) return;
    const map: Record<string, MenuId | "manage"> = {
      sumario: "addText",
      citacao: "cite",
      estilo: "style",
      bibliografia: "bib",
      fontes: "manage",
      legenda: "captionMore",
    };
    const target = map[focusTool];
    if (target === "manage") {
      setManageOpen(true);
    } else if (target) {
      setOpen(target);
      requestAnimationFrame(() => {
        toolsScrollRef.current
          ?.querySelector(`[data-ref-tool="${focusTool}"]`)
          ?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
      });
    }
    onFocusToolConsumed?.();
  }, [focusTool, onFocusToolConsumed, setOpen]);

  function pickStyle(next: WordCitationStyle) {
    setStyle(next);
    writeWordBibStyle(next);
    setOpen(null);
  }

  function saveSources(list: WordBibSource[]) {
    setSources(list);
    writeWordBibSources(list);
  }

  return (
    <>
      <RibbonBar boxRef={box}>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="relative min-w-0">
            <div
              ref={toolsScrollRef}
              className="flex min-w-0 items-stretch gap-0.5 overflow-x-auto overflow-y-hidden overscroll-x-contain pb-0.5 touch-pan-x [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              <RibbonGroup label="Sumário">
                <div className="relative snap-start" data-ref-tool="sumario">
                  <SetupBtn
                    compact
                    stacked
                    label="Adicionar Texto"
                    shortLabel="Texto"
                    open={open === "addText"}
                    onClick={() =>
                      setOpen(open === "addText" ? null : "addText")
                    }
                  >
                    <AddTextIcon />
                  </SetupBtn>
                  {open === "addText" && (
                    <Menu>
                      <MenuItem
                        onClick={() => {
                          setOpen(null);
                          onInsertToc();
                        }}
                      >
                        Inserir sumário
                      </MenuItem>
                      <div className="my-1 border-t border-[#ddd]" />
                      <p className="px-2 py-1 text-[10px] font-bold text-[#555]">
                        Adicionar ao sumário
                      </p>
                      <MenuItem
                        onClick={() => {
                          setOpen(null);
                          onMarkHeading("h1");
                        }}
                      >
                        Como Título 1
                      </MenuItem>
                      <MenuItem
                        onClick={() => {
                          setOpen(null);
                          onMarkHeading("h2");
                        }}
                      >
                        Como Título 2
                      </MenuItem>
                      <MenuItem
                        onClick={() => {
                          setOpen(null);
                          onMarkHeading("h3");
                        }}
                      >
                        Como Subtítulo
                      </MenuItem>
                    </Menu>
                  )}
                </div>
                <IconBtn
                  label="Atualizar Sumário"
                  shortLabel="Atualizar"
                  title="Atualizar sumário"
                  onClick={onUpdateToc}
                >
                  <UpdateTocIcon />
                </IconBtn>
              </RibbonGroup>

              <RibbonDivider />

              <RibbonGroup label="Notas de Rodapé">
                <IconBtn
                  label="Inserir Nota de Rodapé"
                  shortLabel="Nota"
                  title="Inserir nota de rodapé"
                  wide
                  onClick={onInsertFootnote}
                >
                  <FootnoteIcon />
                </IconBtn>
                <div className="relative flex flex-col justify-center gap-0.5">
                  <MiniIconBtn
                    title="Inserir nota de fim"
                    onClick={onInsertEndnote}
                  >
                    <EndnoteIcon />
                  </MiniIconBtn>
                  <div className="relative">
                    <MiniIconBtn
                      title="Próxima nota"
                      chevron
                      onClick={() =>
                        setOpen(
                          open === "footnoteMore" ? null : "footnoteMore"
                        )
                      }
                    >
                      <NextNoteIcon />
                    </MiniIconBtn>
                    {open === "footnoteMore" && (
                      <Menu>
                        <MenuItem
                          onClick={() => {
                            setOpen(null);
                            onNextFootnote();
                          }}
                        >
                          Próxima nota de rodapé
                        </MenuItem>
                        <MenuItem
                          onClick={() => {
                            setOpen(null);
                            onShowFootnotes();
                          }}
                        >
                          Mostrar notas
                        </MenuItem>
                      </Menu>
                    )}
                  </div>
                  <MiniIconBtn
                    title="Mostrar notas"
                    onClick={onShowFootnotes}
                  >
                    <NotesListIcon />
                  </MiniIconBtn>
                </div>
              </RibbonGroup>

              <RibbonDivider />

              <RibbonGroup label="Citações e Bibliografia">
                <div className="relative snap-start" data-ref-tool="citacao">
                  <SetupBtn
                    compact
                    stacked
                    label="Inserir Citação"
                    shortLabel="Citação"
                    open={open === "cite"}
                    onClick={() => setOpen(open === "cite" ? null : "cite")}
                  >
                    <CiteIcon />
                  </SetupBtn>
                  {open === "cite" && (
                    <Menu scroll minWidthClass="min-w-[min(14rem,92vw)]">
                      {sources.length === 0 ? (
                        <MenuItem
                          onClick={() => {
                            setOpen(null);
                            setManageOpen(true);
                          }}
                        >
                          Adicionar nova fonte…
                        </MenuItem>
                      ) : (
                        <>
                          {sources.map((s) => (
                            <MenuItem
                              key={s.id}
                              onClick={() => {
                                setOpen(null);
                                onInsertCitation(s, style);
                              }}
                            >
                              {s.author} — {s.title} ({s.year})
                            </MenuItem>
                          ))}
                          <div className="my-1 border-t border-[#ddd]" />
                          <MenuItem
                            onClick={() => {
                              setOpen(null);
                              setManageOpen(true);
                            }}
                          >
                            Adicionar nova fonte…
                          </MenuItem>
                        </>
                      )}
                    </Menu>
                  )}
                </div>

                <div className="flex min-w-0 flex-col justify-center gap-0.5">
                  <button
                    type="button"
                    data-ref-tool="fontes"
                    onPointerDown={keepWordFocus}
                    onMouseDown={keepWordFocus}
                    onClick={() => setManageOpen(true)}
                    className="flex h-7 items-center gap-1 rounded-md px-1.5 text-left text-[10px] font-semibold text-[#333] hover:bg-[#e6e6e6]"
                  >
                    <ManageSourcesIcon />
                    <span className="max-w-[7rem] truncate sm:max-w-[9rem]">
                      Gerenciar Fontes Bibliográficas
                    </span>
                  </button>

                  <div className="relative" data-ref-tool="estilo">
                    <button
                      type="button"
                      onPointerDown={keepWordFocus}
                      onMouseDown={keepWordFocus}
                      onClick={() =>
                        setOpen(open === "style" ? null : "style")
                      }
                      className={`flex h-7 items-center gap-1 rounded-md px-1.5 text-left text-[10px] font-semibold text-[#333] hover:bg-[#e6e6e6] ${
                        open === "style" ? "bg-[#c5d3e8]" : ""
                      }`}
                    >
                      <StyleIcon />
                      <span>Estilo:</span>
                      <span className="min-w-[2.5rem] rounded border border-[#c5c5c5] bg-white px-1 py-0.5 text-[#2b579a]">
                        {style}
                      </span>
                    </button>
                    {open === "style" && (
                      <Menu>
                        {(["APA", "ABNT", "MLA"] as WordCitationStyle[]).map(
                          (id) => (
                            <MenuItem
                              key={id}
                              active={style === id}
                              onClick={() => pickStyle(id)}
                            >
                              {id}
                            </MenuItem>
                          )
                        )}
                      </Menu>
                    )}
                  </div>

                  <div className="relative" data-ref-tool="bibliografia">
                    <button
                      type="button"
                      onPointerDown={keepWordFocus}
                      onMouseDown={keepWordFocus}
                      onClick={() => setOpen(open === "bib" ? null : "bib")}
                      className={`flex h-7 items-center gap-1 rounded-md px-1.5 text-left text-[10px] font-semibold text-[#333] hover:bg-[#e6e6e6] ${
                        open === "bib" ? "bg-[#c5d3e8]" : ""
                      }`}
                    >
                      <BibIcon />
                      <span>Bibliografia</span>
                    </button>
                    {open === "bib" && (
                      <Menu>
                        <MenuItem
                          onClick={() => {
                            setOpen(null);
                            onInsertBibliography(sources, style);
                          }}
                        >
                          Inserir bibliografia
                        </MenuItem>
                        <MenuItem
                          onClick={() => {
                            setOpen(null);
                            onInsertBibliography(sources, style);
                          }}
                        >
                          Atualizar bibliografia
                        </MenuItem>
                      </Menu>
                    )}
                  </div>
                </div>

                <div className="relative">
                  <SetupBtn
                    compact
                    stacked
                    label="Alterar Provedor"
                    shortLabel="Provedor"
                    open={open === "provider"}
                    onClick={() =>
                      setOpen(open === "provider" ? null : "provider")
                    }
                  >
                    <ProviderIcon />
                  </SetupBtn>
                  {open === "provider" && (
                    <Menu side="right">
                      <MenuItem active onClick={() => setOpen(null)}>
                        Local (InfoPlay)
                      </MenuItem>
                      <p className="px-2 py-1.5 text-[10px] leading-snug text-[#666]">
                        Fontes ficam neste navegador.
                      </p>
                    </Menu>
                  )}
                </div>
              </RibbonGroup>

              <RibbonDivider />

              <RibbonGroup label="Legendas">
                <IconBtn
                  label="Inserir Legenda"
                  shortLabel="Legenda"
                  title="Inserir legenda"
                  wide
                  dataTool="legenda"
                  onClick={() => onInsertCaption("figura")}
                >
                  <CaptionIcon />
                </IconBtn>
                <div className="relative flex flex-col justify-center gap-0.5">
                  <MiniIconBtn
                    title="Índice de ilustrações"
                    onClick={onInsertFiguresIndex}
                  >
                    <FiguresIndexIcon />
                  </MiniIconBtn>
                  <div className="relative">
                    <MiniIconBtn
                      title="Mais legendas"
                      chevron
                      onClick={() =>
                        setOpen(
                          open === "captionMore" ? null : "captionMore"
                        )
                      }
                    >
                      <CrossRefIcon />
                    </MiniIconBtn>
                    {open === "captionMore" && (
                      <Menu side="right">
                        <MenuItem
                          onClick={() => {
                            setOpen(null);
                            onInsertCaption("figura");
                          }}
                        >
                          Legenda de figura
                        </MenuItem>
                        <MenuItem
                          onClick={() => {
                            setOpen(null);
                            onInsertCaption("tabela");
                          }}
                        >
                          Legenda de tabela
                        </MenuItem>
                        <MenuItem
                          onClick={() => {
                            setOpen(null);
                            onInsertFiguresIndex();
                          }}
                        >
                          Inserir índice de ilustrações
                        </MenuItem>
                      </Menu>
                    )}
                  </div>
                  <MiniIconBtn
                    title="Excluir legenda"
                    onClick={onDeleteCaption}
                  >
                    <DeleteCaptionIcon />
                  </MiniIconBtn>
                </div>
              </RibbonGroup>
            </div>

            <RibbonHScrollBar scrollRef={toolsScrollRef} />
          </div>
        </div>
      </RibbonBar>

      {manageOpen ? (
        <WordManageSourcesDialog
          sources={sources}
          onSave={saveSources}
          onClose={() => setManageOpen(false)}
        />
      ) : null}
    </>
  );
}

function IconBtn({
  label,
  shortLabel,
  title,
  onClick,
  children,
  wide,
  dataTool,
}: {
  label: string;
  shortLabel?: string;
  title?: string;
  onClick: () => void;
  children: ReactNode;
  wide?: boolean;
  dataTool?: string;
}) {
  return (
    <button
      type="button"
      title={title ?? label}
      data-ref-tool={dataTool}
      onPointerDown={keepWordFocus}
      onMouseDown={keepWordFocus}
      onClick={onClick}
      className={`flex h-full flex-col items-center justify-center gap-0.5 rounded-md px-1 py-0.5 text-[#2b579a] hover:bg-[#e6e6e6] ${
        wide ? "min-w-[3.6rem] max-w-[5.2rem] sm:min-w-[4.2rem]" : "min-w-[3.2rem] max-w-[4.6rem]"
      }`}
    >
      {children}
      <span className="max-w-[4.8rem] text-center text-[9px] font-semibold leading-tight text-[#333] sm:text-[10px]">
        {shortLabel ? (
          <>
            <span className="sm:hidden">{shortLabel}</span>
            <span className="hidden sm:inline">{label}</span>
          </>
        ) : (
          label
        )}
      </span>
    </button>
  );
}

function MiniIconBtn({
  title,
  onClick,
  children,
  chevron,
}: {
  title: string;
  onClick: () => void;
  children: ReactNode;
  chevron?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      onPointerDown={keepWordFocus}
      onMouseDown={keepWordFocus}
      onClick={onClick}
      className="flex h-6 w-7 items-center justify-center rounded text-[#2b579a] hover:bg-[#e6e6e6]"
    >
      {children}
      {chevron ? (
        <span className="ml-px text-[8px] leading-none text-[#555]">▾</span>
      ) : null}
    </button>
  );
}

function AddTextIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden>
      <rect x="4" y="3" width="14" height="18" fill="#fff" stroke="#2b579a" strokeWidth="1.3" />
      <path d="M7 8h8M7 12h6M7 16h7" stroke="#2b579a" strokeWidth="1.2" />
      <circle cx="19" cy="19" r="5" fill="#2e7d32" />
      <path d="M19 16.5v5M16.5 19h5" stroke="#fff" strokeWidth="1.4" />
    </svg>
  );
}

function UpdateTocIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden>
      <rect x="4" y="3" width="14" height="18" fill="#fff" stroke="#2b579a" strokeWidth="1.3" />
      <path d="M7 8h8M7 12h6M7 16h7" stroke="#2b579a" strokeWidth="1.2" />
      <circle cx="19" cy="19" r="5" fill="#c62828" />
      <path d="M19 16.2v4M19 21.3h.01" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function FootnoteIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <text x="3" y="18" fontSize="14" fontFamily="Georgia,serif" fill="#2b579a">
        ab
      </text>
      <text x="18" y="12" fontSize="11" fill="#2b579a">
        ¹
      </text>
    </svg>
  );
}

function EndnoteIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <rect x="2" y="1" width="10" height="13" fill="#fff" stroke="#2b579a" strokeWidth="1" />
      <circle cx="12" cy="12" r="3.2" fill="#5b9bd5" />
      <text x="10.6" y="13.4" fontSize="6" fill="#fff" fontWeight="700">
        i
      </text>
    </svg>
  );
}

function NextNoteIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <text x="1" y="11" fontSize="8" fill="#2b579a">
        ab¹
      </text>
      <path d="M10 5h4l-2 2.5L14 10H10" fill="none" stroke="#5b9bd5" strokeWidth="1.2" />
    </svg>
  );
}

function NotesListIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <path d="M3 3h10M3 7h10M3 11h7" stroke="#2b579a" strokeWidth="1.2" />
      <circle cx="13" cy="12" r="2" fill="#5b9bd5" />
    </svg>
  );
}

function CiteIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <rect x="4" y="4" width="14" height="16" fill="#fff" stroke="#2b579a" strokeWidth="1.3" />
      <path d="M8 9h6M8 13h5" stroke="#2b579a" strokeWidth="1.2" />
      <path d="M16 16l3 2 5-7" fill="none" stroke="#2e7d32" strokeWidth="1.8" />
    </svg>
  );
}

function ManageSourcesIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden className="shrink-0">
      <rect x="1" y="2" width="12" height="10" fill="#fff" stroke="#2b579a" strokeWidth="1" />
      <path d="M1 5h12M5 2v10" stroke="#2b579a" strokeWidth="1" />
    </svg>
  );
}

function StyleIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden className="shrink-0">
      <path d="M3 11V4h3.5a2 2 0 010 4H5" fill="none" stroke="#2b579a" strokeWidth="1.2" />
      <path d="M9 3c1.5 1 2 2.5 2 4s-.5 3-2 4" fill="none" stroke="#5b9bd5" strokeWidth="1.2" />
    </svg>
  );
}

function BibIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden className="shrink-0">
      <path d="M2 3h4v9H3a1 1 0 01-1-1V3zM8 3h4v8a1 1 0 01-1 1H8V3z" fill="#fff" stroke="#2b579a" strokeWidth="1" />
      <path d="M9 6h4" stroke="#5b9bd5" strokeWidth="1.2" />
    </svg>
  );
}

function ProviderIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden>
      <path
        d="M5 13h16M7 10l-3 3 3 3M19 10l3 3-3 3"
        fill="none"
        stroke="#5b9bd5"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CaptionIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <rect x="4" y="3" width="16" height="14" fill="#e8f0fa" stroke="#2b579a" strokeWidth="1.3" />
      <path d="M7 13l3-3 2 2 3-4 3 5H7z" fill="#5b9bd5" opacity="0.7" />
      <path d="M5 20h14M5 23h10" stroke="#2b579a" strokeWidth="1.2" />
    </svg>
  );
}

function FiguresIndexIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <path d="M3 3h10M3 7h10M3 11h6" stroke="#2b579a" strokeWidth="1.2" />
    </svg>
  );
}

function CrossRefIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <rect x="2" y="2" width="8" height="10" fill="#fff" stroke="#2b579a" strokeWidth="1" />
      <path d="M8 6h5v5" fill="none" stroke="#5b9bd5" strokeWidth="1.2" />
    </svg>
  );
}

function DeleteCaptionIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <rect x="2" y="2" width="8" height="10" fill="#fff" stroke="#2b579a" strokeWidth="1" />
      <circle cx="12" cy="12" r="3.2" fill="#c62828" />
      <path d="M10.5 12h3" stroke="#fff" strokeWidth="1.3" />
    </svg>
  );
}
