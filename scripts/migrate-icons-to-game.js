/**
 * Reescreve imports lucide-react → @/lib/icons/game nos arquivos de jogo.
 * Mantém lucide em: PatenteIcon, ranking podium, quiz/windows, chevrons/X isolados.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "src");

const SKIP = new Set([
  "components/gamification/PatenteIcon.tsx",
  "components/ranking/ArenaLeaderboardList.tsx",
  "components/ranking/LeaderboardList.tsx",
  "components/quiz/windows/WindowsSimulator.tsx",
  "components/quiz/windows/StartMenu.tsx",
  "components/quiz/windows/DesktopIcon.tsx",
  "components/quiz/windows/ContextMenu.tsx",
  "components/quiz/windows/Taskbar.tsx",
  "components/admin/AdminForms.tsx",
  "components/professor/ProfessorQuestoesView.tsx",
  "components/professor/ProfessorAtividadesView.tsx",
  "lib/icons/game.tsx",
]);

const KEEP_LUCIDE = new Set([
  "ChevronDown",
  "ChevronRight",
  "ChevronUp",
  "ChevronLeft",
  "X",
  "Loader2", // can use game but animate spin needs className animate-spin - keep or use GiCycle
]);

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const rel = path.relative(ROOT, full).replace(/\\/g, "/");
    if (fs.statSync(full).isDirectory()) {
      if (name === "node_modules" || name === ".next") continue;
      walk(full, out);
    } else if (/\.(tsx|ts)$/.test(name)) {
      out.push({ full, rel });
    }
  }
  return out;
}

const files = walk(ROOT);
let changed = 0;

for (const { full, rel } of files) {
  if (SKIP.has(rel)) continue;
  let src = fs.readFileSync(full, "utf8");
  if (!src.includes("lucide-react")) continue;

  const importRe =
    /import\s+(type\s+)?\{([^}]+)\}\s+from\s+["']lucide-react["'];?/g;

  let next = src;
  let fileTouched = false;

  next = next.replace(importRe, (match, typeKw, body) => {
    const parts = body.split(",").map((s) => s.trim()).filter(Boolean);
    const game = [];
    const lucide = [];
    let hasType = Boolean(typeKw);

    for (const p of parts) {
      const isType = p.startsWith("type ");
      const name = p.replace(/^type\s+/, "").trim();
      if (name === "LucideIcon") {
        // rewrite type import to AppIcon from game
        continue;
      }
      if (KEEP_LUCIDE.has(name)) {
        lucide.push(isType ? `type ${name}` : name);
      } else {
        game.push(isType ? `type ${name}` : name);
      }
    }

    const lines = [];
    if (game.length || src.includes("LucideIcon")) {
      const gameNames = [...game];
      if (parts.some((p) => p.includes("LucideIcon"))) {
        gameNames.push("type AppIcon");
      }
      if (gameNames.length) {
        lines.push(
          `import { ${gameNames.join(", ")} } from "@/lib/icons/game";`
        );
      }
    }
    if (lucide.length) {
      lines.push(`import { ${lucide.join(", ")} } from "lucide-react";`);
    }
    fileTouched = true;
    return lines.join("\n");
  });

  // LucideIcon type usages → AppIcon
  if (next.includes("LucideIcon")) {
    next = next.replace(/LucideIcon/g, "AppIcon");
    fileTouched = true;
  }

  if (fileTouched && next !== src) {
    fs.writeFileSync(full, next);
    changed++;
    console.log("updated", rel);
  }
}

console.log("files changed:", changed);
