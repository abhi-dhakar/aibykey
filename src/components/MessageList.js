// src/components/MessageList.js

"use client";

import { useEffect, useRef } from "react";
import ChatMessage from "./ChatMessage";

/* ─── Scrollable Message List with Auto-Scroll ────────────────────────────── */
export default function MessageList({ messages, isLoading }) {
  const bottomRef = useRef(null);

  /* Auto scroll to bottom whenever messages change */
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  /* ── Empty State ── */
  if (messages.length === 0 && !isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-2xl gradient-btn flex items-center justify-center mx-auto mb-4 pulse-glow">
            <SparkleIcon size={28} />
          </div>
          <h2 className="text-2xl font-bold text-[#f5f5f5] mb-2">
            How can I help you today?
          </h2>
          <p className="text-sm text-[#666]">
            Ask me anything. Type your message below to get started.
          </p>

          {/* Example prompts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-8">
            {[
              "Explain quantum computing",
              "Write a poem about the sea",
              "Help me debug my code",
              "Give me a healthy recipe",
            ].map((prompt) => (
              <div
                key={prompt}
                className="p-3 rounded-lg bg-[#1a1a1a] border border-[#2e2e2e] text-xs text-[#a0a0a0] text-left hover:border-[#444] transition-all cursor-default"
              >
                {prompt}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* ── Messages ── */
  return (
    <div className="flex-1 overflow-y-auto px-4 py-6">
      <div className="max-w-3xl mx-auto space-y-6 min-w-0">
        {messages.map((msg, index) => (
          <ChatMessage key={index} role={msg.role} content={msg.content} />
        ))}

        {/* Loading typing indicator */}
        {isLoading && (
          <ChatMessage role="assistant" content="" isLoading={true} />
        )}

        {/* Invisible marker for auto-scroll */}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}

/* ─── Icon ─────────────────────────────────────────────────────────────────── */
function SparkleIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="white"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}
