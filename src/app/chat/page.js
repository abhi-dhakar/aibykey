// src/app/chat/page.js

"use client";

import { useEffect, useState, useRef, useCallback, useMemo } from "react";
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
  loadSidebarState,
  saveLeftSidebarCollapsed,
  saveRightSidebarCollapsed,
} from "@/lib/storage";
import { sendChatRequestStream } from "@/lib/api";
import MessageList from "@/components/MessageList";
import ChatInput from "@/components/ChatInput";
import Sidebar from "@/components/Sidebar";
import SettingsSidebar from "@/components/SettingsSidebar";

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

  const [leftSidebarOpen, setLeftSidebarOpen] = useState(false);
  const [rightSidebarOpen, setRightSidebarOpen] = useState(false);

  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);

  const [toast, setToast] = useState(null);

  const abortControllerRef = useRef(null);
  const chatInputRef = useRef(null);

  const showToast = useCallback((type, message) => {
    setToast({ type, message, id: Date.now() });
    setTimeout(() => setToast(null), 3000);
  }, []);

  /* ─── Dynamic max-width based on collapsed sidebar count ─── */
  const contentMaxWidth = useMemo(() => {
    const bothCollapsed = leftCollapsed && rightCollapsed;
    const oneCollapsed = leftCollapsed || rightCollapsed;

    if (bothCollapsed) return "max-w-5xl"; // 1024px — very wide
    if (oneCollapsed) return "max-w-4xl"; // 896px — wider
    return "max-w-3xl"; // 768px — normal (default)
  }, [leftCollapsed, rightCollapsed]);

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

    const sidebarState = loadSidebarState();
    setLeftCollapsed(sidebarState.leftCollapsed);
    setRightCollapsed(sidebarState.rightCollapsed);

    setMounted(true);
  }, []);

  useEffect(() => {
    if (activeChatId) saveActiveChat(activeChatId);
  }, [activeChatId]);

  function toggleLeftCollapsed() {
    const newState = !leftCollapsed;
    setLeftCollapsed(newState);
    saveLeftSidebarCollapsed(newState);
  }

  function toggleRightCollapsed() {
    const newState = !rightCollapsed;
    setRightCollapsed(newState);
    saveRightSidebarCollapsed(newState);
  }

  const handleNewChat = useCallback(() => {
    const newChat = createChat("New Chat");
    setChats(loadChats());
    setActiveChatId(newChat.id);
    setMessages([]);
    setError("");
    setLeftSidebarOpen(false);
    setTimeout(() => chatInputRef.current?.focus(), 100);
  }, []);

  function handleSelectChat(id) {
    const chat = getChatById(id);
    if (chat) {
      setActiveChatId(id);
      setMessages(chat.messages || []);
      setError("");
      setLeftSidebarOpen(false);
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

  function handleSettingsChange() {
    setSettings(loadSettings());
    setChats(loadChats());
  }

  async function handleSend(userMessage, attachments = []) {
    setError("");

    let chatId = activeChatId;
    if (!chatId) {
      const newChat = createChat("New Chat");
      chatId = newChat.id;
      setActiveChatId(chatId);
      setChats(loadChats());
    }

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

    const currentSettings = loadSettings();

    try {
      let finalText = "";

      await sendChatRequestStream(
        {
          apiUrl: currentSettings.apiUrl,
          apiKey: currentSettings.apiKey,
          model: currentSettings.model,
          messages: newMessages,
          temperature: currentSettings.temperature,
          maxTokens: currentSettings.maxTokens,
          systemPrompt: currentSettings.systemPrompt,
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

  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        handleNewChat();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "b") {
        e.preventDefault();
        if (window.innerWidth >= 768) {
          toggleLeftCollapsed();
        } else {
          setLeftSidebarOpen((prev) => !prev);
        }
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "j") {
        e.preventDefault();
        if (window.innerWidth >= 768) {
          toggleRightCollapsed();
        } else {
          setRightSidebarOpen((prev) => !prev);
        }
      }
      if (e.key === "Escape") {
        setLeftSidebarOpen(false);
        setRightSidebarOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleNewChat, leftCollapsed, rightCollapsed]);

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
  const hasSystemPrompt = !!settings?.systemPrompt?.trim();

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
        isOpen={leftSidebarOpen}
        onClose={() => setLeftSidebarOpen(false)}
        isCollapsed={leftCollapsed}
        onToggleCollapse={toggleLeftCollapsed}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile top bar */}
        <div
          className="md:hidden border-b px-3 py-2 flex items-center justify-between"
          style={{
            borderColor: "var(--border-color)",
            background: "var(--bg-primary)",
          }}
        >
          <button
            onClick={() => setLeftSidebarOpen(true)}
            className="p-2 rounded-lg"
            style={{ color: "var(--text-secondary)" }}
            aria-label="Open chats"
          >
            <MenuIcon size={18} />
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg gradient-btn flex items-center justify-center flex-shrink-0">
              <BotIcon size={14} />
            </div>
            <div className="min-w-0 max-w-[180px]">
              <p
                className="text-xs font-semibold truncate"
                style={{ color: "var(--text-primary)" }}
              >
                {settings?.model || "AI Assistant"}
              </p>
              <div className="flex items-center gap-1">
                {hasSystemPrompt && (
                  <span
                    className="text-[9px] px-1 py-0.5 rounded font-medium"
                    style={{
                      background: "rgba(124, 58, 237, 0.15)",
                      color: "var(--accent-light)",
                    }}
                  >
                    Role
                  </span>
                )}
                {isStreaming && (
                  <span
                    className="text-[10px] flex items-center gap-1"
                    style={{ color: "var(--accent-light)" }}
                  >
                    <span className="w-1 h-1 rounded-full bg-[var(--accent-light)] animate-pulse" />
                    streaming
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={() => setRightSidebarOpen(true)}
            className="p-2 rounded-lg"
            style={{ color: "var(--text-secondary)" }}
            aria-label="Open settings"
          >
            <SlidersIcon size={18} />
          </button>
        </div>

        {/* Desktop status strip */}
        {(isStreaming || hasSystemPrompt) && (
          <div
            className="hidden md:flex items-center justify-center gap-3 py-1.5 border-b"
            style={{ borderColor: "var(--border-color)" }}
          >
            {hasSystemPrompt && (
              <span
                className="text-[10px] px-2 py-0.5 rounded-full font-medium flex items-center gap-1"
                style={{
                  background: "rgba(124, 58, 237, 0.15)",
                  color: "var(--accent-light)",
                }}
                title={settings.systemPrompt}
              >
                <SparkleIcon size={9} />
                Role active
              </span>
            )}
            {isStreaming && (
              <span
                className="flex items-center gap-1 text-xs"
                style={{ color: "var(--accent-light)" }}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-light)] animate-pulse" />
                streaming
              </span>
            )}
          </div>
        )}

        {/* Messages — now uses dynamic width */}
        <MessageList
          messages={messages}
          isLoading={isLoading && !isStreaming}
          isGenerating={isActive}
          isStreaming={isStreaming}
          maxWidth={contentMaxWidth}
        />

        {error && (
          <div className="px-4 pb-2 fade-in">
            <div
              className={`${contentMaxWidth} mx-auto transition-all duration-300`}
            >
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

        {isActive && (
          <div className="px-4 pb-2 fade-in">
            <div
              className={`${contentMaxWidth} mx-auto flex justify-center transition-all duration-300`}
            >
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

        {/* Input — now uses dynamic width too */}
        <ChatInput
          ref={chatInputRef}
          onSend={handleSend}
          disabled={isActive}
          maxWidth={contentMaxWidth}
        />
      </div>

      <SettingsSidebar
        isOpen={rightSidebarOpen}
        onClose={() => setRightSidebarOpen(false)}
        onSettingsChange={handleSettingsChange}
        isCollapsed={rightCollapsed}
        onToggleCollapse={toggleRightCollapsed}
      />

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

/* ─── Icons ────────────────────────────────────────────────────────────────── */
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
function SlidersIcon({ size = 20 }) {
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
      <line x1="4" y1="21" x2="4" y2="14" />
      <line x1="4" y1="10" x2="4" y2="3" />
      <line x1="12" y1="21" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12" y2="3" />
      <line x1="20" y1="21" x2="20" y2="16" />
      <line x1="20" y1="12" x2="20" y2="3" />
      <line x1="1" y1="14" x2="7" y2="14" />
      <line x1="9" y1="8" x2="15" y2="8" />
      <line x1="17" y1="16" x2="23" y2="16" />
    </svg>
  );
}
function SparkleIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}
