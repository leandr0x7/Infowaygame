import { describe, expect, it } from "vitest";
import {
  agruparMensagensPorDia,
  formatHoraMensagem,
  rotuloDiaChat,
} from "@/lib/social/chat-time";

const agora = new Date(2026, 8, 23, 15, 0, 0);

function localIso(year: number, month: number, day: number, hour = 12) {
  return new Date(year, month - 1, day, hour, 4, 0).toISOString();
}

describe("data e hora do chat", () => {
  it("no balão fica só a hora", () => {
    expect(formatHoraMensagem(localIso(2026, 9, 21, 18))).toMatch(
      /^\d{2}:\d{2}$/
    );
    expect(formatHoraMensagem(localIso(2026, 9, 21, 18))).not.toMatch("/");
  });

  it("selo: Hoje, Ontem ou a data", () => {
    expect(rotuloDiaChat(localIso(2026, 9, 23, 10), agora)).toBe("Hoje");
    expect(rotuloDiaChat(localIso(2026, 9, 22, 21), agora)).toBe("Ontem");
    expect(rotuloDiaChat(localIso(2026, 9, 21, 8), agora)).toBe("21/09/2026");
  });

  it("agrupa mensagens do mesmo dia", () => {
    const groups = agruparMensagensPorDia(
      [
        { created_at: localIso(2026, 9, 22, 10) },
        { created_at: localIso(2026, 9, 22, 11) },
        { created_at: localIso(2026, 9, 23, 9) },
      ],
      agora
    );
    expect(groups).toHaveLength(2);
    expect(groups[0]?.rotulo).toBe("Ontem");
    expect(groups[0]?.mensagens).toHaveLength(2);
    expect(groups[1]?.rotulo).toBe("Hoje");
  });
});
