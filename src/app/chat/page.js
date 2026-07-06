// src/app/chat/page.js

"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import Link from "next/link";
import {
  isSettingsConfigured,
  loadSettings,
  loadChats,
  createChat,
  getChatById,
  updateChatMessages,
  renameChat as renameChatStorage,
  deleteChat as deleteChatStorage,
  saveActiveChat,
  loadActiveChat,
} from "@/lib/storage";
import { sendChatRequestStream } from "@/lib/api";
import MessageList from "@/components/MessageList";
import ChatInput from "@/components/ChatInput";
import Sidebar from "@/components/Sidebar";

export default function ChatPage() {
  const [configured, setConfigured] = useState(false);
  const [settings, setSettings] = useState(null);
  const [mounted, setMounted] = useState(false);

  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [messages, setMessages] = useState([]);

  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const abortControllerRef = useRef(null);
  const chatInputRef = useRef(null);

  const showToast = useCallback((type, message) => {
    setToast({ type, message, id: Date.now() });
    setTimeout(() => setToast(null), 3000);
  }, []);

  useEffect(() => {
    const ok = isSettingsConfigured();
    setConfigured(ok);
    if (ok) setSettings(loadSettings());

    const allChats = loadChats();
    setChats(allChats);

    const lastActiveId = loadActiveChat();
    const activeChat = lastActiveId
      ? allChats.find((c) => c.id === lastActiveId)
      : allChats[0];

    if (activeChat) {
      setActiveChatId(activeChat.id);
      setMessages(activeChat.messages || []);
    }

    setMounted(true);
  }, []);

  useEffect(() => {
    if (activeChatId) saveActiveChat(activeChatId);
  }, [activeChatId]);

  const handleNewChat = useCallback(() => {
    const newChat = createChat("New Chat");
    setChats(loadChats());
    setActiveChatId(newChat.id);
    setMessages([]);
    setError("");
    setSidebarOpen(false);
    setTimeout(() => chatInputRef.current?.focus(), 100);
  }, []);

  function handleSelectChat(id) {
    const chat = getChatById(id);
    if (chat) {
      setActiveChatId(id);
      setMessages(chat.messages || []);
      setError("");
      setSidebarOpen(false);
    }
  }

  function handleRenameChat(id, newTitle) {
    renameChatStorage(id, newTitle);
    setChats(loadChats());
    showToast("success", "Chat renamed");
  }

  function handleDeleteChat(id) {
    deleteChatStorage(id);
    const remaining = loadChats();
    setChats(remaining);
    if (id === activeChatId) {
      if (remaining.length > 0) {
        setActiveChatId(remaining[0].id);
        setMessages(remaining[0].messages || []);
      } else {
        setActiveChatId(null);
        setMessages([]);
      }
    }
    showToast("success", "Chat deleted");
  }

  /* ─── Send Message (now with attachments) ─── */
  async function handleSend(userMessage, attachments = []) {
    setError("");

    let chatId = activeChatId;
    if (!chatId) {
      const newChat = createChat("New Chat");
      chatId = newChat.id;
      setActiveChatId(chatId);
      setChats(loadChats());
    }

    // Build message object with attachments
    const userMsg = {
      role: "user",
      content: userMessage,
      attachments: attachments.length > 0 ? attachments : undefined,
    };
    const assistantPlaceholder = { role: "assistant", content: "" };
    const newMessages = [...messages, userMsg];

    setMessages([...newMessages, assistantPlaceholder]);
    setIsLoading(true);
    setIsStreaming(false);

    updateChatMessages(chatId, newMessages);

    // Auto-title from first message
    const currentChat = getChatById(chatId);
    if (
      currentChat &&
      currentChat.messages.length === 1 &&
      currentChat.title === "New Chat"
    ) {
      let titleSource = userMessage || attachments[0]?.name || "New Chat";
      const autoTitle =
        titleSource.length > 40
          ? titleSource.slice(0, 40) + "..."
          : titleSource;
      renameChatStorage(chatId, autoTitle);
      setChats(loadChats());
    }

    abortControllerRef.current = new AbortController();

    try {
      let finalText = "";

      await sendChatRequestStream(
        {
          apiUrl: settings.apiUrl,
          apiKey: settings.apiKey,
          model: settings.model,
          messages: newMessages,
        },
        (chunk, fullText) => {
          setIsStreaming(true);
          setIsLoading(false);
          finalText = fullText;
          setMessages((prev) => {
            const updated = [...prev];
            updated[updated.length - 1] = {
              role: "assistant",
              content: fullText,
            };
            return updated;
          });
        },
        abortControllerRef.current.signal,
      );

      const completeMessages = [
        ...newMessages,
        { role: "assistant", content: finalText },
      ];
      updateChatMessages(chatId, completeMessages);
      setChats(loadChats());
    } catch (err) {
      console.error("Stream error:", err);

      if (err.name === "AbortError") {
        setMessages((prev) => {
          updateChatMessages(chatId, prev);
          return prev;
        });
        showToast("success", "Generation stopped");
      } else {
        setError(err.message || "Failed to get response. Please try again.");
        setMessages(newMessages);
        updateChatMessages(chatId, newMessages);
      }
    } finally {
      setIsLoading(false);
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  }

  function handleStop() {
    if (abortControllerRef.current) abortControllerRef.current.abort();
  }

  /* Keyboard shortcuts */
  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        handleNewChat();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "b") {
        e.preventDefault();
        setSidebarOpen((prev) => !prev);
      }
      if (e.key === "Escape" && sidebarOpen) {
        setSidebarOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleNewChat, sidebarOpen]);

  if (!mounted) return null;

  if (!configured) {
    return (
      <div
        className="min-h-screen flex items-center justify-center px-4"
        style={{ background: "var(--bg-primary)" }}
      >
        <div className="max-w-md w-full text-center fade-in-up">
          <div className="w-16 h-16 rounded-2xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-center mx-auto mb-5">
            <AlertIcon size={28} className="text-orange-400" />
          </div>
          <h1
            className="text-2xl font-bold mb-3"
            style={{ color: "var(--text-primary)" }}
          >
            Setup Required
          </h1>
          <p
            className="mb-6 text-sm"
            style={{ color: "var(--text-secondary)" }}
          >
            You need to configure your API settings before you can start
            chatting.
          </p>
          <Link
            href="/settings"
            className="gradient-btn inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white font-semibold text-sm"
          >
            <GearIcon size={16} />
            Configure API
          </Link>
        </div>
      </div>
    );
  }

  const isActive = isLoading || isStreaming;

  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{ background: "var(--bg-primary)" }}
    >
      <Sidebar
        chats={chats}
        activeChatId={activeChatId}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        onRenameChat={handleRenameChat}
        onDeleteChat={handleDeleteChat}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <div
          className="border-b px-4 py-3 flex items-center justify-between"
          style={{
            borderColor: "var(--border-color)",
            background: "var(--bg-primary)",
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-2 rounded-lg"
              style={{ color: "var(--text-secondary)" }}
              aria-label="Open sidebar"
            >
              <MenuIcon size={20} />
            </button>
            <div className="w-8 h-8 rounded-lg gradient-btn flex items-center justify-center flex-shrink-0">
              <BotIcon size={16} />
            </div>
            <div className="min-w-0">
              <p
                className="text-sm font-semibold leading-tight truncate"
                style={{ color: "var(--text-primary)" }}
              >
                {settings?.model || "AI Assistant"}
              </p>
              <p
                className="text-xs leading-tight flex items-center gap-1.5"
                style={{ color: "var(--text-muted)" }}
              >
                <span className="truncate">
                  {settings?.apiUrl?.replace(/^https?:\/\//, "").split("/")[0]}
                </span>
                {isStreaming && (
                  <span
                    className="flex items-center gap-1 flex-shrink-0"
                    style={{ color: "var(--accent-light)" }}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-light)] animate-pulse" />
                    streaming
                  </span>
                )}
              </p>
            </div>
          </div>

          <button
            onClick={handleNewChat}
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors"
            style={{
              background: "var(--bg-secondary)",
              borderColor: "var(--border-color)",
              color: "var(--text-secondary)",
            }}
          >
            <PlusIcon size={12} />
            New Chat
          </button>
        </div>

        {/* Messages */}
        <MessageList
          messages={messages}
          isLoading={isLoading && !isStreaming}
        />

        {/* Error */}
        {error && (
          <div className="px-4 pb-2 fade-in">
            <div className="max-w-3xl mx-auto">
              <div
                className="flex items-start gap-2 p-3 rounded-lg text-sm"
                style={{
                  background: "rgba(239, 68, 68, 0.1)",
                  border: "1px solid rgba(239, 68, 68, 0.3)",
                  color: "#ef4444",
                }}
              >
                <AlertIcon size={16} className="flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-medium">Error</p>
                  <p className="text-xs opacity-80 mt-0.5">{error}</p>
                </div>
                <button onClick={() => setError("")} aria-label="Dismiss">
                  <CloseIcon size={14} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Stop Button */}
        {isActive && (
          <div className="px-4 pb-2 fade-in">
            <div className="max-w-3xl mx-auto flex justify-center">
              <button
                onClick={handleStop}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium border transition-colors"
                style={{
                  background: "var(--bg-secondary)",
                  borderColor: "var(--border-color)",
                  color: "var(--text-secondary)",
                }}
              >
                <StopIcon size={12} />
                Stop generating
              </button>
            </div>
          </div>
        )}

        {/* Input */}
        <ChatInput ref={chatInputRef} onSend={handleSend} disabled={isActive} />
      </div>

      {/* Toast */}
      {toast && (
        <div className={`toast toast-in ${toast.type}`} key={toast.id}>
          {toast.type === "success" ? (
            <CheckCircleIcon size={16} className="text-green-500" />
          ) : (
            <AlertIcon size={16} className="text-red-500" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

function BotIcon({ size = 20 }) {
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
      <rect x="3" y="11" width="18" height="10" rx="2" />
      <circle cx="12" cy="5" r="2" />
      <path d="M12 7v4" />
      <line x1="8" y1="16" x2="8" y2="16" />
      <line x1="16" y1="16" x2="16" y2="16" />
    </svg>
  );
}
function AlertIcon({ size = 20, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}
function CheckCircleIcon({ size = 20, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}
function GearIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}
function CloseIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
function StopIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="6" y="6" width="12" height="12" rx="2" />
    </svg>
  );
}
function MenuIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}
function PlusIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}
