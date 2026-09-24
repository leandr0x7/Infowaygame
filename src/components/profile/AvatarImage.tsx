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
  const [current, setCurrent] = useState(resolved);

  useEffect(() => {
    setCurrent(resolved);
  }, [resolved]);

  if (remote) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- URL original primeiro; espelho só se o CDN recusar
      <img
        src={current}
        alt={label}
        loading="lazy"
        decoding="async"
        className={fill ? `absolute inset-0 h-full w-full ${className}` : className}
        onError={() => {
          setCurrent((prev) => (prev === proxySrc ? prev : proxySrc));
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
    />
  );
}
