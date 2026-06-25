#!/usr/bin/env python3
"""Extract open-text activities from Apostila 2026 PDFs and emit seed SQL."""

from __future__ import annotations

import glob
import os
import re
import sys
from dataclasses import dataclass, field

import pdfplumber

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# PDF module → seed trilha / módulo / lição mapping (7 apostila PDFs)
MODULE_CONFIG = [
    {
        "pattern": "01*IPD*",
        "trilha_nome": "Introdução ao Processamento de Dados",
        "aulas": [
            {"modulo_id": "a2a2a2a2-0000-4000-8000-000000000001", "licao_id": "a3a3a3a3-0000-4000-8000-000000000003", "titulo": "Aula 1 — Fundamentos"},
            {"modulo_id": "a2a2a2a2-0000-4000-8000-000000000002", "licao_id": "a3a3a3a3-0000-4000-8000-000000000005", "titulo": "Aula 2 — Por Dentro do PC"},
        ],
    },
    {
        "pattern": "02*WINDOWS*",
        "trilha_nome": "Windows 11",
        "aulas": [
            {"modulo_id": "a2a2a2a2-0000-4000-8000-000000000003", "licao_id": "a3a3a3a3-0000-4000-8000-000000000009", "titulo": "Aula 1 — Interface e atalhos"},
            {"modulo_id": "a2a2a2a2-0000-4000-8000-000000000004", "licao_id": "a3a3a3a3-0000-4000-8000-000000000010", "titulo": "Aula 2 — Arquivos e pastas"},
            {"modulo_id": "a2a2a2a2-0000-4000-8000-000000000004", "licao_id": "a3a3a3a3-0000-4000-8000-000000000011", "titulo": "Aula 3 — Contas e programas"},
            {"modulo_id": "a2a2a2a2-0000-4000-8000-000000000005", "licao_id": "a3a3a3a3-0000-4000-8000-000000000012", "titulo": "Aula 4 — E-mail"},
            {"modulo_id": "a2a2a2a2-0000-4000-8000-000000000005", "licao_id": "a3a3a3a3-0000-4000-8000-000000000013", "titulo": "Aula 5 — Nuvem e extensões"},
        ],
    },
    {
        "pattern": "03*SEGURAN*",
        "trilha_nome": "Segurança Digital",
        "aulas": [
            {"modulo_id": "a2a2a2a2-0000-4000-8000-000000000006", "licao_id": "a3a3a3a3-0000-4000-8000-000000000016", "titulo": "Aula 1 — Inteligência Artificial"},
            {"modulo_id": "a2a2a2a2-0000-4000-8000-000000000007", "licao_id": "a3a3a3a3-0000-4000-8000-000000000018", "titulo": "Aula 2 — Golpes e phishing"},
            {"modulo_id": "a2a2a2a2-0000-4000-8000-000000000008", "licao_id": "a3a3a3a3-0000-4000-8000-000000000019", "titulo": "Aula 3 — Malware"},
        ],
    },
    {
        "pattern": "04*WORD*",
        "trilha_nome": "Microsoft Word",
        "aulas": [
            {"modulo_id": "a2a2a2a2-0000-4000-8000-000000000009", "licao_id": "a3a3a3a3-0000-4000-8000-000000000021", "titulo": "Aula 1 — Interface do Word"},
            {"modulo_id": "a2a2a2a2-0000-4000-8000-000000000009", "licao_id": "a3a3a3a3-0000-4000-8000-000000000022", "titulo": "Aula 2 — Formatação de texto"},
            {"modulo_id": "a2a2a2a2-0000-4000-8000-000000000010", "licao_id": "a3a3a3a3-0000-4000-8000-000000000023", "titulo": "Aula 3 — Layout de página"},
            {"modulo_id": "a2a2a2a2-0000-4000-8000-000000000010", "licao_id": "a3a3a3a3-0000-4000-8000-000000000024", "titulo": "Aula 4 — Colunas e capitular"},
            {"modulo_id": "a2a2a2a2-0000-4000-8000-000000000011", "licao_id": "a3a3a3a3-0000-4000-8000-000000000025", "titulo": "Aula 5 — Tabelas e gráficos"},
            {"modulo_id": "a2a2a2a2-0000-4000-8000-000000000011", "licao_id": "a3a3a3a3-0000-4000-8000-000000000026", "titulo": "Aula 6 — Trabalhos acadêmicos"},
        ],
    },
    {
        "pattern": "05*EXCEL*",
        "trilha_nome": "Microsoft Excel",
        "aulas": [
            {"modulo_id": "a2a2a2a2-0000-4000-8000-000000000012", "licao_id": "a3a3a3a3-0000-4000-8000-000000000028", "titulo": "Aula 1 — Interface do Excel"},
            {"modulo_id": "a2a2a2a2-0000-4000-8000-000000000012", "licao_id": "a3a3a3a3-0000-4000-8000-000000000029", "titulo": "Aula 2 — Operações básicas"},
            {"modulo_id": "a2a2a2a2-0000-4000-8000-000000000013", "licao_id": "a3a3a3a3-3-0000-4000-8000-000000000030", "titulo": "Aula 3 — Funções essenciais"},
            {"modulo_id": "a2a2a2a2-0000-4000-8000-000000000014", "licao_id": "a3a3a3a3-0000-4000-8000-000000000031", "titulo": "Aula 4 — Gráficos"},
            {"modulo_id": "a2a2a2a2-0000-4000-8000-000000000014", "licao_id": "a3a3a3a3-0000-4000-8000-000000000032", "titulo": "Aula 5 — Função SE"},
        ],
    },
    {
        "pattern": "06*POWER*",
        "trilha_nome": "Microsoft PowerPoint",
        "aulas": [
            {"modulo_id": "a2a2a2a2-0000-4000-8000-000000000015", "licao_id": "a3a3a3a3-0000-4000-8000-000000000036", "titulo": "Aula 1 — Slides e animações"},
            {"modulo_id": "a2a2a2a2-0000-4000-8000-000000000016", "licao_id": "a3a3a3a3-0000-4000-8000-000000000037", "titulo": "Aula 2 — Recursos avançados"},
            {"modulo_id": "a2a2a2a2-0000-4000-8000-000000000017", "licao_id": "a3a3a3a3-0000-4000-8000-000000000038", "titulo": "Aula 3 — Hiperlinks"},
        ],
    },
    {
        "pattern": "07*WORKSPACE*",
        "trilha_nome": "Google Workspace",
        "aulas": [
            {"modulo_id": "a2a2a2a2-0000-4000-8000-000000000018", "licao_id": "a3a3a3a3-0000-4000-8000-000000000040", "titulo": "Aula 1 — Workspace e Keep"},
            {"modulo_id": "a2a2a2a2-0000-4000-8000-000000000019", "licao_id": "a3a3a3a3-0000-4000-8000-000000000041", "titulo": "Aula 2 — Drive e Docs"},
            {"modulo_id": "a2a2a2a2-0000-4000-8000-000000000020", "licao_id": "a3a3a3a3-0000-4000-8000-000000000042", "titulo": "Aula 3 — Apresentações e Meet"},
        ],
    },
]

# Fix typo in Excel aula 3 licao_id
MODULE_CONFIG[4]["aulas"][2]["licao_id"] = "a3a3a3a3-0000-4000-8000-000000000030"


@dataclass
class Questao:
    ordem: int
    enunciado: str


@dataclass
class AtividadeExtraida:
    trilha_nome: str
    aula_numero: int
    titulo: str
    modulo_id: str
    licao_id: str
    questoes: list[Questao] = field(default_factory=list)


def find_apostila_folder() -> str:
    for name in os.listdir(BASE):
        if "Apostilas" in name and "2026" in name:
            return os.path.join(BASE, name)
    parent = os.path.dirname(BASE)
    for name in os.listdir(parent):
        if "Apostilas" in name and "2026" in name:
            return os.path.join(parent, name)
    raise FileNotFoundError("Pasta Apostilas 2026 Informática não encontrada")


def match_pdf(pattern: str, pdfs: list[str]) -> str:
    pat = pattern.replace("*", ".*")
    for p in pdfs:
        if re.search(pat, os.path.basename(p), re.I):
            return p
    raise FileNotFoundError(f"PDF não encontrado para padrão {pattern}")


def normalize_text(text: str) -> str:
    text = re.sub(r"A\s*\n\s*TIVIDADE", "ATIVIDADE", text, flags=re.I)
    text = re.sub(r"A\s+TIVIDADE", "ATIVIDADE", text, flags=re.I)
    return text


def extract_questions(block: str) -> list[Questao]:
    block = re.sub(r"_+", " ", block)
    block = re.sub(r"\s+", " ", block).strip()

    raw = re.findall(
        r"(\d+)\s*[\.\-\u2013\u2014]\s*(.+?)(?=\d+\s*[\.\-\u2013\u2014]|AULA\s+\d+|FIM\s+DESSE|$)",
        block,
        flags=re.I,
    )

    questoes: list[Questao] = []
    for num_str, text in raw:
        enunciado = text.strip()
        enunciado = re.sub(r"\s+", " ", enunciado)
        if len(enunciado) < 8:
            continue
        if enunciado.upper().startswith("CLIQUE"):
            continue
        questoes.append(Questao(ordem=int(num_str), enunciado=enunciado))

    # dedupe by ordem, keep first
    seen: set[int] = set()
    unique: list[Questao] = []
    for q in sorted(questoes, key=lambda x: x.ordem):
        if q.ordem not in seen:
            seen.add(q.ordem)
            unique.append(q)
    return unique[:5]


def extract_activities_from_pdf(pdf_path: str) -> list[list[Questao]]:
    with pdfplumber.open(pdf_path) as pdf:
        full = "\n".join((page.extract_text() or "") for page in pdf.pages)

    norm = normalize_text(full)
    # Split lesson endings: FIM DESSA AULA or FIM DESSE MÓDULO after ATIVIDADE
    chunks = re.split(r"FIM DESSA AULA|FIM DESSE M[ÓO]DULO", norm, flags=re.I)

    results: list[list[Questao]] = []
    for chunk in chunks:
        matches = list(re.finditer(r"ATIVIDADE", chunk, flags=re.I))
        if not matches:
            continue
        start = matches[-1].end()
        text = chunk[start:]
        qs = extract_questions(text)
        if qs:
            results.append(qs)
    return results


def sql_escape(value: str) -> str:
    return value.replace("'", "''")


def atividade_uuid(global_ordem: int) -> str:
    return f"a6a6a6a6-0000-4000-8000-{global_ordem:012d}"


def questao_uuid(global_ordem: int, q_ordem: int) -> str:
    n = global_ordem * 10 + q_ordem
    return f"a7a7a7a7-0000-4000-8000-{n:012d}"


def main() -> int:
    folder = find_apostila_folder()
    pdfs = sorted(glob.glob(os.path.join(folder, "*.pdf")))

    print(f"Pasta: {folder}")
    print(f"PDFs: {len(pdfs)}")
    for p in pdfs:
        print(f"  - {os.path.basename(p)}")

    atividades: list[AtividadeExtraida] = []
    global_ordem = 0
    warnings: list[str] = []

    for cfg in MODULE_CONFIG:
        pdf_path = match_pdf(cfg["pattern"], pdfs)
        extracted = extract_activities_from_pdf(pdf_path)
        expected = len(cfg["aulas"])

        if len(extracted) != expected:
            warnings.append(
                f"{os.path.basename(pdf_path)}: extraídas {len(extracted)} atividades, esperadas {expected}"
            )

        for i, aula_cfg in enumerate(cfg["aulas"]):
            qs = extracted[i] if i < len(extracted) else []
            if not qs:
                warnings.append(
                    f"{cfg['trilha_nome']} aula {i + 1}: nenhuma questão extraída"
                )
            global_ordem += 1
            atividades.append(
                AtividadeExtraida(
                    trilha_nome=cfg["trilha_nome"],
                    aula_numero=i + 1,
                    titulo=aula_cfg["titulo"],
                    modulo_id=aula_cfg["modulo_id"],
                    licao_id=aula_cfg["licao_id"],
                    questoes=qs,
                )
            )

    out_path = os.path.join(BASE, "supabase", "seed_atividades_apostila.sql")
    lines: list[str] = [
        "-- seed_atividades_apostila.sql",
        "-- Atividades abertas extraídas das apostilas PDF 2026 (Infoway Pro).",
        "-- Gerado por scripts/extract_atividades_apostila.py — NÃO editar manualmente.",
        "-- Idempotente: ON CONFLICT DO UPDATE.",
        "",
        "-- Remove atividades geradas antigas (semana letiva)",
        "DELETE FROM atividade_respostas WHERE atividade_id IN (",
        "  SELECT id FROM atividades WHERE id::text LIKE 'a6a6a6a6-%'",
        ");",
        "DELETE FROM atividades WHERE id::text LIKE 'a6a6a6a6-%';",
        "",
    ]

    for idx, atv in enumerate(atividades, start=1):
        atv_id = atividade_uuid(idx)
        lines.append(
            f"INSERT INTO atividades (id, titulo, modulo_id, licao_id, aula_numero, ordem_global, ordem) VALUES ("
            f"'{atv_id}', '{sql_escape(atv.titulo)}', '{atv.modulo_id}', '{atv.licao_id}', "
            f"{atv.aula_numero}, {idx}, {atv.aula_numero - 1}) "
            f"ON CONFLICT (id) DO UPDATE SET "
            f"titulo = EXCLUDED.titulo, modulo_id = EXCLUDED.modulo_id, licao_id = EXCLUDED.licao_id, "
            f"aula_numero = EXCLUDED.aula_numero, ordem_global = EXCLUDED.ordem_global, ordem = EXCLUDED.ordem;"
        )
        for q in atv.questoes:
            q_id = questao_uuid(idx, q.ordem)
            lines.append(
                f"INSERT INTO atividade_questoes (id, atividade_id, ordem, enunciado) VALUES ("
                f"'{q_id}', '{atv_id}', {q.ordem - 1}, '{sql_escape(q.enunciado)}') "
                f"ON CONFLICT (atividade_id, ordem) DO UPDATE SET enunciado = EXCLUDED.enunciado;"
            )
        lines.append("")

    with open(out_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))

    # Summary
    total_q = sum(len(a.questoes) for a in atividades)
    print(f"\nAtividades: {len(atividades)}, Questões: {total_q}")
    by_trilha: dict[str, list[int]] = {}
    for a in atividades:
        by_trilha.setdefault(a.trilha_nome, []).append(len(a.questoes))
    for name, counts in by_trilha.items():
        print(f"  {name}: {len(counts)} atividades, questões {counts}")

    if warnings:
        print("\nAVISOS:")
        for w in warnings:
            print(f"  ! {w}")

    print(f"\nSQL gerado: {out_path}")
    return 0 if not warnings else 1


if __name__ == "__main__":
    sys.exit(main())
