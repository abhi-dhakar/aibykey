// src/lib/storage.js

/* ─── Storage Keys ──────────────────────────────────────────────────────────── */
const KEYS = {
  SETTINGS: "uai_settings",
  CHATS: "uai_chats",
  ACTIVE_CHAT: "uai_active_chat",
};

/* ─── Check if we are in browser ───────────────────────────────────────────── */
// localStorage is not available in SSR (Next.js server-side)
const isBrowser = typeof window !== "undefined";

/* ═══════════════════════════════════════════════════════════════════════════════
   SETTINGS
   Stores: { apiUrl, apiKey, model }
═══════════════════════════════════════════════════════════════════════════════ */

/**
 * Save user settings to localStorage
 * @param {Object} settings - { apiUrl, apiKey, model }
 */
export function saveSettings(settings) {
  if (!isBrowser) return;
  try {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch (error) {
    console.error("Failed to save settings:", error);
  }
}

/**
 * Load user settings from localStorage
 * @returns {Object} settings - { apiUrl, apiKey, model } or defaults
 */
export function loadSettings() {
  if (!isBrowser) return getDefaultSettings();
  try {
    const raw = localStorage.getItem(KEYS.SETTINGS);
    if (!raw) return getDefaultSettings();
    return JSON.parse(raw);
  } catch (error) {
    console.error("Failed to load settings:", error);
    return getDefaultSettings();
  }
}

/**
 * Clear settings from localStorage
 */
export function clearSettings() {
  if (!isBrowser) return;
  localStorage.removeItem(KEYS.SETTINGS);
}

/**
 * Default settings object
 * @returns {Object}
 */
function getDefaultSettings() {
  return {
    apiUrl: "",
    apiKey: "",
    model: "",
  };
}

/* ═══════════════════════════════════════════════════════════════════════════════
   CHATS
   Stores an array of chat objects:
   [{ id, title, messages, createdAt, updatedAt }]
═══════════════════════════════════════════════════════════════════════════════ */

/**
 * Load all chats from localStorage
 * @returns {Array} array of chat objects
 */
export function loadChats() {
  if (!isBrowser) return [];
  try {
    const raw = localStorage.getItem(KEYS.CHATS);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (error) {
    console.error("Failed to load chats:", error);
    return [];
  }
}

/**
 * Save all chats to localStorage
 * @param {Array} chats - array of chat objects
 */
export function saveChats(chats) {
  if (!isBrowser) return;
  try {
    localStorage.setItem(KEYS.CHATS, JSON.stringify(chats));
  } catch (error) {
    console.error("Failed to save chats:", error);
  }
}

/**
 * Create a new chat and save it
 * @param {string} title - optional title, defaults to "New Chat"
 * @returns {Object} the new chat object
 */
export function createChat(title = "New Chat") {
  const chats = loadChats();
  const newChat = {
    id: generateId(),
    title,
    messages: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  chats.unshift(newChat); // add to top
  saveChats(chats);
  return newChat;
}

/**
 * Get a single chat by ID
 * @param {string} id
 * @returns {Object|null}
 */
export function getChatById(id) {
  const chats = loadChats();
  return chats.find((c) => c.id === id) || null;
}

/**
 * Update a chat's messages and updatedAt
 * @param {string} id - chat id
 * @param {Array} messages - new messages array
 */
export function updateChatMessages(id, messages) {
  const chats = loadChats();
  const index = chats.findIndex((c) => c.id === id);
  if (index === -1) return;
  chats[index].messages = messages;
  chats[index].updatedAt = new Date().toISOString();
  saveChats(chats);
}

/**
 * Rename a chat
 * @param {string} id
 * @param {string} newTitle
 */
export function renameChat(id, newTitle) {
  const chats = loadChats();
  const index = chats.findIndex((c) => c.id === id);
  if (index === -1) return;
  chats[index].title = newTitle;
  chats[index].updatedAt = new Date().toISOString();
  saveChats(chats);
}

/**
 * Delete a chat by ID
 * @param {string} id
 */
export function deleteChat(id) {
  const chats = loadChats();
  const filtered = chats.filter((c) => c.id !== id);
  saveChats(filtered);
}

/**
 * Clear all chats
 */
export function clearAllChats() {
  if (!isBrowser) return;
  localStorage.removeItem(KEYS.CHATS);
  localStorage.removeItem(KEYS.ACTIVE_CHAT);
}

/* ═══════════════════════════════════════════════════════════════════════════════
   ACTIVE CHAT
   Tracks which chat is currently open
═══════════════════════════════════════════════════════════════════════════════ */

/**
 * Save active chat ID
 * @param {string} id
 */
export function saveActiveChat(id) {
  if (!isBrowser) return;
  localStorage.setItem(KEYS.ACTIVE_CHAT, id);
}

/**
 * Load active chat ID
 * @returns {string|null}
 */
export function loadActiveChat() {
  if (!isBrowser) return null;
  return localStorage.getItem(KEYS.ACTIVE_CHAT);
}

/**
 * Clear active chat
 */
export function clearActiveChat() {
  if (!isBrowser) return;
  localStorage.removeItem(KEYS.ACTIVE_CHAT);
}

/* ═══════════════════════════════════════════════════════════════════════════════
   UTILITIES
═══════════════════════════════════════════════════════════════════════════════ */

/**
 * Generate a unique ID
 * @returns {string}
 */
function generateId() {
  return `chat_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Check if settings are configured
 * @returns {boolean}
 */
export function isSettingsConfigured() {
  const settings = loadSettings();
  return !!(settings.apiUrl && settings.apiKey && settings.model);
}
