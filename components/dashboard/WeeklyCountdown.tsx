"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { differenceInSeconds, nextMonday, startOfDay } from "date-fns";
import { RefreshCw, Zap } from "lucide-react";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function getTimeUntilReset() {
  const now = new Date();
  const reset = startOfDay(nextMonday(now));
  const totalSeconds = Math.max(0, differenceInSeconds(reset, now));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, totalSeconds };
}

interface WeeklyResetBannerProps {
  isUrgent?: boolean; // show when ≤ 24h left
}

export function WeeklyCountdown() {
  const [time, setTime] = useState(getTimeUntilReset());
  const [justReset, setJustReset] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      const next = getTimeUntilReset();
      // Detect reset moment
      if (time.totalSeconds > 5 && next.totalSeconds <= 5) {
        setJustReset(true);
        setTimeout(() => setJustReset(false), 4000);
      }
      setTime(next);
    }, 1000);
    return () => clearInterval(interval);
  }, [time.totalSeconds]);

  const isUrgent = time.days === 0 && time.hours < 6;
  const isCritical = time.days === 0 && time.hours === 0;

  return (
    <div className="relative">
      <AnimatePresence>
        {justReset && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="absolute inset-0 flex items-center justify-center bg-dark-900/95 rounded-2xl z-10"
          >
            <div className="text-center">
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 0.8, ease: "easeInOut" }}
              >
                <RefreshCw className="w-8 h-8 text-cyan-400 mx-auto mb-2" />
              </motion.div>
              <p className="font-display font-bold text-cyan-400 text-lg">Week Reset!</p>
              <p className="text-white/50 text-sm">Posts back to zero — let's go 🚀</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className={`glass rounded-2xl p-4 border transition-all ${
        isCritical
          ? "border-red-500/40 bg-red-500/5"
          : isUrgent
          ? "border-orange-500/30 bg-orange-500/5"
          : "border-white/5"
      }`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-mono text-white/40 uppercase tracking-wider flex items-center gap-1.5 mb-1">
              <RefreshCw className="w-3 h-3" />
              {isCritical ? "⚡ Resets very soon" : isUrgent ? "⚠️ Resets soon" : "Weekly reset in"}
            </p>
            <div className="flex items-center gap-3">
              {time.days > 0 && (
                <TimeUnit value={time.days} label="days" urgent={isUrgent} />
              )}
              <TimeUnit value={time.hours} label="hrs" urgent={isUrgent} />
              <TimeUnit value={time.minutes} label="min" urgent={isUrgent} />
              <TimeUnit value={time.seconds} label="sec" urgent={isUrgent} />
            </div>
          </div>
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
            isCritical
              ? "bg-red-500/15 text-red-400"
              : isUrgent
              ? "bg-orange-500/15 text-orange-400"
              : "bg-purple-500/10 text-purple-400"
          }`}>
            <Zap className="w-5 h-5" />
          </div>
        </div>
      </div>
    </div>
  );
}

function TimeUnit({ value, label, urgent }: { value: number; label: string; urgent: boolean }) {
  return (
    <div className="text-center">
      <motion.div
        key={value}
        initial={{ y: -6, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className={`font-display font-extrabold text-2xl tabular-nums ${
          urgent ? "text-orange-400" : "text-white"
        }`}
      >
        {pad(value)}
      </motion.div>
      <div className="text-[9px] font-mono text-white/30 uppercase">{label}</div>
    </div>
  );
}

// Compact inline version for challenge cards
export function ResetCountdownBadge() {
  const [time, setTime] = useState(getTimeUntilReset());

  useEffect(() => {
    const interval = setInterval(() => setTime(getTimeUntilReset()), 1000);
    return () => clearInterval(interval);
  }, []);

  const isUrgent = time.days === 0 && time.hours < 6;

  const label = time.days > 0
    ? `${time.days}d ${pad(time.hours)}h`
    : `${pad(time.hours)}:${pad(time.minutes)}:${pad(time.seconds)}`;

  return (
    <span className={`text-xs font-mono px-2 py-0.5 rounded-full ${
      isUrgent
        ? "bg-orange-500/10 border border-orange-500/30 text-orange-400"
        : "bg-white/5 border border-white/10 text-white/40"
    }`}>
      ↺ {label}
    </span>
  );
}
