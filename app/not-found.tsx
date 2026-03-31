"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Zap, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-neon-grid flex items-center justify-center p-6 text-center">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-purple-500/6 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative"
      >
        <div className="font-display font-extrabold text-[10rem] leading-none gradient-text opacity-20 select-none">
          404
        </div>
        <div className="-mt-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center mx-auto mb-4 shadow-neon-purple">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <h1 className="font-display font-extrabold text-2xl mb-2">Page Not Found</h1>
          <p className="text-white/40 text-sm mb-8 max-w-xs mx-auto">
            This page doesn't exist or you don't have access to it.
          </p>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-blue-500 text-white font-display font-bold text-sm hover:opacity-90 transition-opacity"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
