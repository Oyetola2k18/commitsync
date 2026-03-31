"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { Avatar, NeonButton, GlassCard } from "@/components/ui";
import AppShell from "@/components/AppShell";
import { Camera, Save, User, FileText, Shield, LogOut, CheckCircle2 } from "lucide-react";

import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase/client";
import { useRouter } from "next/navigation";
import Image from "next/image";
import toast from "react-hot-toast";

function SettingsContent() {
  const { dbUser, token, refreshUser } = useAuth();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [displayName, setDisplayName] = useState(dbUser?.displayName || "");
  const [bio, setBio] = useState(dbUser?.bio || "");
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  if (!dbUser) return null;

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      setPhotoPreview(result);
      setPhotoBase64(result);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!token) return;
    setSaving(true);
    try {
      const res = await fetch("/api/users/me", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ displayName, bio, photoBase64 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      await refreshUser();
      setSaved(true);
      setPhotoBase64(null);
      setTimeout(() => setSaved(false), 2000);
      toast.success("Profile updated!");
    } catch (err: any) {
      toast.error(err.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth); // ✅ correct
    router.push("/");
  };

  const currentPhoto = photoPreview || dbUser.photoURL ||
    `https://api.dicebear.com/8.x/adventurer-neutral/svg?seed=${dbUser.username}`;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display font-extrabold text-3xl">Settings</h1>
        <p className="text-white/40 text-sm mt-1">Manage your profile and preferences</p>
      </div>

      {/* Profile card */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-5">
          <User className="w-4 h-4 text-white/40" />
          <h2 className="font-display font-bold text-base">Profile</h2>
        </div>

        {/* Avatar */}
        <div className="flex items-center gap-5 mb-6">
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-purple-500/30 bg-dark-700">
              <Image
                src={currentPhoto}
                alt={dbUser.displayName}
                width={80}
                height={80}
                className="w-full h-full object-cover"
              />
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="absolute -bottom-2 -right-2 w-7 h-7 rounded-xl bg-purple-500 flex items-center justify-center shadow-neon-purple hover:bg-purple-400 transition-colors"
            >
              <Camera className="w-3.5 h-3.5 text-white" />
            </button>
          </div>
          <div>
            <p className="font-medium text-white/80">{dbUser.displayName}</p>
            <p className="text-sm text-white/40">@{dbUser.username}</p>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="text-xs text-purple-400 hover:text-purple-300 transition-colors mt-1"
            >
              Change photo
            </button>
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoSelect} className="hidden" />
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-white/50 uppercase tracking-wider mb-2">
              Display Name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={30}
              className="neon-input w-full px-4 py-3 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-white/50 uppercase tracking-wider mb-2">
              Username
            </label>
            <input
              type="text"
              value={`@${dbUser.username}`}
              disabled
              className="neon-input w-full px-4 py-3 rounded-xl text-sm opacity-40 cursor-not-allowed"
            />
            <p className="text-xs text-white/25 mt-1">Username cannot be changed</p>
          </div>

          <div>
            <label className="block text-xs font-mono text-white/50 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" />
              Bio
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={160}
              rows={3}
              placeholder="Tell people what you create..."
              className="neon-input w-full px-4 py-3 rounded-xl text-sm resize-none"
            />
            <p className="text-xs text-white/25 mt-1 text-right">{bio.length}/160</p>
          </div>

          <NeonButton
            onClick={handleSave}
            loading={saving}
            className="w-full"
          >
            <AnimatePresence mode="wait">
              {saved ? (
                <motion.span key="saved" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> Saved!
                </motion.span>
              ) : (
                <motion.span key="save" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2">
                  <Save className="w-4 h-4" /> Save Changes
                </motion.span>
              )}
            </AnimatePresence>
          </NeonButton>
        </div>
      </GlassCard>

      {/* Account info */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-5">
          <Shield className="w-4 h-4 text-white/40" />
          <h2 className="font-display font-bold text-base">Account</h2>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between py-3 border-b border-white/5">
            <div>
              <p className="text-sm text-white/70">Email</p>
              <p className="text-xs text-white/40 mt-0.5">{dbUser.email}</p>
            </div>
            <span className="text-xs text-white/25 font-mono px-2 py-1 glass rounded-lg">Google</span>
          </div>
          <div className="flex items-center justify-between py-3 border-b border-white/5">
            <div>
              <p className="text-sm text-white/70">Member since</p>
              <p className="text-xs text-white/40 mt-0.5">
                {new Date(dbUser.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
              </p>
            </div>
          </div>
          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm text-white/70">Total record</p>
              <p className="text-xs text-white/40 mt-0.5">
                {dbUser.totalWins}W – {dbUser.totalLosses}L
                {dbUser.totalWins + dbUser.totalLosses > 0 &&
                  ` (${Math.round((dbUser.totalWins / (dbUser.totalWins + dbUser.totalLosses)) * 100)}% win rate)`}
              </p>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Danger zone */}
      <GlassCard className="p-6 border border-red-500/10">
        <h2 className="font-display font-bold text-base text-red-400/70 mb-4">Danger Zone</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-white/70">Sign out of CommitSync</p>
            <p className="text-xs text-white/30 mt-0.5">You can sign back in anytime with Google</p>
          </div>
          <NeonButton variant="danger" size="sm" onClick={handleSignOut}>
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </NeonButton>
        </div>
      </GlassCard>
    </div>
  );
}

export default function SettingsPage() {
  return <AppShell><SettingsContent /></AppShell>;
}
