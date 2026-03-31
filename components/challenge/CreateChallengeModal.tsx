"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Swords, Search, ChevronDown } from "lucide-react";
import { NeonButton, Avatar } from "@/components/ui";
import toast from "react-hot-toast";

const PLATFORMS = ["TikTok", "Instagram", "YouTube", "Twitter", "LinkedIn", "Other"];

interface CreateChallengeModalProps {
  token: string;
  friends: any[];
  onSuccess: () => void;
  onClose: () => void;
}

export function CreateChallengeModal({ token, friends, onSuccess, onClose }: CreateChallengeModalProps) {
  const [title, setTitle] = useState("");
  const [platform, setPlatform] = useState("TikTok");
  const [targetPosts, setTargetPosts] = useState(4);
  const [description, setDescription] = useState("");
  const [challengerSearch, setChallengerSearch] = useState("");
  const [selectedFriend, setSelectedFriend] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

  const filteredFriends = friends.filter((f) =>
    f.username.toLowerCase().includes(challengerSearch.toLowerCase()) ||
    f.displayName.toLowerCase().includes(challengerSearch.toLowerCase())
  );

  const handleCreate = async () => {
    if (!title || !platform || !targetPosts || !selectedFriend) return;
    setLoading(true);
    try {
      const res = await fetch("/api/challenges", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          platform,
          targetPosts,
          description,
          challengerUsername: selectedFriend.username,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success("Challenge sent! 🗡️");
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(err.message || "Failed to create challenge");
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
        style={{ background: "rgba(3,7,18,0.88)", backdropFilter: "blur(8px)" }}
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ y: 40, scale: 0.96 }}
          animate={{ y: 0, scale: 1 }}
          exit={{ y: 40, scale: 0.96 }}
          transition={{ type: "spring", damping: 24, stiffness: 300 }}
          className="w-full max-w-lg glass-bright rounded-3xl border border-purple-500/20 overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center">
                <Swords className="w-4 h-4 text-purple-400" />
              </div>
              <div>
                <h3 className="font-display font-bold text-base">New Challenge</h3>
                <p className="text-white/40 text-xs">Step {step} of 2</p>
              </div>
            </div>
            <button onClick={onClose} className="w-8 h-8 rounded-xl flex items-center justify-center text-white/40 hover:text-white/70 hover:bg-white/5 transition-all">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Progress bar */}
          <div className="h-0.5 bg-white/5">
            <motion.div
              animate={{ width: step === 1 ? "50%" : "100%" }}
              className="h-full bg-gradient-to-r from-purple-500 to-blue-500"
              transition={{ duration: 0.4 }}
            />
          </div>

          <div className="p-6">
            <AnimatePresence mode="wait">
              {step === 1 ? (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-xs font-mono text-white/50 uppercase tracking-wider mb-2">Challenge Title</label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Post 4 TikToks per week"
                      maxLength={100}
                      className="neon-input w-full px-4 py-3 rounded-xl text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono text-white/50 uppercase tracking-wider mb-2">Platform</label>
                      <div className="relative">
                        <select
                          value={platform}
                          onChange={(e) => setPlatform(e.target.value)}
                          className="neon-input w-full px-4 py-3 rounded-xl text-sm appearance-none cursor-pointer"
                        >
                          {PLATFORMS.map((p) => (
                            <option key={p} value={p} className="bg-dark-800">{p}</option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-white/50 uppercase tracking-wider mb-2">Posts / Week</label>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setTargetPosts(Math.max(1, targetPosts - 1))}
                          className="w-10 h-10 rounded-xl glass border border-white/10 flex items-center justify-center text-white/60 hover:text-white transition-all"
                        >
                          −
                        </button>
                        <div className="flex-1 text-center font-display font-bold text-2xl text-purple-400">
                          {targetPosts}
                        </div>
                        <button
                          onClick={() => setTargetPosts(targetPosts + 1)}
                          className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/20 flex items-center justify-center text-purple-300 hover:bg-purple-500/25 transition-all"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-white/50 uppercase tracking-wider mb-2">Description (optional)</label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Any extra rules or context?"
                      maxLength={300}
                      rows={2}
                      className="neon-input w-full px-4 py-3 rounded-xl text-sm resize-none"
                    />
                  </div>

                  <NeonButton
                    onClick={() => setStep(2)}
                    disabled={!title.trim()}
                    size="lg"
                    className="w-full"
                  >
                    Choose Opponent →
                  </NeonButton>
                </motion.div>
              ) : (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-xs font-mono text-white/50 uppercase tracking-wider mb-2">Choose from Friends</label>
                    <div className="relative mb-3">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                      <input
                        type="text"
                        value={challengerSearch}
                        onChange={(e) => setChallengerSearch(e.target.value)}
                        placeholder="Search friends..."
                        className="neon-input w-full pl-9 pr-4 py-2.5 rounded-xl text-sm"
                      />
                    </div>

                    {friends.length === 0 ? (
                      <div className="text-center py-8 text-white/30 text-sm">
                        No friends yet — add some first!
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-52 overflow-y-auto">
                        {filteredFriends.map((friend) => (
                          <button
                            key={friend._id}
                            onClick={() => setSelectedFriend(friend)}
                            className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
                              selectedFriend?._id === friend._id
                                ? "bg-purple-500/15 border border-purple-500/30"
                                : "glass border border-transparent hover:border-white/10"
                            }`}
                          >
                            <Avatar src={friend.photoURL} username={friend.username} size={36} />
                            <div className="text-left flex-1">
                              <p className="text-sm font-medium">{friend.displayName}</p>
                              <p className="text-xs text-white/40">@{friend.username}</p>
                            </div>
                            {selectedFriend?._id === friend._id && (
                              <div className="w-5 h-5 rounded-full bg-purple-500 flex items-center justify-center">
                                <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                </svg>
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex gap-3">
                    <NeonButton variant="secondary" onClick={() => setStep(1)} className="flex-1">
                      ← Back
                    </NeonButton>
                    <NeonButton
                      onClick={handleCreate}
                      loading={loading}
                      disabled={!selectedFriend}
                      className="flex-1"
                    >
                      Send Challenge ⚡
                    </NeonButton>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
