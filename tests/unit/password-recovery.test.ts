import { describe, expect, it } from "vitest";
import {
  actionLinkFromGenerateLink,
  appPasswordResetLink,
  hashedTokenFromGenerateLink,
  locationLooksLikePasswordRecovery,
} from "@/lib/auth/password-recovery";

describe("password recovery link", () => {
  it("lê hashed_token do generate_link", () => {
    expect(
      hashedTokenFromGenerateLink({ hashed_token: "abc123" })
    ).toBe("abc123");
    expect(
      hashedTokenFromGenerateLink({
        properties: { hashed_token: "xyz" },
      })
    ).toBe("xyz");
  });

  it("lê o token do action_link do Supabase", () => {
    expect(
      hashedTokenFromGenerateLink({
        action_link:
          "https://xxx.supabase.co/auth/v1/verify?token=tok99&type=recovery&redirect_to=https://infoplaypro.com/login",
      })
    ).toBe("tok99");
    expect(
      actionLinkFromGenerateLink({
        properties: { action_link: "https://example.com/a" },
      })
    ).toBe("https://example.com/a");
  });

  it("monta o link do app em /redefinir-senha", () => {
    expect(appPasswordResetLink("https://infoplaypro.com", "tok99")).toBe(
      "https://infoplaypro.com/redefinir-senha?token_hash=tok99&type=recovery"
    );
  });

  it("reconhece hash de recovery na home/login", () => {
    expect(
      locationLooksLikePasswordRecovery({
        pathname: "/login",
        hash: "#access_token=a&refresh_token=b&type=recovery",
      })
    ).toBe(true);
    expect(
      locationLooksLikePasswordRecovery({
        pathname: "/login",
        search: "",
        hash: "",
      })
    ).toBe(false);
  });
});
