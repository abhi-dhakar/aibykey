// src/components/MessageList.js

"use client";

import { useEffect, useRef } from "react";
import ChatMessage from "./ChatMessage";

/* ─── Scrollable Message List with Auto-Scroll ────────────────────────────── */
export default function MessageList({
  messages,
  isLoading,
  isGenerating = false,
  isStreaming = false,
  maxWidth = "max-w-3xl",
}) {
  const bottomRef = useRef(null);
  const wasGeneratingRef = useRef(isGenerating);
  const prevMessagesRef = useRef(null);

  useEffect(() => {
    const isTransitionToTrue = !wasGeneratingRef.current && isGenerating;
    const isTransitionToFalse = wasGeneratingRef.current && !isGenerating;
    const messagesChangedWhileNotGenerating =
      !isGenerating && messages !== prevMessagesRef.current;

    if (
      isTransitionToTrue ||
      isTransitionToFalse ||
      messagesChangedWhileNotGenerating
    ) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }

    wasGeneratingRef.current = isGenerating;
    prevMessagesRef.current = messages;
  }, [messages, isGenerating]);

  /* ── Empty State ── */
  if (messages.length === 0 && !isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center px-4">
        <div className="text-center max-w-md fade-in-up">
          <div className="w-16 h-16 rounded-2xl gradient-btn flex items-center justify-center mx-auto mb-4 pulse-glow">
            <SparkleIcon size={28} />
          </div>
          <h2
            className="text-2xl font-bold mb-2"
            style={{ color: "var(--text-primary)" }}
          >
            How can I help you today?
          </h2>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            Ask me anything. Type your message below to get started.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-8">
            {[
              "Explain quantum computing",
              "Write a poem about the sea",
              "Help me debug my code",
              "Give me a healthy recipe",
            ].map((prompt) => (
              <div
                key={prompt}
                className="p-3 rounded-lg border text-xs text-left transition-all cursor-default"
                style={{
                  background: "var(--bg-secondary)",
                  borderColor: "var(--border-color)",
                  color: "var(--text-secondary)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "var(--border-hover)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "var(--border-color)";
                }}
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
      <div
        className={`${maxWidth} mx-auto space-y-6 min-w-0 transition-all duration-300`}
      >
        {messages.map((msg, index) => {
          const isLast = index === messages.length - 1;
          const isEmptyAssistant = msg.role === "assistant" && !msg.content;
          const isLastStreaming =
            isLast && msg.role === "assistant" && isStreaming;

          if (isLast && isEmptyAssistant && isLoading) {
            return (
              <ChatMessage
                key={index}
                role="assistant"
                content=""
                model={msg.model}       // 🔥 pass model even while loading
                isLoading={true}
              />
            );
          }

          if (isEmptyAssistant && !isLoading) {
            return null;
          }

          return (
            <ChatMessage
              key={index}
              role={msg.role}
              content={msg.content}
              attachments={msg.attachments}
              model={msg.model}          // 🔥 pass model to display
              isStreaming={isLastStreaming}
            />
          );
        })}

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