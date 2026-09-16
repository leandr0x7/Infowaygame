import { cp, mkdir, readdir, readFile, rm, rename, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const source = path.join(root, "supabase");
const workdir = path.join(root, ".tmp", "prelaunch-db");
const target = path.join(workdir, "supabase");

await rm(workdir, { recursive: true, force: true });
await mkdir(workdir, { recursive: true });
await cp(source, target, { recursive: true });

const configPath = path.join(target, "config.toml");
const config = await readFile(configPath, "utf8");
await writeFile(
  configPath,
  config.replace(
    /^project_id\s*=\s*".*"$/m,
    'project_id = "infoway-duolingo-prelaunch"'
  )
);

const migrationsDir = path.join(target, "migrations");
const files = (await readdir(migrationsDir))
  .filter((file) => file.endsWith(".sql"))
  .sort((a, b) => {
    const key = (file) => {
      const hebertSeed = file.match(/^(\d{8})_seed_hebert_(.+)$/);
      if (hebertSeed) return `${hebertSeed[1]}a_${hebertSeed[2]}`;
      const hebertVariants = file.match(/^(\d{8})_hebert_(.+_variantes\.sql)$/);
      if (hebertVariants) {
        return `${hebertVariants[1]}b_${hebertVariants[2]}`;
      }
      if (file === "20260804_gestor_educacao_painel.sql") {
        return "20260722x_gestor_educacao_painel.sql";
      }
      if (file === "20260807_super_painel_dev_mvp.sql") {
        return "20260722y_super_painel_dev_mvp.sql";
      }
      if (file === "20260828_duelo_convites_e_finalizar_cancelado.sql") {
        return "20260816y_duelo_convites_e_finalizar_cancelado.sql";
      }
      if (file === "20260829_arena_tempo_enunciado_longo_ordenacao.sql") {
        return "20260816z_arena_tempo_enunciado_longo_ordenacao.sql";
      }
      return file;
    };
    return key(a).localeCompare(key(b), "en");
  });

for (const [index, file] of files.entries()) {
  const match = file.match(/^(\d{8})[^_]*_(.+\.sql)$/);
  if (!match) {
    throw new Error(`Nome de migration não reconhecido: ${file}`);
  }

  const [, , description] = match;
  const normalized = `20000101${String(index + 1).padStart(6, "0")}_${description}`;

  if (normalized !== file) {
    await rename(
      path.join(migrationsDir, file),
      path.join(migrationsDir, normalized)
    );
  }
}

console.log(workdir);
