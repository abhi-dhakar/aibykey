// src/lib/api.js

/**
 * Sends a chat request and streams the response back
 * @param {Object} payload - { apiUrl, apiKey, model, messages }
 * @param {Function} onChunk - Called for each text chunk received
 * @param {AbortSignal} signal - Optional abort signal to cancel streaming
 * @returns {Promise<string>} the full accumulated response
 */
export async function sendChatRequestStream(payload, onChunk, signal) {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal,
  });

  // Handle error responses (they come back as JSON, not stream)
  if (!response.ok) {
    let errorMessage = `Request failed with status ${response.status}`;
    try {
      const err = await response.json();
      errorMessage = err.details || err.error || errorMessage;
    } catch {
      // ignore parse errors
    }
    throw new Error(errorMessage);
  }

  // Read the stream
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let fullText = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      fullText += chunk;

      // Notify caller of new text
      if (onChunk) onChunk(chunk, fullText);
    }
  } catch (err) {
    // AbortError is expected when user stops generation
    if (err.name === "AbortError") {
      return fullText;
    }
    throw err;
  }

  return fullText;
}
