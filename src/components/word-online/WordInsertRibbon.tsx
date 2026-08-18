"use client";

import { useState } from "react";
import {
  Menu,
  MenuItem,
  RibbonBar,
  SetupBtn,
  useRibbonMenu,
} from "@/components/word-online/WordRibbonChrome";

type MenuId = "imagem" | "tabela" | "quebra" | "link";

interface WordInsertRibbonProps {
  onGallery: () => void;
  onCamera: () => void;
  onTable: (rows: number, cols: number) => void;
  onPageBreak: () => void;
  onLink: (url: string) => void;
}

export function WordInsertRibbon({
  onGallery,
  onCamera,
  onTable,
  onPageBreak,
  onLink,
}: WordInsertRibbonProps) {
  const { open, setOpen, box } = useRibbonMenu<MenuId>();
  const [linkUrl, setLinkUrl] = useState("https://");

  return (
    <RibbonBar boxRef={box}>
      <div className="relative">
        <SetupBtn
          stacked
          label="Imagens"
          open={open === "imagem"}
          onClick={() => setOpen(open === "imagem" ? null : "imagem")}
        >
          <ImagensIcon />
        </SetupBtn>
        {open === "imagem" && (
          <Menu>
            <MenuItem
              onClick={() => {
                setOpen(null);
                onGallery();
              }}
            >
              Galeria
            </MenuItem>
            <MenuItem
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

      <div className="flex min-w-0 flex-1 flex-col justify-center gap-0.5">
        <div className="relative">
          <SetupBtn
            label="Tabela"
            open={open === "tabela"}
            onClick={() => setOpen(open === "tabela" ? null : "tabela")}
          >
            <TabelaIcon />
          </SetupBtn>
          {open === "tabela" && (
            <Menu>
              <MenuItem
                onClick={() => {
                  setOpen(null);
                  onTable(2, 2);
                }}
              >
                Tabela 2×2
              </MenuItem>
              <MenuItem
                onClick={() => {
                  setOpen(null);
                  onTable(3, 3);
                }}
              >
                Tabela 3×3
              </MenuItem>
              <MenuItem
                onClick={() => {
                  setOpen(null);
                  onTable(4, 4);
                }}
              >
                Tabela 4×4
              </MenuItem>
            </Menu>
          )}
        </div>
        <div className="relative">
          <SetupBtn
            label="Quebra de página"
            open={open === "quebra"}
            onClick={() => setOpen(open === "quebra" ? null : "quebra")}
          >
            <QuebraIcon />
          </SetupBtn>
          {open === "quebra" && (
            <Menu>
              <MenuItem
                onClick={() => {
                  setOpen(null);
                  onPageBreak();
                }}
              >
                Inserir quebra de página
              </MenuItem>
            </Menu>
          )}
        </div>
        <div className="relative">
          <SetupBtn
            label="Link"
            open={open === "link"}
            onClick={() => setOpen(open === "link" ? null : "link")}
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
      </div>
    </RibbonBar>
  );
}

function ImagensIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <rect x="4" y="6" width="20" height="16" fill="#fff" stroke="#2b579a" strokeWidth="1.4" />
      <circle cx="10" cy="12" r="2" fill="#5b9bd5" />
      <path d="M6 19l5-5 4 4 3-3 4 4" fill="none" stroke="#2b579a" strokeWidth="1.3" />
    </svg>
  );
}

function TabelaIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <rect x="1.5" y="2" width="13" height="12" fill="#deebf7" stroke="#2b579a" />
      <path d="M1.5 7h13M1.5 11h13M6 2v12M10.5 2v12" stroke="#2b579a" />
    </svg>
  );
}

function QuebraIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <rect x="3" y="1.5" width="10" height="5.5" fill="#fff" stroke="#2b579a" />
      <path d="M3 9.5h10" stroke="#2b579a" strokeDasharray="1.5 1.2" />
      <rect x="3" y="11" width="10" height="3.5" fill="#deebf7" stroke="#2b579a" />
    </svg>
  );
}

function LinkRibbonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <path
        d="M6.2 10.2l-1.3 1.3a2.2 2.2 0 01-3.1-3.1L4 6.2a2.2 2.2 0 013.1 0"
        fill="none"
        stroke="#2b579a"
        strokeWidth="1.3"
      />
      <path
        d="M9.8 5.8l1.3-1.3a2.2 2.2 0 013.1 3.1L12 9.8a2.2 2.2 0 01-3.1 0"
        fill="none"
        stroke="#2b579a"
        strokeWidth="1.3"
      />
      <path d="M6 10l4-4" stroke="#5b9bd5" strokeWidth="1.3" />
    </svg>
  );
}
