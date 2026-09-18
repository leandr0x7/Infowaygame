import { describe, expect, it } from "vitest";
import {
  avatarDisplaySrc,
  avatarFetchReferer,
  isRemoteAvatarUrl,
  parseAllowedAvatarUrl,
} from "@/lib/avatars";

describe("isRemoteAvatarUrl", () => {
  it("trata qualquer http(s) como remoto", () => {
    expect(
      isRemoteAvatarUrl(
        "https://static.wikia.nocookie.net/onepiece/images/a.png"
      )
    ).toBe(true);
    expect(isRemoteAvatarUrl("/icons/moeda.png")).toBe(false);
  });
});

describe("avatarDisplaySrc", () => {
  it("espelha URL remota no /api/avatar", () => {
    const src =
      "https://static.wikia.nocookie.net/naruto/images/4/4a/Obito_Uchiha.png";
    expect(avatarDisplaySrc(src)).toBe(`/api/avatar?u=${encodeURIComponent(src)}`);
    expect(avatarDisplaySrc("/patentes/bronze_ii.png")).toBe(
      "/patentes/bronze_ii.png"
    );
  });
});

describe("parseAllowedAvatarUrl", () => {
  it("aceita Fandom e recusa host estranho", () => {
    expect(
      parseAllowedAvatarUrl(
        "https://static.wikia.nocookie.net/naruto/images/4/4a/Obito_Uchiha.png"
      )?.hostname
    ).toBe("static.wikia.nocookie.net");
    expect(parseAllowedAvatarUrl("https://evil.example/x.png")).toBeNull();
    expect(parseAllowedAvatarUrl("http://static.wikia.nocookie.net/x.png")).toBeNull();
  });
});

describe("avatarFetchReferer", () => {
  it("usa a wiki da Fandom como origem", () => {
    const url = new URL(
      "https://static.wikia.nocookie.net/naruto/images/4/4a/Obito_Uchiha.png"
    );
    expect(avatarFetchReferer(url)).toBe("https://naruto.fandom.com/");
  });
});
