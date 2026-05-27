"use client";

import { useCallback } from "react";
import { useLocalStorage } from "./useLocalStorage";
import type { TranscriptItem } from "@/types";

const STORAGE_KEY = "ventureai-conversation";

export function useConversation() {
  const [messages, setMessages] = useLocalStorage<TranscriptItem[]>(STORAGE_KEY, []);

  const addMessage = useCallback(
    (speaker: TranscriptItem["speaker"], text: string) => {
      setMessages((prev) => [
        ...prev,
        { speaker, text, time: Date.now() },
      ]);
    },
    [setMessages]
  );

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, [setMessages]);

  return { messages, addMessage, clearMessages };
}