// src/lib/fileHandler.js

/* ─── Supported File Types ──────────────────────────────────────────────────── */

export const SUPPORTED_TYPES = {
  IMAGE: ["image/jpeg", "image/png", "image/gif", "image/webp"],
  PDF: ["application/pdf"],
  TEXT: [
    "text/plain",
    "text/markdown",
    "text/csv",
    "text/html",
    "text/css",
    "text/javascript",
    "application/json",
    "application/xml",
  ],
};

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
export const MAX_TEXT_LENGTH = 50_000; // chars

/**
 * Check if a file is supported
 */
export function isFileSupported(file) {
  const all = [
    ...SUPPORTED_TYPES.IMAGE,
    ...SUPPORTED_TYPES.PDF,
    ...SUPPORTED_TYPES.TEXT,
  ];
  return all.includes(file.type);
}

/**
 * Get the file category
 */
export function getFileCategory(file) {
  if (SUPPORTED_TYPES.IMAGE.includes(file.type)) return "image";
  if (SUPPORTED_TYPES.PDF.includes(file.type)) return "pdf";
  if (SUPPORTED_TYPES.TEXT.includes(file.type)) return "text";
  return "unknown";
}

/**
 * Read a file and return a data URL (for images) or text content
 * @param {File} file
 * @returns {Promise<{type, content, name, size, category}>}
 */
export async function readFile(file) {
  const category = getFileCategory(file);

  if (category === "unknown") {
    throw new Error("Unsupported file type");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error(
      `File too large. Max ${(MAX_FILE_SIZE / 1024 / 1024).toFixed(0)}MB.`,
    );
  }

  if (category === "image") {
    // Convert image to base64 data URL
    const dataUrl = await readAsDataURL(file);
    return {
      type: file.type,
      content: dataUrl,
      name: file.name,
      size: file.size,
      category: "image",
    };
  }

  if (category === "text") {
    // Read text content
    let text = await readAsText(file);
    if (text.length > MAX_TEXT_LENGTH) {
      text = text.slice(0, MAX_TEXT_LENGTH) + "\n\n[...truncated]";
    }
    return {
      type: file.type,
      content: text,
      name: file.name,
      size: file.size,
      category: "text",
    };
  }

  if (category === "pdf") {
    // For PDFs, send as base64 (vision models handle this)
    const dataUrl = await readAsDataURL(file);
    return {
      type: file.type,
      content: dataUrl,
      name: file.name,
      size: file.size,
      category: "pdf",
    };
  }
}

/**
 * Read file as data URL (base64)
 */
function readAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

/**
 * Read file as text
 */
function readAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsText(file);
  });
}

/**
 * Format file size for display
 */
export function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/**
 * Get icon name for file category
 */
export function getFileIcon(category) {
  if (category === "image") return "image";
  if (category === "pdf") return "pdf";
  if (category === "text") return "text";
  return "file";
}
