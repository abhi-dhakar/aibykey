// src/app/api/chat/route.js

export async function POST(req) {
  try {
    const { apiUrl, apiKey, model, messages } = await req.json();

    if (!apiUrl || !apiKey || !model || !messages) {
      return new Response(
        JSON.stringify({
          error: "Missing required configuration or messages.",
        }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    const cleanUrl = apiUrl.replace(/\/$/, "");
    const targetUrl = `${cleanUrl}/chat/completions`;

    // Transform messages (multimodal format)
    let transformedMessages = messages.map((m) => transformMessage(m, true));

    // First attempt with multimodal format
    let aiResponse = await callProvider(
      targetUrl,
      apiKey,
      model,
      transformedMessages,
    );

    // If provider rejects multimodal format, retry with text-only
    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      const shouldRetryAsText = checkIfMultimodalError(errorText);

      if (shouldRetryAsText) {
        console.log(
          "Provider rejected multimodal format, retrying as text-only...",
        );
        transformedMessages = messages.map((m) => transformMessage(m, false));
        aiResponse = await callProvider(
          targetUrl,
          apiKey,
          model,
          transformedMessages,
        );
      } else {
        // Non-multimodal error — return as-is
        let errorMessage = aiResponse.statusText;
        try {
          const parsed = JSON.parse(errorText);
          errorMessage = parsed.error?.message || parsed.error || errorMessage;
        } catch {
          errorMessage = errorText || errorMessage;
        }
        return new Response(
          JSON.stringify({ error: "AI Provider Error", details: errorMessage }),
          {
            status: aiResponse.status,
            headers: { "Content-Type": "application/json" },
          },
        );
      }
    }

    // Still not OK after retry?
    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      let errorMessage = aiResponse.statusText;
      try {
        const parsed = JSON.parse(errorText);
        errorMessage = parsed.error?.message || parsed.error || errorMessage;
      } catch {
        errorMessage = errorText || errorMessage;
      }
      return new Response(
        JSON.stringify({ error: "AI Provider Error", details: errorMessage }),
        {
          status: aiResponse.status,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // Stream response
    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    const stream = new ReadableStream({
      async start(controller) {
        const reader = aiResponse.body.getReader();
        let buffer = "";

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) {
              if (buffer.trim()) processEvent(buffer, controller, encoder);
              break;
            }

            buffer += decoder.decode(value, { stream: true });

            let separatorIndex;
            while ((separatorIndex = buffer.indexOf("\n\n")) !== -1) {
              const rawEvent = buffer.slice(0, separatorIndex);
              buffer = buffer.slice(separatorIndex + 2);
              const shouldStop = processEvent(rawEvent, controller, encoder);
              if (shouldStop) {
                controller.close();
                return;
              }
            }
          }
          controller.close();
        } catch (err) {
          console.error("Stream reader error:", err);
          try {
            controller.close();
          } catch {}
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("Backend Route Error:", error);
    return new Response(
      JSON.stringify({
        error: "Internal Server Error",
        details: error.message,
      }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
}

/**
 * Call the AI provider
 */
async function callProvider(url, apiKey, model, messages) {
  return fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages,
      stream: true,
    }),
  });
}

/**
 * Check if error indicates the provider doesn't support multimodal messages
 */
function checkIfMultimodalError(errorText) {
  const patterns = [
    /content must be a string/i,
    /content.*must be.*string/i,
    /invalid.*content.*type/i,
    /image.*not supported/i,
    /vision.*not supported/i,
    /multimodal.*not supported/i,
    /does not support images/i,
    /unsupported content type/i,
  ];
  return patterns.some((p) => p.test(errorText));
}

/**
 * Transform a message with attachments into provider-compatible format.
 *
 * @param {Object} msg - { role, content, attachments? }
 * @param {boolean} allowMultimodal - if true, use OpenAI vision format for images
 * @returns {Object} clean message for provider
 */
function transformMessage(msg, allowMultimodal = true) {
  // No attachments — return simple text message
  if (!msg.attachments || msg.attachments.length === 0) {
    return {
      role: msg.role,
      content: msg.content || "",
    };
  }

  const images = msg.attachments.filter((a) => a.category === "image");
  const textFiles = msg.attachments.filter((a) => a.category === "text");
  const pdfFiles = msg.attachments.filter((a) => a.category === "pdf");

  // Build the text portion
  let textContent = msg.content || "";

  // Inline text file contents
  for (const file of textFiles) {
    textContent += `\n\n[Attached file: ${file.name}]\n\`\`\`\n${file.content}\n\`\`\``;
  }

  // Mention PDFs by name (raw PDF not widely supported)
  for (const file of pdfFiles) {
    textContent += `\n\n[Attached PDF: ${file.name} — content not extracted]`;
  }

  // ═══════════════════════════════════════════════════════════
  // TEXT-ONLY MODE (for models that don't support vision)
  // ═══════════════════════════════════════════════════════════
  if (!allowMultimodal || images.length === 0) {
    if (images.length > 0) {
      // Mention images by name since we can't send them
      for (const img of images) {
        textContent += `\n\n[Attached image: ${img.name} — this model does not support images]`;
      }
    }

    return {
      role: msg.role,
      content: textContent.trim() || "(no message)",
    };
  }

  // ═══════════════════════════════════════════════════════════
  // MULTIMODAL MODE (OpenAI vision format)
  // ═══════════════════════════════════════════════════════════
  const contentArray = [];

  if (textContent.trim()) {
    contentArray.push({
      type: "text",
      text: textContent.trim(),
    });
  } else {
    contentArray.push({
      type: "text",
      text: "Please analyze the attached image(s).",
    });
  }

  for (const img of images) {
    contentArray.push({
      type: "image_url",
      image_url: {
        url: img.content, // base64 data URL
      },
    });
  }

  return {
    role: msg.role,
    content: contentArray,
  };
}

/**
 * Process a single SSE event block
 */
function processEvent(rawEvent, controller, encoder) {
  const lines = rawEvent.split("\n");
  const dataLines = [];

  for (const line of lines) {
    const trimmed = line.trimStart();
    if (!trimmed || trimmed.startsWith(":")) continue;
    if (trimmed.startsWith("data:")) {
      let dataContent = trimmed.slice(5);
      if (dataContent.startsWith(" ")) dataContent = dataContent.slice(1);
      dataLines.push(dataContent);
    }
  }

  if (dataLines.length === 0) return false;

  const data = dataLines.join("\n");
  if (data === "[DONE]") return true;

  try {
    const parsed = JSON.parse(data);
    const content = parsed.choices?.[0]?.delta?.content || "";
    if (content) {
      controller.enqueue(encoder.encode(content));
    }
  } catch (err) {
    // Skip malformed chunks silently
  }

  return false;
}
