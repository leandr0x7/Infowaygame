/**
 * Pool de itens da pista. A missão decide o que nasce (`pick`);
 * o pool só recicla, posiciona e testa o trigger.
 * Pool fixo: nenhum objeto é criado por frame (sem GC no celular).
 */

/** Slots simultâneos — cobre SPAWN_AHEAD / SPAWN_GAP_MIN com folga. */
export const POOL_SIZE = 10;
/** Nasce fora da tela e entra com scale-in. */
export const SPAWN_AHEAD = 90;
export const SPAWN_GAP_MIN = 11;
export const SPAWN_GAP_MAX = 17;
export const SPAWN_SPREAD_X = 10;
/** Trigger esférico simples (sem motor de física). */
export const PICKUP_RADIUS = 2;
/** Pulou alto o bastante → passa por cima do item. */
export const PICKUP_MAX_AIR = 1.3;
/** Atrás do rider por mais que isso → volta pro pool. */
export const DESPAWN_BEHIND = 12;

export type Slot = {
  active: boolean;
  /** índice em ITENS */
  item: number;
  x: number;
  scroll: number;
  y: number;
  /** segundos desde o spawn (scale-in / hover) */
  age: number;
};

/** Cópia dos dados: o slot pode ser reusado no mesmo update. */
export type Pickup = { x: number; y: number; scroll: number; item: number };

export class PeripheralPool {
  readonly slots: Slot[] = Array.from({ length: POOL_SIZE }, () => ({
    active: false,
    item: 0,
    x: 0,
    scroll: 0,
    y: 0,
    age: 0,
  }));
  private nextScroll = 0;
  private readonly picked: Pickup[] = [];

  constructor(
    private readonly rand: () => number,
    /** Altura do chão ou null se (x, scroll) está fora da malha. */
    private readonly groundY: (x: number, scroll: number) => number | null,
    /** Item a nascer neste scroll (índice em ITENS) ou null = nada aqui. */
    private readonly pick: (scroll: number) => number | null
  ) {}

  reset(scroll: number) {
    for (const s of this.slots) s.active = false;
    this.nextScroll = scroll + 30;
  }

  /** Um passo: recicla, spawna e testa trigger. Retorna coletas do frame. */
  update(
    dt: number,
    playerX: number,
    scroll: number,
    airHeight: number,
    finishScroll: number,
    radius = PICKUP_RADIUS
  ): readonly Pickup[] {
    this.picked.length = 0;

    for (const s of this.slots) {
      if (!s.active) continue;
      s.age += dt;
      if (s.scroll < scroll - DESPAWN_BEHIND) {
        s.active = false;
        continue;
      }
      if (
        airHeight < PICKUP_MAX_AIR &&
        Math.abs(s.scroll - scroll) < radius &&
        Math.abs(s.x - playerX) < radius
      ) {
        s.active = false;
        this.picked.push({ x: s.x, y: s.y, scroll: s.scroll, item: s.item });
      }
    }

    while (this.nextScroll < scroll + SPAWN_AHEAD && this.nextScroll < finishScroll) {
      const free = this.slots.find((s) => !s.active);
      if (!free) break;
      const at = this.nextScroll;
      this.nextScroll += SPAWN_GAP_MIN + this.rand() * (SPAWN_GAP_MAX - SPAWN_GAP_MIN);
      const item = this.pick(at);
      if (item == null) continue;
      // Perto da linha atual do rider; tenta 3x cair na malha.
      for (let i = 0; i < 3; i++) {
        const x = playerX + (this.rand() * 2 - 1) * SPAWN_SPREAD_X * (1 - i / 3);
        const y = this.groundY(x, at);
        if (y == null) continue;
        free.active = true;
        free.item = item;
        free.x = x;
        free.scroll = at;
        free.y = y;
        free.age = 0;
        break;
      }
    }

    return this.picked;
  }
}
