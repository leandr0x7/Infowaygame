import { Suspense } from "react";
import { DinamicaGame } from "@/components/arena/dinamica/DinamicaGame";

export default function PraticaDinamicaPage() {
  return (
    <Suspense fallback={null}>
      <DinamicaGame />
    </Suspense>
  );
}
