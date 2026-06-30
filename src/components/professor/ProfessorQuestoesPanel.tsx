"use client";

import { useCallback, useEffect, useState } from "react";
import { QuestionForm } from "@/components/admin/AdminForms";
import { ProfessorQuestoesView } from "@/components/professor/ProfessorQuestoesView";
import type { ProfessorConteudoTrilha } from "@/lib/data/professor-questoes";

type ProfessorQuestoesPanelProps = {
  trilhas: ProfessorConteudoTrilha[];
  quizOptions: { id: string; label: string }[];
};

export function ProfessorQuestoesPanel({
  trilhas,
  quizOptions,
}: ProfessorQuestoesPanelProps) {
  const [refreshKey, setRefreshKey] = useState(0);
  const [formQuizId, setFormQuizId] = useState(quizOptions[0]?.id ?? "");
  const [formHighlight, setFormHighlight] = useState(false);

  const handleCreated = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  const handleAddToLesson = useCallback((quizId: string, _label: string) => {
    setFormQuizId(quizId);
    setFormHighlight(true);
    document.getElementById("nova-pergunta-form")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
    window.setTimeout(() => setFormHighlight(false), 2000);
  }, []);

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-lg font-bold mb-3">Banco de perguntas</h2>
        <p className="text-sm text-muted mb-4">
          Navegue por trilha, módulo e lição. Expanda para ver perguntas e
          alternativas. Use &quot;Ver mais&quot; para carregar o restante sem
          sobrecarregar a tela.
        </p>
        <ProfessorQuestoesView
          trilhas={trilhas}
          refreshKey={refreshKey}
          onAddToLesson={handleAddToLesson}
        />
      </section>

      <section
        id="nova-pergunta-form"
        className={`scroll-mt-6 transition-shadow rounded-2xl ${
          formHighlight ? "ring-2 ring-accent/60 ring-offset-2 ring-offset-background" : ""
        }`}
      >
        <QuestionForm
          quizzes={quizOptions}
          initialQuizId={formQuizId}
          onCreated={handleCreated}
        />
      </section>
    </div>
  );
}
