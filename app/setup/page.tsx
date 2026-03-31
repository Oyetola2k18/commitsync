"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { Camera, Check, X, Loader2, User, Sparkles } from "lucide-react";
import Image from "next/image";
import toast from "react-hot-toast";

export default function SetupPage() {
  const { firebaseUser, token, refreshUser, loading } = useAuth();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);
  const [checkingUsername, setCheckingUsername] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState(1); // 1: info, 2: photo

  useEffect(() => {
    if (!loading && !firebaseUser) router.push("/login");
    if (firebaseUser?.displayName) setDisplayName(firebaseUser.displayName);
  }, [firebaseUser, loading, router]);

  // Debounced username check
  useEffect(() => {
    if (username.length < 3) {
      setUsernameAvailable(null);
      return;
    }
    const timer = setTimeout(async () => {
      setCheckingUsername(true);
      try {
        const res = await fetch(`/api/users/search?q=${username}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        const taken = data.users?.some(
          (u: any) => u.username === username.toLowerCase()
        );
        setUsernameAvailable(!taken);
      } catch {
        setUsernameAvailable(null);
      } finally {
        setCheckingUsername(false);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [username, token]);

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

  const handleSubmit = async () => {
    if (!username || !displayName || !token) return;
    if (usernameAvailable === false) {
      toast.error("Username is taken");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/setup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ username, displayName, photoBase64 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      await refreshUser();
      toast.success("Profile created! Let's go 🚀");
      router.push("/dashboard");
    } catch (err: any) {
      toast.error(err.message || "Setup failed");
    } finally {
      setSubmitting(false);
    }
  };

  const usernameValid = /^[a-zA-Z0-9_]{3,20}$/.test(username);

  return (
    <div className="min-h-screen bg-neon-grid flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-purple-500/6 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-purple-500/20 text-purple-300 text-xs mb-4">
            <Sparkles className="w-3 h-3" />
            Almost there — set up your profile
          </div>
          <h1 className="font-display font-extrabold text-4xl">
            Create Your{" "}
            <span className="gradient-text">Identity</span>
          </h1>
        </div>

        {/* Progress */}
        <div className="flex gap-2 mb-8">
          {[1, 2].map((s) => (
            <div
              key={s}
              className={`h-1 flex-1 rounded-full transition-all duration-500 ${
                s <= step
                  ? "bg-gradient-to-r from-purple-500 to-blue-500"
                  : "bg-white/10"
              }`}
            />
          ))}
        </div>

        <div className="glass-bright rounded-3xl p-8">
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-5"
              >
                <div>
                  <label className="block text-xs font-mono text-white/50 uppercase tracking-wider mb-2">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="How friends will see you"
                    maxLength={30}
                    className="neon-input w-full px-4 py-3 rounded-xl text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-white/50 uppercase tracking-wider mb-2">
                    Username
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 text-sm">
                      @
                    </span>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) =>
                        setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))
                      }
                      placeholder="your_handle"
                      maxLength={20}
                      className="neon-input w-full pl-8 pr-10 py-3 rounded-xl text-sm"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      {checkingUsername && (
                        <Loader2 className="w-4 h-4 text-white/30 animate-spin" />
                      )}
                      {!checkingUsername && usernameAvailable === true && (
                        <Check className="w-4 h-4 text-cyan-400" />
                      )}
                      {!checkingUsername && usernameAvailable === false && (
                        <X className="w-4 h-4 text-red-400" />
                      )}
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs text-white/30">
                    {username.length > 0 && !usernameValid
                      ? "3–20 chars, letters, numbers, underscores only"
                      : usernameAvailable === false
                      ? "That username is taken"
                      : usernameAvailable === true
                      ? "✓ Available!"
                      : "This will be your unique identifier"}
                  </p>
                </div>

                <button
                  onClick={() => setStep(2)}
                  disabled={!usernameValid || !displayName.trim() || usernameAvailable !== true}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-500 to-blue-500 text-white font-display font-bold text-base disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition-opacity mt-2"
                >
                  Continue →
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <p className="text-white/50 text-sm mb-6">
                    Add a profile picture or we'll generate one for you
                  </p>

                  {/* Avatar preview */}
                  <div className="relative inline-block mb-4">
                    <div className="w-28 h-28 rounded-2xl overflow-hidden border-2 border-purple-500/30 bg-dark-700">
                      {photoPreview ? (
                        <Image
                          src={photoPreview}
                          alt="Preview"
                          width={112}
                          height={112}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Image
                          src={`https://api.dicebear.com/8.x/adventurer-neutral/svg?seed=${username}`}
                          alt="Default avatar"
                          width={112}
                          height={112}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl bg-purple-500 flex items-center justify-center shadow-neon-purple hover:bg-purple-400 transition-colors"
                    >
                      <Camera className="w-4 h-4 text-white" />
                    </button>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoSelect}
                    className="hidden"
                  />

                  {photoPreview && (
                    <button
                      onClick={() => {
                        setPhotoPreview(null);
                        setPhotoBase64(null);
                      }}
                      className="text-xs text-white/30 hover:text-white/60 transition-colors block mx-auto"
                    >
                      Remove photo — use generated avatar
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setStep(1)}
                    className="py-3 rounded-xl border border-white/10 text-white/60 font-medium hover:border-white/20 transition-colors"
                  >
                    ← Back
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="py-3 rounded-xl bg-gradient-to-r from-purple-500 to-blue-500 text-white font-display font-bold disabled:opacity-60 hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      "Let's Go 🚀"
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
