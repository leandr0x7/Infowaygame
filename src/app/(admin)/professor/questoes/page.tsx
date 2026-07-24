import { redirect } from "next/navigation";

/** Edição de questões/quizzes foi movida para Painel Dev e Gestor. */
export default function ProfessorQuestoesPage() {
  redirect("/professor");
}
