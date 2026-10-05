import { Suspense } from "react";
import { CampeonatoGame } from "@/components/arena/campeonato/CampeonatoGame";

export default function PraticaCampeonatoPage() {
  return (
    <Suspense fallback={null}>
      <CampeonatoGame />
    </Suspense>
  );
}
