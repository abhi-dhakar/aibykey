// src/app/layout.js

import "./globals.css";
import ConditionalNavbar from "@/components/ConditionalNavbar";

/* ─── Metadata ──────────────────────────────────────────────────────────────── */
export const metadata = {
  title: "Universal AI Chat",
  description: "Bring your own API and chat with any AI model",
  keywords: "AI, chatbot, OpenAI, Claude, Groq, universal chat",
  authors: [{ name: "Universal AI Chat" }],
  viewport: "width=device-width, initial-scale=1",
};

/* ─── Root Layout ───────────────────────────────────────────────────────────── */
export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#0f0f0f] text-[#f5f5f5] min-h-screen">
        <ConditionalNavbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
