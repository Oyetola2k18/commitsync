"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { Zap, Target, Trophy, Users, ArrowRight, Flame } from "lucide-react";
import Link from "next/link";

export default function LandingPage() {
  const { firebaseUser, dbUser, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && firebaseUser) {
      if (dbUser) router.push("/dashboard");
      else router.push("/setup");
    }
  }, [firebaseUser, dbUser, loading, router]);

  const features = [
    {
      icon: <Target className="w-6 h-6" />,
      title: "Set Weekly Targets",
      desc: "Define your posting goals and challenge friends to match them.",
      color: "purple",
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: "Track Daily Progress",
      desc: "Log posts and follower counts every day. Watch your momentum build.",
      color: "blue",
    },
    {
      icon: <Trophy className="w-6 h-6" />,
      title: "Win or Wear the Badge",
      desc: "Hit your target = winner. Miss it = Loser Badge on your profile.",
      color: "cyan",
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Friend Leaderboard",
      desc: "See who's consistent and who's making excuses in real-time.",
      color: "pink",
    },
  ];

  return (
    <div className="min-h-screen bg-neon-grid overflow-hidden">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-bold text-lg tracking-tight">
              Commit<span className="text-neon-purple">Sync</span>
            </span>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <Link
              href="/login"
              className="px-5 py-2 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-sm font-medium hover:bg-purple-500/20 hover:border-purple-500/50 transition-all"
            >
              Sign In
            </Link>
          </motion.div>
        </div>
      </nav>

      {/* Hero */}
      <div className="pt-32 pb-20 px-6 text-center relative">
        {/* Floating orbs */}
        <div className="absolute top-20 left-1/4 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-40 right-1/4 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-purple-500/20 text-purple-300 text-sm mb-8">
            <Flame className="w-4 h-4" />
            <span>Consistency is the new clout</span>
          </div>

          <h1 className="font-display font-extrabold text-5xl md:text-7xl lg:text-8xl leading-[0.95] tracking-tight mb-6">
            Stop Making
            <br />
            <span className="gradient-text">Excuses.</span>
            <br />
            Start Posting.
          </h1>

          <p className="text-white/50 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed font-body">
            CommitSync holds you accountable to your content goals. Challenge
            friends, track daily progress, and earn your wins — or wear the
            badge.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              href="/login"
              className="group flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-purple-500 to-blue-500 text-white font-display font-bold text-lg shadow-neon-purple hover:shadow-neon-blue transition-all duration-300 hover:scale-105"
            >
              Start Your Streak
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <span className="text-white/30 text-sm">Free • No credit card required</span>
          </div>
        </motion.div>

        {/* Mock challenge card */}
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.7 }}
          className="mt-20 max-w-sm mx-auto"
        >
          <div className="glass-bright rounded-3xl p-6 relative overflow-hidden card-hover">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl" />
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-white/40 text-xs font-mono uppercase tracking-wider">Week 3 of Challenge</p>
                <h3 className="font-display font-bold text-lg mt-1">TikTok Grind 🎬</h3>
              </div>
              <span className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono">
                ACTIVE
              </span>
            </div>

            <div className="space-y-3 mb-4">
              {[
                { name: "you", posts: 3, target: 4, avatar: "🦊", winning: false },
                { name: "alex_creates", posts: 4, target: 4, avatar: "🐺", winning: true },
              ].map((p) => (
                <div key={p.name} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-dark-700 flex items-center justify-center text-sm">
                    {p.avatar}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs text-white/60">{p.name}</span>
                      <span className="text-xs font-mono text-white/80">
                        {p.posts}/{p.target}
                      </span>
                    </div>
                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, (p.posts / p.target) * 100)}%` }}
                        transition={{ delay: 0.8, duration: 1, ease: "easeOut" }}
                        className={`h-full rounded-full ${
                          p.winning
                            ? "bg-gradient-to-r from-cyan-400 to-blue-400"
                            : "bg-gradient-to-r from-purple-400 to-purple-600"
                        }`}
                      />
                    </div>
                  </div>
                  {!p.winning && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/20 border border-red-500/30 text-red-400">
                      😬
                    </span>
                  )}
                </div>
              ))}
            </div>

            <div className="text-center text-xs text-white/30 font-mono">
              Resets in 4 days • Monday 00:00
            </div>
          </div>
        </motion.div>
      </div>

      {/* Features */}
      <div className="max-w-6xl mx-auto px-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="font-display font-bold text-3xl md:text-5xl mb-4">
            Built for <span className="text-neon-purple">Accountability</span>
          </h2>
          <p className="text-white/40 max-w-xl mx-auto">
            Every feature designed to keep you consistent and your friends honest.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass rounded-2xl p-6 card-hover border border-white/5"
            >
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${
                  f.color === "purple"
                    ? "bg-purple-500/10 text-purple-400"
                    : f.color === "blue"
                    ? "bg-blue-500/10 text-blue-400"
                    : f.color === "cyan"
                    ? "bg-cyan-500/10 text-cyan-400"
                    : "bg-pink-500/10 text-pink-400"
                }`}
              >
                {f.icon}
              </div>
              <h3 className="font-display font-bold text-lg mb-2">{f.title}</h3>
              <p className="text-white/50 text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="max-w-4xl mx-auto px-6 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="glass-bright rounded-3xl p-12 relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-blue-500/5" />
          <h2 className="font-display font-extrabold text-4xl md:text-5xl mb-4 relative">
            Ready to <span className="gradient-text">Commit?</span>
          </h2>
          <p className="text-white/50 mb-8 relative">
            Join creators who refuse to ghost their audience.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-3 px-10 py-4 rounded-2xl bg-gradient-to-r from-purple-500 to-blue-500 text-white font-display font-bold text-lg shadow-neon-purple hover:scale-105 transition-transform relative"
          >
            Get Started Free
            <ArrowRight className="w-5 h-5" />
          </Link>
        </motion.div>
      </div>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 text-center text-white/20 text-sm">
        <p>© 2024 CommitSync. Built for creators who mean it.</p>
      </footer>
    </div>
  );
}
