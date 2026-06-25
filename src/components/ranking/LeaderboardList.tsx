"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Crown, Medal } from "lucide-react";
import { formatXp } from "@/lib/gamification/xp";
import { bounceIn, staggerContainer } from "@/lib/motion/presets";
import type { LeaderboardEntry } from "@/types/database";

interface RankRowProps {
  entry: LeaderboardEntry;
  isCurrentUser?: boolean;
  showRelegation?: boolean;
  podium?: "gold" | "silver" | "bronze" | null;
}

const podiumStyles = {
  gold: "ring-2 ring-yellow-400/60 bg-yellow-400/10",
  silver: "ring-2 ring-gray-300/40 bg-gray-300/5",
  bronze: "ring-2 ring-amber-600/40 bg-amber-600/10",
};

export function RankRow({
  entry,
  isCurrentUser,
  showRelegation,
  podium,
}: RankRowProps) {
  return (
    <motion.div variants={bounceIn}>
      <Link
        href={`/perfil/${entry.username}`}
        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
          isCurrentUser
            ? "bg-accent/15 border border-accent/30"
            : podium
              ? podiumStyles[podium]
              : "hover:bg-surface-elevated"
        } ${showRelegation ? "opacity-80" : ""}`}
      >
        <span
          className={`w-8 text-center font-bold text-sm flex items-center justify-center ${
            showRelegation ? "text-red-400" : podium === "gold" ? "text-yellow-400" : "text-muted"
          }`}
        >
          {podium === "gold" ? (
            <Crown size={18} className="text-yellow-400" />
          ) : podium ? (
            <Medal
              size={16}
              className={
                podium === "silver" ? "text-gray-300" : "text-amber-600"
              }
            />
          ) : (
            entry.posicao
          )}
        </span>
        <motion.div
          animate={isCurrentUser ? { scale: [1, 1.05, 1] } : {}}
          transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
          className="h-10 w-10 rounded-full bg-accent/30 flex items-center justify-center text-sm font-bold shrink-0"
        >
          {entry.display_name.charAt(0).toUpperCase()}
        </motion.div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold truncate">
            {entry.display_name}
            {isCurrentUser && (
              <span className="text-xs text-accent ml-1">(você)</span>
            )}
          </p>
          <p className="text-xs text-muted">@{entry.username}</p>
        </div>
        <span className="text-sm font-bold text-accent shrink-0">
          {formatXp(entry.xp_semana)} XP
        </span>
      </Link>
    </motion.div>
  );
}

interface LeaderboardListProps {
  entries: LeaderboardEntry[];
  currentUserId?: string;
  relegationFrom?: number;
}

function podiumForPosition(pos: number): "gold" | "silver" | "bronze" | null {
  if (pos === 1) return "gold";
  if (pos === 2) return "silver";
  if (pos === 3) return "bronze";
  return null;
}

export function LeaderboardList({
  entries,
  currentUserId,
  relegationFrom,
}: LeaderboardListProps) {
  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="flex flex-col gap-1"
    >
      {entries.map((entry) => (
        <div key={entry.profile_id}>
          {relegationFrom && entry.posicao === relegationFrom && (
            <div className="text-center text-xs text-red-400 py-2 font-semibold">
              ZONA DE REBAIXAMENTO
            </div>
          )}
          <RankRow
            entry={entry}
            isCurrentUser={entry.profile_id === currentUserId}
            showRelegation={
              relegationFrom ? entry.posicao >= relegationFrom : false
            }
            podium={podiumForPosition(entry.posicao)}
          />
        </div>
      ))}
    </motion.div>
  );
}
