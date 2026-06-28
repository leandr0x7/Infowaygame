/** URLs de avatar que devem usar unoptimized no Next/Image */
export function isRemoteAvatarUrl(url: string): boolean {
  return (
    url.includes("dicebear.com") ||
    url.includes("wikia.nocookie.net") ||
    url.includes("fandom.com")
  );
}
