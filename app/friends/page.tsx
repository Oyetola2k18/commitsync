"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { Avatar, LoserBadge, StreakBadge, NeonButton, GlassCard, EmptyState } from "@/components/ui";
import AppShell from "@/components/AppShell";
import { Search, UserPlus, Check, X, Users, Flame, Trophy, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import Link from "next/link";

function FriendsContent() {
  const { dbUser, token } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const [friends, setFriends] = useState<any[]>([]);
  const [incoming, setIncoming] = useState<any[]>([]);
  const [outgoing, setOutgoing] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const searchRef = useRef<NodeJS.Timeout | null>(null);

  const fetchFriends = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [reqRes, userRes] = await Promise.all([
        fetch("/api/friends", { headers: { Authorization: `Bearer ${token}` } }),
        fetch("/api/users/me", { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      const [reqData, userData] = await Promise.all([reqRes.json(), userRes.json()]);
      setIncoming(reqData.incoming || []);
      setOutgoing(reqData.outgoing || []);
      setFriends(userData.user?.friends || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchFriends(); }, [token]);

  // Debounced search
  useEffect(() => {
    if (searchRef.current) clearTimeout(searchRef.current);
    if (!searchQuery.trim() || searchQuery.length < 2) {
      setSearchResults([]);
      return;
    }
    searchRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/users/search?q=${searchQuery}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setSearchResults(data.users || []);
      } finally {
        setSearching(false);
      }
    }, 400);
  }, [searchQuery, token]);

  const sendFriendRequest = async (username: string) => {
    setActionLoading(username);
    try {
      const res = await fetch("/api/friends", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ toUsername: username }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success("Friend request sent! 👋");
      fetchFriends();
    } catch (err: any) {
      toast.error(err.message || "Failed to send request");
    } finally {
      setActionLoading(null);
    }
  };

  const handleRequest = async (requestId: string, action: "accept" | "reject") => {
    setActionLoading(requestId);
    try {
      const res = await fetch(`/api/friends/${requestId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) throw new Error("Failed");
      toast.success(action === "accept" ? "Friend added! 🎉" : "Request declined");
      fetchFriends();
    } catch {
      toast.error("Something went wrong");
    } finally {
      setActionLoading(null);
    }
  };

  const isAlreadyFriend = (userId: string) =>
    friends.some((f: any) => f._id === userId || f._id?.toString() === userId);
  const hasPendingRequest = (userId: string) =>
    outgoing.some((r: any) => r.to?._id === userId || r.to?._id?.toString() === userId);

  if (!dbUser) return null;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="font-display font-extrabold text-3xl">Friends</h1>
        <p className="text-white/40 text-sm mt-1">Find and manage your accountability partners</p>
      </div>

      {/* Search */}
      <GlassCard className="p-5">
        <label className="block text-xs font-mono text-white/50 uppercase tracking-wider mb-3">
          Find People
        </label>
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by username..."
            className="neon-input w-full pl-10 pr-4 py-3 rounded-xl text-sm"
          />
          {searching && (
            <Loader2 className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 animate-spin" />
          )}
        </div>

        <AnimatePresence>
          {searchResults.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-3 space-y-2"
            >
              {searchResults.map((user) => {
                const alreadyFriend = isAlreadyFriend(user._id);
                const pending = hasPendingRequest(user._id);
                return (
                  <div key={user._id} className="flex items-center gap-3 p-3 glass rounded-xl border border-white/5">
                    <Avatar src={user.photoURL} username={user.username} size={40} showBadge={user.hasLoserBadge} />
                    <div className="flex-1 min-w-0">
                      <Link href={`/profile/${user.username}`}>
                        <p className="font-medium text-sm hover:text-purple-300 transition-colors">{user.displayName}</p>
                      </Link>
                      <div className="flex items-center gap-2">
                        <p className="text-xs text-white/40">@{user.username}</p>
                        {user.streakCount > 0 && (
                          <span className="text-xs text-orange-400 flex items-center gap-0.5">
                            <Flame className="w-3 h-3" />{user.streakCount}
                          </span>
                        )}
                        {user.hasLoserBadge && <LoserBadge size="sm" />}
                      </div>
                    </div>
                    {alreadyFriend ? (
                      <span className="text-xs text-white/30 font-mono px-2">Friends</span>
                    ) : pending ? (
                      <span className="text-xs text-yellow-400/70 font-mono px-2">Pending</span>
                    ) : (
                      <NeonButton
                        variant="secondary"
                        size="sm"
                        loading={actionLoading === user.username}
                        onClick={() => sendFriendRequest(user.username)}
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        Add
                      </NeonButton>
                    )}
                  </div>
                );
              })}
            </motion.div>
          )}
          {searchQuery.length >= 2 && !searching && searchResults.length === 0 && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-white/30 text-sm text-center mt-4"
            >
              No users found for "{searchQuery}"
            </motion.p>
          )}
        </AnimatePresence>
      </GlassCard>

      {/* Incoming requests */}
      {incoming.length > 0 && (
        <div>
          <h2 className="font-display font-bold text-lg mb-3 flex items-center gap-2">
            Friend Requests
            <span className="w-5 h-5 rounded-full bg-purple-500 text-white text-xs flex items-center justify-center font-mono">
              {incoming.length}
            </span>
          </h2>
          <div className="space-y-3">
            {incoming.map((req) => (
              <motion.div
                key={req._id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass rounded-2xl p-4 border border-purple-500/15 flex items-center gap-3"
              >
                <Avatar src={req.from?.photoURL} username={req.from?.username} size={44} showBadge={req.from?.hasLoserBadge} />
                <div className="flex-1">
                  <p className="font-medium">{req.from?.displayName}</p>
                  <p className="text-xs text-white/40">@{req.from?.username} wants to be friends</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleRequest(req._id, "accept")}
                    disabled={actionLoading === req._id}
                    className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 hover:bg-cyan-500/20 transition-all disabled:opacity-50"
                  >
                    {actionLoading === req._id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Check className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    onClick={() => handleRequest(req._id, "reject")}
                    disabled={actionLoading === req._id}
                    className="w-9 h-9 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 hover:bg-red-500/20 transition-all"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Friends list */}
      <div>
        <h2 className="font-display font-bold text-lg mb-3">
          Your Friends{" "}
          <span className="text-white/30 text-base font-normal">({friends.length})</span>
        </h2>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="glass rounded-2xl h-16 border border-white/5 shimmer" />
            ))}
          </div>
        ) : friends.length === 0 ? (
          <EmptyState
            icon={<Users className="w-8 h-8" />}
            title="No friends yet"
            description="Search for people by username to add them as accountability partners."
          />
        ) : (
          <div className="space-y-3">
            {friends.map((friend: any, i) => (
              <motion.div
                key={friend._id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass rounded-2xl p-4 border border-white/5 hover:border-white/10 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <Link href={`/profile/${friend.username}`}>
                    <Avatar src={friend.photoURL} username={friend.username} size={44} showBadge={friend.hasLoserBadge} className="group-hover:ring-2 ring-purple-500/30 transition-all" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link href={`/profile/${friend.username}`}>
                      <p className="font-medium hover:text-purple-300 transition-colors">{friend.displayName}</p>
                    </Link>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-xs text-white/40">@{friend.username}</p>
                      {friend.streakCount > 0 && <StreakBadge count={friend.streakCount} />}
                      {friend.hasLoserBadge && <LoserBadge size="sm" />}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-right">
                    <div>
                      <p className="text-xs font-mono text-white/30">wins</p>
                      <p className="font-display font-bold text-cyan-400 text-lg flex items-center gap-1">
                        <Trophy className="w-3.5 h-3.5" />
                        {friend.totalWins || 0}
                      </p>
                    </div>
                    <Link href={`/profile/${friend.username}`}>
                      <NeonButton variant="ghost" size="sm">View →</NeonButton>
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function FriendsPage() {
  return <AppShell><FriendsContent /></AppShell>;
}
