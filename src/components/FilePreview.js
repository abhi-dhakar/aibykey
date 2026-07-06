// src/components/FilePreview.js

"use client";

import { formatFileSize } from "@/lib/fileHandler";
import { ImageIcon, FileTextIcon, FileIcon, XIcon } from "./FileIcons";

/* ─── File Preview Chip (for attached files before sending) ───────────────── */
export function FilePreviewChip({ file, onRemove }) {
  const isImage = file.category === "image";
  const isText = file.category === "text";

  return (
    <div
      className="relative group inline-flex items-center gap-2 pl-1 pr-8 py-1 rounded-lg border text-xs"
      style={{
        background: "var(--bg-card)",
        borderColor: "var(--border-color)",
        color: "var(--text-primary)",
        maxWidth: "200px",
      }}
    >
      {/* Thumbnail or Icon */}
      <div
        className="flex-shrink-0 w-10 h-10 rounded overflow-hidden flex items-center justify-center"
        style={{ background: "var(--bg-secondary)" }}
      >
        {isImage && file.content ? (
          <img
            src={file.content}
            alt={file.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <FileIcon category={file.category} size={18} />
        )}
      </div>

      {/* File info */}
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{file.name}</p>
        <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>
          {formatFileSize(file.size)}
        </p>
      </div>

      {/* Remove button */}
      <button
        type="button"
        onClick={onRemove}
        className="absolute right-1 top-1 p-1 rounded transition-colors"
        style={{ color: "var(--text-muted)" }}
        onMouseEnter={(e) => {
          e.currentTarget.style.color = "var(--text-primary)";
          e.currentTarget.style.background = "var(--bg-hover)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.color = "var(--text-muted)";
          e.currentTarget.style.background = "transparent";
        }}
        aria-label="Remove file"
      >
        <XIcon size={12} />
      </button>
    </div>
  );
}

/* ─── Attachment Display (inside a sent message) ───────────────────────────── */
export function MessageAttachment({ attachment }) {
  const isImage = attachment.category === "image";
  const isText = attachment.category === "text";

  return (
    <div className="mb-2">
      {isImage && attachment.content ? (
        /* Image: clickable thumbnail */
        <a
          href={attachment.content}
          target="_blank"
          rel="noopener noreferrer"
          className="block max-w-[200px] rounded-lg overflow-hidden border hover:opacity-90 transition-opacity"
          style={{ borderColor: "var(--border-color)" }}
        >
          <img
            src={attachment.content}
            alt={attachment.name}
            className="w-full h-auto"
          />
        </a>
      ) : (
        /* Non-image: file chip */
        <div
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-xs"
          style={{
            background: "var(--bg-secondary)",
            borderColor: "var(--border-color)",
            color: "var(--text-primary)",
          }}
        >
          <FileIcon category={attachment.category} size={16} />
          <div className="min-w-0">
            <p className="font-medium truncate max-w-[180px]">
              {attachment.name}
            </p>
            <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>
              {formatFileSize(attachment.size)} • {attachment.category}
            </p>
          </div>
        </div>
      )}

      {/* Text content preview for text files */}
      {isText && attachment.content && (
        <details
          className="mt-2 rounded-lg border overflow-hidden"
          style={{ borderColor: "var(--border-color)" }}
        >
          <summary
            className="px-3 py-2 text-xs cursor-pointer transition-colors"
            style={{
              background: "var(--bg-secondary)",
              color: "var(--text-secondary)",
            }}
          >
            View text content
          </summary>
          <pre
            className="p-3 text-[11px] overflow-x-auto max-h-40"
            style={{
              background: "var(--bg-code)",
              color: "var(--text-primary)",
              fontFamily: "Menlo, Monaco, Courier New, monospace",
            }}
          >
            {attachment.content}
          </pre>
        </details>
      )}
    </div>
  );
}
