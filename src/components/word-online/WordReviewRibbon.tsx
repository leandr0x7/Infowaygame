"use client";

import { useEffect, useRef, type ReactNode } from "react";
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
import type {
  WordA11yIssue,
  WordCountStats,
  WordDocLanguage,
  WordMarkupMode,
} from "@/lib/simulator/word-review";

type MenuId =
  | "a11y"
  | "lang"
  | "comments"
  | "markup"
  | "track"
  | "compare"
  | "protect"
  | "ink";

interface WordReviewRibbonProps {
  language: WordDocLanguage;
  markupMode: WordMarkupMode;
  trackOn: boolean;
  protectedDoc: boolean;
  inkHidden: boolean;
  speaking: boolean;
  onSpellcheck: () => void;
  onThesaurus: () => void;
  onWordCount: () => void;
  onReadAloud: () => void;
  onStopSpeech: () => void;
  onAccessibility: () => void;
  onLanguage: (lang: WordDocLanguage) => void;
  onNewComment: () => void;
  onToggleComments: (show: boolean) => void;
  onMarkupMode: (mode: WordMarkupMode) => void;
  onToggleTrack: () => void;
  onInsertTrackSample: () => void;
  onCompare: () => void;
  onToggleProtect: () => void;
  onToggleInk: () => void;
  onEnsureInk: () => void;
  focusTool?: string | null;
  onFocusToolConsumed?: () => void;
}

export function WordReviewRibbon({
  language,
  markupMode,
  trackOn,
  protectedDoc,
  inkHidden,
  speaking,
  onSpellcheck,
  onThesaurus,
  onWordCount,
  onReadAloud,
  onStopSpeech,
  onAccessibility,
  onLanguage,
  onNewComment,
  onToggleComments,
  onMarkupMode,
  onToggleTrack,
  onInsertTrackSample,
  onCompare,
  onToggleProtect,
  onToggleInk,
  onEnsureInk,
  focusTool = null,
  onFocusToolConsumed,
}: WordReviewRibbonProps) {
  const { open, setOpen, box } = useRibbonMenu<MenuId>();
  const toolsScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!focusTool) return;
    const map: Record<string, MenuId | "run"> = {
      ortografia: "run",
      sinonimos: "run",
      contagem: "run",
      falar: "run",
      acessibilidade: "a11y",
      idioma: "lang",
      comentarios: "comments",
      marcacao: "markup",
      controle: "track",
      comparar: "compare",
      proteger: "protect",
      tinta: "ink",
    };
    const target = map[focusTool];
    if (target && target !== "run") {
      setOpen(target);
      requestAnimationFrame(() => {
        toolsScrollRef.current
          ?.querySelector(`[data-review-tool="${focusTool}"]`)
          ?.scrollIntoView({
            inline: "center",
            block: "nearest",
            behavior: "smooth",
          });
      });
    } else if (focusTool === "ortografia") onSpellcheck();
    else if (focusTool === "sinonimos") onThesaurus();
    else if (focusTool === "contagem") onWordCount();
    else if (focusTool === "falar") onReadAloud();
    onFocusToolConsumed?.();
  }, [
    focusTool,
    onFocusToolConsumed,
    onReadAloud,
    onSpellcheck,
    onThesaurus,
    onWordCount,
    setOpen,
  ]);

  return (
    <RibbonBar boxRef={box}>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="relative min-w-0">
          <div
            ref={toolsScrollRef}
            className="flex min-w-0 items-stretch gap-0.5 overflow-x-auto overflow-y-hidden overscroll-x-contain pb-0.5 touch-pan-x [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <RibbonGroup label="Revisão de Texto">
              <IconBtn
                dataTool="ortografia"
                label="Ortografia e Gramática"
                shortLabel="Ortografia"
                wide
                onClick={onSpellcheck}
              >
                <SpellIcon />
              </IconBtn>
              <div className="flex flex-col justify-center gap-0.5">
                <RowBtn
                  dataTool="sinonimos"
                  label="Dicionário de Sinônimos"
                  onClick={onThesaurus}
                >
                  <ThesaurusIcon />
                </RowBtn>
                <RowBtn
                  dataTool="contagem"
                  label="Contagem de Palavras"
                  onClick={onWordCount}
                >
                  <WordCountIcon />
                </RowBtn>
              </div>
            </RibbonGroup>

            <RibbonDivider />

            <RibbonGroup label="Fala">
              <IconBtn
                dataTool="falar"
                label={speaking ? "Parar Leitura" : "Ler em Voz Alta"}
                shortLabel={speaking ? "Parar" : "Ler"}
                wide
                onClick={speaking ? onStopSpeech : onReadAloud}
              >
                <SpeakIcon />
              </IconBtn>
            </RibbonGroup>

            <RibbonDivider />

            <RibbonGroup label="Acessibilidade">
              <div className="relative snap-start" data-review-tool="acessibilidade">
                <SetupBtn
                  compact
                  stacked
                  label="Verificar Acessibilidade"
                  shortLabel="Acessib."
                  open={open === "a11y"}
                  onClick={() => setOpen(open === "a11y" ? null : "a11y")}
                >
                  <A11yIcon />
                </SetupBtn>
                {open === "a11y" && (
                  <Menu>
                    <MenuItem
                      onClick={() => {
                        setOpen(null);
                        onAccessibility();
                      }}
                    >
                      Verificar acessibilidade
                    </MenuItem>
                  </Menu>
                )}
              </div>
            </RibbonGroup>

            <RibbonDivider />

            <RibbonGroup label="Idioma">
              <div className="relative snap-start" data-review-tool="idioma">
                <SetupBtn
                  compact
                  stacked
                  label="Idioma"
                  open={open === "lang"}
                  onClick={() => setOpen(open === "lang" ? null : "lang")}
                >
                  <LangIcon />
                </SetupBtn>
                {open === "lang" && (
                  <Menu>
                    {(
                      [
                        ["pt-BR", "Português (Brasil)"],
                        ["en-US", "English (United States)"],
                        ["es-ES", "Español"],
                      ] as const
                    ).map(([id, label]) => (
                      <MenuItem
                        key={id}
                        active={language === id}
                        onClick={() => {
                          setOpen(null);
                          onLanguage(id);
                        }}
                      >
                        {label}
                      </MenuItem>
                    ))}
                  </Menu>
                )}
              </div>
            </RibbonGroup>

            <RibbonDivider />

            <RibbonGroup label="Comentários">
              <div className="relative snap-start" data-review-tool="comentarios">
                <SetupBtn
                  compact
                  stacked
                  label="Comentários"
                  open={open === "comments"}
                  onClick={() =>
                    setOpen(open === "comments" ? null : "comments")
                  }
                >
                  <CommentIcon />
                </SetupBtn>
                {open === "comments" && (
                  <Menu>
                    <MenuItem
                      onClick={() => {
                        setOpen(null);
                        onNewComment();
                      }}
                    >
                      Novo comentário
                    </MenuItem>
                    <MenuItem
                      onClick={() => {
                        setOpen(null);
                        onToggleComments(true);
                      }}
                    >
                      Mostrar comentários
                    </MenuItem>
                    <MenuItem
                      onClick={() => {
                        setOpen(null);
                        onToggleComments(false);
                      }}
                    >
                      Ocultar comentários
                    </MenuItem>
                  </Menu>
                )}
              </div>
            </RibbonGroup>

            <RibbonDivider />

            <RibbonGroup label="Controle">
              <div className="relative snap-start" data-review-tool="marcacao">
                <SetupBtn
                  compact
                  stacked
                  label="Marcação"
                  open={open === "markup"}
                  onClick={() => setOpen(open === "markup" ? null : "markup")}
                >
                  <MarkupIcon />
                </SetupBtn>
                {open === "markup" && (
                  <Menu>
                    <MenuItem
                      active={markupMode === "all"}
                      onClick={() => {
                        setOpen(null);
                        onMarkupMode("all");
                      }}
                    >
                      Todas as marcações
                    </MenuItem>
                    <MenuItem
                      active={markupMode === "simple"}
                      onClick={() => {
                        setOpen(null);
                        onMarkupMode("simple");
                      }}
                    >
                      Marcação simples
                    </MenuItem>
                    <MenuItem
                      active={markupMode === "none"}
                      onClick={() => {
                        setOpen(null);
                        onMarkupMode("none");
                      }}
                    >
                      Sem marcação
                    </MenuItem>
                  </Menu>
                )}
              </div>
              <div className="relative" data-review-tool="controle">
                <SetupBtn
                  compact
                  stacked
                  label="Controle"
                  open={open === "track"}
                  onClick={() => setOpen(open === "track" ? null : "track")}
                >
                  <TrackIcon />
                </SetupBtn>
                {open === "track" && (
                  <Menu>
                    <MenuItem
                      active={trackOn}
                      onClick={() => {
                        setOpen(null);
                        onToggleTrack();
                      }}
                    >
                      {trackOn
                        ? "Desativar controle de alterações"
                        : "Controlar alterações"}
                    </MenuItem>
                    <MenuItem
                      onClick={() => {
                        setOpen(null);
                        onInsertTrackSample();
                      }}
                    >
                      Inserir exemplo de revisão
                    </MenuItem>
                  </Menu>
                )}
              </div>
            </RibbonGroup>

            <RibbonDivider />

            <RibbonGroup label="Comparar">
              <div className="relative snap-start" data-review-tool="comparar">
                <SetupBtn
                  compact
                  stacked
                  label="Comparar"
                  open={open === "compare"}
                  onClick={() =>
                    setOpen(open === "compare" ? null : "compare")
                  }
                >
                  <CompareIcon />
                </SetupBtn>
                {open === "compare" && (
                  <Menu>
                    <MenuItem
                      onClick={() => {
                        setOpen(null);
                        onCompare();
                      }}
                    >
                      Comparar com versão anterior…
                    </MenuItem>
                  </Menu>
                )}
              </div>
            </RibbonGroup>

            <RibbonDivider />

            <RibbonGroup label="Proteger">
              <div className="relative snap-start" data-review-tool="proteger">
                <SetupBtn
                  compact
                  stacked
                  label="Proteger"
                  open={open === "protect"}
                  onClick={() =>
                    setOpen(open === "protect" ? null : "protect")
                  }
                >
                  <ProtectIcon />
                </SetupBtn>
                {open === "protect" && (
                  <Menu>
                    <MenuItem
                      active={protectedDoc}
                      onClick={() => {
                        setOpen(null);
                        onToggleProtect();
                      }}
                    >
                      {protectedDoc
                        ? "Desproteger documento"
                        : "Restringir edição"}
                    </MenuItem>
                  </Menu>
                )}
              </div>
            </RibbonGroup>

            <RibbonDivider />

            <RibbonGroup label="Tinta">
              <div className="relative snap-start" data-review-tool="tinta">
                <SetupBtn
                  compact
                  stacked
                  label="Ocultar Tinta"
                  shortLabel="Tinta"
                  open={open === "ink"}
                  onClick={() => setOpen(open === "ink" ? null : "ink")}
                >
                  <InkIcon />
                </SetupBtn>
                {open === "ink" && (
                  <Menu side="right">
                    <MenuItem
                      onClick={() => {
                        setOpen(null);
                        onEnsureInk();
                        onToggleInk();
                      }}
                    >
                      {inkHidden ? "Mostrar tinta" : "Ocultar tinta"}
                    </MenuItem>
                    <MenuItem
                      onClick={() => {
                        setOpen(null);
                        onEnsureInk();
                      }}
                    >
                      Inserir anotação de tinta (demo)
                    </MenuItem>
                  </Menu>
                )}
              </div>
            </RibbonGroup>
          </div>

          <RibbonHScrollBar scrollRef={toolsScrollRef} />
        </div>
      </div>
    </RibbonBar>
  );
}

export function WordCountDialog({
  stats,
  onClose,
}: {
  stats: WordCountStats;
  onClose: () => void;
}) {
  return (
    <ReviewDialog title="Contagem de palavras" onClose={onClose}>
      <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs text-[#222]">
        <dt className="text-[#666]">Páginas</dt>
        <dd className="text-right font-semibold">{stats.pages}</dd>
        <dt className="text-[#666]">Palavras</dt>
        <dd className="text-right font-semibold">{stats.words}</dd>
        <dt className="text-[#666]">Caracteres (com espaços)</dt>
        <dd className="text-right font-semibold">{stats.chars}</dd>
        <dt className="text-[#666]">Caracteres (sem espaços)</dt>
        <dd className="text-right font-semibold">{stats.charsNoSpaces}</dd>
        <dt className="text-[#666]">Parágrafos</dt>
        <dd className="text-right font-semibold">{stats.paragraphs}</dd>
      </dl>
    </ReviewDialog>
  );
}

export function WordA11yDialog({
  issues,
  onClose,
}: {
  issues: WordA11yIssue[];
  onClose: () => void;
}) {
  return (
    <ReviewDialog title="Verificador de acessibilidade" onClose={onClose}>
      <ul className="max-h-60 space-y-2 overflow-y-auto text-xs">
        {issues.map((i) => (
          <li
            key={i.id}
            className={`rounded border px-2 py-1.5 ${
              i.severity === "warn"
                ? "border-[#f0c000] bg-[#fffbeb]"
                : "border-[#ddd] bg-[#fafafa]"
            }`}
          >
            {i.message}
          </li>
        ))}
      </ul>
    </ReviewDialog>
  );
}

export function WordThesaurusDialog({
  word,
  synonyms,
  onPick,
  onClose,
}: {
  word: string;
  synonyms: string[];
  onPick: (s: string) => void;
  onClose: () => void;
}) {
  return (
    <ReviewDialog title="Dicionário de sinônimos" onClose={onClose}>
      {!word ? (
        <p className="text-xs text-[#555]">
          Selecione uma palavra no texto e abra de novo.
        </p>
      ) : synonyms.length === 0 ? (
        <p className="text-xs text-[#555]">
          Sem sinônimos cadastrados para “{word}”.
        </p>
      ) : (
        <>
          <p className="mb-2 text-xs text-[#555]">
            Sinônimos de <strong>{word}</strong>:
          </p>
          <ul className="space-y-1">
            {synonyms.map((s) => (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => onPick(s)}
                  className="w-full rounded px-2 py-1.5 text-left text-xs font-semibold text-[#2b579a] hover:bg-[#eef3fa]"
                >
                  {s}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </ReviewDialog>
  );
}

function ReviewDialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/40 p-3 sm:items-center"
      role="dialog"
      aria-modal
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-lg border border-[#c5c5c5] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#ddd] px-3 py-2">
          <h2 className="text-sm font-bold text-[#2b579a]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded px-2 py-1 text-xs text-[#555] hover:bg-[#eee]"
          >
            Fechar
          </button>
        </div>
        <div className="px-3 py-3">{children}</div>
      </div>
    </div>
  );
}

function IconBtn({
  label,
  shortLabel,
  onClick,
  children,
  wide,
  dataTool,
}: {
  label: string;
  shortLabel?: string;
  onClick: () => void;
  children: ReactNode;
  wide?: boolean;
  dataTool?: string;
}) {
  return (
    <button
      type="button"
      title={label}
      data-review-tool={dataTool}
      onPointerDown={keepWordFocus}
      onMouseDown={keepWordFocus}
      onClick={onClick}
      className={`flex h-full flex-col items-center justify-center gap-0.5 rounded-md px-1 py-0.5 text-[#2b579a] hover:bg-[#e6e6e6] ${
        wide
          ? "min-w-[3.6rem] max-w-[5.4rem] sm:min-w-[4.4rem]"
          : "min-w-[3.2rem] max-w-[4.6rem]"
      }`}
    >
      {children}
      <span className="max-w-[5rem] text-center text-[9px] font-semibold leading-tight text-[#333] sm:text-[10px]">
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

function RowBtn({
  label,
  onClick,
  children,
  dataTool,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  dataTool?: string;
}) {
  return (
    <button
      type="button"
      title={label}
      data-review-tool={dataTool}
      onPointerDown={keepWordFocus}
      onMouseDown={keepWordFocus}
      onClick={onClick}
      className="flex h-7 max-w-[9rem] items-center gap-1 rounded-md px-1.5 text-left text-[10px] font-semibold text-[#333] hover:bg-[#e6e6e6]"
    >
      <span className="text-[#2b579a]">{children}</span>
      <span className="truncate">{label}</span>
    </button>
  );
}

function SpellIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <text x="2" y="16" fontSize="13" fontFamily="Georgia,serif" fill="#2b579a">
        abc
      </text>
      <path d="M16 18l3 2.5 5-7" fill="none" stroke="#2e7d32" strokeWidth="2" />
    </svg>
  );
}

function ThesaurusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <path
        d="M3 2h4v12H4a1 1 0 01-1-1V2zm6 0h4v11a1 1 0 01-1 1H9V2z"
        fill="#fff"
        stroke="#2b579a"
        strokeWidth="1"
      />
    </svg>
  );
}

function WordCountIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <path d="M2 4h5M2 8h5M2 12h4" stroke="#2b579a" strokeWidth="1.2" />
      <text x="8" y="11" fontSize="7" fill="#2b579a" fontWeight="700">
        123
      </text>
    </svg>
  );
}

function SpeakIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <text x="3" y="20" fontSize="18" fontFamily="Georgia,serif" fill="#2b579a">
        A
      </text>
      <path
        d="M16 10c2 1.5 3 3.5 3 5s-1 3.5-3 5M19 8c3 2 4.5 4.5 4.5 7s-1.5 5-4.5 7"
        fill="none"
        stroke="#5b9bd5"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function A11yIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <rect x="5" y="3" width="14" height="20" fill="#fff" stroke="#2b579a" strokeWidth="1.3" />
      <circle cx="12" cy="9" r="2" fill="#2b579a" />
      <path d="M12 12v6M9 14h6M10 22l2-4 2 4" stroke="#2b579a" strokeWidth="1.3" fill="none" />
    </svg>
  );
}

function LangIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <rect x="4" y="4" width="14" height="16" fill="#fff" stroke="#2b579a" strokeWidth="1.3" />
      <circle cx="18" cy="18" r="6" fill="#e8f0fa" stroke="#2b579a" strokeWidth="1.2" />
      <path d="M18 13v10M13 18h10" stroke="#5b9bd5" strokeWidth="1.1" />
      <path d="M14 20l3 3 5-6" fill="none" stroke="#2e7d32" strokeWidth="1.5" />
    </svg>
  );
}

function CommentIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <rect x="4" y="5" width="16" height="12" rx="2" fill="#fff" stroke="#2b579a" strokeWidth="1.3" />
      <path d="M8 17l-2 5 5-3" fill="#2b579a" />
      <circle cx="20" cy="8" r="5" fill="#2e7d32" />
      <path d="M20 5.5v5M17.5 8h5" stroke="#fff" strokeWidth="1.4" />
    </svg>
  );
}

function MarkupIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <rect x="5" y="4" width="13" height="17" fill="#fff" stroke="#2b579a" strokeWidth="1.3" />
      <path d="M8 9h7M8 13h5" stroke="#2b579a" strokeWidth="1.2" />
      <path d="M14 16l6-6 2 2-6 6H14v-2z" fill="#5b9bd5" />
    </svg>
  );
}

function TrackIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <rect x="5" y="4" width="13" height="17" fill="#fff" stroke="#2b579a" strokeWidth="1.3" />
      <path d="M8 9h7M8 13h5" stroke="#2b579a" strokeWidth="1.2" />
      <path d="M14 16l6-6 2 2-6 6H14v-2z" fill="#c62828" />
    </svg>
  );
}

function CompareIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <rect x="3" y="5" width="11" height="15" fill="#fff" stroke="#2b579a" strokeWidth="1.2" />
      <rect x="12" y="8" width="11" height="15" fill="#e8f0fa" stroke="#5b9bd5" strokeWidth="1.2" />
    </svg>
  );
}

function ProtectIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <rect x="5" y="4" width="12" height="16" fill="#fff" stroke="#2b579a" strokeWidth="1.3" />
      <rect x="14" y="14" width="10" height="8" rx="1" fill="#f0c000" stroke="#b8860b" strokeWidth="1" />
      <path d="M16.5 14v-2a2.5 2.5 0 015 0v2" fill="none" stroke="#b8860b" strokeWidth="1.2" />
    </svg>
  );
}

function InkIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <rect x="5" y="5" width="14" height="14" fill="#f5f5f5" stroke="#999" strokeWidth="1" />
      <path
        d="M7 16c3-6 5-2 8-7 2 4 4 2 6 5"
        fill="none"
        stroke="#c62828"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
