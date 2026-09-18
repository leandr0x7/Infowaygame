"use client";

import Image, { type ImageProps } from "next/image";
import {
  AVATAR_FACE_CLASS,
  avatarDisplaySrc,
  isRemoteAvatarUrl,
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
  const remote = unoptimized ?? isRemoteAvatarUrl(src);
  const label = typeof alt === "string" ? alt : "";
  const displaySrc = remote ? avatarDisplaySrc(src) : src;

  if (remote) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- espelho local, fora do otimizador
      <img
        src={displaySrc}
        alt={label}
        className={fill ? `absolute inset-0 h-full w-full ${className}` : className}
      />
    );
  }

  return (
    <Image
      {...rest}
      src={src}
      alt={alt}
      fill={fill}
      sizes={sizes}
      className={className}
    />
  );
}
