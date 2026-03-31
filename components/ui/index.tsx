"use client";

import { motion, HTMLMotionProps } from "framer-motion";
import Image from "next/image";
import { cn } from "@/utils/cn";
import { Flame, Trophy, TrendingDown } from "lucide-react";

// ─── GlassCard ───────────────────────────────────────────────────────────────
interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  glow?: "purple" | "blue" | "cyan" | "none";
  onClick?: () => void;
}

export function GlassCard({ children, className, hover = false, glow = "none", onClick }: GlassCardProps) {
  return (
    <motion.div
      onClick={onClick}
      whileHover={hover ? { y: -2 } : undefined}
      className={cn(
        "glass rounded-2xl border border-white/5",
        hover && "cursor-pointer transition-all duration-300 hover:border-purple-500/30 hover:shadow-[0_0_30px_rgba(168,85,247,0.1)]",
        glow === "purple" && "shadow-neon-purple border-purple-500/20",
        glow === "blue" && "shadow-neon-blue border-blue-500/20",
        glow === "cyan" && "shadow-neon-green border-cyan-500/20",
        className
      )}
    >
      {children}
    </motion.div>
  );
}

// ─── NeonButton ──────────────────────────────────────────────────────────────
interface NeonButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  children: React.ReactNode;
}

export function NeonButton({
  variant = "primary",
  size = "md",
  loading = false,
  children,
  className,
  disabled,
  ...props
}: NeonButtonProps) {
  const base = "inline-flex items-center justify-center gap-2 font-display font-bold rounded-xl transition-all active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed";

  const variants = {
    primary: "bg-gradient-to-r from-purple-500 to-blue-500 text-white hover:opacity-90 shadow-neon-purple hover:shadow-neon-blue",
    secondary: "glass border border-purple-500/30 text-purple-300 hover:bg-purple-500/10 hover:border-purple-500/50",
    danger: "bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 hover:border-red-500/50",
    ghost: "text-white/50 hover:text-white/80 hover:bg-white/5",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-5 py-2.5 text-sm",
    lg: "px-7 py-3.5 text-base",
  };

  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={cn(base, variants[variant], sizes[size], className)}
    >
      {loading ? (
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
          className="w-4 h-4 border-2 border-current border-t-transparent rounded-full"
        />
      ) : (
        children
      )}
    </button>
  );
}

// ─── LoserBadge ──────────────────────────────────────────────────────────────
export function LoserBadge({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const sizes = {
    sm: "px-2 py-0.5 text-[10px] gap-1",
    md: "px-3 py-1 text-xs gap-1.5",
    lg: "px-4 py-1.5 text-sm gap-2",
  };
  const iconSizes = { sm: "w-3 h-3", md: "w-3.5 h-3.5", lg: "w-4 h-4" };

  return (
    <motion.div
      animate={{
        boxShadow: [
          "0 0 8px rgba(239,68,68,0.4)",
          "0 0 20px rgba(239,68,68,0.8)",
          "0 0 8px rgba(239,68,68,0.4)",
        ],
      }}
      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      className={cn(
        "inline-flex items-center rounded-full bg-red-500/15 border border-red-500/40 text-red-400 font-mono font-medium",
        sizes[size]
      )}
    >
      <TrendingDown className={iconSizes[size]} />
      <span>LOSER</span>
    </motion.div>
  );
}

// ─── WinnerBadge ─────────────────────────────────────────────────────────────
export function WinnerBadge({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const sizes = {
    sm: "px-2 py-0.5 text-[10px] gap-1",
    md: "px-3 py-1 text-xs gap-1.5",
    lg: "px-4 py-1.5 text-sm gap-2",
  };
  const iconSizes = { sm: "w-3 h-3", md: "w-3.5 h-3.5", lg: "w-4 h-4" };

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 font-mono font-medium",
        sizes[size]
      )}
    >
      <Trophy className={iconSizes[size]} />
      <span>WINNER</span>
    </div>
  );
}

// ─── StreakBadge ──────────────────────────────────────────────────────────────
export function StreakBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400 text-xs font-mono">
      <Flame className="w-3 h-3" />
      <span>{count} week streak</span>
    </div>
  );
}

// ─── Avatar ───────────────────────────────────────────────────────────────────
interface AvatarProps {
  src?: string;
  username: string;
  size?: number;
  className?: string;
  showBadge?: boolean;
}

export function Avatar({ src, username, size = 40, className, showBadge }: AvatarProps) {
  const imgSrc = src || `https://api.dicebear.com/8.x/adventurer-neutral/svg?seed=${username}`;
  return (
    <div
      className={cn("relative rounded-full overflow-hidden border border-white/10 flex-shrink-0 bg-dark-700", className)}
      style={{ width: size, height: size }}
    >
      <Image
        src={imgSrc}
        alt={username}
        width={size}
        height={size}
        className="w-full h-full object-cover"
      />
      {showBadge && (
        <span className="absolute -top-1 -right-1 text-xs leading-none">😬</span>
      )}
    </div>
  );
}

// ─── StatCard ─────────────────────────────────────────────────────────────────
interface StatCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  color?: "purple" | "cyan" | "blue" | "orange" | "red";
  subtitle?: string;
}

export function StatCard({ label, value, icon, color = "purple", subtitle }: StatCardProps) {
  const colors = {
    purple: { bg: "bg-purple-500/10", text: "text-purple-400", border: "border-purple-500/20" },
    cyan: { bg: "bg-cyan-500/10", text: "text-cyan-400", border: "border-cyan-500/20" },
    blue: { bg: "bg-blue-500/10", text: "text-blue-400", border: "border-blue-500/20" },
    orange: { bg: "bg-orange-500/10", text: "text-orange-400", border: "border-orange-500/20" },
    red: { bg: "bg-red-500/10", text: "text-red-400", border: "border-red-500/20" },
  };
  const c = colors[color];

  return (
    <div className={cn("glass rounded-2xl p-5 border", c.border)}>
      <div className="flex items-start justify-between mb-3">
        <p className="text-white/40 text-xs font-mono uppercase tracking-wider">{label}</p>
        {icon && (
          <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center", c.bg, c.text)}>
            {icon}
          </div>
        )}
      </div>
      <div className={cn("font-display font-extrabold text-3xl", c.text)}>{value}</div>
      {subtitle && <p className="text-white/30 text-xs mt-1">{subtitle}</p>}
    </div>
  );
}

// ─── ProgressBar ─────────────────────────────────────────────────────────────
interface ProgressBarProps {
  value: number;
  max: number;
  color?: "purple" | "cyan" | "blue";
  height?: number;
  animated?: boolean;
  showLabel?: boolean;
}

export function ProgressBar({ value, max, color = "purple", height = 6, animated = true, showLabel = false }: ProgressBarProps) {
  const pct = Math.min(100, max > 0 ? (value / max) * 100 : 0);
  const isComplete = pct >= 100;

  const gradients = {
    purple: isComplete ? "from-cyan-400 to-blue-400" : "from-purple-400 to-purple-600",
    cyan: "from-cyan-400 to-blue-500",
    blue: "from-blue-400 to-blue-600",
  };

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between text-xs font-mono text-white/50 mb-1">
          <span>{value} posts</span>
          <span>{max} target</span>
        </div>
      )}
      <div
        className="w-full bg-white/5 rounded-full overflow-hidden"
        style={{ height }}
      >
        <motion.div
          initial={animated ? { width: 0 } : undefined}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className={cn("h-full rounded-full bg-gradient-to-r", gradients[color])}
        />
      </div>
    </div>
  );
}

// ─── EmptyState ───────────────────────────────────────────────────────────────
export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center px-6">
      <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center text-white/20 mb-4">
        {icon}
      </div>
      <h3 className="font-display font-bold text-lg text-white/60 mb-2">{title}</h3>
      <p className="text-white/30 text-sm max-w-xs mb-6">{description}</p>
      {action}
    </div>
  );
}
