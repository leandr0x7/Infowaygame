"use client";

import { ComputadorAtividadesGate } from "@/components/learn/ComputadorAtividadesGate";

export default function SessaoComputadorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ComputadorAtividadesGate>{children}</ComputadorAtividadesGate>;
}
