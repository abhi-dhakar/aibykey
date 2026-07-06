// src/lib/storage.js

/* ─── Storage Keys ──────────────────────────────────────────────────────────── */
const KEYS = {
  SETTINGS: "uai_settings",
  CHATS: "uai_chats",
  ACTIVE_CHAT: "uai_active_chat",
};

const isBrowser = typeof window !== "undefined";

/* ═══════════════════════════════════════════════════════════════════════════════
   SETTINGS
   Now includes: apiUrl, apiKey, model, temperature, maxTokens, systemPrompt, savedModels
═══════════════════════════════════════════════════════════════════════════════ */

export function saveSettings(settings) {
  if (!isBrowser) return;
  try {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch (error) {
    console.error("Failed to save settings:", error);
  }
}

export function loadSettings() {
  if (!isBrowser) return getDefaultSettings();
  try {
    const raw = localStorage.getItem(KEYS.SETTINGS);
    if (!raw) return getDefaultSettings();
    // Merge with defaults so new fields have values
    return { ...getDefaultSettings(), ...JSON.parse(raw) };
  } catch (error) {
    console.error("Failed to load settings:", error);
    return getDefaultSettings();
  }
}

export function clearSettings() {
  if (!isBrowser) return;
  localStorage.removeItem(KEYS.SETTINGS);
}

function getDefaultSettings() {
  return {
    apiUrl: "",
    apiKey: "",
    model: "",
    temperature: 0.7,
    maxTokens: 2048,
    systemPrompt: "",
    savedModels: [], // list of user's frequently used models for quick switching
  };
}

/**
 * Update just the model (used by ModelSwitcher)
 */
export function updateActiveModel(model) {
  const current = loadSettings();
  saveSettings({ ...current, model });

  // Add to saved models if new
  if (model && !current.savedModels?.includes(model)) {
    const updated = {
      ...current,
      model,
      savedModels: [...(current.savedModels || []), model].slice(-10),
    };
    saveSettings(updated);
  }
}

/**
 * Add a model to the saved list
 */
export function addSavedModel(model) {
  const current = loadSettings();
  if (!model || current.savedModels?.includes(model)) return;
  const updated = {
    ...current,
    savedModels: [...(current.savedModels || []), model].slice(-10),
  };
  saveSettings(updated);
}

/**
 * Remove a model from saved list
 */
export function removeSavedModel(model) {
  const current = loadSettings();
  saveSettings({
    ...current,
    savedModels: (current.savedModels || []).filter((m) => m !== model),
  });
}

/* ═══════════════════════════════════════════════════════════════════════════════
   CHATS
═══════════════════════════════════════════════════════════════════════════════ */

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

export function saveChats(chats) {
  if (!isBrowser) return;
  try {
    localStorage.setItem(KEYS.CHATS, JSON.stringify(chats));
  } catch (error) {
    console.error("Failed to save chats:", error);
  }
}

export function createChat(title = "New Chat") {
  const chats = loadChats();
  const newChat = {
    id: generateId(),
    title,
    messages: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  chats.unshift(newChat);
  saveChats(chats);
  return newChat;
}

export function getChatById(id) {
  const chats = loadChats();
  return chats.find((c) => c.id === id) || null;
}

export function updateChatMessages(id, messages) {
  const chats = loadChats();
  const index = chats.findIndex((c) => c.id === id);
  if (index === -1) return;
  chats[index].messages = messages;
  chats[index].updatedAt = new Date().toISOString();
  saveChats(chats);
}

export function renameChat(id, newTitle) {
  const chats = loadChats();
  const index = chats.findIndex((c) => c.id === id);
  if (index === -1) return;
  chats[index].title = newTitle;
  chats[index].updatedAt = new Date().toISOString();
  saveChats(chats);
}

export function deleteChat(id) {
  const chats = loadChats();
  const filtered = chats.filter((c) => c.id !== id);
  saveChats(filtered);
}

export function clearAllChats() {
  if (!isBrowser) return;
  localStorage.removeItem(KEYS.CHATS);
  localStorage.removeItem(KEYS.ACTIVE_CHAT);
}

/* ═══════════════════════════════════════════════════════════════════════════════
   ACTIVE CHAT
═══════════════════════════════════════════════════════════════════════════════ */

export function saveActiveChat(id) {
  if (!isBrowser) return;
  localStorage.setItem(KEYS.ACTIVE_CHAT, id);
}

export function loadActiveChat() {
  if (!isBrowser) return null;
  return localStorage.getItem(KEYS.ACTIVE_CHAT);
}

export function clearActiveChat() {
  if (!isBrowser) return;
  localStorage.removeItem(KEYS.ACTIVE_CHAT);
}

/* ═══════════════════════════════════════════════════════════════════════════════
   EXPORT / IMPORT
═══════════════════════════════════════════════════════════════════════════════ */

/**
 * Export all data (chats + settings without API key) as JSON string
 */
export function exportData({ includeApiKey = false } = {}) {
  const settings = loadSettings();
  const chats = loadChats();

  const exportSettings = { ...settings };
  if (!includeApiKey) {
    exportSettings.apiKey = "";
  }

  return {
    version: "1.0",
    exportedAt: new Date().toISOString(),
    settings: exportSettings,
    chats,
  };
}

/**
 * Import data from a JSON object
 * @returns {{ success: boolean, chatsAdded: number, settingsImported: boolean, error?: string }}
 */
export function importData(
  data,
  { mergeChats = true, importSettings = true } = {},
) {
  if (!data || typeof data !== "object") {
    return { success: false, error: "Invalid data format" };
  }

  try {
    let chatsAdded = 0;
    let settingsImported = false;

    // Import chats
    if (Array.isArray(data.chats)) {
      const existing = loadChats();
      const existingIds = new Set(existing.map((c) => c.id));

      const newChats = data.chats.filter(
        (c) => c && c.id && !existingIds.has(c.id),
      );
      chatsAdded = newChats.length;

      if (mergeChats) {
        saveChats([...newChats, ...existing]);
      } else {
        saveChats(data.chats);
      }
    }

    // Import settings (preserve current API key unless included in import)
    if (importSettings && data.settings) {
      const current = loadSettings();
      const merged = {
        ...current,
        ...data.settings,
        // Keep current API key if the imported one is empty
        apiKey: data.settings.apiKey || current.apiKey,
      };
      saveSettings(merged);
      settingsImported = true;
    }

    return { success: true, chatsAdded, settingsImported };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

/**
 * Trigger a download of the exported data
 */
export function downloadExport({ includeApiKey = false } = {}) {
  if (!isBrowser) return;
  const data = exportData({ includeApiKey });
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const timestamp = new Date().toISOString().split("T")[0];
  a.href = url;
  a.download = `universal-ai-chat-export-${timestamp}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* ═══════════════════════════════════════════════════════════════════════════════
   SIDEBAR COLLAPSE STATE
═══════════════════════════════════════════════════════════════════════════════ */

const SIDEBAR_KEYS = {
  LEFT_COLLAPSED: 'uai_left_sidebar_collapsed',
  RIGHT_COLLAPSED: 'uai_right_sidebar_collapsed',
}

export function loadSidebarState() {
  if (!isBrowser) return { leftCollapsed: false, rightCollapsed: false }
  return {
    leftCollapsed: localStorage.getItem(SIDEBAR_KEYS.LEFT_COLLAPSED) === 'true',
    rightCollapsed: localStorage.getItem(SIDEBAR_KEYS.RIGHT_COLLAPSED) === 'true',
  }
}

export function saveLeftSidebarCollapsed(collapsed) {
  if (!isBrowser) return
  localStorage.setItem(SIDEBAR_KEYS.LEFT_COLLAPSED, String(collapsed))
}

export function saveRightSidebarCollapsed(collapsed) {
  if (!isBrowser) return
  localStorage.setItem(SIDEBAR_KEYS.RIGHT_COLLAPSED, String(collapsed))
}

/* ═══════════════════════════════════════════════════════════════════════════════
   UTILITIES
═══════════════════════════════════════════════════════════════════════════════ */

function generateId() {
  return `chat_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function isSettingsConfigured() {
  const settings = loadSettings();
  return !!(settings.apiUrl && settings.apiKey && settings.model);
}
