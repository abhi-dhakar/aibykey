// src/components/Sidebar.js

"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import ThemeToggle from "./ThemeToggle";

export default function Sidebar({
  chats,
  activeChatId,
  onNewChat,
  onSelectChat,
  onRenameChat,
  onDeleteChat,
  isOpen,
  onClose,
  isCollapsed,
  onToggleCollapse,
}) {
  const [search, setSearch] = useState("");
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState("");
  const [menuOpenId, setMenuOpenId] = useState(null);
  const renameInputRef = useRef(null);

  useEffect(() => {
    if (renamingId && renameInputRef.current) {
      renameInputRef.current.focus();
      renameInputRef.current.select();
    }
  }, [renamingId]);

  useEffect(() => {
    function handleClick() {
      setMenuOpenId(null);
    }
    if (menuOpenId) {
      document.addEventListener("click", handleClick);
      return () => document.removeEventListener("click", handleClick);
    }
  }, [menuOpenId]);

  const filteredChats = chats.filter((chat) =>
    chat.title.toLowerCase().includes(search.toLowerCase()),
  );

  function handleRenameSubmit(id) {
    const trimmed = renameValue.trim();
    if (trimmed) onRenameChat(id, trimmed);
    setRenamingId(null);
    setRenameValue("");
  }

  function startRename(chat, e) {
    e.stopPropagation();
    setRenamingId(chat.id);
    setRenameValue(chat.title);
    setMenuOpenId(null);
  }

  function handleDelete(id, e) {
    e.stopPropagation();
    if (confirm("Delete this chat? This cannot be undone.")) {
      onDeleteChat(id);
    }
    setMenuOpenId(null);
  }

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden fade-in"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed md:relative top-0 left-0 h-full z-50
          flex-shrink-0
          border-r flex flex-col
          transition-all duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
          ${isCollapsed ? "w-14" : "w-60"}
        `}
        style={{
          background: "var(--bg-secondary)",
          borderColor: "var(--border-color)",
        }}
      >
        {/* ══════════════════════════════════════════
            COLLAPSED VIEW (Icons Only)
        ══════════════════════════════════════════ */}
        {isCollapsed ? (
          <div className="flex flex-col h-full py-2">
            {/* Expand button */}
            <button
              onClick={onToggleCollapse}
              className="mx-auto mb-2 w-9 h-9 rounded-lg flex items-center justify-center transition-colors"
              style={{ color: "var(--text-secondary)" }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "var(--bg-hover)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "transparent")
              }
              title="Expand sidebar"
            >
              <ChevronRightIcon size={16} />
            </button>

            {/* New Chat */}
            <button
              onClick={onNewChat}
              className="mx-auto mb-2 w-9 h-9 rounded-lg gradient-btn flex items-center justify-center"
              title="New Chat (Ctrl+K)"
            >
              <PlusIcon size={16} />
            </button>

            {/* Divider */}
            <div
              className="mx-2 my-1 h-px"
              style={{ background: "var(--border-color)" }}
            />

            {/* Chats (icons only) */}
            <div className="flex-1 overflow-y-auto py-1">
              {filteredChats.slice(0, 20).map((chat) => {
                const isActive = activeChatId === chat.id;
                return (
                  <button
                    key={chat.id}
                    onClick={() => onSelectChat(chat.id)}
                    className="mx-auto my-0.5 w-9 h-9 rounded-lg flex items-center justify-center transition-colors relative"
                    style={{
                      background: isActive ? "var(--bg-hover)" : "transparent",
                      color: isActive
                        ? "var(--accent-light)"
                        : "var(--text-muted)",
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive)
                        e.currentTarget.style.background = "var(--bg-hover)";
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive)
                        e.currentTarget.style.background = "transparent";
                    }}
                    title={chat.title}
                  >
                    <ChatBubbleIcon size={14} />
                    {isActive && (
                      <span
                        className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 rounded-r"
                        style={{ background: "var(--accent-primary)" }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Footer icons */}
            <div
              className="border-t pt-2"
              style={{ borderColor: "var(--border-color)" }}
            >
              <div className="mx-auto my-1 w-9 h-9 rounded-lg flex items-center justify-center transition-colors">
                <ThemeToggle variant="compact" />
              </div>
              <Link
                href="/settings"
                className="mx-auto my-1 w-9 h-9 rounded-lg flex items-center justify-center transition-colors"
                style={{ color: "var(--text-secondary)" }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = "var(--bg-hover)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = "transparent")
                }
                title="Settings"
              >
                <GearIcon size={14} />
              </Link>
              <Link
                href="/"
                className="mx-auto my-1 w-9 h-9 rounded-lg flex items-center justify-center transition-colors"
                style={{ color: "var(--text-secondary)" }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = "var(--bg-hover)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = "transparent")
                }
                title="Home"
              >
                <HomeIcon size={14} />
              </Link>
            </div>
          </div>
        ) : (
          /* ══════════════════════════════════════════
              EXPANDED VIEW (Full Content)
          ══════════════════════════════════════════ */
          <>
            {/* Header */}
            <div
              className="p-2.5 border-b"
              style={{ borderColor: "var(--border-color)" }}
            >
              <div className="flex items-center justify-between mb-2">
                <Link
                  href="/"
                  className="flex items-center gap-1.5 group min-w-0"
                >
                  <div className="w-6 h-6 rounded-md gradient-btn flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-bold text-[10px]">AI</span>
                  </div>
                  <span
                    className="font-semibold text-xs truncate"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Universal<span className="gradient-text"> AI</span>
                  </span>
                </Link>

                <div className="flex items-center gap-0.5 flex-shrink-0">
                  <ThemeToggle variant="compact" />
                  {/* Collapse button (desktop) */}
                  <button
                    onClick={onToggleCollapse}
                    className="hidden md:flex w-7 h-7 rounded-md items-center justify-center transition-colors"
                    style={{ color: "var(--text-secondary)" }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background = "var(--bg-hover)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background = "transparent")
                    }
                    title="Collapse sidebar"
                  >
                    <ChevronLeftIcon size={14} />
                  </button>
                  {/* Close (mobile) */}
                  <button
                    onClick={onClose}
                    className="md:hidden w-7 h-7 rounded-md flex items-center justify-center"
                    style={{ color: "var(--text-secondary)" }}
                    aria-label="Close sidebar"
                  >
                    <CloseIcon size={14} />
                  </button>
                </div>
              </div>

              <button
                onClick={onNewChat}
                className="w-full gradient-btn px-3 py-2 rounded-lg text-white font-medium text-xs flex items-center justify-center gap-1.5"
              >
                <PlusIcon size={12} />
                New Chat
                <span className="ml-auto text-[9px] opacity-70 font-normal">
                  ⌘K
                </span>
              </button>
            </div>

            {/* Search */}
            <div
              className="p-2 border-b"
              style={{ borderColor: "var(--border-color)" }}
            >
              <div className="relative">
                <SearchIcon
                  size={12}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2"
                  style={{ color: "var(--text-muted)" }}
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search..."
                  className="w-full pl-7 pr-2 py-1.5 rounded-md text-xs outline-none border"
                  style={{
                    background: "var(--bg-primary)",
                    borderColor: "var(--border-color)",
                    color: "var(--text-primary)",
                  }}
                />
              </div>
            </div>

            {/* Chat List */}
            <div className="flex-1 overflow-y-auto p-1.5">
              {filteredChats.length === 0 ? (
                <div className="text-center py-6 px-3 fade-in">
                  <div
                    className="w-10 h-10 rounded-full border flex items-center justify-center mx-auto mb-2"
                    style={{
                      background: "var(--bg-card)",
                      borderColor: "var(--border-color)",
                    }}
                  >
                    <ChatIcon
                      size={16}
                      style={{ color: "var(--text-muted)" }}
                    />
                  </div>
                  <p
                    className="text-[11px]"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {search ? "No chats found" : "No chats yet"}
                  </p>
                </div>
              ) : (
                <div className="space-y-0.5">
                  {filteredChats.map((chat) => (
                    <div
                      key={chat.id}
                      onClick={() =>
                        renamingId !== chat.id && onSelectChat(chat.id)
                      }
                      className="group relative rounded-md px-2 py-1.5 cursor-pointer transition-colors border"
                      style={{
                        background:
                          activeChatId === chat.id
                            ? "var(--bg-card)"
                            : "transparent",
                        borderColor:
                          activeChatId === chat.id
                            ? "var(--border-color)"
                            : "transparent",
                      }}
                      onMouseEnter={(e) => {
                        if (activeChatId !== chat.id)
                          e.currentTarget.style.background = "var(--bg-hover)";
                      }}
                      onMouseLeave={(e) => {
                        if (activeChatId !== chat.id)
                          e.currentTarget.style.background = "transparent";
                      }}
                    >
                      {renamingId === chat.id ? (
                        <input
                          ref={renameInputRef}
                          type="text"
                          value={renameValue}
                          onChange={(e) => setRenameValue(e.target.value)}
                          onBlur={() => handleRenameSubmit(chat.id)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleRenameSubmit(chat.id);
                            if (e.key === "Escape") {
                              setRenamingId(null);
                              setRenameValue("");
                            }
                          }}
                          onClick={(e) => e.stopPropagation()}
                          className="w-full rounded px-1.5 py-0.5 text-xs outline-none border"
                          style={{
                            background: "var(--bg-primary)",
                            borderColor: "var(--accent-primary)",
                            color: "var(--text-primary)",
                          }}
                        />
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <ChatBubbleIcon
                            size={11}
                            style={{
                              color:
                                activeChatId === chat.id
                                  ? "var(--accent-light)"
                                  : "var(--text-muted)",
                              flexShrink: 0,
                            }}
                          />
                          <span
                            className="flex-1 text-xs truncate"
                            style={{
                              color:
                                activeChatId === chat.id
                                  ? "var(--text-primary)"
                                  : "var(--text-secondary)",
                            }}
                          >
                            {chat.title}
                          </span>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setMenuOpenId(
                                menuOpenId === chat.id ? null : chat.id,
                              );
                            }}
                            className="p-0.5 rounded opacity-0 group-hover:opacity-100 transition-all"
                            style={{ color: "var(--text-muted)" }}
                            aria-label="Options"
                          >
                            <MoreIcon size={12} />
                          </button>
                        </div>
                      )}

                      {menuOpenId === chat.id && (
                        <div
                          className="absolute right-1 top-full mt-1 z-10 w-28 rounded-lg border shadow-2xl overflow-hidden scale-in"
                          style={{
                            background: "var(--bg-card)",
                            borderColor: "var(--border-color)",
                          }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={(e) => startRename(chat, e)}
                            className="w-full px-2.5 py-1.5 text-left text-xs flex items-center gap-1.5"
                            style={{ color: "var(--text-secondary)" }}
                            onMouseEnter={(e) =>
                              (e.currentTarget.style.background =
                                "var(--bg-hover)")
                            }
                            onMouseLeave={(e) =>
                              (e.currentTarget.style.background = "transparent")
                            }
                          >
                            <EditIcon size={10} />
                            Rename
                          </button>
                          <button
                            onClick={(e) => handleDelete(chat.id, e)}
                            className="w-full px-2.5 py-1.5 text-left text-xs text-red-400 flex items-center gap-1.5"
                            onMouseEnter={(e) =>
                              (e.currentTarget.style.background =
                                "rgba(239, 68, 68, 0.1)")
                            }
                            onMouseLeave={(e) =>
                              (e.currentTarget.style.background = "transparent")
                            }
                          >
                            <TrashIcon size={10} />
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div
              className="p-1.5 border-t space-y-0.5"
              style={{ borderColor: "var(--border-color)" }}
            >
              <Link
                href="/settings"
                className="flex items-center gap-1.5 px-2 py-1.5 rounded-md text-xs transition-colors"
                style={{ color: "var(--text-secondary)" }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "var(--bg-hover)";
                  e.currentTarget.style.color = "var(--text-primary)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.color = "var(--text-secondary)";
                }}
              >
                <GearIcon size={12} />
                Settings
              </Link>
              <Link
                href="/"
                className="flex items-center gap-1.5 px-2 py-1.5 rounded-md text-xs transition-colors"
                style={{ color: "var(--text-secondary)" }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "var(--bg-hover)";
                  e.currentTarget.style.color = "var(--text-primary)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.color = "var(--text-secondary)";
                }}
              >
                <HomeIcon size={12} />
                Home
              </Link>
            </div>
          </>
        )}
      </aside>
    </>
  );
}

/* ─── Icons ────────────────────────────────────────────────────────────────── */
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
function SearchIcon({ size = 20, className = "", style = {} }) {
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
      style={style}
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}
function ChatIcon({ size = 20, className = "", style = {} }) {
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
      style={style}
    >
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}
function ChatBubbleIcon({ size = 20, className = "", style = {} }) {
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
      style={style}
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  );
}
function MoreIcon({ size = 20 }) {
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
      <circle cx="12" cy="12" r="1" />
      <circle cx="12" cy="5" r="1" />
      <circle cx="12" cy="19" r="1" />
    </svg>
  );
}
function EditIcon({ size = 20 }) {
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
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}
function TrashIcon({ size = 20 }) {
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
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-2 14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L5 6" />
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
function HomeIcon({ size = 20 }) {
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
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}
function ChevronLeftIcon({ size = 20 }) {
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
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}
function ChevronRightIcon({ size = 20 }) {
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
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}
