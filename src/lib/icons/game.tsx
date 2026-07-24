"use client";

/**
 * Ícones de jogo (Game Icons) com API compatível ao Lucide (`size` + `className`).
 * Usar em Arena, recompensas, atividades, ofensiva, etc.
 * NÃO usar em PatenteIcon / podiums de ranking (artes manuais).
 */
import type { CSSProperties, ReactElement } from "react";
import type { IconType } from "react-icons";
import Image from "next/image";
import {
  GiArcheryTarget,
  GiBackwardTime,
  GiBoltSpellCast,
  GiBookCover,
  GiBroadsword,
  GiCalendar,
  GiCancel,
  GiCharacter,
  GiChatBubble,
  GiCheckMark,
  GiCheckeredFlag,
  GiChecklist,
  GiClockwiseRotation,
  GiConversation,
  GiCrossMark,
  GiCrown,
  GiCycle,
  GiDiamondTrophy,
  GiDungeonGate,
  GiEnvelope,
  GiExitDoor,
  GiFire,
  GiFlame,
  GiGraduateCap,
  GiInfo,
  GiLaurelsTrophy,
  GiLifeInTheBalance,
  GiLockedChest,
  GiMedal,
  GiMoon,
  GiMute,
  GiNotebook,
  GiOpenBook,
  GiPadlock,
  GiPencil,
  GiPerson,
  GiPlayButton,
  GiPresent,
  GiReloadGunBarrel,
  GiReturnArrow,
  GiRingingBell,
  GiRocket,
  GiRoundStar,
  GiScrollUnfurled,
  GiSettingsKnobs,
  GiShrug,
  GiSpeaker,
  GiSpeedometer,
  GiStarStruck,
  GiStopwatch,
  GiSwordClash,
  GiSwordsPower,
  GiTeamIdea,
  GiThreeFriends,
  GiThumbUp,
  GiTrashCan,
  GiTreasureMap,
  GiTrophyCup,
  GiWeightLiftingUp,
} from "react-icons/gi";

export type GameIconProps = {
  size?: number | string;
  className?: string;
  color?: string;
  title?: string;
  /** Compat Lucide — react-icons usa fill no SVG por padrão. */
  fill?: string;
  fillOpacity?: number;
  style?: CSSProperties;
  "aria-hidden"?: boolean | "true" | "false";
  "aria-label"?: string;
  strokeWidth?: number;
};

export type GameIconComponent = (props: GameIconProps) => ReactElement;

function wrap(Icon: IconType, displayName: string): GameIconComponent {
  function Wrapped({
    size = 24,
    className,
    color,
    title,
    fill,
    fillOpacity,
    style,
    strokeWidth: _strokeWidth,
    ...rest
  }: GameIconProps) {
    const px =
      typeof size === "string" ? Number.parseInt(size, 10) || 24 : size;
    return (
      <Icon
        size={px}
        className={className}
        color={color ?? fill}
        title={title}
        style={{
          ...style,
          ...(fillOpacity != null ? { opacity: fillOpacity } : null),
        }}
        {...rest}
      />
    );
  }
  Wrapped.displayName = displayName;
  return Wrapped;
}

/** Tipo genérico para mapas de ícones (substitui LucideIcon). */
export type AppIcon = GameIconComponent;

// ── Semânticos de jogo ──────────────────────────────────────────────
export const Trophy = wrap(GiTrophyCup, "Trophy");
export const LaurelsTrophy = wrap(GiLaurelsTrophy, "LaurelsTrophy");
export const DiamondTrophy = wrap(GiDiamondTrophy, "DiamondTrophy");
export const Flame = wrap(GiFire, "Flame");
export const FlameAlt = wrap(GiFlame, "FlameAlt");
export const Zap = wrap(GiBoltSpellCast, "Zap");
export const Check = wrap(GiCheckMark, "Check");
export const CheckCircle2 = wrap(GiCheckMark, "CheckCircle2");
export const XCircle = wrap(GiCrossMark, "XCircle");
export const CrossMark = wrap(GiCrossMark, "CrossMark");
/** Celebração genérica (estrelas). Preferir `Check` no feedback de acerto. */
export const StarStruck = wrap(GiStarStruck, "StarStruck");
/** Feedback de erro suave — “quase lá”, sem tom punitivo. */
export const Shrug = wrap(GiShrug, "Shrug");
export const Lock = wrap(GiPadlock, "Lock");
export const LockedChest = wrap(GiLockedChest, "LockedChest");
export const Swords = wrap(GiSwordClash, "Swords");
export const Sword = wrap(GiBroadsword, "Sword");
export const SwordsPower = wrap(GiSwordsPower, "SwordsPower");
export const Target = wrap(GiArcheryTarget, "Target");
export const Star = wrap(GiRoundStar, "Star");
export const Crown = wrap(GiCrown, "Crown");
export const Medal = wrap(GiMedal, "Medal");
export const Play = wrap(GiPlayButton, "Play");
export const Calendar = wrap(GiCalendar, "Calendar");
export const BookOpen = wrap(GiOpenBook, "BookOpen");
export const Notebook = wrap(GiNotebook, "Notebook");
export const ClipboardList = wrap(GiChecklist, "ClipboardList");
export const ClipboardCheck = wrap(GiChecklist, "ClipboardCheck");
export const GraduationCap = wrap(GiGraduateCap, "GraduationCap");
export const Volume2 = wrap(GiSpeaker, "Volume2");
export const VolumeX = wrap(GiMute, "VolumeX");
export const Timer = wrap(GiStopwatch, "Timer");
export const Gauge = wrap(GiSpeedometer, "Gauge");
export const Dumbbell = wrap(GiWeightLiftingUp, "Dumbbell");
export const Users = wrap(GiThreeFriends, "Users");
export const User = wrap(GiPerson, "User");
export const UserPlus = wrap(GiTeamIdea, "UserPlus");
export const UserCheck = wrap(GiCharacter, "UserCheck");
export const MessageCircle = wrap(GiChatBubble, "MessageCircle");
export const Mail = wrap(GiEnvelope, "Mail");
export const Settings = wrap(GiSettingsKnobs, "Settings");
export const LogOut = wrap(GiExitDoor, "LogOut");
export const LifeBuoy = wrap(GiLifeInTheBalance, "LifeBuoy");
export const Info = wrap(GiInfo, "Info");
export const Bell = wrap(GiRingingBell, "Bell");
export const Gift = wrap(GiPresent, "Gift");
export const Rocket = wrap(GiRocket, "Rocket");
export const RefreshCw = wrap(GiReloadGunBarrel, "RefreshCw");
export const RotateCcw = wrap(GiCycle, "RotateCcw");
export const Award = wrap(GiMedal, "Award");
export const Hash = wrap(GiScrollUnfurled, "Hash");
export const DoorOpen = wrap(GiDungeonGate, "DoorOpen");
export const Moon = wrap(GiMoon, "Moon");
export const TrendingUp = wrap(GiCheckeredFlag, "TrendingUp");
export const TrendingDown = wrap(GiCancel, "TrendingDown");
export const ThumbsUp = wrap(GiThumbUp, "ThumbsUp");
export const Pencil = wrap(GiPencil, "Pencil");
export const Trash2 = wrap(GiTrashCan, "Trash2");
export const History = wrap(GiBackwardTime, "History");
export const ArrowLeft = wrap(GiReturnArrow, "ArrowLeft");

/** Moeda hexagonal InfoPlay (`public/icons/moeda.png`). */
export const MOEDA_ICON_SRC = "/icons/moeda.png";

export const Coins: GameIconComponent = function Coins({
  size = 24,
  className,
  title,
  style,
  fillOpacity,
  ...rest
}) {
  const px = typeof size === "string" ? Number.parseInt(size, 10) || 24 : size;
  return (
    <Image
      src={MOEDA_ICON_SRC}
      alt={title ?? "Moeda"}
      width={px}
      height={px}
      className={`inline-block shrink-0 object-contain ${className ?? ""}`}
      style={{
        ...style,
        ...(fillOpacity != null ? { opacity: fillOpacity } : null),
      }}
      unoptimized
      aria-hidden={rest["aria-hidden"]}
      aria-label={rest["aria-label"]}
    />
  );
};

export const TreasureMap = wrap(GiTreasureMap, "TreasureMap");
export const BookCover = wrap(GiBookCover, "BookCover");
export const Circle = wrap(GiRoundStar, "Circle");
export const Minus = wrap(GiCancel, "Minus");
export const Clock = wrap(GiStopwatch, "Clock");
export const LayoutDashboard = wrap(GiSettingsKnobs, "LayoutDashboard");
export const Gamepad2 = wrap(GiSwordsPower, "Gamepad2");
export const Radio = wrap(GiConversation, "Radio");
export const Lightbulb = wrap(GiBoltSpellCast, "Lightbulb");
export const MessageSquareWarning = wrap(GiConversation, "MessageSquareWarning");
export const Send = wrap(GiEnvelope, "Send");
export const Monitor = wrap(GiTreasureMap, "Monitor");
export const Loader2 = wrap(GiCycle, "Loader2");
export const BellOff = wrap(GiMute, "BellOff");
export const CheckCheck = wrap(GiCheckMark, "CheckCheck");
export const Share2 = wrap(GiConversation, "Share2");
