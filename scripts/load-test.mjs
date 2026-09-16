import { createClient } from "@supabase/supabase-js";

const targetKind = process.env.LOAD_TEST_TARGET_KIND;
const url = process.env.LOAD_SUPABASE_URL ?? "http://127.0.0.1:54321";
const anonKey = process.env.LOAD_SUPABASE_ANON_KEY;
const serviceKey = process.env.LOAD_SUPABASE_SERVICE_ROLE_KEY;
const usersTotal = Number(process.env.LOAD_TEST_USERS ?? 200);
const durationSeconds = Number(process.env.LOAD_TEST_DURATION_SECONDS ?? 60);
const password = process.env.LOAD_TEST_PASSWORD ?? "LoadTest-Only-2026!";

if (!["local", "staging"].includes(targetKind)) {
  throw new Error(
    "Defina LOAD_TEST_TARGET_KIND=local ou staging. Produção é bloqueada."
  );
}
if (
  targetKind === "local" &&
  !["127.0.0.1", "localhost"].includes(new URL(url).hostname)
) {
  throw new Error("LOAD_TEST_TARGET_KIND=local exige Supabase local.");
}
if (!anonKey) throw new Error("LOAD_SUPABASE_ANON_KEY não definida.");
if (usersTotal < 1 || usersTotal > 500) {
  throw new Error("LOAD_TEST_USERS deve estar entre 1 e 500.");
}

const measurements = [];

function client(key = anonKey) {
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function timed(name, fn) {
  const start = performance.now();
  try {
    const result = await fn();
    const error = result?.error;
    measurements.push({
      name,
      ms: performance.now() - start,
      ok: !error,
      error: error?.message,
    });
    return result;
  } catch (error) {
    measurements.push({
      name,
      ms: performance.now() - start,
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    });
    return { error };
  }
}

async function pool(items, concurrency, worker) {
  let cursor = 0;
  await Promise.all(
    Array.from({ length: Math.min(concurrency, items.length) }, async () => {
      while (cursor < items.length) {
        const index = cursor++;
        await worker(items[index], index);
      }
    })
  );
}

const credentials = Array.from({ length: usersTotal }, (_, i) => ({
  email: `loadtest+${String(i + 1).padStart(3, "0")}@example.test`,
  password,
}));

if (process.env.LOAD_TEST_SEED_USERS === "1") {
  if (!serviceKey) {
    throw new Error("Service role obrigatória para LOAD_TEST_SEED_USERS=1.");
  }
  const admin = client(serviceKey);
  await pool(credentials, 10, async (credential, index) => {
    const { error } = await admin.auth.admin.createUser({
      ...credential,
      email_confirm: true,
      user_metadata: {
        username: `load_${String(index + 1).padStart(3, "0")}`,
        display_name: `Load Test ${index + 1}`,
        role: "student",
      },
    });
    if (error && !/already (been )?registered|already exists/i.test(error.message)) {
      throw error;
    }
  });
}

const sessions = [];
await pool(credentials, 20, async (credential) => {
  const supabase = client();
  const result = await timed("auth.login", () =>
    supabase.auth.signInWithPassword(credential)
  );
  if (result.data?.user) {
    sessions.push({ supabase, user: result.data.user });
  }
});

if (sessions.length !== usersTotal) {
  throw new Error(`Somente ${sessions.length}/${usersTotal} sessões autenticaram.`);
}

if (serviceKey && sessions.length >= 60) {
  const admin = client(serviceKey);
  const amizades = Array.from({ length: 30 }, (_, index) => ({
    usuario_envio_id: sessions[index].user.id,
    usuario_recebe_id: sessions[index + 30].user.id,
    status: "aceito",
  }));
  await admin
    .from("amizades")
    .upsert(amizades, { onConflict: "usuario_envio_id,usuario_recebe_id" });
}

await pool(sessions, 30, async ({ supabase }) => {
  await timed("navigation.areas", () => supabase.rpc("listar_areas_app_usuario"));
  await timed("ranking.read", () => supabase.rpc("obter_ranking_arena"));
});

await pool(sessions.slice(0, 50), 15, async ({ supabase }) => {
  await timed("competition.start", () =>
    supabase.rpc("iniciar_arena_competitiva")
  );
});

if (sessions.length >= 60) {
  await pool(Array.from({ length: 30 }, (_, i) => i), 10, async (index) => {
    const challenger = sessions[index];
    const opponent = sessions[index + 30];
    const inviteId = crypto.randomUUID();
    const registered = await timed("duel.invite", () =>
      challenger.supabase.rpc("registrar_convite_duelo", {
        p_convite_id: inviteId,
        p_para_id: opponent.user.id,
        p_trilha_slug: "ipd",
        p_trilha_nome: "IPD",
        p_dificuldade: null,
        p_revanche: false,
        p_ttl_ms: 30_000,
      })
    );
    if (!registered.error) {
      await timed("duel.accept", () =>
        opponent.supabase.rpc("criar_duelo", {
          p_desafiante_id: challenger.user.id,
          p_trilha_slug: "ipd",
          p_dificuldade: null,
          p_convite_id: inviteId,
        })
      );
    }
  });
}

await pool(sessions.slice(100, 120), 10, async ({ supabase }, index) => {
  await timed("custom-room.create", () =>
    supabase.rpc("criar_sala_custom", {
      p_formato: "ffa",
      p_trilha_slug: "ipd",
      p_senha: `load-${String(index).padStart(2, "0")}`,
      p_dificuldade: null,
    })
  );
});

const stopAt = Date.now() + durationSeconds * 1000;
while (Date.now() < stopAt) {
  await pool(sessions, 40, async ({ supabase }) => {
    await timed("presence.heartbeat", () => supabase.rpc("touch_last_seen"));
  });
  const remaining = stopAt - Date.now();
  if (remaining > 0) {
    await new Promise((resolve) => setTimeout(resolve, Math.min(30_000, remaining)));
  }
}

const sorted = measurements.map((m) => m.ms).sort((a, b) => a - b);
const errors = measurements.filter((m) => !m.ok);
const p95 = sorted[Math.max(0, Math.ceil(sorted.length * 0.95) - 1)] ?? 0;
const errorRate = measurements.length ? errors.length / measurements.length : 1;
const byOperation = Object.fromEntries(
  [...new Set(measurements.map((m) => m.name))].map((name) => {
    const rows = measurements.filter((m) => m.name === name);
    const durations = rows.map((m) => m.ms).sort((a, b) => a - b);
    return [
      name,
      {
        total: rows.length,
        errors: rows.filter((m) => !m.ok).length,
        errorSamples: [
          ...new Set(rows.filter((m) => !m.ok).map((m) => m.error)),
        ].slice(0, 3),
        p95Ms: Math.round(
          durations[Math.max(0, Math.ceil(durations.length * 0.95) - 1)] ?? 0
        ),
      },
    ];
  })
);
const p95LimitMs = Number(process.env.LOAD_TEST_P95_LIMIT_MS ?? 750);
const slowOperations = Object.entries(byOperation)
  .filter(([, value]) => value.p95Ms >= p95LimitMs)
  .map(([name]) => name);
const summary = {
  targetKind,
  sessions: sessions.length,
  requests: measurements.length,
  errors: errors.length,
  errorRate: Number((errorRate * 100).toFixed(2)),
  p95Ms: Math.round(p95),
  p95LimitMs,
  slowOperations,
  byOperation,
};

console.log(JSON.stringify(summary, null, 2));
if (errorRate >= 0.01 || p95 >= p95LimitMs || slowOperations.length > 0) {
  process.exitCode = 1;
}
