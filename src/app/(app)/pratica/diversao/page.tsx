"use client";

import { ArenaBackLink } from "@/components/arena/ArenaHub";
import { ArenaDiversaoSection } from "@/components/arena/ArenaDiversaoSection";

export default function PraticaDiversaoPage() {
  return (
    <div className="space-y-4 pb-8">
      <ArenaBackLink label="Voltar à Arena" />
      <ArenaDiversaoSection />
    </div>
  );
}
