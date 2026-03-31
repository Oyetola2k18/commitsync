"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { ChallengeCard } from "@/components/challenge/ChallengeCard";
import { CreateChallengeModal } from "@/components/challenge/CreateChallengeModal";
import { NeonButton, EmptyState } from "@/components/ui";
import { Swords, Plus, Clock, CheckCircle, XCircle } from "lucide-react";
import AppShell from "@/components/AppShell";

const TABS = [
  { key: "active", label: "Active", icon: CheckCircle },
  { key: "pending", label: "Pending", icon: Clock },
  { key: "completed", label: "Completed", icon: XCircle },
];

function ChallengesContent() {
  const { dbUser, token } = useAuth();
  const [tab, setTab] = useState("active");
  const [challenges, setChallenges] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [friends, setFriends] = useState<any[]>([]);

  const fetchChallenges = async (status: string) => {
    if (!token) return;
    setLoading(true);
    try {
      const [cRes, uRes] = await Promise.all([
        fetch(`/api/challenges?status=${status}`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch("/api/users/me", { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      const [cData, uData] = await Promise.all([cRes.json(), uRes.json()]);
      setChallenges(cData.challenges || []);
      if (uData.user?.friends) setFriends(uData.user.friends);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChallenges(tab);
  }, [tab, token]);

  // Handle pending challenge actions
  const handleAccept = async (challengeId: string) => {
    await fetch(`/api/challenges/${challengeId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ action: "accept" }),
    });
    fetchChallenges(tab);
  };

  const handleDecline = async (challengeId: string) => {
    await fetch(`/api/challenges/${challengeId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ action: "decline" }),
    });
    fetchChallenges(tab);
  };

  if (!dbUser) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-extrabold text-3xl">Challenges</h1>
          <p className="text-white/40 text-sm mt-1">Your battles, your consistency</p>
        </div>
        <NeonButton onClick={() => setShowCreate(true)}>
          <Plus className="w-4 h-4" />
          New Challenge
        </NeonButton>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 glass rounded-2xl border border-white/5 w-fit">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              tab === t.key
                ? "bg-purple-500/20 text-purple-300 border border-purple-500/20"
                : "text-white/40 hover:text-white/70"
            }`}
          >
            <t.icon className="w-3.5 h-3.5" />
            {t.label}
          </button>
        ))}
      </div>

      {/* Challenge list */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass rounded-2xl h-36 border border-white/5 shimmer" />
          ))}
        </div>
      ) : challenges.length === 0 ? (
        <EmptyState
          icon={<Swords className="w-8 h-8" />}
          title={`No ${tab} challenges`}
          description={tab === "active" ? "Create a challenge to start competing with friends." : `You have no ${tab} challenges yet.`}
          action={
            tab === "active" ? (
              <NeonButton onClick={() => setShowCreate(true)} size="sm">
                <Plus className="w-3.5 h-3.5" />
                Create Challenge
              </NeonButton>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {challenges.map((c, i) => (
            <div key={c._id} className="relative">
              <ChallengeCard challenge={c} currentUserId={dbUser._id} index={i} />
              {/* Accept/Decline for pending challenges sent TO this user */}
              {tab === "pending" && c.challenger?._id === dbUser._id && (
                <div className="mt-2 flex gap-2">
                  <button
                    onClick={() => handleAccept(c._id)}
                    className="flex-1 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-sm font-medium hover:bg-cyan-500/20 transition-all"
                  >
                    Accept ⚡
                  </button>
                  <button
                    onClick={() => handleDecline(c._id)}
                    className="flex-1 py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm font-medium hover:bg-red-500/20 transition-all"
                  >
                    Decline
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showCreate && (
        <CreateChallengeModal
          token={token!}
          friends={friends}
          onSuccess={() => fetchChallenges(tab)}
          onClose={() => setShowCreate(false)}
        />
      )}
    </div>
  );
}

export default function ChallengesPage() {
  return <AppShell><ChallengesContent /></AppShell>;
}
