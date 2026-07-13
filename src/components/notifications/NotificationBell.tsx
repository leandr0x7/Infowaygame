"use client";

import Link from "next/link";
import { Bell } from "@/lib/icons/game";
import { motion, AnimatePresence } from "framer-motion";
import { useNotifications } from "@/hooks/useNotifications";

export function NotificationBell() {
  const { unread } = useNotifications();

  return (
    <Link
      href="/notificacoes"
      aria-label="Notificações"
      className="relative flex items-center justify-center rounded-full bg-surface-elevated border border-surface-border h-9 w-9 hover:border-accent/50 transition-colors"
    >
      <motion.div
        animate={unread > 0 ? { rotate: [0, -12, 12, -8, 8, 0] } : {}}
        transition={
          unread > 0
            ? { duration: 0.6, repeat: Infinity, repeatDelay: 4 }
            : undefined
        }
      >
        <Bell size={16} className={unread > 0 ? "text-accent" : "text-muted"} />
      </motion.div>
      <AnimatePresence>
        {unread > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 15 }}
            className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center"
          >
            {unread > 9 ? "9+" : unread}
          </motion.span>
        )}
      </AnimatePresence>
    </Link>
  );
}
