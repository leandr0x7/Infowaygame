import { NextResponse } from "next/server";
import { avatarFetchReferer, parseAllowedAvatarUrl } from "@/lib/avatars";

const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36";

function fetchAvatar(target: URL, semCache = false) {
  return fetch(target, {
    headers: {
      Accept: "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
      "User-Agent": BROWSER_UA,
      Referer: avatarFetchReferer(target),
    },
    redirect: "follow",
    // Sucesso fica em cache 1 dia; falha (429, queda do CDN) nunca é reaproveitada
    ...(semCache ? { cache: "no-store" as const } : { next: { revalidate: 86400 } }),
  });
}

export async function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get("u")?.trim() ?? "";
  const target = parseAllowedAvatarUrl(raw);
  if (!target) {
    return new NextResponse("Not found", { status: 404 });
  }

  let upstream = await fetchAvatar(target);
  if (upstream.status === 429) {
    await new Promise((resolve) => setTimeout(resolve, 400));
    upstream = await fetchAvatar(target);
  }

  if (!upstream.ok) {
    await new Promise((resolve) => setTimeout(resolve, 300));
    upstream = await fetchAvatar(target, true);
  }
  if (!upstream.ok) {
    return new NextResponse("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  }

  const type = upstream.headers.get("content-type") ?? "";
  if (!type.startsWith("image/") && type !== "image/svg+xml") {
    return new NextResponse("Not found", { status: 404 });
  }

  const body = await upstream.arrayBuffer();
  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": type,
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
    },
  });
}
