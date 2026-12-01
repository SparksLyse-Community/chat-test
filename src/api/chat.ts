import { CHAT_API_URL } from "../config";

export type ApiMessage = { role: "user" | "assistant" | "system"; content: string };

export class ChatApiError extends Error {}

/**
 * Envoie l'historique à chat.php et appelle onToken pour chaque delta reçu.
 * Le serveur répond en SSE au format OpenAI : `data: {"choices":[{"delta":{"content":"…"}}]}`,
 * termine par `data: [DONE]` et signale les erreurs par `data: {"error":"…"}`.
 */
export async function streamChat(
  messages: ApiMessage[],
  onToken: (token: string) => void,
  signal?: AbortSignal,
): Promise<void> {
  const response = await fetch(CHAT_API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
    body: JSON.stringify({ messages, stream: true }),
    signal,
  });

  if (!response.ok && !response.headers.get("content-type")?.includes("event-stream")) {
    throw new ChatApiError(`HTTP ${response.status}: ${(await response.text()).slice(0, 300)}`);
  }

  const handleData = (data: string) => {
    if (!data || data === "[DONE]") return;
    let json: any;
    try {
      json = JSON.parse(data);
    } catch {
      return;
    }
    if (json?.error) {
      const msg = typeof json.error === "string" ? json.error : JSON.stringify(json.error);
      throw new ChatApiError(msg);
    }
    const choice = json?.choices?.[0];
    const token = choice?.delta?.content ?? choice?.message?.content ?? "";
    if (typeof token === "string" && token) onToken(token);
  };

  if (response.headers.get("content-type")?.includes("application/json")) {
    handleData(await response.text());
    return;
  }
  if (!response.body) throw new ChatApiError("ReadableStream non supporté par ce navigateur.");

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, "\n");
    let sep: number;
    while ((sep = buffer.indexOf("\n\n")) !== -1) {
      const event = buffer.slice(0, sep);
      buffer = buffer.slice(sep + 2);
      for (const line of event.split("\n")) {
        if (line.startsWith("data:")) handleData(line.slice(5).trim());
      }
    }
  }
  for (const line of buffer.split("\n")) {
    if (line.startsWith("data:")) handleData(line.slice(5).trim());
  }
}
