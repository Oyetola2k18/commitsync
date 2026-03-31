"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/hooks/useAuth";
import { LayoutDashboard, Swords, Users, User, Zap, LogOut, Bell, BarChart2, Settings, Check, Trophy } from "lucide-react";
import { signOut } from "@/lib/firebase/client";
import toast from "react-hot-toast";

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/challenges", icon: Swords, label: "Challenges" },
  { href: "/friends", icon: Users, label: "Friends" },
  { href: "/analytics", icon: BarChart2, label: "Analytics" },
  { href: "/leaderboard", icon: Trophy, label: "Leaderboard" },
];

// ─── Notification Bell ───────────────────────────────────────────────────────
function NotificationBell({ token }: { token: string | null }) {
  const [unread, setUnread] = useState(0);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) return;
    const fetchNotifs = async () => {
      try {
        const res = await fetch("/api/notifications", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setUnread(data.unreadCount || 0);
          setNotifications(data.notifications || []);
        }
      } catch {}
    };
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 30000);
    return () => clearInterval(interval);
  }, [token]);

  const markAllRead = async () => {
    if (!token) return;
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ markAllRead: true }),
    });
    setUnread(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const notifIcons: Record<string, string> = {
    friend_request: "👋",
    friend_accepted: "🤝",
    challenge_invite: "⚔️",
    challenge_accepted: "🔥",
    challenge_declined: "❌",
    weekly_result: "📊",
    loser_badge: "😬",
    streak_milestone: "🔥",
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-8 h-8 rounded-xl flex items-center justify-center text-white/40 hover:text-white/70 hover:bg-white/5 transition-all relative"
      >
        <Bell className="w-4 h-4" />
        {unread > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-purple-500 rounded-full text-[9px] font-bold text-white flex items-center justify-center"
          >
            {unread > 9 ? "9+" : unread}
          </motion.span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-10 w-80 glass-bright rounded-2xl border border-purple-500/20 shadow-glass-lg z-50 overflow-hidden"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
                <span className="font-display font-bold text-sm">Notifications</span>
                {unread > 0 && (
                  <button
                    onClick={markAllRead}
                    className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1"
                  >
                    <Check className="w-3 h-3" />
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="py-8 text-center text-white/30 text-sm">
                    <Bell className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    No notifications yet
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n._id}
                      className={`px-4 py-3 border-b border-white/5 last:border-0 transition-colors ${
                        !n.read ? "bg-purple-500/5" : ""
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span className="text-base mt-0.5">{notifIcons[n.type] || "📣"}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-white/90 leading-snug">{n.title}</p>
                          <p className="text-xs text-white/40 mt-0.5 leading-snug">{n.message}</p>
                          <p className="text-[10px] text-white/25 font-mono mt-1">
                            {new Date(n.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        {!n.read && (
                          <div className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-2 flex-shrink-0" />
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function AppShell({ children }: { children: React.ReactNode }) {
  const { firebaseUser, dbUser, loading, token } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading) {
      if (!firebaseUser) router.push("/login");
      else if (!dbUser) router.push("/setup");
    }
  }, [firebaseUser, dbUser, loading, router]);

  const handleSignOut = async () => {
    await signOut();
    toast.success("Signed out");
    router.push("/");
  };

  if (loading || !dbUser) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neon-grid pb-20 md:pb-0">
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5 h-16">
        <div className="max-w-7xl mx-auto h-full px-6 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center shadow-neon-purple">
              <Zap className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-display font-bold text-base tracking-tight hidden sm:block">
              Commit<span className="text-purple-400">Sync</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    active
                      ? "bg-purple-500/15 text-purple-300 border border-purple-500/20"
                      : "text-white/50 hover:text-white/80 hover:bg-white/5"
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <NotificationBell token={token} />
            <Link
              href={`/profile/${dbUser.username}`}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-white/5 transition-all group"
            >
              <div className="relative">
                <div className="w-7 h-7 rounded-full overflow-hidden border border-purple-500/30">
                  <Image
                    src={dbUser.photoURL || `https://api.dicebear.com/8.x/adventurer-neutral/svg?seed=${dbUser.username}`}
                    alt={dbUser.displayName}
                    width={28}
                    height={28}
                    className="w-full h-full object-cover"
                  />
                </div>
                {dbUser.hasLoserBadge && (
                  <span className="absolute -top-1 -right-1 text-xs">😬</span>
                )}
              </div>
              <span className="text-sm text-white/70 group-hover:text-white/90 transition-colors hidden sm:block font-medium">
                @{dbUser.username}
              </span>
            </Link>
            <Link
              href="/settings"
              className="w-8 h-8 rounded-xl flex items-center justify-center text-white/30 hover:text-white/60 hover:bg-white/5 transition-all"
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </Link>
            <button
              onClick={handleSignOut}
              className="w-8 h-8 rounded-xl flex items-center justify-center text-white/30 hover:text-red-400 hover:bg-red-500/10 transition-all"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      <main className="pt-16 max-w-7xl mx-auto px-4 sm:px-6 py-8">{children}</main>

      <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden glass border-t border-white/5">
        <div className="flex items-center justify-around px-4 py-3">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
                  active ? "text-purple-400" : "text-white/30"
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="text-[10px]">{item.label}</span>
              </Link>
            );
          })}
          <Link
            href={`/profile/${dbUser.username}`}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
              pathname.startsWith("/profile") ? "text-purple-400" : "text-white/30"
            }`}
          >
            <User className="w-5 h-5" />
            <span className="text-[10px]">Profile</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
