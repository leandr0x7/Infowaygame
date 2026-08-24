"use client";

import type { PointerEvent as ReactPointerEvent, Ref } from "react";
import type { WordDocLayout } from "@/lib/data/documentos-word";
import {
  resolveWatermarkText,
  wordPageBorderCss,
  wordPageBoxShadow,
} from "@/lib/data/documentos-word";
import type { WordPageChrome } from "@/lib/simulator/word-pages";

export type WordChromeEdit =
  | { page: number; zone: "header" | "footer" }
  | null;

type PageBox = {
  h: number;
  padT: number;
  padR: number;
  padB: number;
  padL: number;
};

type Props = {
  pageIndex: number;
  pageCount: number;
  pageId: string;
  chrome: WordPageChrome;
  layout: WordDocLayout;
  pageBox: PageBox;
  chromeEdit: WordChromeEdit;
  drawingTable: boolean;
  bodyDimmed: boolean;
  /** Documento protegido (somente leitura). */
  bodyLocked?: boolean;
  sheetRef: Ref<HTMLDivElement>;
  bodyRef: Ref<HTMLDivElement>;
  headerRef: Ref<HTMLDivElement>;
  footerRef: Ref<HTMLDivElement>;
  onActivate: () => void;
  onEnterChrome: (zone: "header" | "footer") => void;
  onChromeInput: (zone: "header" | "footer", html: string) => void;
  onBodyInput: () => void;
  onBodyPointerDown: (e: ReactPointerEvent<HTMLDivElement>) => void;
  onBodyPointerUp: () => void;
  onBodyKeyUp: () => void;
  onBodyDoubleClick: () => void;
  drawRect: { x: number; y: number; w: number; h: number } | null;
  onSheetPointerDown?: (e: ReactPointerEvent<HTMLDivElement>) => void;
  onSheetPointerMove?: (e: ReactPointerEvent<HTMLDivElement>) => void;
  onSheetPointerUp?: (e: ReactPointerEvent<HTMLDivElement>) => void;
  onSheetPointerCancel?: () => void;
};

export function WordPageSheet({
  pageIndex,
  pageCount,
  pageId,
  chrome,
  layout,
  pageBox,
  chromeEdit,
  drawingTable,
  bodyDimmed,
  bodyLocked = false,
  sheetRef,
  bodyRef,
  headerRef,
  footerRef,
  onActivate,
  onEnterChrome,
  onChromeInput,
  onBodyInput,
  onBodyPointerDown,
  onBodyPointerUp,
  onBodyKeyUp,
  onBodyDoubleClick,
  drawRect,
  onSheetPointerDown,
  onSheetPointerMove,
  onSheetPointerUp,
  onSheetPointerCancel,
}: Props) {
  const editingHeader =
    chromeEdit?.page === pageIndex && chromeEdit.zone === "header";
  const editingFooter =
    chromeEdit?.page === pageIndex && chromeEdit.zone === "footer";
  const bodyEditable = chromeEdit === null && !bodyLocked;
  const watermarkText = resolveWatermarkText(layout);

  return (
    <div
      ref={sheetRef}
      data-word-sheet={pageIndex + 1}
      data-word-page-id={pageId}
      className={`word-studio-page box-border w-full ${
        drawingTable ? "word-drawing-table" : ""
      }`}
      style={{
        minHeight: pageBox.h,
        paddingTop: pageBox.padT,
        paddingRight: pageBox.padR,
        paddingBottom: pageBox.padB,
        paddingLeft: pageBox.padL,
        background: layout.pageColor,
        border: wordPageBorderCss(layout.pageBorder, layout.pageBorderColor),
        boxShadow: wordPageBoxShadow(layout.pageBorder),
        ["--word-page-pad" as string]: `${pageBox.padL}px`,
        ["--word-page-pad-r" as string]: `${pageBox.padR}px`,
        ["--word-page-pad-t" as string]: `${pageBox.padT}px`,
        ["--word-page-pad-b" as string]: `${pageBox.padB}px`,
        ["--word-page-h" as string]: `${pageBox.h}px`,
        position: "relative",
        marginBottom: pageIndex < pageCount - 1 ? "1.75rem" : undefined,
      }}
      onPointerDown={(e) => {
        onActivate();
        onSheetPointerDown?.(e);
      }}
      onPointerMove={onSheetPointerMove}
      onPointerUp={onSheetPointerUp}
      onPointerCancel={onSheetPointerCancel}
    >
      {watermarkText ? (
        <div
          className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center overflow-hidden"
          aria-hidden
        >
          <span
            className="select-none whitespace-nowrap text-[clamp(2.4rem,9vw,4.5rem)] font-bold uppercase tracking-[0.12em]"
            style={{
              color: "rgba(180, 180, 180, 0.28)",
              transform: "rotate(-36deg)",
              fontFamily: `${layout.headingFont}, Calibri, sans-serif`,
            }}
          >
            {watermarkText}
          </span>
        </div>
      ) : null}
      {drawRect && drawingTable ? (
        <div
          className="pointer-events-none absolute z-20 border-2 border-dashed border-[#2b579a] bg-[#2b579a]/15"
          style={{
            left: drawRect.x,
            top: drawRect.y,
            width: drawRect.w,
            height: drawRect.h,
          }}
        />
      ) : null}

      <div
        ref={headerRef}
        className={`word-header ${
          editingHeader
            ? "word-chrome-active"
            : chrome.headerEnabled
              ? "word-chrome-idle"
              : "word-chrome-hidden"
        }`}
        contentEditable={editingHeader}
        suppressContentEditableWarning
        role="textbox"
        aria-label={`Cabeçalho da página ${pageIndex + 1}`}
        data-placeholder="Clique duas vezes para editar o cabeçalho desta página"
        data-chrome-label={`Cabeçalho · pág. ${pageIndex + 1}`}
        style={{ pointerEvents: drawingTable ? "none" : undefined }}
        onFocus={onActivate}
        onDoubleClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (drawingTable) return;
          onEnterChrome("header");
        }}
        onInput={(e) => {
          onChromeInput("header", e.currentTarget.innerHTML);
        }}
      />

      <div
        ref={bodyRef}
        contentEditable={bodyEditable}
        suppressContentEditableWarning
        role="textbox"
        aria-label={`Documento — página ${pageIndex + 1}`}
        onFocus={onActivate}
        onPointerUp={onBodyPointerUp}
        onKeyUp={onBodyKeyUp}
        onDoubleClick={onBodyDoubleClick}
        onPointerDown={onBodyPointerDown}
        onInput={onBodyInput}
        style={{
          position: "relative",
          columnCount: layout.columns,
          columnGap: "1.2rem",
          minHeight: Math.max(48, pageBox.h - pageBox.padT - pageBox.padB),
          fontFamily: `${layout.bodyFont}, Calibri, Arial, sans-serif`,
          pointerEvents: drawingTable ? "none" : undefined,
        }}
        className={`outline-none [&_a]:text-blue-700 [&_a]:underline [&_h1]:mb-2 [&_h1]:text-[22pt] [&_h1]:font-bold [&_h2]:mb-2 [&_h2]:text-[16pt] [&_h2]:font-bold [&_h3]:mb-2 [&_h3]:text-[14pt] [&_h3]:font-semibold [&_h3]:italic [&_li]:ml-5 [&_p]:mb-2 ${
          bodyDimmed ? "word-body-dimmed" : ""
        }`}
      />

      <div
        ref={footerRef}
        className={`word-footer ${
          editingFooter
            ? "word-chrome-active"
            : chrome.footerEnabled
              ? "word-chrome-idle"
              : "word-chrome-hidden"
        }`}
        contentEditable={editingFooter}
        suppressContentEditableWarning
        role="textbox"
        aria-label={`Rodapé da página ${pageIndex + 1}`}
        data-placeholder="Clique duas vezes para editar o rodapé desta página"
        data-chrome-label={`Rodapé · pág. ${pageIndex + 1}`}
        style={{ pointerEvents: drawingTable ? "none" : undefined }}
        onFocus={onActivate}
        onDoubleClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (drawingTable) return;
          onEnterChrome("footer");
        }}
        onInput={(e) => {
          onChromeInput("footer", e.currentTarget.innerHTML);
        }}
      />
    </div>
  );
}
