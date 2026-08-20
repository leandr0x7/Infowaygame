"use client";

import {
  Menu,
  MenuItem,
  RibbonBar,
  SetupBtn,
  useRibbonMenu,
} from "@/components/word-online/WordRibbonChrome";

type MenuId = "sumario";

interface WordReferencesRibbonProps {
  onInsertToc: () => void;
  onUpdateToc: () => void;
}

export function WordReferencesRibbon({
  onInsertToc,
  onUpdateToc,
}: WordReferencesRibbonProps) {
  const { open, setOpen, box } = useRibbonMenu<MenuId>();

  return (
    <RibbonBar boxRef={box}>
      <div className="relative">
        <SetupBtn
          stacked
          label="Sumário"
          open={open === "sumario"}
          onClick={() => setOpen(open === "sumario" ? null : "sumario")}
        >
          <SumarioIcon />
        </SetupBtn>
        {open === "sumario" && (
          <Menu>
            <MenuItem
              onClick={() => {
                setOpen(null);
                onInsertToc();
              }}
            >
              Inserir sumário
            </MenuItem>
            <MenuItem
              onClick={() => {
                setOpen(null);
                onUpdateToc();
              }}
            >
              Atualizar sumário
            </MenuItem>
            <p className="px-2 py-1.5 text-[10px] leading-snug text-[#666]">
              Usa Título 1, Título 2 e Subtítulo do documento.
            </p>
          </Menu>
        )}
      </div>
      <p className="self-center text-[10px] text-[#555]">
        Referências do documento
      </p>
    </RibbonBar>
  );
}

function SumarioIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <rect
        x="4"
        y="5"
        width="20"
        height="18"
        fill="#fff"
        stroke="#2b579a"
        strokeWidth="1.4"
      />
      <path d="M7 9h14M7 13h10M7 17h12" stroke="#2b579a" strokeWidth="1.3" />
      <path d="M7 21h8" stroke="#5b9bd5" strokeWidth="1.3" />
    </svg>
  );
}
