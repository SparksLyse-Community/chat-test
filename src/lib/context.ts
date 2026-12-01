import type { ApiMessage } from "../api/chat";
import type { ChatMessage } from "../types";

/** Estimation grossière : ~4 caractères par token, +4 tokens de balisage par message. */
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4) + 4;
}

export type ContextWindow = {
  messages: ApiMessage[];
  usedTokens: number;
  budget: number;
  /** Nombre de messages de l'historique laissés de côté. */
  dropped: number;
};

/**
 * Garde les messages les plus récents qui tiennent dans le budget.
 * Le dernier message (la question en cours) est toujours envoyé.
 */
export function buildContext(history: ChatMessage[], budget: number): ContextWindow {
  const usable = history.filter((m) => !m.error && m.content.trim());
  const picked: ApiMessage[] = [];
  let used = 0;
  for (let i = usable.length - 1; i >= 0; i--) {
    const cost = estimateTokens(usable[i].content);
    if (picked.length > 0 && used + cost > budget) break;
    picked.unshift({ role: usable[i].role, content: usable[i].content });
    used += cost;
  }
  return { messages: picked, usedTokens: used, budget, dropped: usable.length - picked.length };
}
