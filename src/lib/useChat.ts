import { useCallback, useEffect, useRef, useState } from "react";
import { streamChat } from "../api/chat";
import { DEFAULT_MODEL_ID, MODELS, RESPONSE_TOKEN_RESERVE } from "../config";
import type { ChatMessage, Conversation } from "../types";
import { buildContext } from "./context";
import { deleteConversation, loadConversations, newId, saveConversation, titleFrom } from "./store";

export function contextBudget(modelId: string): number {
  const model = MODELS.find((m) => m.id === modelId) ?? MODELS[0];
  return model.contextTokens - RESPONSE_TOKEN_RESERVE;
}

export function useChat() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [streaming, setStreaming] = useState(false);
  const [modelId, setModelId] = useState(DEFAULT_MODEL_ID);
  const abortRef = useRef<AbortController | null>(null);
  const convRef = useRef(conversations);
  convRef.current = conversations;

  // Dernière version enregistrée de chaque conversation, pour ne réécrire que ce qui a changé.
  const savedRef = useRef(new Map<string, Conversation>());

  useEffect(() => {
    loadConversations().then((list) => {
      list.forEach((c) => savedRef.current.set(c.id, c));
      setConversations(list);
    });
  }, []);

  useEffect(() => {
    if (streaming) return;
    for (const c of conversations) {
      if (savedRef.current.get(c.id) !== c) {
        savedRef.current.set(c.id, c);
        void saveConversation(c);
      }
    }
  }, [conversations, streaming]);

  const active = conversations.find((c) => c.id === activeId) ?? null;

  const update = useCallback((id: string, fn: (c: Conversation) => Conversation) => {
    setConversations((list) =>
      list
        .map((c) => (c.id === id ? fn(c) : c))
        .sort((a, b) => b.updatedAt - a.updatedAt),
    );
  }, []);

  /** Ajoute une réponse vide de l'assistant et la remplit avec le flux du serveur. */
  const generate = useCallback(
    async (conv: Conversation, history: ChatMessage[]) => {
      const assistant: ChatMessage = { id: newId(), role: "assistant", content: "", createdAt: Date.now() };
      const now = Date.now();
      const next = { ...conv, messages: [...history, assistant], updatedAt: now };
      setConversations((list) => {
        const exists = list.some((c) => c.id === conv.id);
        const merged = exists ? list.map((c) => (c.id === conv.id ? next : c)) : [next, ...list];
        return merged.sort((a, b) => b.updatedAt - a.updatedAt);
      });

      const controller = new AbortController();
      abortRef.current = controller;
      setStreaming(true);

      const setAssistant = (fn: (m: ChatMessage) => ChatMessage) =>
        update(conv.id, (c) => ({
          ...c,
          messages: c.messages.map((m) => (m.id === assistant.id ? fn(m) : m)),
        }));

      try {
        const { messages } = buildContext(history, contextBudget(conv.modelId));
        await streamChat(
          messages,
          (token) => setAssistant((m) => ({ ...m, content: m.content + token })),
          controller.signal,
        );
      } catch (err) {
        if (!controller.signal.aborted) {
          setAssistant((m) => ({ ...m, error: err instanceof Error ? err.message : String(err) }));
        }
      } finally {
        abortRef.current = null;
        setStreaming(false);
      }
    },
    [update],
  );

  const send = useCallback(
    (text: string) => {
      const content = text.trim();
      if (!content || streaming) return;
      const user: ChatMessage = { id: newId(), role: "user", content, createdAt: Date.now() };
      let conv = convRef.current.find((c) => c.id === activeId);
      if (!conv) {
        conv = {
          id: newId(),
          title: titleFrom(content),
          modelId,
          messages: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        setActiveId(conv.id);
      }
      void generate(conv, [...conv.messages, user]);
    },
    [activeId, generate, modelId, streaming],
  );

  const regenerate = useCallback(() => {
    if (!active || streaming) return;
    const msgs = [...active.messages];
    while (msgs.length && msgs[msgs.length - 1].role === "assistant") msgs.pop();
    if (msgs.length) void generate(active, msgs);
  }, [active, generate, streaming]);

  const editAndResend = useCallback(
    (messageId: string, text: string) => {
      if (!active || streaming || !text.trim()) return;
      const idx = active.messages.findIndex((m) => m.id === messageId);
      if (idx === -1) return;
      const edited = { ...active.messages[idx], content: text.trim() };
      void generate(active, [...active.messages.slice(0, idx), edited]);
    },
    [active, generate, streaming],
  );

  const stop = useCallback(() => abortRef.current?.abort(), []);

  const newChat = useCallback(() => {
    if (streaming) stop();
    setActiveId(null);
  }, [stop, streaming]);

  const select = useCallback(
    (id: string) => {
      if (streaming) stop();
      setActiveId(id);
      const c = convRef.current.find((x) => x.id === id);
      if (c) setModelId(c.modelId);
    },
    [stop, streaming],
  );

  const rename = useCallback(
    (id: string, title: string) => {
      if (!title.trim()) return;
      update(id, (c) => ({ ...c, title: title.trim() }));
    },
    [update],
  );

  const remove = useCallback(
    (id: string) => {
      if (id === activeId) newChat();
      setConversations((list) => list.filter((c) => c.id !== id));
      savedRef.current.delete(id);
      void deleteConversation(id);
    },
    [activeId, newChat],
  );

  const removeAll = useCallback(() => {
    newChat();
    const ids = convRef.current.map((c) => c.id);
    setConversations([]);
    savedRef.current.clear();
    ids.forEach((id) => void deleteConversation(id));
  }, [newChat]);

  return {
    conversations,
    active,
    streaming,
    modelId,
    setModelId,
    send,
    regenerate,
    editAndResend,
    stop,
    newChat,
    select,
    rename,
    remove,
    removeAll,
  };
}
