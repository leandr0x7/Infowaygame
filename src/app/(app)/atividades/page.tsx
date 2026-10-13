"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LearnSkeleton } from "@/components/learn/LearnSkeleton";

/** Hub antigo — Material e Atividades ficam em /aprender. */
export default function AtividadesHubPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/aprender");
  }, [router]);
  return <LearnSkeleton />;
}
