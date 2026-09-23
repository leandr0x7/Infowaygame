import { describe, expect, it } from "vitest";
import {
  avatarDisplaySrc,
  avatarFetchReferer,
  isRemoteAvatarUrl,
  parseAllowedAvatarUrl,
  resolvedAvatarUrl,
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

describe("resolvedAvatarUrl", () => {
  it("troca o arquivo YouTube da Piper por retrato", () => {
    const old =
      "https://static.wikia.nocookie.net/henrydanger/images/6/6b/HD_%2ANEW%2A_%22Henry_Danger%22_-_Meet_Piper%2C_the_Sister/revision/latest/scale-to-width-down/300";
    expect(resolvedAvatarUrl(old)).toContain("Piper_%2829%29.jpg");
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

  it("mapeia olympians para riordan.fandom.com", () => {
    const url = new URL(
      "https://static.wikia.nocookie.net/olympians/images/d/d0/Grover.jpg"
    );
    expect(avatarFetchReferer(url)).toBe("https://riordan.fandom.com/");
  });

  it("mapeia jjba para jojo.fandom.com", () => {
    const url = new URL(
      "https://static.wikia.nocookie.net/jjba/images/0/01/JotaroProfile.png"
    );
    expect(avatarFetchReferer(url)).toBe("https://jojo.fandom.com/");
  });
});
