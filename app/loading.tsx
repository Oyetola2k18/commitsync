"use client";

import { motion } from "framer-motion";
import { Zap } from "lucide-react";

export default function Loading() {
  return (
    <div className="min-h-screen bg-dark-950 flex flex-col items-center justify-center gap-4">
      <motion.div
        animate={{
          boxShadow: [
            "0 0 20px rgba(168,85,247,0.3)",
            "0 0 40px rgba(168,85,247,0.8)",
            "0 0 20px rgba(168,85,247,0.3)",
          ],
        }}
        transition={{ duration: 1.5, repeat: Infinity }}
        className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <Zap className="w-7 h-7 text-white" />
        </motion.div>
      </motion.div>
      <div className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            animate={{ opacity: [0.3, 1, 0.3], scaleY: [0.6, 1, 0.6] }}
            transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
            className="w-1 h-4 bg-purple-500 rounded-full"
          />
        ))}
      </div>
    </div>
  );
}
