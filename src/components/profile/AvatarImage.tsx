"use client";

import { useEffect, useState } from "react";
import Image, { type ImageProps } from "next/image";
import {
  AVATAR_FACE_CLASS,
  avatarDisplaySrc,
  isRemoteAvatarUrl,
  resolvedAvatarUrl,
} from "@/lib/avatars";

type AvatarImageProps = Omit<ImageProps, "src"> & {
  src: string;
};

export function AvatarImage({
  src,
  alt,
  className = AVATAR_FACE_CLASS,
  unoptimized,
  fill,
  sizes,
  ...rest
}: AvatarImageProps) {
  const resolved = resolvedAvatarUrl(src);
  const remote = unoptimized ?? isRemoteAvatarUrl(resolved);
  const label = typeof alt === "string" ? alt : "";
  const proxySrc = avatarDisplaySrc(resolved);
  // Fandom/Wikimedia bloqueiam hotlink no navegador (devolvem uma imagem cinza
  // genérica com 200, sem erro): esses vão sempre pelo nosso proxy.
  const viaProxy = proxySrc !== resolved && /wikia\.nocookie\.net|wikia\.com|wikimedia\.org|wikipedia\.org/.test(resolved);
  const primeira = viaProxy ? proxySrc : resolved;
  const [current, setCurrent] = useState(primeira);
  /** Original e espelho falharam: mostra a inicial em vez de um buraco. */
  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    setCurrent(primeira);
    setFalhou(false);
  }, [primeira]);

  if (!resolved || falhou) {
    const inicial = label.trim().charAt(0).toUpperCase() || "?";
    return (
      <span
        aria-label={label || undefined}
        className={`${fill ? "absolute inset-0" : ""} flex h-full w-full items-center justify-center bg-gradient-to-br from-accent/60 to-accent/25 font-bold text-white`}
      >
        {inicial}
      </span>
    );
  }

  if (remote) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- URL original primeiro; espelho só se o CDN recusar
      <img
        src={current}
        alt={label}
        loading="lazy"
        decoding="async"
        className={fill ? `absolute inset-0 h-full w-full ${className}` : className}
        referrerPolicy="no-referrer"
        onError={() => {
          // Fandom/Wikimedia: proxy → inicial (direto só traria a imagem cinza).
          // Outros: original → proxy → inicial.
          const proximo = viaProxy || current === proxySrc ? null : proxySrc;
          if (proximo && proximo !== current) setCurrent(proximo);
          else setFalhou(true);
        }}
      />
    );
  }

  return (
    <Image
      {...rest}
      src={resolved}
      alt={alt}
      fill={fill}
      sizes={sizes ?? "40px"}
      className={className}
      onError={() => setFalhou(true)}
    />
  );
}
