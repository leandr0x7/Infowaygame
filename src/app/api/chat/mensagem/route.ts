import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { censurarTextoChat } from "@/lib/social/chat-filter";

const bodySchema = z.object({
  destinatario_id: z.string().uuid(),
  texto: z.string().trim().min(1).max(2000),
});

const deleteSchema = z.object({
  id: z.string().uuid(),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo inválido." }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message ?? "Dados inválidos.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Faça login para enviar." }, { status: 401 });
  }

  const { destinatario_id, texto } = parsed.data;
  const censurado = censurarTextoChat(texto);

  const { data, error } = await supabase
    .from("mensagens_amigos")
    .insert({
      remetente_id: user.id,
      destinatario_id,
      texto: censurado,
    })
    .select("id, remetente_id, destinatario_id, texto, created_at")
    .single();

  if (error) {
    console.error("[chat/mensagem] insert:", error);
    return NextResponse.json(
      { error: "Não foi possível enviar a mensagem." },
      { status: 400 }
    );
  }

  return NextResponse.json({ mensagem: data });
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = deleteSchema.safeParse({ id: searchParams.get("id") });
  if (!parsed.success) {
    return NextResponse.json({ error: "Mensagem inválida." }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Faça login para apagar." }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("mensagens_amigos")
    .delete()
    .eq("id", parsed.data.id)
    .eq("remetente_id", user.id)
    .select("id");

  if (error || !data?.length) {
    console.error("[chat/mensagem] delete:", error);
    return NextResponse.json(
      { error: "Não foi possível apagar a mensagem." },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true });
}
