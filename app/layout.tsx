import type { Metadata } from "next";
import { Syne, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/hooks/useAuth";
import { Toaster } from "react-hot-toast";

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "600", "700", "800"],
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["300", "400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "CommitSync — Stay Consistent Together",
  description: "The social accountability platform for content creators. Challenge friends, track progress, and never miss a posting goal.",
  keywords: ["content creator", "accountability", "challenge", "TikTok", "consistency"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${syne.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} font-body bg-dark-950 text-white antialiased`}
      >
        <AuthProvider>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: "#0f0f1e",
                color: "#fff",
                border: "1px solid rgba(168,85,247,0.3)",
                borderRadius: "12px",
                fontFamily: "var(--font-body)",
              },
              success: {
                iconTheme: { primary: "#22d3ee", secondary: "#0f0f1e" },
              },
              error: {
                iconTheme: { primary: "#ef4444", secondary: "#0f0f1e" },
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
