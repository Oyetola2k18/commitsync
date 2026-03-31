"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Minus, Users, FileText, CheckCircle2 } from "lucide-react";
import { NeonButton } from "@/components/ui";
import toast from "react-hot-toast";

interface ProgressInputModalProps {
  challenge: {
    _id: string;
    title: string;
    platform: string;
    targetPosts: number;
  };
  currentPosts: number;
  currentFollowers: number;
  token: string;
  onSuccess: (weekTotal: number, followers: number) => void;
  onClose: () => void;
}

export function ProgressInputModal({
  challenge,
  currentPosts,
  currentFollowers,
  token,
  onSuccess,
  onClose,
}: ProgressInputModalProps) {
  const [posts, setPosts] = useState(0);
  const [followers, setFollowers] = useState(currentFollowers || 0);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          challengeId: challenge._id,
          postsCount: posts,
          followerCount: followers,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccess(true);
      setTimeout(() => {
        onSuccess(data.weekTotal, followers);
        onClose();
      }, 1200);
    } catch (err: any) {
      toast.error(err.message || "Failed to log progress");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
        style={{ background: "rgba(3,7,18,0.85)", backdropFilter: "blur(8px)" }}
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ y: 40, scale: 0.96 }}
          animate={{ y: 0, scale: 1 }}
          exit={{ y: 40, scale: 0.96 }}
          transition={{ type: "spring", damping: 24, stiffness: 300 }}
          className="w-full max-w-md glass-bright rounded-3xl p-6 relative overflow-hidden border border-purple-500/20"
        >
          {/* Glow */}
          <div className="absolute top-0 right-0 w-40 h-40 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />

          {/* Success overlay */}
          <AnimatePresence>
            {success && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-0 flex flex-col items-center justify-center bg-dark-800/90 rounded-3xl z-10"
              >
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 0.4 }}
                >
                  <CheckCircle2 className="w-16 h-16 text-cyan-400 mb-3" />
                </motion.div>
                <p className="font-display font-bold text-xl text-cyan-400">Logged! 🔥</p>
                <p className="text-white/50 text-sm mt-1">Keep that momentum</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div>
              <p className="text-xs font-mono text-white/40 uppercase tracking-wider mb-1">Log Today's Progress</p>
              <h3 className="font-display font-bold text-lg">{challenge.title}</h3>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-xl flex items-center justify-center text-white/40 hover:text-white/70 hover:bg-white/5 transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-5">
            {/* Posts counter */}
            <div>
              <label className="block text-xs font-mono text-white/50 uppercase tracking-wider mb-3">
                {challenge.platform} Posts Today
              </label>
              <div className="flex items-center gap-4 justify-center">
                <button
                  onClick={() => setPosts(Math.max(0, posts - 1))}
                  className="w-11 h-11 rounded-xl glass border border-white/10 flex items-center justify-center text-white/60 hover:text-white hover:border-white/20 transition-all active:scale-95"
                >
                  <Minus className="w-5 h-5" />
                </button>
                <motion.div
                  key={posts}
                  initial={{ scale: 1.3, opacity: 0.7 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="w-24 text-center"
                >
                  <span className="font-display font-extrabold text-5xl gradient-text">{posts}</span>
                </motion.div>
                <button
                  onClick={() => setPosts(posts + 1)}
                  className="w-11 h-11 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-300 hover:bg-purple-500/30 transition-all active:scale-95"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
              <p className="text-center text-xs text-white/30 font-mono mt-2">
                Week total will be: <span className="text-white/60">{currentPosts + posts}</span> / {challenge.targetPosts}
              </p>
            </div>

            {/* Follower count */}
            <div>
              <label className="block text-xs font-mono text-white/50 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" />
                Current Follower Count
              </label>
              <input
                type="number"
                value={followers}
                onChange={(e) => setFollowers(Math.max(0, parseInt(e.target.value) || 0))}
                className="neon-input w-full px-4 py-3 rounded-xl text-sm text-center font-mono text-lg"
                placeholder="0"
              />
              {currentFollowers > 0 && followers > currentFollowers && (
                <p className="text-xs text-cyan-400 font-mono mt-1 text-center">
                  +{(followers - currentFollowers).toLocaleString()} followers gained 📈
                </p>
              )}
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-mono text-white/50 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                Notes (optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="What did you post today?"
                maxLength={280}
                rows={2}
                className="neon-input w-full px-4 py-3 rounded-xl text-sm resize-none"
              />
            </div>

            <NeonButton
              variant="primary"
              size="lg"
              loading={loading}
              onClick={handleSubmit}
              className="w-full"
            >
              Log Progress 🚀
            </NeonButton>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
