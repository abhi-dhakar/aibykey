// src/components/ChatInput.js

"use client";

import {
  useState,
  useRef,
  useEffect,
  forwardRef,
  useImperativeHandle,
} from "react";
import { isFileSupported, readFile, MAX_FILE_SIZE } from "@/lib/fileHandler";
import { FilePreviewChip } from "./FilePreview";
import { PaperclipIcon, SendIcon, AlertIcon } from "./FileIcons";

const ChatInput = forwardRef(function ChatInput(
  { onSend, disabled = false },
  ref,
) {
  const [input, setInput] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState("");

  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  useImperativeHandle(ref, () => ({
    focus: () => textareaRef.current?.focus(),
  }));

  /* Auto-resize textarea */
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [input]);

  /* Handle file selection */
  async function handleFiles(fileList) {
    setFileError("");
    const files = Array.from(fileList);

    if (attachments.length + files.length > 5) {
      setFileError("Maximum 5 files at a time");
      return;
    }

    for (const file of files) {
      if (!isFileSupported(file)) {
        setFileError(`Unsupported file: ${file.name}`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        setFileError(`File too large: ${file.name}`);
        continue;
      }

      try {
        const readFileData = await readFile(file);
        setAttachments((prev) => [...prev, readFileData]);
      } catch (err) {
        setFileError(err.message);
      }
    }
  }

  /* File input change */
  function onFileInputChange(e) {
    if (e.target.files?.length) {
      handleFiles(e.target.files);
    }
    e.target.value = ""; // reset to allow re-selecting same file
  }

  /* Drag and drop */
  function onDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  }

  function onDragLeave(e) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }

  function onDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) {
      handleFiles(e.dataTransfer.files);
    }
  }

  /* Paste images */
  function onPaste(e) {
    const items = e.clipboardData?.items;
    if (!items) return;

    const files = [];
    for (let i = 0; i < items.length; i++) {
      if (items[i].kind === "file") {
        const file = items[i].getAsFile();
        if (file) files.push(file);
      }
    }
    if (files.length > 0) {
      e.preventDefault();
      handleFiles(files);
    }
  }

  /* Remove attachment */
  function removeAttachment(index) {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  }

  /* Send */
  function handleSend() {
    const trimmed = input.trim();
    if ((!trimmed && attachments.length === 0) || disabled) return;

    onSend(trimmed, attachments);
    setInput("");
    setAttachments([]);
    setFileError("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div
      className="border-t px-4 py-4 relative"
      style={{
        borderColor: "var(--border-color)",
        background: "var(--bg-primary)",
      }}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      {/* Drag overlay */}
      {isDragging && (
        <div
          className="absolute inset-0 z-10 flex items-center justify-center rounded-lg border-2 border-dashed m-2"
          style={{
            background: "rgba(124, 58, 237, 0.1)",
            borderColor: "var(--accent-primary)",
            backdropFilter: "blur(4px)",
          }}
        >
          <div className="text-center">
            <p
              className="text-lg font-semibold"
              style={{ color: "var(--accent-light)" }}
            >
              Drop files here
            </p>
            <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
              Images, PDFs, or text files
            </p>
          </div>
        </div>
      )}

      <div className="max-w-3xl mx-auto">
        {/* Attachments preview */}
        {attachments.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2 fade-in">
            {attachments.map((file, index) => (
              <FilePreviewChip
                key={index}
                file={file}
                onRemove={() => removeAttachment(index)}
              />
            ))}
          </div>
        )}

        {/* File error */}
        {fileError && (
          <div
            className="mb-3 flex items-center gap-2 p-2 rounded-lg text-xs"
            style={{
              background: "rgba(239, 68, 68, 0.1)",
              border: "1px solid rgba(239, 68, 68, 0.3)",
              color: "#ef4444",
            }}
          >
            <AlertIcon size={14} />
            {fileError}
            <button
              onClick={() => setFileError("")}
              className="ml-auto opacity-70 hover:opacity-100"
              aria-label="Dismiss"
            >
              ×
            </button>
          </div>
        )}

        {/* Input row */}
        <div
          className={`
            relative flex items-end gap-2 
            border rounded-2xl px-3 py-3
            transition-all
          `}
          style={{
            background: "var(--bg-secondary)",
            borderColor: isDragging
              ? "var(--accent-primary)"
              : "var(--border-color)",
            opacity: disabled ? 0.6 : 1,
          }}
        >
          {/* Attach button */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled}
            className="flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center transition-colors"
            style={{
              color: "var(--text-muted)",
            }}
            onMouseEnter={(e) => {
              if (!disabled)
                e.currentTarget.style.color = "var(--text-primary)";
              if (!disabled)
                e.currentTarget.style.background = "var(--bg-hover)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = "var(--text-muted)";
              e.currentTarget.style.background = "transparent";
            }}
            aria-label="Attach file"
            title="Attach file (or paste/drop)"
          >
            <PaperclipIcon size={18} />
          </button>

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,.pdf,.txt,.md,.json,.csv,.js,.py,.html,.css,.xml"
            onChange={onFileInputChange}
            className="hidden"
          />

          {/* Textarea */}
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            onPaste={onPaste}
            placeholder={
              disabled
                ? "Waiting for response..."
                : attachments.length > 0
                  ? "Add a message (optional)..."
                  : "Type your message..."
            }
            disabled={disabled}
            rows={1}
            className="flex-1 bg-transparent outline-none resize-none text-sm leading-relaxed max-h-[200px] py-1.5"
            style={{ color: "var(--text-primary)" }}
          />

          {/* Send button */}
          <button
            type="button"
            onClick={handleSend}
            disabled={(!input.trim() && attachments.length === 0) || disabled}
            className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all"
            style={
              (input.trim() || attachments.length > 0) && !disabled
                ? { background: "var(--accent-primary)", color: "white" }
                : {
                    background: "var(--bg-hover)",
                    color: "var(--text-muted)",
                    cursor: "not-allowed",
                  }
            }
            aria-label="Send message"
          >
            <SendIcon size={16} />
          </button>
        </div>

        <p
          className="text-center text-xs mt-2"
          style={{ color: "var(--text-faded)" }}
        >
          Press <kbd>Enter</kbd> to send, <kbd>Shift + Enter</kbd> for new line,{" "}
          <kbd>📎</kbd> to attach
        </p>
      </div>
    </div>
  );
});

export default ChatInput;
