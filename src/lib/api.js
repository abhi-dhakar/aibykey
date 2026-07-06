// src/lib/api.js

/**
 * Sends a chat request and streams the response back.
 * Now supports advanced params: temperature, maxTokens, systemPrompt
 */
export async function sendChatRequestStream(payload, onChunk, signal) {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal,
  });

  if (!response.ok) {
    let errorMessage = `Request failed with status ${response.status}`;
    try {
      const err = await response.json();
      errorMessage = err.details || err.error || errorMessage;
    } catch {}
    throw new Error(errorMessage);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let fullText = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      fullText += chunk;

      if (onChunk) onChunk(chunk, fullText);
    }
  } catch (err) {
    if (err.name === "AbortError") return fullText;
    throw err;
  }

  return fullText;
}
