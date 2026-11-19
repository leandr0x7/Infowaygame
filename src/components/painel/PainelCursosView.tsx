"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { cursoConfig, type CursoSlug } from "@/lib/cursos";
import { definirCursoLocal, useCurso } from "@/hooks/useCurso";

type CursoRow = { slug: string; nome: string; emoji: string; ativo: boolean };

/** Painel → Cursos: abrir curso no cadastro, professores de cada curso e ver o app como o curso. */
export function PainelCursosView() {
  const { slug: meuCurso } = useCurso();
  const [cursos, setCursos] = useState<CursoRow[]>([]);
  const [profs, setProfs] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const [salvando, setSalvando] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    const supabase = createClient();
    const [{ data: c, error }, { data: pc }] = await Promise.all([
      supabase.from("cursos").select("slug, nome, emoji, ativo").order("ordem"),
      supabase.from("professores_curso").select("nome, curso_slug").order("nome"),
    ]);
    if (error) {
      setMsg("Rode a migração 20261119130000_multicursos_base.sql para ativar os cursos.");
      return;
    }
    setCursos((c as CursoRow[]) ?? []);
    const mapa: Record<string, string> = {};
    for (const r of (pc as { nome: string; curso_slug: string }[] | null) ?? []) {
      mapa[r.curso_slug] = mapa[r.curso_slug] ? `${mapa[r.curso_slug]}\n${r.nome}` : r.nome;
    }
    setProfs(mapa);
  }, []);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  async function salvar(c: CursoRow, ativo: boolean) {
    setSalvando(c.slug);
    setMsg("");
    const lista = (profs[c.slug] ?? "").split("\n").map((n) => n.trim()).filter(Boolean);
    const { error } = await createClient().rpc("painel_salvar_curso", {
      p_curso: c.slug,
      p_ativo: ativo,
      p_professores: lista,
    });
    setSalvando(null);
    setMsg(error ? error.message : `${c.nome} salvo.`);
    void carregar();
  }

  async function verComo(slug: string) {
    const { error } = await createClient().rpc("painel_definir_meu_curso", { p_curso: slug });
    if (error) return setMsg(error.message);
    definirCursoLocal(slug as CursoSlug);
    setMsg(`Agora você está vendo o app como ${cursoConfig(slug).nome}. Volte para Informática aqui quando terminar.`);
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-black">Cursos</h1>
        <p className="text-sm text-muted">
          Cada aluno tem um curso (vem da turma, que vem do professor). Curso aberto aparece no cadastro.
        </p>
      </div>
      {msg && <p className="rounded-xl bg-surface-elevated p-3 text-sm">{msg}</p>}

      {cursos.map((c) => {
        const cfg = cursoConfig(c.slug);
        return (
          <div key={c.slug} className="space-y-3 rounded-2xl border border-surface-border bg-surface-elevated p-4" style={{ borderLeft: `4px solid ${cfg.cor}` }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-lg font-black">
                {c.emoji} {c.nome}
              </p>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                  c.ativo ? "bg-emerald-500/15 text-emerald-400" : "bg-surface-elevated text-muted"
                }`}
              >
                {c.ativo ? "Aberto no cadastro" : "Fechado"}
              </span>
            </div>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-muted">Professores (um por linha)</span>
              <textarea
                rows={3}
                value={profs[c.slug] ?? ""}
                onChange={(e) => setProfs((p) => ({ ...p, [c.slug]: e.target.value }))}
                className="w-full rounded-xl border border-surface-border bg-surface-elevated px-3 py-2 text-sm"
                placeholder="Ex.: Maria"
              />
            </label>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" disabled={salvando === c.slug} onClick={() => void salvar(c, c.ativo)}>
                Salvar professores
              </Button>
              <Button size="sm" variant="outline" disabled={salvando === c.slug} onClick={() => void salvar(c, !c.ativo)}>
                {c.ativo ? "Fechar no cadastro" : "Abrir no cadastro"}
              </Button>
              <Button size="sm" variant="ghost" disabled={meuCurso === c.slug} onClick={() => void verComo(c.slug)}>
                {meuCurso === c.slug ? "Você está vendo este" : "Ver o app como este curso"}
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
